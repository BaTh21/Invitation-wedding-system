
import secrets
import string

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from app.schemas import GuestInput
from app.database import execute, rows_as_dicts
from app.security import require_admin


router = APIRouter(
    prefix="/guests",
    tags=["Guests"],
)


# =========================================================
# INVITATION CODE GENERATOR
# =========================================================

def generate_invitation_code(length: int = 8) -> str:
    characters = string.ascii_uppercase + string.digits

    return "".join(
        secrets.choice(characters)
        for _ in range(length)
    )


async def create_unique_invitation_code(
    wedding_id: int,
    requested_code: str = None,
) -> str:
    """
    Invitation codes are globally unique across all projects.
    """

    if requested_code is not None:

        code = requested_code.strip().upper()

        if not code:
            raise HTTPException(
                status_code=400,
                detail="Invitation code cannot be empty",
            )

        result = await execute(
            """
            SELECT id
            FROM guests
            WHERE UPPER(invitation_code) = ?
            LIMIT 1
            """,
            [code],
        )

        if rows_as_dicts(result):
            raise HTTPException(
                status_code=409,
                detail="Invitation code already exists",
            )

        return code

    for _ in range(20):

        code = generate_invitation_code()

        result = await execute(
            """
            SELECT id
            FROM guests
            WHERE UPPER(invitation_code) = ?
            LIMIT 1
            """,
            [code],
        )

        if not rows_as_dicts(result):
            return code

    raise HTTPException(
        status_code=500,
        detail="Could not generate a unique invitation code",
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
            groom_name,
            bride_name,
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
# GUEST SELECT
# =========================================================

GUEST_SELECT = """
    SELECT
        id,
        wedding_id,
        name,
        phone,
        email,
        group_name,
        invitation_code,
        invitation_type,
        max_guests,
        invitation_title
    FROM guests
"""


# =========================================================
# LIST GUESTS
# =========================================================

@router.get("")
async def list_guests(
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        GUEST_SELECT
        + """
        WHERE wedding_id = ?
        ORDER BY id DESC
        """,
        [wedding_id],
    )

    return rows_as_dicts(result)


# =========================================================
# ADD GUEST / CREATE INVITATION
# =========================================================

@router.post("", status_code=201)
async def add_guest(
    data: GuestInput,
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    _=Depends(require_admin),
):

    project = await check_wedding_project(wedding_id)

    # -----------------------------------------------------
    # VALIDATE GUEST NAME
    # -----------------------------------------------------

    guest_name = (data.name or "").strip()

    if not guest_name:
        raise HTTPException(
            status_code=400,
            detail="Guest name is required",
        )

    # -----------------------------------------------------
    # VALIDATE INVITATION TYPE
    # -----------------------------------------------------

    if data.invitation_type not in (
        "individual",
        "family",
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid invitation type",
        )

    if (
        data.invitation_type == "individual"
        and data.max_guests != 1
    ):
        raise HTTPException(
            status_code=400,
            detail="Individual invitations must allow exactly 1 guest",
        )

    if not 1 <= data.max_guests <= 20:
        raise HTTPException(
            status_code=400,
            detail="Maximum guests must be between 1 and 20",
        )

    # -----------------------------------------------------
    # GENERATE INVITATION CODE
    # -----------------------------------------------------

    code = await create_unique_invitation_code(
        wedding_id=wedding_id,
        requested_code=data.invitation_code,
    )

    # -----------------------------------------------------
    # INSERT GUEST
    # -----------------------------------------------------

    try:

        await execute(
            """
            INSERT INTO guests (
                wedding_id,
                name,
                phone,
                email,
                group_name,
                invitation_code,
                invitation_type,
                max_guests,
                invitation_title
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                wedding_id,
                guest_name,
                data.phone,
                str(data.email) if data.email else None,
                data.group_name,
                code,
                data.invitation_type,
                data.max_guests,
                data.invitation_title,
            ],
        )

    except Exception as exc:

        print(
            "[GUEST CREATE ERROR]",
            repr(exc),
        )

        raise HTTPException(
            status_code=500,
            detail="Could not create invitation",
        ) from exc

    # -----------------------------------------------------
    # RETRIEVE CREATED GUEST
    # -----------------------------------------------------

    result = await execute(
        GUEST_SELECT
        + """
        WHERE wedding_id = ?
          AND invitation_code = ?
        LIMIT 1
        """,
        [
            wedding_id,
            code,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=500,
            detail="Invitation was created but could not be retrieved",
        )

    return {
        "message": "Invitation created successfully",
        "project": {
            "id": project["id"],
            "slug": project["slug"],
        },
        "guest": guests[0],
    }


# =========================================================
# GET SINGLE GUEST
# =========================================================

@router.get("/{guest_id}")
async def get_guest(
    guest_id: int,
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        GUEST_SELECT
        + """
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    guests = rows_as_dicts(result)

    if not guests:
        raise HTTPException(
            status_code=404,
            detail="Guest not found in this wedding project",
        )

    return guests[0]


# =========================================================
# DELETE GUEST
# =========================================================

@router.delete("/{guest_id}")
async def delete_guest(
    guest_id: int,
    wedding_id: int = Query(
        ...,
        ge=1,
    ),
    _=Depends(require_admin),
):

    await check_wedding_project(wedding_id)

    result = await execute(
        """
        SELECT id
        FROM guests
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    if not rows_as_dicts(result):
        raise HTTPException(
            status_code=404,
            detail="Guest not found in this wedding project",
        )

    # Preserve RSVP history, but remove its guest relation.
    await execute(
        """
        UPDATE rsvps
        SET guest_id = NULL
        WHERE guest_id = ?
          AND wedding_id = ?
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    await execute(
        """
        DELETE FROM guests
        WHERE id = ?
          AND wedding_id = ?
        """,
        [
            guest_id,
            wedding_id,
        ],
    )

    return {
        "message": "Guest deleted successfully",
        "guest_id": guest_id,
        "wedding_id": wedding_id,
    }
