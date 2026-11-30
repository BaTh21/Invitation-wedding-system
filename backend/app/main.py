from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db, execute, rows_as_dicts
from app.security import hash_password

from app.routers import (
    auth,
    wedding,
    guests,
    rsvp,
    gallery,
    admin
)


@asynccontextmanager
async def lifespan(app: FastAPI):

    await init_db()

    existing = rows_as_dicts(
        await execute(
            "SELECT id FROM users WHERE email = ?",
            [settings.admin_email.lower()]
        )
    )

    if not existing:

        await execute(
            """
            INSERT INTO users(name, email, password_hash, role)
            VALUES (?, ?, ?, 'admin')
            """,
            [
                settings.admin_name,
                settings.admin_email.lower(),
                hash_password(settings.admin_password)
            ]
        )

    yield


app = FastAPI(
    title="Khmer Wedding System API",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


app.include_router(auth.router, prefix="/api")
app.include_router(wedding.router, prefix="/api")
app.include_router(guests.router, prefix="/api")
app.include_router(rsvp.router, prefix="/api")
app.include_router(gallery.router, prefix="/api")
app.include_router(admin.router, prefix="/api")


@app.get("/")
async def root():
    return {
        "message": "Khmer Wedding System API is running"
    }


@app.get("/health")
async def health():
    return {"status": "ok"}