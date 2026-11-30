import secrets
import string

from fastapi import APIRouter, Depends, HTTPException

from app.schemas import GuestInput
from app.database import execute, rows_as_dicts
from app.security import require_admin

router = APIRouter(prefix="/guests", tags=["Guests"])


@router.get("")
async def list_guests(
    _=Depends(require_admin)
):

    result = await execute(
        "SELECT * FROM guests ORDER BY id DESC"
    )

    return rows_as_dicts(result)


@router.post("", status_code=201)
async def add_guest(
    data: GuestInput,
    _=Depends(require_admin)
):

    code = data.invitation_code or "".join(
        secrets.choice(string.ascii_uppercase + string.digits)
        for _ in range(8)
    )

    try:
        await execute(
            """
            INSERT INTO guests(
                name, phone, email, group_name, invitation_code
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            [
                data.name,
                data.phone,
                data.email,
                data.group_name,
                code
            ]
        )

    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Invitation code already exists"
        )

    return {
        "message": "Guest added",
        "invitation_code": code
    }


@router.delete("/{guest_id}")
async def delete_guest(
    guest_id: int,
    _=Depends(require_admin)
):

    await execute(
        "DELETE FROM guests WHERE id = ?",
        [guest_id]
    )

    return {"message": "Guest deleted"}