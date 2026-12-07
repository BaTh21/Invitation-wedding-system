
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from app.schemas import RSVPInput
from app.database import execute, rows_as_dicts
from app.security import require_admin


router = APIRouter(
    prefix="/rsvp",
    tags=["RSVP"],
)


# =========================================================
# CHECK WEDDING PROJECT
# =========================================================

async def check_wedding_project(wedding_id: int):

    result = await execute(
        """
        SELECT
            id,
            slug,
            status
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [wedding_id],
    )

    projects = rows_as_dicts(result)

    if not projects:
        raise HTTPException(
            status_code=404,
            detail="Wedding project not found",
        )

    return projects[0]


# =========================================================
# VALIDATE PUBLIC PROJECT
# =========================================================

async def check_published_project(wedding_id: int):

    project = await check_wedding_project(wedding_id)

    if str(project.get("status") or "").lower() != "published":
        raise HTTPException(
            status_code=404,
            detail="Wedding invitation is not available",
        )

    return project


# =========================================================
# SUBMIT PUBLIC RSVP
# =========================================================

@router.post("", status_code=201)
async def submit_rsvp(
    data: RSVPInput,
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
):

    # -----------------------------------------------------
    # 1. CHECK PUBLISHED PROJECT
    # -----------------------------------------------------

    await check_published_project(wedding_id)

    # -----------------------------------------------------
    # 2. VALIDATE INVITATION CODE
    # -----------------------------------------------------

    invitation_code = (
        data.invitation_code.strip().upper()
        if data.invitation_code
        else ""
    )

    if not invitation_code:
        raise HTTPException(
            status_code=400,
            detail="Invitation code is required",
        )

    result = await execute(
        """
        SELECT
            id,
            wedding_id,
            name,
            phone,
            invitation_type,
            max_guests,
            invitation_title
        FROM guests
        WHERE wedding_id = ?
          AND UPPER(invitation_code) = ?
        LIMIT 1
        """,
        [
            wedding_id,
            invitation_code,
        ],
    )

    invitations = rows_as_dicts(result)

    if not invitations:
        raise HTTPException(
            status_code=404,
            detail="Invalid invitation code",
        )

    invitation = invitations[0]

    guest_id = invitation["id"]

    # -----------------------------------------------------
    # 3. VALIDATE ATTENDANCE
    # -----------------------------------------------------

    attendance = str(
        data.attendance or ""
    ).strip().lower()

    if attendance not in (
        "yes",
        "no",
        "maybe",
    ):
        raise HTTPException(
            status_code=400,
            detail="Attendance must be yes, no, or maybe",
        )

    # -----------------------------------------------------
    # 4. VALIDATE GUEST COUNT
    # -----------------------------------------------------

    max_guests = int(
        invitation.get("max_guests") or 1
    )

    guests_count = int(data.guests_count)

    if guests_count < 1:
        raise HTTPException(
            status_code=400,
            detail="Guest count must be at least 1",
        )

    if guests_count > max_guests:
        raise HTTPException(
            status_code=400,
            detail=(
                f"This invitation allows a maximum of "
                f"{max_guests} guests"
            ),
        )

    # -----------------------------------------------------
    # 5. USE INVITATION OWNER INFORMATION
    # -----------------------------------------------------

    guest_name = invitation.get("name") or ""

    phone = (
        data.phone.strip()
        if data.phone and data.phone.strip()
        else invitation.get("phone")
    )

    message = (
        data.message.strip()
        if data.message
        else ""
    )

    # -----------------------------------------------------
    # 6. CHECK EXISTING RSVP
    # -----------------------------------------------------

    existing_result = await execute(
        """
        SELECT id
        FROM rsvps
        WHERE wedding_id = ?
          AND guest_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        [
            wedding_id,
            guest_id,
        ],
    )

    existing_rsvps = rows_as_dicts(
        existing_result
    )

    # -----------------------------------------------------
    # 7. UPDATE OR CREATE RSVP
    # -----------------------------------------------------

    try:

        if existing_rsvps:

            # Update the most recent RSVP for this invitation.
            rsvp_id = existing_rsvps[0]["id"]

            await execute(
                """
                UPDATE rsvps
                SET
                    guest_name = ?,
                    phone = ?,
                    attendance = ?,
                    guests_count = ?,
                    message = ?
                WHERE id = ?
                  AND wedding_id = ?
                  AND guest_id = ?
                """,
                [
                    guest_name,
                    phone,
                    attendance,
                    guests_count,
                    message,
                    rsvp_id,
                    wedding_id,
                    guest_id,
                ],
            )

            action = "updated"

        else:

            await execute(
                """
                INSERT INTO rsvps (
                    wedding_id,
                    guest_id,
                    guest_name,
                    phone,
                    attendance,
                    guests_count,
                    message
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                [
                    wedding_id,
                    guest_id,
                    guest_name,
                    phone,
                    attendance,
                    guests_count,
                    message,
                ],
            )

            action = "created"

    except Exception as exc:

        print(
            "[RSVP SAVE ERROR]",
            repr(exc),
        )

        raise HTTPException(
            status_code=500,
            detail="Could not save RSVP",
        ) from exc

    return {
        "message": "Your response has been received. Thank you!",
        "action": action,
        "wedding_id": wedding_id,
        "guest_id": guest_id,
        "guest_name": guest_name,
        "attendance": attendance,
        "guests_count": guests_count,
    }


# =========================================================
# LIST RSVP - ADMIN ONLY
# =========================================================

@router.get("")
async def list_rsvps(
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        """
        SELECT
            id,
            wedding_id,
            guest_id,
            guest_name,
            phone,
            attendance,
            guests_count,
            message
        FROM rsvps
        WHERE wedding_id = ?
        ORDER BY id DESC
        """,
        [wedding_id],
    )

    return rows_as_dicts(result)


# =========================================================
# RSVP SUMMARY - ADMIN ONLY
# =========================================================

@router.get("/stats")
async def rsvp_stats(
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        """
        SELECT
            COUNT(*) AS total_responses,

            SUM(
                CASE
                    WHEN attendance = 'yes'
                    THEN 1
                    ELSE 0
                END
            ) AS attending,

            SUM(
                CASE
                    WHEN attendance = 'no'
                    THEN 1
                    ELSE 0
                END
            ) AS not_attending,

            SUM(
                CASE
                    WHEN attendance = 'maybe'
                    THEN 1
                    ELSE 0
                END
            ) AS maybe,

            SUM(
                CASE
                    WHEN attendance = 'yes'
                    THEN guests_count
                    ELSE 0
                END
            ) AS total_attending_guests

        FROM rsvps
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    stats = rows_as_dicts(result)

    if not stats:
        return {
            "total_responses": 0,
            "attending": 0,
            "not_attending": 0,
            "maybe": 0,
            "total_attending_guests": 0,
        }

    row = stats[0]

    return {
        "total_responses": row.get("total_responses") or 0,
        "attending": row.get("attending") or 0,
        "not_attending": row.get("not_attending") or 0,
        "maybe": row.get("maybe") or 0,
        "total_attending_guests": (
            row.get("total_attending_guests") or 0
        ),
    }
