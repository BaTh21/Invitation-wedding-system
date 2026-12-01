
import re

from app.database import execute, rows_as_dicts
from app.services.slug_service import generate_unique_slug


# =========================================================
# PROJECT CONFIGURATION
# =========================================================

PROJECT_FIELDS = (
    "groom_name",
    "bride_name",
    "wedding_date",
    "wedding_time",
    "venue",
    "address",
    "design",
    "status",
)

SETTING_FIELDS = (
    "map_url",
    "phone",
    "message",
    "cover_image",
    "background_image",
    "background_color",
    "text_color",
    "accent_color",
    "border_color",
    "card_background_color",
    "overlay_color",
    "overlay_opacity",
    "background_position",
    "background_size",
    "music_url",
    "video_url",
)

VALID_STATUSES = {"draft", "published"}
VALID_DESIGNS = {"khmer", "luxury", "modern"}

DEFAULT_SETTINGS = {
    "map_url": "",
    "phone": "",
    "message": "",
    "cover_image": "",
    "background_image": "",
    "background_color": "#21121F",
    "text_color": "#F5F0E6",
    "accent_color": "#D4AF37",
    "border_color": "#C5A880",
    "card_background_color": "#392635",
    "overlay_color": "#190D18",
    "overlay_opacity": 0.55,
    "background_position": "center center",
    "background_size": "cover",
    "music_url": "",
    "video_url": "",
}

COLOR_FIELDS = (
    "background_color",
    "text_color",
    "accent_color",
    "border_color",
    "card_background_color",
    "overlay_color",
)

VALID_BACKGROUND_SIZES = {
    "cover",
    "contain",
    "auto",
}

VALID_BACKGROUND_POSITIONS = {
    "center center",
    "center top",
    "center bottom",
    "left center",
    "right center",
    "left top",
    "right top",
    "left bottom",
    "right bottom",
}

MAX_GALLERY_IMAGES = 20


# =========================================================
# GENERAL HELPERS
# =========================================================

def _get_value(data, key, default=None):
    if isinstance(data, dict):
        return data.get(key, default)

    return getattr(data, key, default)


def _clean_text(value):
    if value is None:
        return ""

    return str(value).strip()


def _validate_project_values(design, status):
    design = _clean_text(design).lower()
    status = _clean_text(status).lower()

    if design not in VALID_DESIGNS:
        raise ValueError(
            "Invalid design. Use khmer, luxury, or modern."
        )

    if status not in VALID_STATUSES:
        raise ValueError(
            "Invalid status. Use draft or published."
        )

    return design, status


# =========================================================
# DESIGN SETTINGS VALIDATION
# =========================================================

def _validate_color(value, field_name):
    if value is None or value == "":
        value = DEFAULT_SETTINGS[field_name]

    color = str(value).strip()

    if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
        raise ValueError(
            f"{field_name} must be a valid HEX color, e.g. #D4AF37."
        )

    return color.upper()


def _validate_opacity(value):
    if value is None or value == "":
        value = DEFAULT_SETTINGS["overlay_opacity"]

    try:
        opacity = float(value)
    except (TypeError, ValueError):
        raise ValueError(
            "Overlay opacity must be a number between 0 and 1."
        )

    if not 0 <= opacity <= 1:
        raise ValueError(
            "Overlay opacity must be between 0 and 1."
        )

    return opacity


def _validate_background_position(value):
    if value is None or value == "":
        value = DEFAULT_SETTINGS["background_position"]

    position = _clean_text(value)

    if position not in VALID_BACKGROUND_POSITIONS:
        raise ValueError(
            "Invalid background position."
        )

    return position


def _validate_background_size(value):
    if value is None or value == "":
        value = DEFAULT_SETTINGS["background_size"]

    size = _clean_text(value).lower()

    if size not in VALID_BACKGROUND_SIZES:
        raise ValueError(
            "Background size must be cover, contain, or auto."
        )

    return size


def _normalize_setting_value(field, value):
    if field in COLOR_FIELDS:
        return _validate_color(value, field)

    if field == "overlay_opacity":
        return _validate_opacity(value)

    if field == "background_position":
        return _validate_background_position(value)

    if field == "background_size":
        return _validate_background_size(value)

    return _clean_text(value)


def _prepare_settings(settings):
    cleaned = {}

    for field in SETTING_FIELDS:
        value = settings.get(
            field,
            DEFAULT_SETTINGS[field],
        )

        if value is None:
            value = DEFAULT_SETTINGS[field]

        cleaned[field] = _normalize_setting_value(
            field,
            value,
        )

    return cleaned


# =========================================================
# GALLERY HELPERS
# =========================================================

def _gallery_items(data):
    items = _get_value(data, "gallery", None)

    if items is None:
        return None

    if not isinstance(items, (list, tuple)):
        raise ValueError(
            "Gallery must be a list of images."
        )

    if len(items) > MAX_GALLERY_IMAGES:
        raise ValueError(
            f"A maximum of {MAX_GALLERY_IMAGES} gallery images is allowed."
        )

    cleaned = []

    for index, item in enumerate(items):
        image_url = _clean_text(
            _get_value(item, "image_url", "")
        )

        if not image_url:
            continue

        sort_order = _get_value(
            item,
            "sort_order",
            index,
        )

        try:
            sort_order = int(sort_order or 0)
        except (TypeError, ValueError):
            raise ValueError(
                "Gallery sort_order must be a valid integer."
            )

        cleaned.append({
            "image_url": image_url,
            "caption": _clean_text(
                _get_value(item, "caption", "")
            ),
            "sort_order": sort_order,
        })

    return cleaned


# =========================================================
# DATABASE HELPERS
# =========================================================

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
        SELECT
            id,
            wedding_id,
            image_url,
            caption,
            sort_order
        FROM gallery
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        (wedding_id,),
    )

    return rows_as_dicts(result)


def _attach_settings(project, settings):
    """
    Attach settings in both formats:

    project.settings.text_color
    project.text_color
    """

    normalized = {}

    for field in SETTING_FIELDS:
        value = settings.get(field)

        if value is None or value == "":
            value = DEFAULT_SETTINGS[field]

        normalized[field] = _normalize_setting_value(
            field,
            value,
        )

    project["settings"] = normalized
    project.update(normalized)

    return project


async def _insert_settings(wedding_id, settings):
    cleaned = _prepare_settings(settings)

    fields = [
        "wedding_id",
        *SETTING_FIELDS,
    ]

    values = [
        wedding_id,
        *[
            cleaned[field]
            for field in SETTING_FIELDS
        ],
    ]

    placeholders = ", ".join(
        ["?"] * len(fields)
    )

    await execute(
        f"""
        INSERT INTO wedding_settings (
            {", ".join(fields)}
        )
        VALUES ({placeholders})
        """,
        tuple(values),
    )


async def _save_gallery(wedding_id, gallery):
    await execute(
        """
        DELETE FROM gallery
        WHERE wedding_id = ?
        """,
        (wedding_id,),
    )

    for item in gallery:
        await execute(
            """
            INSERT INTO gallery (
                wedding_id,
                image_url,
                caption,
                sort_order
            )
            VALUES (?, ?, ?, ?)
            """,
            (
                wedding_id,
                item["image_url"],
                item["caption"],
                item["sort_order"],
            ),
        )


async def _update_settings(wedding_id, updates):
    current_settings = await _get_settings(wedding_id)

    fields = [
        field
        for field in SETTING_FIELDS
        if field in updates
    ]

    if not fields:
        return

    if not current_settings:
        all_settings = DEFAULT_SETTINGS.copy()
        all_settings.update(updates)

        await _insert_settings(
            wedding_id,
            all_settings,
        )

        return

    cleaned_values = {}

    for field in fields:
        cleaned_values[field] = _normalize_setting_value(
            field,
            updates[field],
        )

    set_clause = ", ".join(
        f"{field} = ?"
        for field in fields
    )

    values = [
        cleaned_values[field]
        for field in fields
    ]

    values.append(wedding_id)

    await execute(
        f"""
        UPDATE wedding_settings
        SET {set_clause},
            updated_at = CURRENT_TIMESTAMP
        WHERE wedding_id = ?
        """,
        tuple(values),
    )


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

    settings = await _get_settings(project_id)
    gallery = await _get_gallery(project_id)

    _attach_settings(
        project,
        settings,
    )

    project["gallery"] = gallery

    return project


# =========================================================
# GET PROJECT BY SLUG
# PUBLIC WEDDING INVITATION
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

    settings = await _get_settings(wedding_id)
    gallery = await _get_gallery(wedding_id)

    _attach_settings(
        project,
        settings,
    )

    project["gallery"] = gallery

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
        raise ValueError(
            "Groom name is required."
        )

    if not bride_name:
        raise ValueError(
            "Bride name is required."
        )

    wedding_date = _get_value(data, "wedding_date") or ""
    wedding_time = _get_value(data, "wedding_time") or ""
    venue = _get_value(data, "venue") or ""
    address = _get_value(data, "address") or ""

    design = _get_value(
        data,
        "design",
        "khmer",
    ) or "khmer"

    status = _get_value(
        data,
        "status",
        "draft",
    ) or "draft"

    design, status = _validate_project_values(
        design,
        status,
    )

    gallery = _gallery_items(data) or []

    settings_values = {
        field: _get_value(data, field)
        for field in SETTING_FIELDS
    }

    settings_values = _prepare_settings(
        settings_values
    )

    slug = await generate_unique_slug(
        groom_name,
        bride_name,
    )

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

    await _insert_settings(
        project_id,
        settings_values,
    )

    await _save_gallery(
        project_id,
        gallery,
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

    for field in PROJECT_FIELDS:
        value = _get_value(data, field)

        if value is not None:
            updates[field] = value

    setting_updates = {}

    for field in SETTING_FIELDS:
        value = _get_value(data, field)

        if value is not None:
            setting_updates[field] = value

    groom_name = _clean_text(
        updates.get(
            "groom_name",
            existing.get("groom_name"),
        )
    )

    bride_name = _clean_text(
        updates.get(
            "bride_name",
            existing.get("bride_name"),
        )
    )

    if not groom_name:
        raise ValueError(
            "Groom name is required."
        )

    if not bride_name:
        raise ValueError(
            "Bride name is required."
        )

    design = updates.get(
        "design",
        existing.get("design") or "khmer",
    )

    status = updates.get(
        "status",
        existing.get("status") or "draft",
    )

    design, status = _validate_project_values(
        design,
        status,
    )

    updates["groom_name"] = groom_name
    updates["bride_name"] = bride_name
    updates["design"] = design
    updates["status"] = status

    # Validate all supplied settings before database writes.
    for field in setting_updates:
        setting_updates[field] = _normalize_setting_value(
            field,
            setting_updates[field],
        )

    gallery = _gallery_items(data)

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

    fields = [
        field
        for field in PROJECT_FIELDS
        if field in updates
    ]

    if "slug" in updates:
        fields.append("slug")

    if fields:
        set_clause = ", ".join(
            f"{field} = ?"
            for field in fields
        )

        values = [
            updates[field]
            for field in fields
        ]

        values.append(project_id)

        await execute(
            f"""
            UPDATE weddings
            SET {set_clause}
            WHERE id = ?
            """,
            tuple(values),
        )

    if setting_updates:
        await _update_settings(
            project_id,
            setting_updates,
        )

    if gallery is not None:
        await _save_gallery(
            project_id,
            gallery,
        )

    return await get_project_by_id(project_id)


# =========================================================
# DELETE PROJECT
# =========================================================

async def delete_project(project_id):
    project = await get_project_by_id(project_id)

    if not project:
        return False

    if project.get("slug") == "legacy-wedding":
        raise ValueError(
            "The legacy wedding project cannot be deleted."
        )

    related_tables = (
        "rsvps",
        "guests",
        "wedding_events",
        "gallery",
    )

    for table in related_tables:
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
