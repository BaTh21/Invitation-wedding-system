
from datetime import datetime, timedelta, timezone

from jose import jwt, JWTError
from pwdlib import PasswordHash

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.config import settings
from app.database import execute, rows_as_dicts


# =========================================================
# PASSWORD HASHING
# =========================================================

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    """
    Hash a plain-text password.
    """
    return password_hash.hash(password)


def verify_password(
    password: str,
    hashed: str,
) -> bool:
    """
    Verify a plain-text password against its hash.
    """
    try:
        return password_hash.verify(
            password,
            hashed,
        )
    except (TypeError, ValueError):
        return False


# =========================================================
# OAUTH2 CONFIGURATION
# =========================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/auth/login",
)


# =========================================================
# JWT TOKEN
# =========================================================

def create_access_token(user: dict) -> str:
    """
    Create JWT access token for authenticated user.
    """

    expires = datetime.now(timezone.utc) + timedelta(
        minutes=settings.access_token_expire_minutes
    )

    payload = {
        "sub": str(user["id"]),
        "role": user["role"],
        "exp": expires,
    }

    return jwt.encode(
        payload,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )


# =========================================================
# AUTHENTICATION ERROR
# =========================================================

def authentication_error():
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired login token",
        headers={
            "WWW-Authenticate": "Bearer",
        },
    )


# =========================================================
# GET CURRENT USER
# =========================================================

async def get_current_user(
    token: str = Depends(oauth2_scheme),
):
    """
    Decode JWT and retrieve current user from Turso.
    """

    error = authentication_error()

    # -----------------------------------------------------
    # Decode JWT
    # -----------------------------------------------------

    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[
                settings.jwt_algorithm,
            ],
        )

        subject = payload.get("sub")

        if not subject:
            raise error

        user_id = int(subject)

        if user_id <= 0:
            raise error

    except (JWTError, ValueError, TypeError):
        raise error

    # -----------------------------------------------------
    # Get user from database
    # -----------------------------------------------------

    result = await execute(
        """
        SELECT
            id,
            name,
            email,
            role
        FROM users
        WHERE id = ?
        LIMIT 1
        """,
        [user_id],
    )

    # IMPORTANT:
    # rows_as_dicts is async, so it must use await.
    users = rows_as_dicts(result)

    if not users:
        raise error

    user = users[0]

    if not user.get("role"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User role is not configured",
        )

    return user


# =========================================================
# REQUIRE ADMIN
# =========================================================

async def require_admin(
    user=Depends(get_current_user),
):
    """
    Allow administrator only.
    """

    role = str(
        user.get("role", "")
    ).strip().lower()

    if role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required",
        )

    return user


# =========================================================
# GET CURRENT ADMIN
# =========================================================

async def get_current_admin(
    user=Depends(get_current_user),
):
    """
    Allow only admin users to access admin project routes.
    """

    return await require_admin(user)


# =========================================================
# REQUIRE ADMIN OR EDITOR
# =========================================================

async def require_admin_or_editor(
    user=Depends(get_current_user),
):
    """
    Allow administrator and editor.
    """

    role = str(
        user.get("role", "")
    ).strip().lower()

    if role not in ("admin", "editor"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied",
        )

    return user

