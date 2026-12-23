#!/usr/bin/env python3
"""TRADELINE API: accounts and a keyless chat proxy. Groq, Grok and Gemini are not used."""
from __future__ import annotations

import hashlib, json, os, re, secrets, sqlite3, threading, time, urllib.error, urllib.parse, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

EMAIL=re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
VID=re.compile(r"^[a-z0-9]{8,64}$")
REV="free-1"
# No hosted model is unlimited. These two answer without an API key; a 429 moves to the next one.
FREE_ROUTES=(
    {"upstream":"https://api.llm7.io/v1","model":"default","key":"unused"},
    {"upstream":"https://text.pollinations.ai/openai","model":"openai","key":""},
)
PRESETS={
    "openai":("","","openai"),
    "openrouter":("https://openrouter.ai/api/v1","openai/gpt-oss-120b:free","openai"),
    "gemini":("https://generativelanguage.googleapis.com/v1beta/models","gemini-2.5-flash","gemini"),
}
RETRYABLE={402,408,409,425,429,500,502,503,504}

def free_routes(e):
    custom=(e("LLM_FREE_URL") or "").strip()
    if not custom:return [dict(r) for r in FREE_ROUTES]
    return [{"upstream":custom,"model":e("LLM_MODEL") or "default","key":e("LLM_FREE_KEY") or "unused"}]

def cfg():
    e=os.environ.get
    provider=(e("LLM_PROVIDER") or "free").strip().lower()
    # Leftover Render values must not send traffic back to Groq, Grok or paid Gemini.
    if provider in ("","groq","grok","gemini"):provider="free"
    common={"port":int(e("PORT","8080")),"free":int(e("FREE_LIMIT","5")),"ip_daily":int(e("IP_DAILY_LIMIT","25")),"db":e("DB_PATH","usage.db"),"database_url":e("DATABASE_URL",""),"max_tokens":int(e("MAX_TOKENS","600")),"paid":{x.strip().lower() for x in e("PAID_EMAILS","").split(",") if x.strip()},"origins":[x.strip() for x in e("ALLOWED_ORIGINS","https://tradeline-europe-u7gw.onrender.com").split(",") if x.strip()]}
    if provider=="free":
        routes=free_routes(e)
        return {**common,"provider":"free","wire":"pool","key":"","ready":bool(routes),"routes":routes,"upstream":routes[0]["upstream"],"model":routes[0]["model"]}
    base,model,wire=PRESETS.get(provider,PRESETS["openai"])
    if wire=="gemini":
        key=e("LLM_API_KEY") or e("GEMINI_API_KEY") or e("GOOGLE_API_KEY") or ""
        upstream=e("LLM_BASE_URL") or e("GEMINI_UPSTREAM") or base
        model=e("LLM_MODEL") or e("GEMINI_MODEL") or model
    else:
        key=e("LLM_API_KEY") or e("ANTHROPIC_API_KEY") or ""
        upstream=e("LLM_BASE_URL") or e("UPSTREAM_URL") or base
        model=e("LLM_MODEL") or model or "default"
    return {**common,"provider":provider,"wire":wire,"key":key,"ready":bool(key and upstream),"routes":[],"upstream":upstream,"model":model}

SYSTEM=("You are TRADELINE Legal Intelligence for TRADELINE EUROPE in Warsaw. Answer in the user's language. Evidence first: never invent laws, articles, rates or links. Prefer official links to EUR-Lex, EU legislation, TARIC, ISAP/Dziennik Ustaw and Polish tax/customs authorities. If a source cannot be verified, say so plainly. Separate mandatory rules from recommendations, ask at most three missing questions for country, date, goods, origin and party role, and recommend a qualified specialist for binding conclusions.")

def password_hash(value):return hashlib.pbkdf2_hmac("sha256",value.encode(),b"tradeline-account-v1",300000).hex()

class Store:
    def __init__(self,url="",path="usage.db"):
        self.pg=None;self.url=url;self.lock=threading.Lock()
        if url:
            import psycopg
            self.pg=psycopg
            with self.conn() as c:self.schema(c,True)
        else:
            self.db=sqlite3.connect(path,check_same_thread=False);self.db.execute("PRAGMA journal_mode=WAL");self.db.execute("PRAGMA foreign_keys=ON");self.schema(self.db,False);self.db.commit()
    def conn(self):return self.pg.connect(self.url)
    @staticmethod
    def schema(c,pg):
        if pg:
            c.execute("CREATE TABLE IF NOT EXISTS visitor(id text PRIMARY KEY,n bigint NOT NULL)")
            c.execute("CREATE TABLE IF NOT EXISTS ip(ip text,day text,n bigint NOT NULL,PRIMARY KEY(ip,day))")
            c.execute("CREATE TABLE IF NOT EXISTS accounts(id text PRIMARY KEY,email text UNIQUE NOT NULL,name text NOT NULL,password text NOT NULL,verified boolean NOT NULL DEFAULT true,created_at bigint NOT NULL,username text,company text,website text,context text,role text NOT NULL DEFAULT 'client')")
            c.execute("CREATE TABLE IF NOT EXISTS sessions(token text PRIMARY KEY,user_id text NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,expires_at bigint NOT NULL)")
            for col in ("username text","company text","website text","context text","role text NOT NULL DEFAULT 'client'"): c.execute("ALTER TABLE accounts ADD COLUMN IF NOT EXISTS "+col)
            c.execute("CREATE UNIQUE INDEX IF NOT EXISTS accounts_username_unique ON accounts(username) WHERE username IS NOT NULL")
        else:
            c.executescript("CREATE TABLE IF NOT EXISTS visitor(id TEXT PRIMARY KEY,n INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS ip(ip TEXT,day TEXT,n INTEGER NOT NULL,PRIMARY KEY(ip,day)); CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,password TEXT NOT NULL,verified INTEGER NOT NULL DEFAULT 1,created_at INTEGER NOT NULL,username TEXT,company TEXT,website TEXT,context TEXT,role TEXT NOT NULL DEFAULT 'client'); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL);")
            for col,typ in (("username","TEXT"),("company","TEXT"),("website","TEXT"),("context","TEXT"),("role","TEXT NOT NULL DEFAULT 'client'")):
                try:c.execute("SELECT "+col+" FROM accounts LIMIT 0")
                except sqlite3.OperationalError:c.execute("ALTER TABLE accounts ADD COLUMN "+col+" "+typ)
            c.execute("CREATE UNIQUE INDEX IF NOT EXISTS accounts_username_unique ON accounts(username) WHERE username IS NOT NULL")
    def bootstrap_admin(self,email,password,username="admin1"):
        email=(email or "admin1@tradeline.eu").strip().lower();password=password or "";username=(username or "admin1").strip().lower()
        if not password:return
        if not EMAIL.match(email) or not re.fullmatch(r"[a-z0-9._-]{3,30}",username) or len(password)<7:raise ValueError("Set a valid ADMIN_EMAIL, ADMIN_USERNAME and ADMIN_PASSWORD (minimum 7 characters)")
        now=int(time.time())
        if self.pg:
            with self.conn() as c:
                row=c.execute("SELECT id FROM accounts WHERE lower(email)=lower(%s) OR lower(username)=lower(%s) ORDER BY CASE WHEN lower(username)=lower(%s) THEN 0 ELSE 1 END LIMIT 1",(email,username,username)).fetchone()
                if row:
                    if os.environ.get("ADMIN_FORCE_PASSWORD_RESET","").lower()=="true":c.execute("UPDATE accounts SET email=%s,username=%s,name='TRADELINE Admin',verified=true,role='admin',password=%s WHERE id=%s",(email,username,password_hash(password),row[0]))
                    else:c.execute("UPDATE accounts SET email=%s,username=%s,name='TRADELINE Admin',verified=true,role='admin' WHERE id=%s",(email,username,row[0]))
                else:c.execute("INSERT INTO accounts(id,email,name,password,verified,created_at,username,role) VALUES(%s,%s,'TRADELINE Admin',%s,true,%s,%s,'admin')",(secrets.token_urlsafe(18),email,password_hash(password),now,username))
        else:
            row=self.db.execute("SELECT id FROM accounts WHERE lower(email)=lower(?) OR lower(username)=lower(?) ORDER BY CASE WHEN lower(username)=lower(?) THEN 0 ELSE 1 END LIMIT 1",(email,username,username)).fetchone()
            if row:
                with self.lock:
                    if os.environ.get("ADMIN_FORCE_PASSWORD_RESET","").lower()=="true":self.db.execute("UPDATE accounts SET email=?,username=?,name='TRADELINE Admin',verified=1,role='admin',password=? WHERE id=?",(email,username,password_hash(password),row[0]))
                    else:self.db.execute("UPDATE accounts SET email=?,username=?,name='TRADELINE Admin',verified=1,role='admin' WHERE id=?",(email,username,row[0]))
                    self.db.commit()
            else:
                with self.lock:self.db.execute("INSERT INTO accounts(id,email,name,password,verified,created_at,username,role) VALUES(?,?, 'TRADELINE Admin',?,1,?,?,'admin')",(secrets.token_urlsafe(18),email,password_hash(password),now,username));self.db.commit()

    def username_exists(self,username,exclude_id=None):
        if self.pg:
            with self.conn() as c:
                q="SELECT 1 FROM accounts WHERE lower(username)=lower(%s)";args=[username]
                if exclude_id:q+=" AND id<>%s";args.append(exclude_id)
                return c.execute(q,tuple(args)).fetchone() is not None
        q="SELECT 1 FROM accounts WHERE lower(username)=lower(?)";args=[username]
        if exclude_id:q+=" AND id<>?";args.append(exclude_id)
        return self.db.execute(q,tuple(args)).fetchone() is not None

    def change_password(self,token,current_password,new_password):
        account=self.account(token)
        if not account:return "unauthorized"
        if self.pg:
            with self.conn() as c:row=c.execute("SELECT password FROM accounts WHERE id=%s",(account["id"],)).fetchone()
        else:row=self.db.execute("SELECT password FROM accounts WHERE id=?",(account["id"],)).fetchone()
        if not row or not secrets.compare_digest(row[0],password_hash(current_password)):return "invalid_current_password"
        if self.pg:
            with self.conn() as c:c.execute("UPDATE accounts SET password=%s WHERE id=%s",(password_hash(new_password),account["id"]))
        else:
            with self.lock:self.db.execute("UPDATE accounts SET password=? WHERE id=?",(password_hash(new_password),account["id"]));self.db.commit()
        return "ok"

    def admin_accounts(self):
        if self.pg:
            with self.conn() as c:rows=c.execute("SELECT id,email,name,username,company,role,created_at FROM accounts ORDER BY created_at DESC").fetchall()
        else:rows=self.db.execute("SELECT id,email,name,username,company,role,created_at FROM accounts ORDER BY created_at DESC").fetchall()
        return [{"id":r[0],"email":r[1],"name":r[2],"username":r[3] or "","company":r[4] or "","role":r[5],"created_at":r[6]} for r in rows]

    def admin_reset_password(self,user_id,new_password):
        if self.pg:
            with self.conn() as c:
                cur=c.execute("UPDATE accounts SET password=%s WHERE id=%s AND role<>'admin'",(password_hash(new_password),user_id))
                if cur.rowcount:c.execute("DELETE FROM sessions WHERE user_id=%s",(user_id,))
                return cur.rowcount>0
        with self.lock:
            cur=self.db.execute("UPDATE accounts SET password=? WHERE id=? AND role<>'admin'",(password_hash(new_password),user_id))
            if cur.rowcount:self.db.execute("DELETE FROM sessions WHERE user_id=?",(user_id,))
            self.db.commit()
            return cur.rowcount>0

    def register(self,name,email,password,username):
        uid=secrets.token_urlsafe(18);now=int(time.time())
        try:
            if self.pg:
                with self.conn() as c:c.execute("INSERT INTO accounts(id,email,name,password,verified,created_at,username) VALUES(%s,%s,%s,%s,true,%s,%s)",(uid,email,name,password_hash(password),now,username))
            else:
                with self.lock:self.db.execute("INSERT INTO accounts(id,email,name,password,verified,created_at,username) VALUES(?,?,?,?,1,?,?)",(uid,email,name,password_hash(password),now,username));self.db.commit()
        except Exception as exc:
            if "unique" in str(exc).lower():raise ValueError("email_exists") from exc
            raise
        return uid

    def update_profile(self,token,username,company,website,context):
        account=self.account(token)
        if not account:return None
        if self.pg:
            with self.conn() as c:c.execute("UPDATE accounts SET username=%s,name=%s,company=%s,website=%s,context=%s WHERE id=%s",(username,company or username,company,website,context,account["id"]))
        else:
            with self.lock:self.db.execute("UPDATE accounts SET username=?,name=?,company=?,website=?,context=? WHERE id=?",(username,company or username,company,website,context,account["id"]));self.db.commit()
        return self.account(token)
        uid=secrets.token_urlsafe(18);now=int(time.time())
        try:
            if self.pg:
                with self.conn() as c:c.execute("INSERT INTO accounts(id,email,name,password,verified,created_at) VALUES(%s,%s,%s,%s,true,%s)",(uid,email,name,password_hash(password),now))
            else:
                with self.lock:self.db.execute("INSERT INTO accounts(id,email,name,password,verified,created_at) VALUES(?,?,?,?,1,?)",(uid,email,name,password_hash(password),now));self.db.commit()
        except Exception as exc:
            if "unique" in str(exc).lower():raise ValueError("email_exists") from exc
            raise
        return uid
    def login(self,email,password):
        if self.pg:
            with self.conn() as c:row=c.execute("SELECT id,password FROM accounts WHERE email=%s OR username=%s",(email,email)).fetchone()
        else:row=self.db.execute("SELECT id,password FROM accounts WHERE email=? OR username=?",(email,email)).fetchone()
        if not row or not secrets.compare_digest(row[1],password_hash(password)):return None,None
        token=secrets.token_urlsafe(32);expires=int(time.time())+30*86400
        if self.pg:
            with self.conn() as c:c.execute("INSERT INTO sessions(token,user_id,expires_at) VALUES(%s,%s,%s)",(token,row[0],expires))
        else:
            with self.lock:self.db.execute("INSERT INTO sessions(token,user_id,expires_at) VALUES(?,?,?)",(token,row[0],expires));self.db.commit()
        return token,self.account(token)
    def account(self,token):
        if self.pg:
            with self.conn() as c:row=c.execute("SELECT a.id,a.email,a.name,a.verified,a.username,a.company,a.website,a.context,a.role FROM accounts a JOIN sessions s ON s.user_id=a.id WHERE s.token=%s AND s.expires_at>%s",(token,int(time.time()))).fetchone()
        else:row=self.db.execute("SELECT a.id,a.email,a.name,a.verified,a.username,a.company,a.website,a.context,a.role FROM accounts a JOIN sessions s ON s.user_id=a.id WHERE s.token=? AND s.expires_at>?",(token,int(time.time()))).fetchone()
        return {"id":row[0],"email":row[1],"name":row[5] or row[4] or row[2],"username":row[4] or row[2],"company":row[5] or "","website":row[6] or "","context":row[7] or "","role":row[8] or "client","verified":bool(row[3])} if row else None
    def logout(self,token):
        if self.pg:
            with self.conn() as c:c.execute("DELETE FROM sessions WHERE token=%s",(token,))
        else:
            with self.lock:self.db.execute("DELETE FROM sessions WHERE token=?",(token,));self.db.commit()
    def used(self,vid,ip):
        day=time.strftime("%Y-%m-%d",time.gmtime())
        if self.pg:
            with self.conn() as c:a=c.execute("SELECT n FROM visitor WHERE id=%s",(vid,)).fetchone();b=c.execute("SELECT n FROM ip WHERE ip=%s AND day=%s",(ip,day)).fetchone()
        else:a=self.db.execute("SELECT n FROM visitor WHERE id=?",(vid,)).fetchone();b=self.db.execute("SELECT n FROM ip WHERE ip=? AND day=?",(ip,day)).fetchone()
        return (a[0] if a else 0,b[0] if b else 0)
    def bump(self,vid,ip):
        day=time.strftime("%Y-%m-%d",time.gmtime())
        if self.pg:
            with self.lock:
                with self.conn() as c:c.execute("INSERT INTO visitor(id,n) VALUES(%s,1) ON CONFLICT(id) DO UPDATE SET n=visitor.n+1",(vid,));c.execute("INSERT INTO ip(ip,day,n) VALUES(%s,%s,1) ON CONFLICT(ip,day) DO UPDATE SET n=ip.n+1",(ip,day))
        else:
            with self.lock:self.db.execute("INSERT INTO visitor(id,n) VALUES(?,1) ON CONFLICT(id) DO UPDATE SET n=n+1",(vid,));self.db.execute("INSERT INTO ip(ip,day,n) VALUES(?,?,1) ON CONFLICT(ip,day) DO UPDATE SET n=n+1",(ip,day));self.db.commit()

def _openai_text(payload):
    choice=(payload.get("choices") or [{}])[0]
    msg=choice.get("message") or {}
    content=msg.get("content")
    if isinstance(content,list):
        content="".join((part.get("text") or "") if isinstance(part,dict) else str(part) for part in content)
    text=(content or "").strip() if isinstance(content,str) else ""
    if text:return text
    for extra in (msg.get("reasoning_content"),msg.get("reasoning"),choice.get("text")):
        if isinstance(extra,str) and extra.strip():return extra.strip()
    return ""

def _openai_chat(route,messages,max_tokens):
    url=route["upstream"].rstrip("/")
    if not url.endswith("/chat/completions"):url+="/chat/completions"
    body=json.dumps({"model":route["model"],"temperature":0.2,"max_tokens":max_tokens,"messages":[{"role":"system","content":SYSTEM},*messages]}).encode()
    headers={"content-type":"application/json"}
    if route.get("key"):headers["authorization"]="Bearer "+route["key"]
    req=urllib.request.Request(url,data=body,method="POST",headers=headers)
    with urllib.request.urlopen(req,timeout=60) as r:payload=json.loads(r.read())
    return _openai_text(payload)

def call_model(c,messages):
    if c.get("wire")=="gemini":
        contents=[{"role":"model" if m["role"]=="assistant" else "user","parts":[{"text":m["content"]}]} for m in messages]
        body=json.dumps({"systemInstruction":{"parts":[{"text":SYSTEM}]},"contents":contents,"generationConfig":{"temperature":0.2,"maxOutputTokens":c["max_tokens"]}}).encode()
        model=urllib.parse.quote(c["model"],safe="");url=c["upstream"].rstrip("/")+"/"+model+":generateContent"
        req=urllib.request.Request(url,data=body,method="POST",headers={"content-type":"application/json","x-goog-api-key":c["key"]})
        with urllib.request.urlopen(req,timeout=60) as r:payload=json.loads(r.read())
        return "".join(p["text"] for candidate in payload.get("candidates",[]) for p in candidate.get("content",{}).get("parts",[]) if isinstance(p.get("text"),str)).strip()
    routes=c["routes"] if c.get("wire")=="pool" else [{"upstream":c["upstream"],"model":c["model"],"key":c["key"]}]
    last=None
    for route in routes:
        for attempt in (1,2):
            try:text=_openai_chat(route,messages,c["max_tokens"])
            except urllib.error.HTTPError as exc:
                last=exc
                if exc.code==429 and attempt==1:
                    time.sleep(1);continue
                if exc.code in RETRYABLE:break
                raise
            except (TimeoutError,urllib.error.URLError,OSError) as exc:
                last=exc;break
            if text:return text
            break
    raise urllib.error.URLError(last or "upstream")

def make_handler(c,store):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def send_json(self,code,payload):
            data=json.dumps(payload).encode();origin=self.headers.get("Origin","");self.send_response(code)
            if origin in c["origins"]:self.send_header("Access-Control-Allow-Origin",origin)
            self.send_header("Vary","Origin");self.send_header("Content-Type","application/json");self.send_header("Cache-Control","no-store");self.send_header("Content-Length",str(len(data)));self.end_headers();self.wfile.write(data)
        def do_OPTIONS(self):
            self.send_response(204);origin=self.headers.get("Origin","")
            if origin in c["origins"]:self.send_header("Access-Control-Allow-Origin",origin)
            self.send_header("Access-Control-Allow-Methods","POST, GET, OPTIONS");self.send_header("Access-Control-Allow-Headers","Content-Type, Authorization");self.end_headers()
        def body(self):
            n=int(self.headers.get("Content-Length","0"))
            if n<=0 or n>40000:raise ValueError("bad_size")
            return json.loads(self.rfile.read(n))
        def token(self):
            value=self.headers.get("Authorization","");return value[7:] if value.startswith("Bearer ") else ""
        def do_GET(self):
            if self.path=="/health":return self.send_json(200,{"ok":True,"database":"postgresql" if c["database_url"] else "sqlite","ai":bool(c["ready"]),"email":False,"provider":c["provider"] if c["ready"] else "none","rev":REV})
            if self.path=="/api/account":
                account=store.account(self.token())
                if not account:return self.send_json(401,{"error":"unauthorized"})
                vid=hashlib.sha256(("account:"+account["id"]).encode()).hexdigest()[:32]
                used,_=store.used(vid,"")
                return self.send_json(200,{**account,"used":used,"limit":c["free"],"left":max(0,c["free"]-used)})
            self.send_json(404,{"error":"not_found"})
        def do_POST(self):
            try:body=self.body()
            except Exception:return self.send_json(400,{"error":"bad_request"})
            if self.path=="/api/auth/register":
                email=str(body.get("email","")).strip().lower()
                username=str(body.get("username","")).strip().lower()
                if not EMAIL.match(email) or not re.fullmatch(r"[a-z0-9._-]{3,30}",username):return self.send_json(400,{"error":"bad_request"})
                if store.username_exists(username):return self.send_json(409,{"error":"username_exists"})
                password=str(body.get("password",""))
                if len(password)<8 or len(password)>256:return self.send_json(400,{"error":"password_policy"})
                try:store.register(username,email,password,username)
                except ValueError as exc:return self.send_json(409,{"error":str(exc)})
                token,account=store.login(email,password)
                if not token:return self.send_json(500,{"error":"account_creation_failed"})
                return self.send_json(201,{"ok":True,"token":token,"username":username,"account":account})
            if self.path=="/api/account/profile":
                username=str(body.get("username","")).strip().lower()
                company=str(body.get("company","")).strip()
                website=str(body.get("website","")).strip()
                context=str(body.get("context","")).strip()
                if not re.fullmatch(r"[a-z0-9._-]{3,30}",username.lower()) or len(company)>200 or len(website)>1000 or len(context)>5000 or (company and len(website)<3):return self.send_json(400,{"error":"bad_request"})
                current=store.account(self.token())
                if not current:return self.send_json(401,{"error":"unauthorized"})
                if store.username_exists(username,current["id"]):return self.send_json(409,{"error":"username_exists"})
                account=store.update_profile(self.token(),username,company,website,context)
                return self.send_json(200,{"ok":True,"account":account})
            if self.path=="/api/auth/login":
                email=str(body.get("email","")).strip().lower();password=str(body.get("password",""));token,account=store.login(email,password)
                if not token:return self.send_json(401,{"error":"invalid_credentials"})
                return self.send_json(200,{"ok":True,"token":token,"account":account})
            if self.path=="/api/account/password":
                current=str(body.get("current_password",""));new=str(body.get("new_password",""))
                if len(new)<8 or len(new)>256:return self.send_json(400,{"error":"password_policy"})
                result=store.change_password(self.token(),current,new)
                if result=="unauthorized":return self.send_json(401,{"error":"unauthorized"})
                if result!="ok":return self.send_json(400,{"error":result})
                return self.send_json(200,{"ok":True})
            if self.path=="/api/admin/accounts":
                admin=store.account(self.token())
                if not admin or admin["role"]!="admin":return self.send_json(403,{"error":"forbidden"})
                return self.send_json(200,{"accounts":store.admin_accounts()})
            if self.path=="/api/admin/accounts/reset-password":
                admin=store.account(self.token())
                if not admin or admin["role"]!="admin":return self.send_json(403,{"error":"forbidden"})
                user_id=str(body.get("user_id",""));new=str(body.get("new_password",""))
                if len(new)<8 or len(new)>256:return self.send_json(400,{"error":"password_policy"})
                if not store.admin_reset_password(user_id,new):return self.send_json(404,{"error":"account_not_found"})
                return self.send_json(200,{"ok":True,"sessions_revoked":True})
            if self.path=="/api/auth/logout":store.logout(self.token());return self.send_json(200,{"ok":True})
            if self.path in ("/api/auth/forgot","/api/auth/reset"):return self.send_json(501,{"error":"email_disabled"})
            if self.path=="/api/chat":
                messages=body.get("messages",[]);visitor=str(body.get("visitor",""));email=str(body.get("email","")).strip().lower()
                account=store.account(self.token())
                if account:visitor=hashlib.sha256(("account:"+account["id"]).encode()).hexdigest()[:32]
                valid=isinstance(messages,list) and 1<=len(messages)<=12 and messages[0].get("role")=="user" and messages[-1].get("role")=="user" and VID.match(visitor) and all(m.get("role") in ("user","assistant") and isinstance(m.get("content"),str) and 0<len(m["content"])<=2000 for m in messages)
                if not valid:return self.send_json(400,{"error":"bad_request"})
                if not c["ready"]:return self.send_json(503,{"error":"not_configured"})
                ip=self.headers.get("X-Forwarded-For","").split(",")[0].strip() or self.client_address[0];paid=bool(account and account["email"] in c["paid"]) or (not account and email in c["paid"]);used,ipn=store.used(visitor,ip)
                if not paid and (used>=c["free"] or ipn>=c["ip_daily"]):return self.send_json(429,{"error":"limit"})
                try:reply=call_model(c,messages)
                except (urllib.error.URLError,TimeoutError,ValueError,OSError):return self.send_json(502,{"error":"upstream"})
                if not reply:return self.send_json(502,{"error":"empty"})
                if not paid:store.bump(visitor,ip);used+=1
                return self.send_json(200,{"reply":reply,"used":None if paid else used,"left":None if paid else max(0,c["free"]-used),"limit":c["free"]})
            self.send_json(404,{"error":"not_found"})
    return Handler

def make_server(c=None,host="0.0.0.0"):
    c=c or cfg();store=Store(c["database_url"],c["db"])
    store.bootstrap_admin(os.environ.get("ADMIN_EMAIL","admin1@tradeline.eu"),os.environ.get("ADMIN_PASSWORD",""),os.environ.get("ADMIN_USERNAME","admin1"))
    return ThreadingHTTPServer((host,c["port"]),make_handler(c,store))

if __name__=="__main__":
    s=make_server();print("TRADELINE API listening on",s.server_address);s.serve_forever()
