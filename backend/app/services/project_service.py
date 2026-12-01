
from app.database import execute, rows_as_dicts
from app.services.slug_service import generate_unique_slug


# =========================================================
# PROJECT FIELD CONFIGURATION
# =========================================================

PROJECT_FIELDS = {
    "groom_name",
    "bride_name",
    "wedding_date",
    "wedding_time",
    "venue",
    "address",
    "design",
    "status",
}

# These fields are stored in wedding_settings.
SETTING_FIELDS = {
    "map_url",
    "phone",
    "message",
    "cover_image",
    "music_url",
    "video_url",
}

VALID_STATUSES = {"draft", "published"}
VALID_DESIGNS = {"khmer", "luxury", "modern"}


# =========================================================
# HELPER FUNCTIONS
# =========================================================

def _get_value(data, key, default=None):
    """
    Read a value from either a dictionary or Pydantic model.
    """
    if isinstance(data, dict):
        return data.get(key, default)

    return getattr(data, key, default)


def _clean_text(value):
    """
    Convert None to empty string and strip whitespace.
    """
    if value is None:
        return ""

    return str(value).strip()


def _validate_project_values(design, status):
    if design not in VALID_DESIGNS:
        raise ValueError(
            "Invalid design. Use khmer, luxury, or modern."
        )

    if status not in VALID_STATUSES:
        raise ValueError(
            "Invalid status. Use draft or published."
        )


async def _get_settings(wedding_id):
    result = await execute(
        """
        SELECT *
        FROM wedding_settings
        WHERE wedding_id = ?
        LIMIT 1
        """,
        (wedding_id,),
    )

    rows = rows_as_dicts(result)

    return rows[0] if rows else {}


async def _get_gallery(wedding_id):
    result = await execute(
        """
        SELECT id, wedding_id, image_url, caption, sort_order
        FROM gallery
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        (wedding_id,),
    )

    return rows_as_dicts(result)


# =========================================================
# LIST ALL PROJECTS
# =========================================================

async def list_projects():
    result = await execute(
        """
        SELECT
            id,
            groom_name,
            bride_name,
            slug,
            wedding_date,
            wedding_time,
            venue,
            address,
            design,
            status,
            created_at
        FROM weddings
        ORDER BY id DESC
        """
    )

    return rows_as_dicts(result)


# =========================================================
# GET PROJECT BY ID
# Includes settings and gallery for Admin
# =========================================================

async def get_project_by_id(project_id):
    result = await execute(
        """
        SELECT *
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        (project_id,),
    )

    rows = rows_as_dicts(result)

    if not rows:
        return None

    project = rows[0]

    project["settings"] = await _get_settings(project_id)
    project["gallery"] = await _get_gallery(project_id)

    return project


# =========================================================
# GET PROJECT BY SLUG
# Used by PublicWedding.jsx
# =========================================================

async def get_project_by_slug(slug):
    result = await execute(
        """
        SELECT *
        FROM weddings
        WHERE slug = ?
        LIMIT 1
        """,
        (slug,),
    )

    rows = rows_as_dicts(result)

    if not rows:
        return None

    project = rows[0]
    wedding_id = project["id"]

    project["settings"] = await _get_settings(wedding_id)
    project["gallery"] = await _get_gallery(wedding_id)

    # Make settings available at the top level too.
    # This helps the frontend access project fields directly.
    settings = project["settings"]

    for field in SETTING_FIELDS:
        if field in settings:
            project[field] = settings[field]

    return project


# =========================================================
# CREATE PROJECT
# =========================================================

async def create_project(data):
    groom_name = _clean_text(
        _get_value(data, "groom_name")
    )

    bride_name = _clean_text(
        _get_value(data, "bride_name")
    )

    if not groom_name:
        raise ValueError("Groom name is required.")

    if not bride_name:
        raise ValueError("Bride name is required.")

    wedding_date = _get_value(data, "wedding_date")
    wedding_time = _get_value(data, "wedding_time")
    venue = _get_value(data, "venue")
    address = _get_value(data, "address")

    design = _get_value(data, "design", "khmer") or "khmer"
    status = _get_value(data, "status", "draft") or "draft"

    _validate_project_values(design, status)

    # Generate a unique invitation slug.
    slug = await generate_unique_slug(
        groom_name,
        bride_name,
    )

    # Insert main wedding project.
    await execute(
        """
        INSERT INTO weddings (
            groom_name,
            bride_name,
            slug,
            wedding_date,
            wedding_time,
            venue,
            address,
            design,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            groom_name,
            bride_name,
            slug,
            wedding_date,
            wedding_time,
            venue,
            address,
            design,
            status,
        ),
    )

    # Find newly created project ID.
    result = await execute(
        """
        SELECT id
        FROM weddings
        WHERE slug = ?
        LIMIT 1
        """,
        (slug,),
    )

    rows = rows_as_dicts(result)

    if not rows:
        raise RuntimeError(
            "Project was inserted but its ID could not be retrieved."
        )

    project_id = rows[0]["id"]

    # Read optional invitation settings.
    map_url = _get_value(data, "map_url", "") or ""
    phone = _get_value(data, "phone", "") or ""
    message = _get_value(data, "message", "") or ""
    cover_image = _get_value(data, "cover_image", "") or ""
    music_url = _get_value(data, "music_url", "") or ""
    video_url = _get_value(data, "video_url", "") or ""

    # Create settings record for this wedding.
    await execute(
        """
        INSERT INTO wedding_settings (
            wedding_id,
            map_url,
            phone,
            message,
            cover_image,
            music_url,
            video_url
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            project_id,
            map_url,
            phone,
            message,
            cover_image,
            music_url,
            video_url,
        ),
    )

    return await get_project_by_id(project_id)


# =========================================================
# UPDATE PROJECT
# =========================================================

async def update_project(project_id, data):
    existing = await get_project_by_id(project_id)

    if not existing:
        return None

    updates = {}

    # Collect fields supplied by the request.
    for field in PROJECT_FIELDS:
        value = _get_value(data, field)

        if value is not None:
            updates[field] = value

    setting_updates = {}

    for field in SETTING_FIELDS:
        value = _get_value(data, field)

        if value is not None:
            setting_updates[field] = value

    # Validate final project values.
    groom_name = _clean_text(
        updates.get("groom_name", existing.get("groom_name"))
    )

    bride_name = _clean_text(
        updates.get("bride_name", existing.get("bride_name"))
    )

    if not groom_name:
        raise ValueError("Groom name is required.")

    if not bride_name:
        raise ValueError("Bride name is required.")

    design = updates.get(
        "design",
        existing.get("design") or "khmer",
    )

    project_status = updates.get(
        "status",
        existing.get("status") or "draft",
    )

    _validate_project_values(design, project_status)

    updates["groom_name"] = groom_name
    updates["bride_name"] = bride_name

    # Regenerate slug if either name changes.
    names_changed = (
        groom_name != existing.get("groom_name")
        or bride_name != existing.get("bride_name")
    )

    if names_changed:
        updates["slug"] = await generate_unique_slug(
            groom_name,
            bride_name,
            exclude_project_id=project_id,
        )

    # Update main weddings table.
    if updates:
        allowed_fields = PROJECT_FIELDS | {"slug"}

        fields = [
            field
            for field in updates
            if field in allowed_fields
        ]

        if fields:
            set_clause = ", ".join(
                f"{field} = ?" for field in fields
            )

            values = [
                updates[field] for field in fields
            ]

            values.append(project_id)

            sql = f"""
                UPDATE weddings
                SET {set_clause}
                WHERE id = ?
            """

            await execute(sql, tuple(values))

    # Update settings table if settings were supplied.
    if setting_updates:
        current_settings = await _get_settings(project_id)

        if current_settings:
            fields = list(setting_updates.keys())

            set_clause = ", ".join(
                f"{field} = ?" for field in fields
            )

            values = [
                setting_updates[field] for field in fields
            ]

            values.append(project_id)

            sql = f"""
                UPDATE wedding_settings
                SET {set_clause}
                WHERE wedding_id = ?
            """

            await execute(sql, tuple(values))

        else:
            # Create a settings record if it does not exist.
            all_settings = {
                field: setting_updates.get(field, "")
                for field in SETTING_FIELDS
            }

            await execute(
                """
                INSERT INTO wedding_settings (
                    wedding_id,
                    map_url,
                    phone,
                    message,
                    cover_image,
                    music_url,
                    video_url
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    project_id,
                    all_settings["map_url"],
                    all_settings["phone"],
                    all_settings["message"],
                    all_settings["cover_image"],
                    all_settings["music_url"],
                    all_settings["video_url"],
                ),
            )

    return await get_project_by_id(project_id)


# =========================================================
# DELETE PROJECT
# Delete related project data first
# =========================================================

async def delete_project(project_id):
    project = await get_project_by_id(project_id)

    if not project:
        return False

    # Protect the original legacy wedding project.
    if project.get("slug") == "legacy-wedding":
        raise ValueError(
            "The legacy wedding project cannot be deleted."
        )

    # Delete related records belonging to this wedding.
    related_tables = [
        "rsvps",
        "guests",
        "wedding_events",
        "gallery",
    ]

    for table in related_tables:
        # Table names are fixed in this list, not supplied by users.
        await execute(
            f"DELETE FROM {table} WHERE wedding_id = ?",
            (project_id,),
        )

    await execute(
        """
        DELETE FROM wedding_settings
        WHERE wedding_id = ?
        """,
        (project_id,),
    )

    await execute(
        """
        DELETE FROM weddings
        WHERE id = ?
        """,
        (project_id,),
    )

    return True
