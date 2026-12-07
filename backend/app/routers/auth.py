
from fastapi import APIRouter, HTTPException, Depends

from app.schemas import LoginInput, UserCreate
from app.database import execute, rows_as_dicts
from app.security import (
    verify_password,
    hash_password,
    create_access_token,
    get_current_user,
    require_admin,
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# =========================================================
# ADMIN LOGIN
# =========================================================

@router.post("/login")
async def login(data: LoginInput):

    result = await execute(
        """
        SELECT *
        FROM users
        WHERE email = ?
        """,
        [data.email.lower()],
    )

    # IMPORTANT: rows_as_dicts is async
    users = await rows_as_dicts(result)

    if not users:
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
        )

    user = users[0]

    if not verify_password(
        data.password,
        user["password_hash"],
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password",
        )

    return {
        "access_token": create_access_token(user),
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
        },
    }


# =========================================================
# CURRENT USER
# =========================================================

@router.get("/me")
async def me(
    user=Depends(get_current_user),
):
    return user


# =========================================================
# CREATE USER
# =========================================================

@router.post(
    "/users",
    status_code=201,
)
async def create_user(
    data: UserCreate,
    _=Depends(require_admin),
):

    if data.role not in ("admin", "editor"):
        raise HTTPException(
            status_code=400,
            detail="Role must be admin or editor",
        )

    # Check duplicate email first
    existing = await execute(
        """
        SELECT id
        FROM users
        WHERE email = ?
        """,
        [data.email.lower()],
    )

    existing_users = await rows_as_dicts(existing)

    if existing_users:
        raise HTTPException(
            status_code=409,
            detail="Email is already registered",
        )

    await execute(
        """
        INSERT INTO users (
            name,
            email,
            password_hash,
            role
        )
        VALUES (?, ?, ?, ?)
        """,
        [
            data.name,
            data.email.lower(),
            hash_password(data.password),
            data.role,
        ],
    )

    return {
        "message": "User created successfully",
    }
