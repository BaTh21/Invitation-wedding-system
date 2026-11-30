from fastapi import APIRouter, Depends

from app.schemas import WeddingSettingsInput, EventInput
from app.database import execute, rows_as_dicts
from app.security import require_admin

router = APIRouter(prefix="/wedding", tags=["Wedding"])


@router.get("/settings")
async def get_settings():

    result = await execute(
        "SELECT * FROM wedding_settings WHERE id = 1"
    )

    rows = rows_as_dicts(result)

    return rows[0] if rows else {}


@router.put("/settings")
async def update_settings(
    data: WeddingSettingsInput,
    _=Depends(require_admin)
):

    fields = list(data.model_dump().keys())
    values = list(data.model_dump().values())

    assignments = ", ".join(
        f"{field} = ?" for field in fields
    )

    await execute(
        f"""
        UPDATE wedding_settings
        SET {assignments},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
        """,
        values
    )

    return {"message": "Wedding details updated"}


@router.get("/events")
async def get_events():

    result = await execute(
        """
        SELECT * FROM wedding_events
        ORDER BY sort_order, id
        """
    )

    return rows_as_dicts(result)


@router.post("/events", status_code=201)
async def create_event(
    data: EventInput,
    _=Depends(require_admin)
):

    await execute(
        """
        INSERT INTO wedding_events(
            title, event_date, event_time,
            location, description, sort_order
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        list(data.model_dump().values())
    )

    return {"message": "Event created"}


@router.delete("/events/{event_id}")
async def delete_event(
    event_id: int,
    _=Depends(require_admin)
):

    await execute(
        "DELETE FROM wedding_events WHERE id = ?",
        [event_id]
    )

    return {"message": "Event deleted"}