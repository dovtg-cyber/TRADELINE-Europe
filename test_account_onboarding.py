import json
import os
import sqlite3
import tempfile
import threading
import unittest
from http.server import HTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError

import server


class AccountOnboardingTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = server.Store(path=os.path.join(self.tmp.name, "accounts.db"))
        self.config = server.cfg()
        self.config.update({"ready": True, "free": 5, "ip_daily": 25, "origins": []})
        self.original_call_model = server.call_model
        server.call_model = lambda config, messages: "test answer"
        self.http = HTTPServer(("127.0.0.1", 0), server.make_handler(self.config, self.store))
        threading.Thread(target=self.http.serve_forever, daemon=True).start()
        self.base = "http://127.0.0.1:%s" % self.http.server_port

    def tearDown(self):
        server.call_model = self.original_call_model
        self.http.shutdown()
        self.http.server_close()
        self.tmp.cleanup()

    def call(self, method, path, body=None, token=None):
        headers = {"Content-Type": "application/json"}
        if token:
            headers["Authorization"] = "Bearer " + token
        req = Request(self.base + path, data=json.dumps(body or {}).encode() if method == "POST" else None,
                      headers=headers, method=method)
        try:
            with urlopen(req) as response:
                return response.status, json.loads(response.read())
        except HTTPError as exc:
            return exc.code, json.loads(exc.read())

    def test_registration_profile_and_account_quota(self):
        status, created = self.call("POST", "/api/auth/register", {"email": "new-client@example.com", "username": "new_client", "password": "ClientPassword2026"})
        self.assertEqual(status, 201)
        self.assertEqual(created["username"], "new_client")
        self.assertNotIn("password", created)
        self.assertNotIn("password", created)
        self.assertEqual(created["account"]["email"], "new-client@example.com")
        token = created["token"]
        login_status, logged_in = self.call("POST", "/api/auth/login", {
            "email": created["username"], "password": "ClientPassword2026"
        })
        self.assertEqual(login_status, 200)
        self.assertTrue(logged_in["token"])

        status, profile = self.call("POST", "/api/account/profile", {
            "username": "new_client", "company": "Example GmbH",
            "website": "https://example.com", "context": "Importing goods into the EU"
        }, token)
        self.assertEqual(status, 200)
        self.assertEqual(profile["account"]["company"], "Example GmbH")

        status, account = self.call("GET", "/api/account", token=token)
        self.assertEqual(status, 200)
        self.assertEqual(account["used"], 0)

        messages = [{"role": "user", "content": "What documents do I need?"}]
        status, answer = self.call("POST", "/api/chat", {
            "messages": messages, "visitor": "visitor12345678"
        }, token)
        self.assertEqual(status, 200)
        self.assertEqual(answer["reply"], "test answer")
        self.assertEqual(answer["used"], 1)
        self.assertEqual(answer["left"], 4)

        status, account = self.call("GET", "/api/account", token=token)
        self.assertEqual(status, 200)
        self.assertEqual(account["used"], 1)

    def test_admin_is_bootstrapped_from_server_credentials(self):
        self.store.bootstrap_admin("owner@example.com", "use-a-long-production-secret")
        token, account = self.store.login("owner@example.com", "use-a-long-production-secret")
        self.assertTrue(token)
        self.assertEqual(account["role"], "admin")
        self.assertNotIn("password", account)

    def test_existing_database_gets_profile_columns(self):
        path = os.path.join(self.tmp.name, "legacy.db")
        legacy = sqlite3.connect(path)
        legacy.executescript("""
            CREATE TABLE visitor(id TEXT PRIMARY KEY,n INTEGER NOT NULL);
            CREATE TABLE ip(ip TEXT,day TEXT,n INTEGER NOT NULL,PRIMARY KEY(ip,day));
            CREATE TABLE accounts(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,verified INTEGER NOT NULL DEFAULT 1,created_at INTEGER NOT NULL);
            CREATE TABLE sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL);
        """)
        legacy.close()
        migrated = server.Store(path=path)
        uid = migrated.register("legacy_user", "legacy@example.com", "temporary-password", "legacy_user")
        self.assertTrue(uid)
        token, account = migrated.login("legacy_user", "temporary-password")
        self.assertEqual(account["username"], "legacy_user")
        self.assertEqual(account["company"], "")

    def test_username_is_required_and_unique(self):
        status, _ = self.call("POST", "/api/auth/register", {"email": "missing-name@example.com"})
        self.assertEqual(status, 400)
        status, _ = self.call("POST", "/api/auth/register", {
            "email": "first@example.com", "username": "shared_nick", "password": "ClientPassword2026"
        })
        self.assertEqual(status, 201)
        status, error = self.call("POST", "/api/auth/register", {
            "email": "second@example.com", "username": "shared_nick", "password": "ClientPassword2026"
        })
        self.assertEqual(status, 409)
        self.assertEqual(error["error"], "username_exists")

    def test_password_change_and_admin_reset(self):
        status, created = self.call("POST", "/api/auth/register", {
            "email": "pw-client@example.com", "username": "pw_client", "password": "InitialPassword2026"
        })
        self.assertEqual(status, 201)
        token = created["token"]
        status, changed = self.call("POST", "/api/account/password", {
            "current_password": "InitialPassword2026", "new_password": "ChangedPassword2026"
        }, token)
        self.assertEqual(status, 200)
        status, login = self.call("POST", "/api/auth/login", {
            "email": "pw_client", "password": "ChangedPassword2026"
        })
        self.assertEqual(status, 200)
        self.store.bootstrap_admin("admin1@tradeline.eu", "6143277", "admin1")
        admin_token, admin = self.store.login("admin1", "6143277")
        self.assertEqual(admin["role"], "admin")
        status, accounts = self.call("GET", "/api/admin/accounts", token=admin_token)
        self.assertEqual(status, 200)
        client_id = next(x["id"] for x in accounts["accounts"] if x["username"] == "pw_client")
        status, reset = self.call("POST", "/api/admin/accounts/reset-password", {
            "user_id": client_id, "new_password": "SupportReset2026"
        }, admin_token)
        self.assertEqual(status, 200)
        status, login = self.call("POST", "/api/auth/login", {
            "email": "pw_client", "password": "SupportReset2026"
        })
        self.assertEqual(status, 200)

    def test_registration_requires_user_password(self):
        status, error = self.call("POST", "/api/auth/register", {
            "email": "missing-password@example.com", "username": "missing_pw"
        })
        self.assertEqual(status, 400)
        self.assertEqual(error["error"], "password_policy")

    def test_company_requires_public_source_but_individual_does_not):
        status, created = self.call("POST", "/api/auth/register", {"email": "person@example.com", "username": "person_123", "password": "ClientPassword2026"})
        self.assertEqual(status, 201)
        token = created["token"]
        status, _ = self.call("POST", "/api/account/profile", {
            "username": "person_123", "company": "", "website": "", "context": ""
        }, token)
        self.assertEqual(status, 200)
        status, _ = self.call("POST", "/api/account/profile", {
            "username": "person_123", "company": "Example Ltd", "website": "", "context": ""
        }, token)
        self.assertEqual(status, 400)


if __name__ == "__main__":
    unittest.main()
