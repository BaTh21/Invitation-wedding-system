
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db, execute, rows_as_dicts
from app.security import hash_password
from app.services.migration_service import run_migrations

from app.routers import (
    auth,
    users,
    wedding,
    guests,
    rsvp,
    gallery,
    admin,
    projects,
)


# =========================================================
# APPLICATION LIFESPAN
# =========================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    print("[STARTUP] Initializing database...")

    # 1. Initialize database tables
    await init_db()

    # 2. Run database migrations
    await run_migrations()

    print("[STARTUP] Database initialization completed.")

    # 3. Create default admin
    admin_email = settings.admin_email.lower().strip()

    existing = rows_as_dicts(
        await execute(
            "SELECT id FROM users WHERE email = ? LIMIT 1",
            [admin_email],
        )
    )

    if not existing:

        await execute(
            """
            INSERT INTO users (
                name,
                email,
                password_hash,
                role
            )
            VALUES (?, ?, ?, 'admin')
            """,
            [
                settings.admin_name,
                admin_email,
                hash_password(settings.admin_password),
            ],
        )

        print("[STARTUP] Default Super Admin created.")

    else:
        print("[STARTUP] Super Admin already exists.")

    yield

    print("[SHUTDOWN] Khmer Wedding API stopped.")


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="Khmer Wedding System API",
    description="Khmer Wedding Multi-Project Management System",
    version="1.0.0",
    lifespan=lifespan,
)


# =========================================================
# CORS CONFIGURATION
# =========================================================

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",

    "https://invitation-wedding-system.vercel.app",

    settings.frontend_url,
]

ALLOWED_ORIGINS = list(
    dict.fromkeys(
        origin.strip().rstrip("/")
        for origin in ALLOWED_ORIGINS
        if origin and origin.strip()
    )
)

print("[CORS] Allowed origins:", ALLOWED_ORIGINS)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# REGISTER API ROUTERS
# =========================================================

API_PREFIX = "/api"

app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(users.router, prefix=API_PREFIX)
app.include_router(projects.router, prefix=API_PREFIX)

app.include_router(wedding.router, prefix=API_PREFIX)
app.include_router(guests.router, prefix=API_PREFIX)
app.include_router(rsvp.router, prefix=API_PREFIX)
app.include_router(gallery.router, prefix=API_PREFIX)
app.include_router(admin.router, prefix=API_PREFIX)


# =========================================================
# ROOT ENDPOINT
# =========================================================

@app.get("/")
async def root():
    return {
        "message": "Khmer Wedding System API is running",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health",
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "database": "initialized",
    }


# =========================================================
# API CONNECTION TEST
# =========================================================

@app.get("/api/test")
async def test_api():
    return {
        "success": True,
        "message": "Frontend connected to Khmer Wedding Backend",
    }
