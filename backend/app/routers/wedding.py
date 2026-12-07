
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from app.schemas import (
    WeddingSettingsInput,
    EventInput,
)

from app.database import (
    execute,
    rows_as_dicts,
)

from app.security import require_admin


router = APIRouter(
    prefix="/wedding",
    tags=["Wedding"],
)


# =========================================================
# FIELD GROUPS
# =========================================================

# These fields belong to the weddings table.
PROJECT_FIELDS = {
    "groom_name",
    "bride_name",
    "wedding_date",
    "wedding_time",
    "venue",
    "address",
}


# These fields belong to wedding_settings table.
SETTING_FIELDS = {
    "groom_father_name",
    "groom_mother_name",
    "bride_father_name",
    "bride_mother_name",

    "map_url",
    "phone",
    "message",

    "cover_image",
    "background_image",

    "background_color",
    "primary_color",
    "secondary_color",
    "text_color",
    "accent_color",
    "border_color",
    "card_background_color",

    "font_family",

    "overlay_color",
    "overlay_opacity",

    "background_position",
    "background_size",

    "music_url",
    "video_url",
    "video_opacity",

    "flower_animation",
    "flower_color",
    "flower_density",
}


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
            wedding_date,
            wedding_time,
            venue,
            address,
            design,
            status
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [wedding_id],
    )

    projects = await rows_as_dicts(result)

    if not projects:

        raise HTTPException(
            status_code=404,
            detail="Wedding project not found",
        )

    return projects[0]


# =========================================================
# GET WEDDING SETTINGS
# GET /api/wedding/settings?wedding_id=1
# ADMIN ONLY
# =========================================================

@router.get("/settings")
async def get_settings(
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    admin=Depends(require_admin),
):

    project = await check_wedding_project(
        wedding_id,
    )

    result = await execute(
        """
        SELECT *
        FROM wedding_settings
        WHERE wedding_id = ?
        ORDER BY id ASC
        LIMIT 1
        """,
        [wedding_id],
    )

    rows = await rows_as_dicts(result)

    settings = rows[0] if rows else {}

    # Merge project information and settings.
    response = {
        **project,
        **settings,
    }

    # Wedding project fields must always
    # come from the weddings table.
    for field in PROJECT_FIELDS:

        response[field] = project.get(field)

    response["wedding_id"] = wedding_id

    return response


# =========================================================
# UPDATE WEDDING SETTINGS
# PUT /api/wedding/settings?wedding_id=1
# ADMIN ONLY
# =========================================================

@router.put("/settings")
async def update_settings(
    data: WeddingSettingsInput,
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    admin=Depends(require_admin),
):

    await check_wedding_project(
        wedding_id,
    )

    settings_data = data.model_dump(
        exclude_unset=True,
    )

    if not settings_data:

        return {
            "success": True,
            "message": "No wedding settings changes provided",
            "wedding_id": wedding_id,
        }

    # -----------------------------------------------------
    # SEPARATE FIELDS BY DATABASE TABLE
    # -----------------------------------------------------

    project_data = {
        key: value
        for key, value in settings_data.items()
        if key in PROJECT_FIELDS
    }

    wedding_settings_data = {
        key: value
        for key, value in settings_data.items()
        if key in SETTING_FIELDS
    }

    # -----------------------------------------------------
    # UPDATE WEDDINGS TABLE
    # -----------------------------------------------------

    if project_data:

        fields = list(project_data.keys())

        assignments = ", ".join(
            f"{field} = ?"
            for field in fields
        )

        values = [
            project_data[field]
            for field in fields
        ]

        await execute(
            f"""
            UPDATE weddings
            SET {assignments}
            WHERE id = ?
            """,
            values + [wedding_id],
        )

    # -----------------------------------------------------
    # UPDATE OR INSERT WEDDING SETTINGS
    # -----------------------------------------------------

    if wedding_settings_data:

        fields = list(
            wedding_settings_data.keys()
        )

        values = [
            wedding_settings_data[field]
            for field in fields
        ]

        result = await execute(
            """
            SELECT id
            FROM wedding_settings
            WHERE wedding_id = ?
            ORDER BY id ASC
            LIMIT 1
            """,
            [wedding_id],
        )

        existing = await rows_as_dicts(result)

        if existing:

            assignments = ", ".join(
                f"{field} = ?"
                for field in fields
            )

            await execute(
                f"""
                UPDATE wedding_settings
                SET
                    {assignments},
                    updated_at = CURRENT_TIMESTAMP
                WHERE wedding_id = ?
                """,
                values + [wedding_id],
            )

        else:

            columns = [
                "wedding_id",
                *fields,
                "updated_at",
            ]

            placeholders = ", ".join(
                ["?"] * (len(fields) + 1)
                + ["CURRENT_TIMESTAMP"]
            )

            column_sql = ", ".join(
                columns
            )

            await execute(
                f"""
                INSERT INTO wedding_settings (
                    {column_sql}
                )
                VALUES (
                    {placeholders}
                )
                """,
                [wedding_id] + values,
            )

    return {
        "success": True,
        "message": "Wedding details updated successfully",
        "wedding_id": wedding_id,
    }


# =========================================================
# GET WEDDING EVENTS
# GET /api/wedding/events?wedding_id=1
# ADMIN ONLY
# =========================================================

@router.get("/events")
async def get_events(
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    admin=Depends(require_admin),
):

    await check_wedding_project(
        wedding_id,
    )

    result = await execute(
        """
        SELECT
            id,
            wedding_id,
            title,
            event_date,
            event_time,
            event_time AS time,
            location,
            description,
            session,
            sort_order
        FROM wedding_events
        WHERE wedding_id = ?
        ORDER BY
            CASE
                WHEN session = 'morning' THEN 0
                WHEN session = 'evening' THEN 1
                ELSE 2
            END,
            sort_order ASC,
            id ASC
        """,
        [wedding_id],
    )

    return await rows_as_dicts(result)


# =========================================================
# CREATE WEDDING EVENT
# POST /api/wedding/events?wedding_id=1
# ADMIN ONLY
# =========================================================

@router.post(
    "/events",
    status_code=201,
)
async def create_event(
    data: EventInput,
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    admin=Depends(require_admin),
):

    await check_wedding_project(
        wedding_id,
    )

    # -----------------------------------------------------
    # VALIDATE EVENT TITLE
    # -----------------------------------------------------

    title = (
        data.title or ""
    ).strip()

    if not title:

        raise HTTPException(
            status_code=400,
            detail="Event title is required",
        )

    # -----------------------------------------------------
    # VALIDATE SESSION
    # -----------------------------------------------------

    session = str(
        data.session or ""
    ).strip().lower()

    if session not in (
        "morning",
        "evening",
    ):

        raise HTTPException(
            status_code=400,
            detail="Session must be morning or evening",
        )

    # -----------------------------------------------------
    # INSERT EVENT
    # -----------------------------------------------------

    await execute(
        """
        INSERT INTO wedding_events (
            wedding_id,
            title,
            event_date,
            event_time,
            location,
            description,
            session,
            sort_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            wedding_id,
            title,
            data.event_date,
            data.event_time,
            data.location,
            data.description,
            session,
            data.sort_order,
        ],
    )

    return {
        "success": True,
        "message": "Wedding event created successfully",
        "wedding_id": wedding_id,
        "title": title,
        "session": session,
    }


# =========================================================
# DELETE WEDDING EVENT
# DELETE /api/wedding/events/{event_id}?wedding_id=1
# ADMIN ONLY
# =========================================================

@router.delete("/events/{event_id}")
async def delete_event(
    event_id: int,
    wedding_id: int = Query(
        ...,
        ge=1,
        description="Wedding project ID",
    ),
    admin=Depends(require_admin),
):

    await check_wedding_project(
        wedding_id,
    )

    result = await execute(
        """
        SELECT id
        FROM wedding_events
        WHERE id = ?
          AND wedding_id = ?
        LIMIT 1
        """,
        [
            event_id,
            wedding_id,
        ],
    )

    events = await rows_as_dicts(result)

    if not events:

        raise HTTPException(
            status_code=404,
            detail="Event not found in this wedding project",
        )

    await execute(
        """
        DELETE FROM wedding_events
        WHERE id = ?
          AND wedding_id = ?
        """,
        [
            event_id,
            wedding_id,
        ],
    )

    return {
        "success": True,
        "message": "Wedding event deleted successfully",
        "event_id": event_id,
        "wedding_id": wedding_id,
    }
