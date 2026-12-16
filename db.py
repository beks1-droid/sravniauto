"""Работа с базой данных SQLite: подключение, создание таблиц, начальные данные."""
import os
import sqlite3

DB_PATH = os.environ.get("DB_PATH", "sravniauto.db")

# Таблицы создаются при первом запуске. Старые базы обновляет migrate_inspections.
SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS cars (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    year        INTEGER NOT NULL,
    km          INTEGER NOT NULL,
    price       INTEGER NOT NULL,
    body        TEXT NOT NULL,
    engine      TEXT NOT NULL,
    fuel        TEXT NOT NULL,
    gearbox     TEXT NOT NULL,
    color       TEXT NOT NULL,
    image       TEXT NOT NULL,
    description TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS inspections (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    car_id     INTEGER NOT NULL REFERENCES cars(id)  ON DELETE CASCADE,
    visit_date TEXT NOT NULL,
    phone      TEXT NOT NULL DEFAULT '',
    status     TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'cancelled')),
    comment    TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    message    TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sessions (
    token      TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
);
"""

# name, year, km, price, body, engine, fuel, gearbox, color, image, description
CARS = [
 ("Skoda Octavia",2017,98000,1150000,"лифтбек","1.4 TSI, 150 л.с.","бензин","робот DSG","белый","octavia.jpg","Кузов без следов коррозии, один владелец по ПТС. Установлена доп. аудиосистема."),
 ("Toyota Camry",2019,64000,2450000,"седан","2.5, 181 л.с.","бензин","автомат","белый","images.jpg","Небольшой пробег для своего возраста. Динамика до сотни около 5,6 секунды."),
 ("Kia Rio",2020,52000,1050000,"седан","1.4 TSI, 100 л.с.","бензин","автомат","белый","images (1).jpg","Городской седан в аккуратном состоянии, обслуживался по регламенту."),
 ("Hyundai Solaris",2016,120000,720000,"седан","1.4 TSI, 107 л.с.","бензин","механика","чёрный","images (2).jpg","Недорогой вариант для ежедневных поездок. Механическая коробка передач."),
 ("Volkswagen Polo",2018,87000,980000,"седан","1.4 TSI, 150 л.с.","бензин","автомат","чёрный","images (3).jpg","Компактный седан с экономичным двигателем, салон без потёртостей."),
 ("Mazda 6",2015,135000,1200000,"седан","2.0, 150 л.с.","бензин","автомат","чёрный","images (4).jpg","Просторный седан с хорошей шумоизоляцией, пробег соответствует возрасту."),
 ("Renault Duster",2019,76000,1380000,"кроссовер","1.6, 114 л.с.","бензин","механика","белый","images (5).jpg","Кроссовер с высоким клиренсом, подходит для плохих дорог."),
 ("Lada Vesta",2021,38000,920000,"седан","1.6, 106 л.с.","бензин","механика","коричневый","images (6).jpg","Свежий автомобиль с небольшим пробегом и документами на обслуживание."),
 ("Nissan Qashqai",2017,102000,1320000,"кроссовер","2.0, 144 л.с.","бензин","вариатор","серебристый","images (7).jpg","Удобный городской кроссовер с вариатором, обслуживался у дилера."),
 ("BMW 320d",2014,158000,1650000,"седан","2.0 дизель, 184 л.с.","дизель","автомат","тёмно-синий","images (8).jpg","Экономичный дизельный седан. Большой пробег, цена отражает это."),
 ("Toyota RAV4",2018,92000,2350000,"кроссовер","2.0, 146 л.с.","бензин","вариатор","белый","images (9).jpg","Надёжный семейный кроссовер, сервисная книжка на руках."),
 ("Skoda Kodiaq",2020,61000,2900000,"кроссовер","1.4 TSI, 125 л.с.","бензин","робот DSG","серебристый","images (10).jpg","Просторный семиместный кроссовер в хорошем состоянии."),
 ("Hyundai Creta",2019,78000,1450000,"кроссовер","1.6, 121 л.с.","бензин","автомат","серый","hyundai-creta-user.png","Компактный кроссовер для города."),
 ("Kia Sportage",2018,91000,1590000,"кроссовер","2.0, 150 л.с.","бензин","автомат","белый","kia-sportage-user.png","Просторный кроссовер с богатой комплектацией."),
 ("Volkswagen Tiguan",2017,105000,1720000,"кроссовер","1.4 TSI, 150 л.с.","бензин","робот DSG","чёрный","volkswagen-tiguan-user.png","Кроссовер с динамичным двигателем и аккуратным салоном."),
]

def open_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn

def get_db():
    """Зависимость FastAPI: одно соединение на запрос, потом закрывается."""
    conn = open_db()
    try:
        yield conn
    finally:
        conn.close()

def migrate_inspections(conn):
    columns = {row["name"] for row in conn.execute("PRAGMA table_info(inspections)")}
    if "phone" not in columns:
        conn.execute("ALTER TABLE inspections ADD COLUMN phone TEXT NOT NULL DEFAULT ''")
    if "status" not in columns:
        conn.execute("ALTER TABLE inspections ADD COLUMN status TEXT NOT NULL DEFAULT 'new' "
                     "CHECK(status IN ('new', 'cancelled'))")
        # Сохраняем старые дубли в истории, оставляя первую запись активной.
        conn.execute("""
            UPDATE inspections SET status = 'cancelled'
            WHERE id NOT IN (SELECT MIN(id) FROM inspections GROUP BY user_id, car_id, visit_date)
        """)
    conn.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS unique_new_inspection
        ON inspections(user_id, car_id, visit_date) WHERE status = 'new'
    """)

def init_db():
    conn = open_db()
    conn.executescript(SCHEMA)
    conn.execute("BEGIN IMMEDIATE")
    migrate_inspections(conn)
    if conn.execute("SELECT COUNT(*) FROM cars").fetchone()[0] == 0:
        conn.executemany(
            "INSERT INTO cars (name,year,km,price,body,engine,fuel,gearbox,color,image,description)"
            " VALUES (?,?,?,?,?,?,?,?,?,?,?)", CARS)
    conn.executemany(
        "UPDATE cars SET image = ? WHERE name = ? AND image <> ?",
        [("hyundai-creta-user.png", "Hyundai Creta", "hyundai-creta-user.png"),
         ("kia-sportage-user.png", "Kia Sportage", "kia-sportage-user.png"),
         ("volkswagen-tiguan-user.png", "Volkswagen Tiguan", "volkswagen-tiguan-user.png")])
    conn.commit()
    conn.close()
