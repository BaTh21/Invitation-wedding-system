from fastapi import APIRouter, Depends, HTTPException

from app.schemas import RSVPInput
from app.database import execute, rows_as_dicts
from app.security import require_admin

router = APIRouter(prefix="/rsvp", tags=["RSVP"])


@router.post("", status_code=201)
async def submit_rsvp(data: RSVPInput):

    if data.attendance not in ("yes", "no"):
        raise HTTPException(
            status_code=400,
            detail="Attendance must be yes or no"
        )

    await execute(
        """
        INSERT INTO rsvps(
            guest_name,
            phone,
            attendance,
            guests_count,
            message
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        [
            data.guest_name,
            data.phone,
            data.attendance,
            data.guests_count,
            data.message
        ]
    )

    return {
        "message": "Your response has been received. Thank you!"
    }


@router.get("")
async def list_rsvps(
    _=Depends(require_admin)
):

    result = await execute(
        "SELECT * FROM rsvps ORDER BY id DESC"
    )

    return rows_as_dicts(result)