"""Проверки обработчиков FastAPI и SQLite на изолированной временной базе."""
import os
import sqlite3
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

from fastapi import HTTPException, Request, Response

import db
import main


def request(cookie):
    return Request({"type": "http", "headers": [(b"cookie", cookie.encode())]})


class SiteTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        path = patch.object(db, "DB_PATH", str(Path(tmp.name) / "test.db"))
        path.start()
        self.addCleanup(path.stop)
        db.init_db()
        self.conn = db.open_db()
        self.addCleanup(self.conn.close)
        self.alice, self.bob = ({"id": 1}, {"id": 2})
        with self.conn:
            self.conn.executemany("INSERT INTO users(name,email,password_hash) VALUES (?,?,?)",
                                  [("Alice", "a@example.org", "unused"), ("Bob", "b@example.org", "unused")])
        self.visit = main.InspectionIn(car_id=1, visit_date=main.today_msk().isoformat(),
                                       phone="+7 (921) 123-45-67")

    def test_duplicates_and_history(self):
        def book(_):
            with closing(db.open_db()) as conn:
                try:
                    return main.api_inspection_create(self.visit, self.alice, conn)["status"]
                except HTTPException as error:
                    return error.status_code

        with ThreadPoolExecutor(max_workers=2) as pool:
            self.assertCountEqual(pool.map(book, range(2)), ["new", 409])
        row, = main.api_inspection_list(self.alice, self.conn)
        self.assertEqual(row["phone"], self.visit.phone)
        self.assertEqual(main.api_inspection_list(self.bob, self.conn), [])
        with self.assertRaises(HTTPException):
            main.api_inspection_cancel(row["id"], self.bob, self.conn)
        main.api_inspection_cancel(row["id"], self.alice, self.conn)
        with self.assertRaises(HTTPException):
            main.api_inspection_cancel(row["id"], self.alice, self.conn)
        self.assertEqual(book(0), "new")
        self.assertCountEqual([row["status"] for row in main.api_inspection_list(self.alice, self.conn)],
                              ["cancelled", "new"])

    def test_validation(self):
        for phone in ("", " ", "123", "test", "7-999-ABC-99-99", "++79211234567"):
            with self.subTest(phone=phone), self.assertRaises(HTTPException) as error:
                self.visit.phone = phone
                main.api_inspection_create(self.visit, self.alice, self.conn)
            self.assertEqual(error.exception.detail["field"], "phone")
        self.visit.phone = "89211234567"
        self.visit.visit_date = (main.today_msk() - timedelta(days=1)).isoformat()
        with self.assertRaises(HTTPException) as error:
            main.api_inspection_create(self.visit, self.alice, self.conn)
        self.assertEqual(error.exception.detail["field"], "visit_date")

    def test_message_ownership(self):
        data = main.MessageIn(name="Test", email="b@example.org", message="Есть ли машина в наличии?")
        main.api_message_create(data, self.alice, self.conn)
        main.api_message_create(data, None, self.conn)
        self.assertEqual(len(main.api_messages(self.alice, self.conn)), 1)
        self.assertEqual(main.api_messages(self.bob, self.conn), [])
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM messages").fetchone()[0], 2)

    @patch.dict(os.environ, {"COOKIE_SECURE": "true"})
    def test_sessions(self):
        login = main.LoginIn(email="test@example.org", password="old-password")
        response = Response()
        user = main.api_register(main.RegisterIn(name="Test", email=login.email, password=login.password),
                                 response, self.conn)
        first = request(response.headers["set-cookie"].split(";")[0])
        second_response = Response()
        main.api_login(login, second_response, self.conn)
        second = request(second_response.headers["set-cookie"].split(";")[0])
        logout = Response()
        main.api_logout(first, logout, self.conn)
        for flag in ("Secure", "HttpOnly", "SameSite=lax", "Path=/"):
            self.assertIn(flag, response.headers["set-cookie"])
            self.assertIn(flag, logout.headers["set-cookie"])
        self.assertIn("Max-Age=0", logout.headers["set-cookie"])
        self.assertIsNone(main.current_user(first, self.conn))
        self.assertEqual(main.current_user(second, self.conn)["id"], user["id"])
        third_response = Response()
        main.api_login(login, third_response, self.conn)
        third = request(third_response.headers["set-cookie"].split(";")[0])
        change = main.PasswordIn(current_password=login.password, new_password="new-password")
        main.api_change_password(change, Response(), user, self.conn)
        for session in (second, third):
            self.assertIsNone(main.current_user(session, self.conn))
        with self.assertRaises(HTTPException):
            main.api_login(login, Response(), self.conn)
        login.password = change.new_password
        self.assertEqual(main.api_login(login, Response(), self.conn)["id"], user["id"])

    def test_upgrade(self):
        with self.conn:
            self.conn.execute("DROP TABLE inspections")
            self.conn.execute("CREATE TABLE inspections (id INTEGER PRIMARY KEY, user_id INTEGER,"
                              " car_id INTEGER, visit_date TEXT, comment TEXT)")
            self.conn.executemany("INSERT INTO inspections VALUES (?,1,1,'2030-01-01',?)",
                                  [(1, "first"), (2, "second")])
        db.init_db()
        db.init_db()
        rows = self.conn.execute("SELECT comment, status FROM inspections ORDER BY id")
        self.assertEqual([tuple(r) for r in rows], [("first", "new"), ("second", "cancelled")])
        with self.assertRaises(sqlite3.IntegrityError):
            self.conn.execute("INSERT INTO inspections(user_id,car_id,visit_date) VALUES(1,1,'2030-01-01')")


if __name__ == "__main__":
    unittest.main()
