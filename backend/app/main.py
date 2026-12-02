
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


# ==========================================
# APPLICATION LIFESPAN
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    print("[STARTUP] Initializing database...")

    # 1. Create base database tables
    await init_db()

    # 2. Run database migrations
    await run_migrations()

    print("[STARTUP] Database initialization completed.")

    # 3. Create default Super Admin
    admin_email = settings.admin_email.lower().strip()

    existing = rows_as_dicts(
        await execute(
            "SELECT id FROM users WHERE email = ? LIMIT 1",
            (admin_email,),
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
            (
                settings.admin_name,
                admin_email,
                hash_password(settings.admin_password),
            ),
        )

        print("[STARTUP] Default Super Admin created.")

    else:
        print("[STARTUP] Super Admin already exists.")

    yield

    print("[SHUTDOWN] Khmer Wedding API stopped.")


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Khmer Wedding System API",
    description="Khmer Wedding Multi-Project Management System",
    version="1.0.0",
    lifespan=lifespan,
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

ALLOWED_ORIGINS = [
    # Local development
    "http://localhost:5173",
    "http://127.0.0.1:5173",

    # Vercel production
    "https://invitation-wedding-system.vercel.app",

    # Additional frontend URL from settings
    settings.frontend_url,
]

# Remove duplicates and empty values
ALLOWED_ORIGINS = list(
    dict.fromkeys(
        origin.rstrip("/")
        for origin in ALLOWED_ORIGINS
        if origin and origin.strip()
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,

    # Allow Vercel preview deployments
    allow_origin_regex=r"https://.*\.vercel\.app",

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# API ROUTERS
# ==========================================

app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(projects.router, prefix="/api")

app.include_router(wedding.router, prefix="/api")
app.include_router(guests.router, prefix="/api")
app.include_router(rsvp.router, prefix="/api")
app.include_router(gallery.router, prefix="/api")
app.include_router(admin.router, prefix="/api")


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
async def root():
    return {
        "message": "Khmer Wedding System API is running",
        "version": "1.0.0",
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
async def health():
    return {
        "status": "ok",
    }
