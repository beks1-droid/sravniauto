"""Сервер SravniAuto на FastAPI. Запуск: uvicorn main:app --reload"""
import json
import os
import re
import secrets
import sqlite3
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta, timezone
from urllib.parse import quote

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
templates.env.filters["path_segment"] = lambda value: quote(value, safe="")
MOSCOW = timezone(timedelta(hours=3), "MSK")


def today_msk() -> date:
    return datetime.now(MOSCOW).date()


def cookie_options():
    secure = os.getenv("COOKIE_SECURE", "false").strip().lower() in {"1", "true", "yes", "on"}
    return dict(path="/", secure=secure, httponly=True, samesite="lax")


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
    response.set_cookie("session", token, max_age=7 * 86400, **cookie_options())


# ---------- API: автомобили ----------
def select_cars(db, q="", max_price=None, min_year=None, max_km=None, sort="id"):
    sql, params = "SELECT * FROM cars WHERE 1 = 1", []
    if q.strip():
        sql += " AND instr(lower(name), lower(?)) > 0"
        params.append(q.strip())
    if max_price is not None:
        sql += " AND price <= ?"
        params.append(max_price)
    if min_year is not None:
        sql += " AND year >= ?"
        params.append(min_year)
    if max_km is not None:
        sql += " AND km <= ?"
        params.append(max_km)
    order = {"price": "price, id", "year": "year DESC, id", "km": "km, id"}
    return db.execute(sql + " ORDER BY " + order.get(sort, "id"), params).fetchall()


@app.get("/api/cars")
def api_cars(max_price: int | None = None, min_year: int | None = None,
             max_km: int | None = None, q: str = "", db=Depends(get_db)):
    return [dict(row) for row in select_cars(db, q, max_price, min_year, max_km)]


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

def validate_contact(name, email):
    if not 2 <= len(name) <= 50:
        fail(400, "name", "Имя: от 2 до 50 символов")
    if len(email) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        fail(400, "email", "Введите адрес почты, например name@mail.ru")


def hash_password(password, field="password"):
    if len(password) < 8:
        fail(400, field, "Пароль: не короче 8 символов")
    if len(password.encode()) > 72:
        fail(400, field, "Пароль слишком длинный")
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def password_matches(password, saved_hash):
    return len(password.encode()) <= 72 and bcrypt.checkpw(password.encode(), saved_hash.encode())


@app.post("/api/register")
def api_register(data: RegisterIn, response: Response, db=Depends(get_db)):
    name, email = data.name.strip(), data.email.strip().lower()
    validate_contact(name, email)
    password_hash = hash_password(data.password)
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
    if user is None or not password_matches(data.password, user["password_hash"]):
        fail(401, "form", "Неверная почта или пароль")
    # За время проверки bcrypt пароль мог измениться в другом браузере.
    db.execute("BEGIN IMMEDIATE")
    if not db.execute("SELECT 1 FROM users WHERE id = ? AND password_hash = ?",
                      (user["id"], user["password_hash"])).fetchone():
        fail(401, "form", "Неверная почта или пароль")
    start_session(response, db, user["id"])
    return {"id": user["id"], "name": user["name"], "email": user["email"]}

@app.post("/api/logout")
def api_logout(request: Request, response: Response, db=Depends(get_db)):
    token = request.cookies.get("session")
    if token:
        db.execute("DELETE FROM sessions WHERE token = ?", (token,))
        db.commit()
    response.delete_cookie("session", **cookie_options())
    return {"ok": True}

@app.get("/api/me")
def api_me(user=Depends(require_user)):
    return dict(user)


class PasswordIn(BaseModel):
    current_password: str
    new_password: str


@app.post("/api/change-password")
def api_change_password(data: PasswordIn, response: Response, user=Depends(require_user), db=Depends(get_db)):
    old_hash = db.execute("SELECT password_hash FROM users WHERE id = ?", (user["id"],)).fetchone()[0]
    if not password_matches(data.current_password, old_hash):
        fail(400, "current_password", "Неверный текущий пароль")
    if data.current_password == data.new_password:
        fail(400, "new_password", "Новый пароль должен отличаться от текущего")
    new_hash = hash_password(data.new_password, "new_password")
    with db:
        changed = db.execute("UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?",
                             (new_hash, user["id"], old_hash))
        if not changed.rowcount:
            fail(409, "form", "Войдите заново")
        db.execute("DELETE FROM sessions WHERE user_id = ?", (user["id"],))
    response.delete_cookie("session", **cookie_options())
    return {"ok": True}


# ---------- API: обращения ----------
class MessageIn(BaseModel):
    name: str
    email: str
    message: str


@app.post("/api/messages", status_code=201)
def api_message_create(data: MessageIn, user=Depends(current_user), db=Depends(get_db)):
    name, email, message = data.name.strip(), data.email.strip().lower(), data.message.strip()
    validate_contact(name, email)
    if not 10 <= len(message) <= 2000:
        fail(400, "message", "Сообщение должно содержать от 10 до 2000 символов")
    # Гостевые сообщения не привязываем к аккаунту по введённой почте.
    with db:
        cur = db.execute("INSERT INTO messages (user_id, name, email, message) VALUES (?, ?, ?, ?)",
                         (user["id"] if user else None, name, email, message))
    return {"id": cur.lastrowid}


def user_messages(db, user_id):
    return db.execute("SELECT id, name, email, message, created_at FROM messages "
                      "WHERE user_id = ? ORDER BY id DESC", (user_id,)).fetchall()


@app.get("/api/messages")
def api_messages(user=Depends(require_user), db=Depends(get_db)):
    return [dict(row) for row in user_messages(db, user["id"])]


# ---------- API: записи на осмотр (только для вошедших) ----------
class InspectionIn(BaseModel):
    car_id: int
    visit_date: str
    phone: str = ""
    comment: str = ""

@app.post("/api/inspections")
def api_inspection_create(data: InspectionIn, user=Depends(require_user), db=Depends(get_db)):
    if db.execute("SELECT 1 FROM cars WHERE id = ?", (data.car_id,)).fetchone() is None:
        fail(404, "form", "Автомобиль не найден")
    try:
        visit = date.fromisoformat(data.visit_date)
    except ValueError:
        fail(400, "visit_date", "Выберите дату осмотра")
    if visit.isoformat() != data.visit_date:
        fail(400, "visit_date", "Выберите дату осмотра")
    if visit < today_msk():
        fail(400, "visit_date", "Дата не может быть в прошлом")
    phone = data.phone.strip()
    digits = re.sub(r"[ ()-]", "", phone)
    format_ok = re.fullmatch(r"\+?(?:[0-9]{1,3} ?\([0-9]{2,5}\) ?)?[0-9]+(?:[ -][0-9]+)*", phone)
    if (len(phone) > 30 or not format_ok
            or not re.fullmatch(r"(?:\+[1-9][0-9]{9,14}|[78]?[0-9]{10})", digits)):
        fail(400, "phone", "Введите телефон в формате +7 (999) 123-45-67")
    if len(data.comment) > 300:
        fail(400, "comment", "Комментарий: не больше 300 символов")
    # user_id берём из сессии, а не из запроса — подменить чужим нельзя
    with db:
        cur = db.execute("""
            INSERT INTO inspections (user_id, car_id, visit_date, phone, comment)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_id, car_id, visit_date) WHERE status = 'new' DO NOTHING
        """, (user["id"], data.car_id, visit.isoformat(), phone, data.comment.strip()))
        if not cur.rowcount:
            fail(409, "visit_date", "Вы уже записаны на осмотр этого автомобиля на эту дату")
    return {"id": cur.lastrowid, "status": "new"}


def user_inspections(db, user_id):
    return db.execute(
        "SELECT i.id, i.visit_date, i.phone, i.status, i.comment, c.id AS car_id, c.name, c.year "
        "FROM inspections i JOIN cars c ON c.id = i.car_id "
        "WHERE i.user_id = ? ORDER BY i.visit_date, i.id DESC", (user_id,)).fetchall()


@app.get("/api/inspections")
def api_inspection_list(user=Depends(require_user), db=Depends(get_db)):
    return [dict(row) for row in user_inspections(db, user["id"])]


@app.delete("/api/inspections/{inspection_id}")
def api_inspection_cancel(inspection_id: int, user=Depends(require_user), db=Depends(get_db)):
    with db:
        cur = db.execute("UPDATE inspections SET status = 'cancelled' "
                         "WHERE id = ? AND user_id = ? AND status = 'new'",
                         (inspection_id, user["id"]))
        if not cur.rowcount:
            fail(404, "form", "Запись не найдена")
    return {"ok": True, "status": "cancelled"}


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
    params = request.query_params
    q = params.get("q", "").strip()
    sort = params.get("sort", "price")
    if sort not in ("price", "year", "km"):
        sort = "price"

    def number(key, low, high):
        value = params.get(key, "").strip()
        if not value:
            return None
        try:
            result = float(value) if key == "budget" else int(value)
        except ValueError:
            fail(400, key, "Введите число.")
        if not low <= result <= high:
            fail(400, key, "Значение вне допустимого диапазона")
        return result

    budget = number("budget", 1, 100000000)
    year = number("year", 1980, 2026)
    km = number("km", 0, 1000000)
    cars = select_cars(db, q, budget, year, km, sort)
    # Без JavaScript видны только результаты GET. Остальные карточки нужны
    # для расширения фильтра без нового запроса при включённом JavaScript.
    visible = {car["id"] for car in cars}
    if q or any(value is not None for value in (budget, year, km)):
        cars = select_cars(db, sort=sort)
    return render(request, "catalog.html", active="catalog", cars=cars, visible=visible,
                  q=q, budget=params.get("budget", ""), year=year, km=km, sort=sort)


@app.get("/car-{car_id}.html")
def page_car(car_id: int, request: Request, user=Depends(current_user), db=Depends(get_db)):
    car = db.execute("SELECT * FROM cars WHERE id = ?", (car_id,)).fetchone()
    if car is None:
        return HTMLResponse("<p>Автомобиль не найден. <a href='/catalog.html'>В каталог</a></p>", 404)
    return render(request, "car.html", active="catalog", car=car, user=user,
                  today=today_msk().isoformat())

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
    return render(request, "profile.html", active="profile", user=user,
                  inspections=user_inspections(db, user["id"]), messages=user_messages(db, user["id"]))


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
