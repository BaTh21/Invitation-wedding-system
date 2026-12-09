
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings

from app.database import (
    connect_database,
    close_database,
    init_db,
    execute,
    rows_as_dicts,
)

from app.security import hash_password

from app.routers import (
    auth,
    users,
    wedding,
    guests,
    rsvp,
    gallery,
    admin,
    projects,
    project_images,
)


# =========================================================
# APPLICATION LIFESPAN
# =========================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    print("[STARTUP] Initializing Khmer Wedding API...")

    try:

        # -------------------------------------------------
        # 1. CONNECT TO TURSO DATABASE
        # -------------------------------------------------

        print("[STARTUP] Connecting to Turso database...")

        await connect_database()

        print("[STARTUP] Turso database connected successfully.")

        # -------------------------------------------------
        # 2. INITIALIZE DATABASE AND RUN MIGRATIONS
        # -------------------------------------------------

        print("[STARTUP] Initializing database...")

        await init_db()

        print("[STARTUP] Database initialized successfully.")

        # -------------------------------------------------
        # 3. VALIDATE ADMIN ENVIRONMENT SETTINGS
        # -------------------------------------------------

        admin_email = (
            settings.admin_email or ""
        ).lower().strip()

        if not admin_email:

            raise RuntimeError(
                "ADMIN_EMAIL is missing in environment settings."
            )

        if not settings.admin_password:

            raise RuntimeError(
                "ADMIN_PASSWORD is missing in environment settings."
            )

        # -------------------------------------------------
        # 4. CHECK EXISTING ADMIN
        # -------------------------------------------------

        print("[STARTUP] Checking Super Admin...")

        result = await execute(
            """
            SELECT id
            FROM users
            WHERE email = ?
            LIMIT 1
            """,
            [admin_email],
        )

        existing_admin = rows_as_dicts(result)

        # -------------------------------------------------
        # 5. CREATE DEFAULT ADMIN IF MISSING
        # -------------------------------------------------

        if not existing_admin:

            print("[STARTUP] Creating Default Super Admin...")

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

        # -------------------------------------------------
        # 6. APPLICATION READY
        # -------------------------------------------------

        print("[STARTUP] Khmer Wedding API is ready.")

        # Application starts accepting requests here.
        yield

    except Exception as exc:

        print(
            "[STARTUP ERROR]",
            repr(exc),
        )

        raise

    finally:

        # -------------------------------------------------
        # 7. CLOSE DATABASE CLIENT
        # -------------------------------------------------

        print("[SHUTDOWN] Closing Turso database connection...")

        try:

            await close_database()

            print("[SHUTDOWN] Turso database connection closed.")

        except Exception as exc:

            print(
                "[SHUTDOWN ERROR] Database close failed:",
                repr(exc),
            )

        print("[SHUTDOWN] Khmer Wedding API stopped.")


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="Khmer Wedding System API",
    description=(
        "Khmer Wedding Multi-Project Management System "
        "with Invitation Builder, Guests and RSVP."
    ),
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
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Authorization",
        "Content-Type",
        "Accept",
    ],
)


# =========================================================
# REGISTER API ROUTERS
# =========================================================

API_PREFIX = "/api"

app.include_router(
    auth.router,
    prefix=API_PREFIX,
)

app.include_router(
    users.router,
    prefix=API_PREFIX,
)

app.include_router(
    projects.router,
    prefix=API_PREFIX,
)

app.include_router(
    wedding.router,
    prefix=API_PREFIX,
)

app.include_router(
    guests.router,
    prefix=API_PREFIX,
)

app.include_router(
    rsvp.router,
    prefix=API_PREFIX,
)

app.include_router(
    gallery.router,
    prefix=API_PREFIX,
)

app.include_router(
    admin.router,
    prefix=API_PREFIX,
)

app.include_router(
    project_images.router,
    prefix=API_PREFIX,
)


# =========================================================
# ROOT ENDPOINT
# =========================================================

@app.get("/")
async def root():

    return {
        "success": True,
        "message": "Khmer Wedding System API is running",
        "version": app.version,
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
        "service": "Khmer Wedding API",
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
