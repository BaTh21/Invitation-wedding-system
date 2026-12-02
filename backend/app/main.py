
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


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("[STARTUP] Initializing database...")

    # 1. Create base database tables.
    await init_db()

    # 2. Add missing columns and indexes.
    await run_migrations()

    print("[STARTUP] Database initialization completed.")

    # 3. Create default Super Admin if it does not exist.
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


app = FastAPI(
    title="Khmer Wedding System API",
    description="Khmer Wedding Multi-Project Management System",
    version="1.0.0",
    lifespan=lifespan,
)


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173","https://invitation-wedding-bswv.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API Routers
app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(projects.router, prefix="/api")

app.include_router(wedding.router, prefix="/api")
app.include_router(guests.router, prefix="/api")
app.include_router(rsvp.router, prefix="/api")
app.include_router(gallery.router, prefix="/api")
app.include_router(admin.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "message": "Khmer Wedding System API is running",
        "version": "1.0.0",
    }


@app.get("/health")
async def health():
    return {
        "status": "ok",
    }
