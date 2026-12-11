"""Сервер SravniAuto на FastAPI. Запуск: uvicorn main:app --reload"""
import json
import os
import re
import secrets
import sqlite3
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone

import bcrypt
from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel

from db import get_db, init_db


@asynccontextmanager
async def lifespan(app):
    init_db()          # при старте создаём таблицы и наполняем автомобилями
    yield

app = FastAPI(title="SravniAuto", lifespan=lifespan)
templates = Jinja2Templates(directory="templates")
templates.env.filters["rub"] = lambda n: f"{n:,}".replace(",", "\u00a0")


# Браузер должен каждый раз проверять, не изменились ли файлы (иначе можно увидеть старые стили)
@app.middleware("http")
async def no_cache(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-cache"
    return response


# ---------- вспомогательное ----------
def fail(code, field, message):
    """Единый формат ошибки: какое поле и что написать пользователю."""
    raise HTTPException(code, detail={"field": field, "message": message})

def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")

def current_user(request: Request, db=Depends(get_db)):
    """Кто вошёл? Ищем сессию по cookie. Нет сессии — None."""
    token = request.cookies.get("session")
    if not token:
        return None
    return db.execute(
        "SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id "
        "WHERE s.token = ? AND s.expires_at > ?", (token, now())).fetchone()

def require_user(user=Depends(current_user)):
    """Для закрытых обработчиков: без входа — ошибка 401. Проверка именно на сервере."""
    if user is None:
        fail(401, "form", "Нужно войти в аккаунт")
    return user

def start_session(response: Response, db, user_id):
    token = secrets.token_urlsafe(32)
    expires = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(timespec="seconds")
    db.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
               (token, user_id, expires))
    db.commit()
    secure_cookie = os.environ.get("COOKIE_SECURE", "false").strip().lower() in {"1", "true", "yes", "on"}
    response.set_cookie("session", token, httponly=True, secure=secure_cookie,
                        samesite="lax", max_age=7 * 86400)


# ---------- API: автомобили ----------
@app.get("/api/cars")
def api_cars(max_price: int | None = None, min_year: int | None = None,
             max_km: int | None = None, db=Depends(get_db)):
    sql, params = "SELECT * FROM cars WHERE 1 = 1", []
    if max_price is not None:
        sql += " AND price <= ?"; params.append(max_price)
    if min_year is not None:
        sql += " AND year >= ?"; params.append(min_year)
    if max_km is not None:
        sql += " AND km <= ?"; params.append(max_km)
    return [dict(r) for r in db.execute(sql + " ORDER BY id", params)]

@app.get("/api/cars/{car_id}")
def api_car(car_id: int, db=Depends(get_db)):
    car = db.execute("SELECT * FROM cars WHERE id = ?", (car_id,)).fetchone()
    if car is None:
        fail(404, "form", "Автомобиль не найден")
    return dict(car)


# ---------- API: регистрация и вход ----------
class RegisterIn(BaseModel):
    name: str
    email: str
    password: str

class LoginIn(BaseModel):
    email: str
    password: str

@app.post("/api/register")
def api_register(data: RegisterIn, response: Response, db=Depends(get_db)):
    name, email = data.name.strip(), data.email.strip().lower()
    if not 2 <= len(name) <= 50:
        fail(400, "name", "Имя: от 2 до 50 символов")
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        fail(400, "email", "Введите адрес почты, например name@mail.ru")
    if len(data.password) < 8:
        fail(400, "password", "Пароль: не короче 8 символов")
    if len(data.password.encode()) > 72:
        fail(400, "password", "Пароль слишком длинный")
    # В базу попадает только хеш (bcrypt добавляет «соль» сам)
    password_hash = bcrypt.hashpw(data.password.encode(), bcrypt.gensalt()).decode()
    try:
        cur = db.execute("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                         (name, email, password_hash))
    except sqlite3.IntegrityError:        # email UNIQUE уже занят
        fail(409, "email", "Эта почта уже зарегистрирована")
    db.commit()
    start_session(response, db, cur.lastrowid)
    return {"id": cur.lastrowid, "name": name, "email": email}

@app.post("/api/login")
def api_login(data: LoginIn, response: Response, db=Depends(get_db)):
    user = db.execute("SELECT * FROM users WHERE email = ?",
                      (data.email.strip().lower(),)).fetchone()
    ok = user is not None and len(data.password.encode()) <= 72 and \
        bcrypt.checkpw(data.password.encode(), user["password_hash"].encode())
    if not ok:   # одно и то же сообщение, чтобы нельзя было угадывать почты
        fail(401, "form", "Неверная почта или пароль")
    start_session(response, db, user["id"])
    return {"id": user["id"], "name": user["name"], "email": user["email"]}

@app.post("/api/logout")
def api_logout(request: Request, response: Response, db=Depends(get_db)):
    token = request.cookies.get("session")
    if token:
        db.execute("DELETE FROM sessions WHERE token = ?", (token,))
        db.commit()
    response.delete_cookie("session")
    return {"ok": True}

@app.get("/api/me")
def api_me(user=Depends(require_user)):
    return dict(user)


# ---------- API: записи на осмотр (только для вошедших) ----------
class InspectionIn(BaseModel):
    car_id: int
    visit_date: str
    comment: str = ""

@app.post("/api/inspections")
def api_inspection_create(data: InspectionIn, user=Depends(require_user), db=Depends(get_db)):
    if db.execute("SELECT 1 FROM cars WHERE id = ?", (data.car_id,)).fetchone() is None:
        fail(404, "form", "Автомобиль не найден")
    try:
        visit = date.fromisoformat(data.visit_date)
    except ValueError:
        fail(400, "visit_date", "Выберите дату осмотра")
    if visit < date.today():
        fail(400, "visit_date", "Дата не может быть в прошлом")
    if len(data.comment) > 300:
        fail(400, "comment", "Комментарий: не больше 300 символов")
    # user_id берём из сессии, а не из запроса — подменить чужим нельзя
    cur = db.execute("INSERT INTO inspections (user_id, car_id, visit_date, comment) VALUES (?, ?, ?, ?)",
                     (user["id"], data.car_id, data.visit_date, data.comment.strip()))
    db.commit()
    return {"id": cur.lastrowid}

@app.get("/api/inspections")
def api_inspection_list(user=Depends(require_user), db=Depends(get_db)):
    rows = db.execute(
        "SELECT i.id, i.visit_date, i.comment, c.id AS car_id, c.name, c.year "
        "FROM inspections i JOIN cars c ON c.id = i.car_id "
        "WHERE i.user_id = ? ORDER BY i.visit_date", (user["id"],))
    return [dict(r) for r in rows]

@app.delete("/api/inspections/{inspection_id}")
def api_inspection_delete(inspection_id: int, user=Depends(require_user), db=Depends(get_db)):
    # условие user_id = ? не даёт удалить чужую запись
    cur = db.execute("DELETE FROM inspections WHERE id = ? AND user_id = ?",
                     (inspection_id, user["id"]))
    db.commit()
    if cur.rowcount == 0:
        fail(404, "form", "Запись не найдена")
    return {"ok": True}


# ---------- Страницы (данные берутся из базы) ----------
def render(request, name, **context):
    return templates.TemplateResponse(request, name, context)

@app.get("/")
@app.get("/index.html")
def page_index(request: Request, db=Depends(get_db)):
    total = db.execute("SELECT COUNT(*) FROM cars").fetchone()[0]
    cars = db.execute("SELECT * FROM cars ORDER BY year DESC, id LIMIT 6").fetchall()
    return render(request, "index.html", active="home", cars=cars, total=total)

@app.get("/catalog.html")
def page_catalog(request: Request, db=Depends(get_db)):
    cars = db.execute("SELECT * FROM cars ORDER BY id").fetchall()
    return render(request, "catalog.html", active="catalog", cars=cars)

@app.get("/car-{car_id}.html")
def page_car(car_id: int, request: Request, user=Depends(current_user), db=Depends(get_db)):
    car = db.execute("SELECT * FROM cars WHERE id = ?", (car_id,)).fetchone()
    if car is None:
        return HTMLResponse("<p>Автомобиль не найден. <a href='/catalog.html'>В каталог</a></p>", 404)
    return render(request, "car.html", active="catalog", car=car, user=user,
                  today=date.today().isoformat())

@app.get("/contacts.html")
def page_contacts(request: Request):
    return render(request, "contacts.html", active="contacts")

@app.get("/compare.html")
def page_compare(request: Request):
    return render(request, "compare.html", active="compare")

@app.get("/login.html")
@app.get("/register.html")
def page_auth(request: Request, user=Depends(current_user)):
    if user:
        return RedirectResponse("/profile.html", 303)
    mode = "register" if request.url.path == "/register.html" else "login"
    return render(request, "auth.html", active="profile", mode=mode)

@app.get("/profile.html")
def page_profile(request: Request, user=Depends(current_user), db=Depends(get_db)):
    if user is None:     # закрытая страница: гостя отправляем на вход
        return RedirectResponse("/login.html", 303)
    rows = db.execute(
        "SELECT i.id, i.visit_date, i.comment, c.id AS car_id, c.name, c.year "
        "FROM inspections i JOIN cars c ON c.id = i.car_id "
        "WHERE i.user_id = ? ORDER BY i.visit_date", (user["id"],)).fetchall()
    return render(request, "profile.html", active="profile", user=user, inspections=rows)


# Данные для страницы сравнения: скрипт cars-data.js теперь строится из базы
@app.get("/js/cars-data.js")
def cars_data_js(db=Depends(get_db)):
    rows = db.execute("SELECT id, name, year, km, price, body, engine, fuel, gearbox FROM cars ORDER BY id")
    cars = json.dumps([dict(r) for r in rows], ensure_ascii=False, indent=2)
    code = ("// Данные об автомобилях для страницы сравнения (создаётся сервером из базы).\n"
            "const CARS = " + cars + ";\n\n"
            "function findCar(id) {\n  return CARS.find((car) => car.id === id);\n}\n")
    return Response(code, media_type="application/javascript; charset=utf-8")


# Статические файлы (style.css, js/, cars/, compare.html, contacts.html) — в самом конце
app.mount("/", StaticFiles(directory="static"), name="static")
