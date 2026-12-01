
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.database import execute
from app.security import (
    get_current_user,
    verify_password,
    hash_password
)

router = APIRouter(
    prefix="/users",
    tags=["User Management"]
)


# ==========================================
# REQUEST SCHEMAS
# ==========================================

class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


# ==========================================
# GET CURRENT ADMIN PROFILE
# ==========================================

@router.get("/me")
async def get_my_profile(
    user=Depends(get_current_user)
):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }


# ==========================================
# UPDATE ADMIN PROFILE
# ==========================================

@router.put("/me")
async def update_my_profile(
    data: ProfileUpdate,
    user=Depends(get_current_user)
):
    await execute(
        """
        UPDATE users
        SET name = ?
        WHERE id = ?
        """,
        [
            data.name,
            user["id"]
        ]
    )

    return {
        "message": "Profile updated successfully",
        "name": data.name
    }


# ==========================================
# CHANGE ADMIN PASSWORD
# ==========================================

@router.put("/me/password")
async def change_password(
    data: PasswordChange,
    user=Depends(get_current_user)
):
    result = await execute(
        """
        SELECT password_hash
        FROM users
        WHERE id = ?
        """,
        [user["id"]]
    )

    rows = [
        dict(zip(result.columns, row))
        for row in result.rows
    ]

    if not rows:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    old_hash = rows[0]["password_hash"]

    if not verify_password(
        data.current_password,
        old_hash
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different"
        )

    new_hash = hash_password(data.new_password)

    await execute(
        """
        UPDATE users
        SET password_hash = ?
        WHERE id = ?
        """,
        [
            new_hash,
            user["id"]
        ]
    )

    return {
        "message": "Password changed successfully. Please log in again."
    }
