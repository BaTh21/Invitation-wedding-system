
import re
from typing import Any, Dict, List, Optional

from app.database import execute, rows_as_dicts


# =========================================================
# PROJECT FIELDS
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


# =========================================================
# PROJECT SETTINGS FIELDS
# =========================================================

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
    "video_opacity",
    "flower_animation",
    "flower_color",
    "flower_density",
)


# =========================================================
# DEFAULT SETTINGS
# =========================================================

DEFAULT_SETTINGS = {
    "map_url": "",
    "phone": "",
    "message": "",
    "cover_image": "",
    "background_image": "",

    "background_color": "#190D18",
    "text_color": "#FFF4EA",
    "accent_color": "#E8B86D",
    "border_color": "#D8A6A1",
    "card_background_color": "#38202F",
    "overlay_color": "#160B14",
    "overlay_opacity": 0.48,

    "background_position": "center",
    "background_size": "cover",

    "music_url": "",
    "video_url": "",
    "video_opacity": 0.2,

    "flower_animation": True,
    "flower_color": "#E8A0B0",
    "flower_density": 7,
}


COLOR_FIELDS = {
    "background_color",
    "text_color",
    "accent_color",
    "border_color",
    "card_background_color",
    "overlay_color",
    "flower_color",
}

BOOLEAN_FIELDS = {
    "flower_animation",
}

INTEGER_FIELDS = {
    "flower_density",
}

OPACITY_FIELDS = {
    "overlay_opacity",
    "video_opacity",
}


# =========================================================
# BASIC HELPERS
# =========================================================

def _get_value(data: Any, key: str, default: Any = None) -> Any:
    if isinstance(data, dict):
        return data.get(key, default)

    return getattr(data, key, default)


def _model_to_dict(data: Any) -> Dict[str, Any]:
    if isinstance(data, dict):
        return dict(data)

    if hasattr(data, "model_dump"):
        return data.model_dump()

    if hasattr(data, "dict"):
        return data.dict()

    raise TypeError("Project data must be a dictionary or Pydantic model.")


def _clean_text(value: Any) -> str:
    if value is None:
        return ""

    return str(value).strip()


# =========================================================
# VALIDATION
# =========================================================

def _validate_color(value: Any, field_name: str) -> str:
    color = _clean_text(value)

    if not color:
        return DEFAULT_SETTINGS[field_name]

    if not re.fullmatch(r"#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})", color):
        raise ValueError(f"{field_name} must be a valid HEX color.")

    return color.upper()


def _validate_opacity(value: Any, field_name: str) -> float:
    if value is None or value == "":
        return float(DEFAULT_SETTINGS[field_name])

    try:
        opacity = float(value)
    except (TypeError, ValueError):
        raise ValueError(
            f"{field_name} must be a number between 0 and 1."
        )

    if not 0 <= opacity <= 1:
        raise ValueError(f"{field_name} must be between 0 and 1.")

    return opacity


def _validate_boolean(value: Any, field_name: str) -> bool:
    if value is None or value == "":
        return bool(DEFAULT_SETTINGS[field_name])

    if isinstance(value, bool):
        return value

    if isinstance(value, int) and value in (0, 1):
        return bool(value)

    normalized = str(value).strip().lower()

    if normalized in ("true", "1", "yes", "on"):
        return True

    if normalized in ("false", "0", "no", "off"):
        return False

    raise ValueError(f"{field_name} must be true or false.")


def _validate_integer(value: Any, field_name: str) -> int:
    if value is None or value == "":
        return int(DEFAULT_SETTINGS[field_name])

    try:
        number = int(value)
    except (TypeError, ValueError):
        raise ValueError(f"{field_name} must be an integer.")

    if field_name == "flower_density" and not 0 <= number <= 20:
        raise ValueError("flower_density must be between 0 and 20.")

    return number


def _normalize_setting_value(field_name: str, value: Any) -> Any:
    if field_name in COLOR_FIELDS:
        return _validate_color(value, field_name)

    if field_name in OPACITY_FIELDS:
        return _validate_opacity(value, field_name)

    if field_name in BOOLEAN_FIELDS:
        return _validate_boolean(value, field_name)

    if field_name in INTEGER_FIELDS:
        return _validate_integer(value, field_name)

    if field_name in ("background_position", "background_size"):
        return _clean_text(value) or DEFAULT_SETTINGS[field_name]

    return _clean_text(value)


def _validate_project_values(data: Dict[str, Any]) -> Dict[str, Any]:
    result = {}

    for field in PROJECT_FIELDS:
        if field not in data:
            continue

        value = data[field]

        if field in ("groom_name", "bride_name"):
            value = _clean_text(value)

            if not value:
                raise ValueError(f"{field} is required.")

        elif field == "design":
            value = "floral3d"

        elif field == "status":
            value = _clean_text(value).lower()

            if value not in ("draft", "published"):
                raise ValueError(
                    "status must be either draft or published."
                )

        else:
            value = _clean_text(value)

        result[field] = value

    result["design"] = "floral3d"

    return result


# =========================================================
# SLUG GENERATOR
# =========================================================

async def _generate_unique_slug(
    groom_name: str,
    bride_name: str,
) -> str:

    raw_name = f"{groom_name}-{bride_name}".lower()

    slug = re.sub(r"[^a-z0-9]+", "-", raw_name).strip("-")

    if not slug:
        slug = "wedding"

    base_slug = slug
    counter = 1

    while True:
        result = await execute(
            """
            SELECT id
            FROM weddings
            WHERE slug = ?
            LIMIT 1
            """,
            (slug,),
        )

        if not rows_as_dicts(result):
            return slug

        counter += 1
        slug = f"{base_slug}-{counter}"


# =========================================================
# SETTINGS HELPERS
# =========================================================

def _prepare_settings(data: Any) -> Dict[str, Any]:
    settings = {}

    for field in SETTING_FIELDS:
        value = _get_value(data, field, DEFAULT_SETTINGS[field])

        if value is None:
            value = DEFAULT_SETTINGS[field]

        settings[field] = _normalize_setting_value(field, value)

    return settings


def _normalize_settings_row(row: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    normalized = dict(DEFAULT_SETTINGS)

    if not row:
        return normalized

    for field in SETTING_FIELDS:
        value = row.get(field, DEFAULT_SETTINGS[field])

        if value is None:
            value = DEFAULT_SETTINGS[field]

        try:
            normalized[field] = _normalize_setting_value(field, value)
        except (ValueError, TypeError):
            normalized[field] = DEFAULT_SETTINGS[field]

    return normalized


async def _get_settings(wedding_id: int) -> Dict[str, Any]:
    result = await execute(
        """
        SELECT *
        FROM wedding_settings
        WHERE wedding_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        (wedding_id,),
    )

    rows = rows_as_dicts(result)

    return _normalize_settings_row(rows[0] if rows else None)


async def _insert_settings(
    wedding_id: int,
    settings: Dict[str, Any],
) -> None:

    fields = ["wedding_id", *SETTING_FIELDS]

    values = [
        wedding_id,
        *[settings[field] for field in SETTING_FIELDS],
    ]

    placeholders = ", ".join(["?"] * len(fields))
    columns = ", ".join(fields)

    await execute(
        f"""
        INSERT INTO wedding_settings ({columns})
        VALUES ({placeholders})
        """,
        tuple(values),
    )


async def _update_settings(
    wedding_id: int,
    updates: Dict[str, Any],
) -> None:

    updates = {
        field: value
        for field, value in updates.items()
        if field in SETTING_FIELDS
    }

    if not updates:
        return

    result = await execute(
        """
        SELECT id
        FROM wedding_settings
        WHERE wedding_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        (wedding_id,),
    )

    existing = rows_as_dicts(result)

    if not existing:
        settings = dict(DEFAULT_SETTINGS)

        for field, value in updates.items():
            settings[field] = _normalize_setting_value(field, value)

        await _insert_settings(wedding_id, settings)
        return

    assignments = []
    values = []

    for field, value in updates.items():
        assignments.append(f"{field} = ?")
        values.append(_normalize_setting_value(field, value))

    assignments.append("updated_at = CURRENT_TIMESTAMP")
    values.append(wedding_id)

    await execute(
        f"""
        UPDATE wedding_settings
        SET {", ".join(assignments)}
        WHERE wedding_id = ?
        """,
        tuple(values),
    )


def _attach_settings(
    project: Dict[str, Any],
    settings: Dict[str, Any],
) -> Dict[str, Any]:

    normalized = _normalize_settings_row(settings)

    project["design"] = "floral3d"
    project["settings"] = normalized
    project.update(normalized)

    return project


# =========================================================
# GALLERY HELPERS
# =========================================================

async def _get_gallery(wedding_id: int) -> List[Dict[str, Any]]:
    result = await execute(
        """
        SELECT *
        FROM gallery
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        (wedding_id,),
    )

    return rows_as_dicts(result)


async def _save_gallery(
    wedding_id: int,
    gallery: Optional[List[Any]],
) -> None:

    if gallery is None:
        return

    await execute(
        "DELETE FROM gallery WHERE wedding_id = ?",
        (wedding_id,),
    )

    for index, item in enumerate(gallery):
        image_url = _clean_text(_get_value(item, "image_url", ""))

        if not image_url:
            continue

        caption = _clean_text(_get_value(item, "caption", ""))

        try:
            sort_order = int(_get_value(item, "sort_order", index))
        except (TypeError, ValueError):
            sort_order = index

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
            (wedding_id, image_url, caption, sort_order),
        )


# =========================================================
# GET PROJECT BY ID
# =========================================================

async def get_project_by_id(
    project_id: int,
) -> Optional[Dict[str, Any]]:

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
    _attach_settings(project, settings)

    project["gallery"] = await _get_gallery(project_id)

    return project


# =========================================================
# GET PUBLIC PROJECT BY SLUG
# =========================================================

async def get_project_by_slug(
    slug: str,
) -> Optional[Dict[str, Any]]:

    result = await execute(
        """
        SELECT *
        FROM weddings
        WHERE slug = ?
          AND status = 'published'
        LIMIT 1
        """,
        (slug,),
    )

    rows = rows_as_dicts(result)

    if not rows:
        return None

    project = rows[0]
    project_id = project["id"]

    settings = await _get_settings(project_id)
    _attach_settings(project, settings)

    project["gallery"] = await _get_gallery(project_id)

    return project


# =========================================================
# LIST ALL PROJECTS - OPTIMIZED
# =========================================================

async def list_projects() -> List[Dict[str, Any]]:
    """
    Load all projects using only 3 database queries:
    1. Projects
    2. All project settings
    3. All project galleries

    Avoids the previous N+1 query problem.
    """

    # Query 1: Load projects
    result = await execute(
        """
        SELECT *
        FROM weddings
        ORDER BY id DESC
        """
    )

    projects = rows_as_dicts(result)

    if not projects:
        return []

    project_ids = [
        project["id"]
        for project in projects
    ]

    placeholders = ", ".join(["?"] * len(project_ids))

    # Query 2: Load settings for all projects
    settings_result = await execute(
        f"""
        SELECT *
        FROM wedding_settings
        WHERE wedding_id IN ({placeholders})
        ORDER BY wedding_id ASC, id DESC
        """,
        tuple(project_ids),
    )

    settings_rows = rows_as_dicts(settings_result)

    settings_by_project = {}

    # First row per project is the newest settings row
    for row in settings_rows:
        wedding_id = row["wedding_id"]

        if wedding_id not in settings_by_project:
            settings_by_project[wedding_id] = row

    # Query 3: Load galleries for all projects
    gallery_result = await execute(
        f"""
        SELECT *
        FROM gallery
        WHERE wedding_id IN ({placeholders})
        ORDER BY wedding_id ASC, sort_order ASC, id ASC
        """,
        tuple(project_ids),
    )

    gallery_rows = rows_as_dicts(gallery_result)

    gallery_by_project = {
        project_id: []
        for project_id in project_ids
    }

    for row in gallery_rows:
        wedding_id = row["wedding_id"]
        gallery_by_project.setdefault(wedding_id, []).append(row)

    # Attach settings and gallery
    for project in projects:
        project_id = project["id"]

        settings = _normalize_settings_row(
            settings_by_project.get(project_id)
        )

        _attach_settings(project, settings)

        project["gallery"] = gallery_by_project.get(
            project_id,
            [],
        )

    return projects


# =========================================================
# CREATE PROJECT
# =========================================================

async def create_project(data: Any) -> Dict[str, Any]:

    raw_data = _model_to_dict(data)

    project_values = _validate_project_values(raw_data)

    groom_name = _clean_text(raw_data.get("groom_name"))
    bride_name = _clean_text(raw_data.get("bride_name"))

    if not groom_name or not bride_name:
        raise ValueError("Groom name and bride name are required.")

    slug = await _generate_unique_slug(groom_name, bride_name)

    project_values["groom_name"] = groom_name
    project_values["bride_name"] = bride_name
    project_values["slug"] = slug
    project_values["design"] = "floral3d"

    if not project_values.get("status"):
        project_values["status"] = "draft"

    fields = list(project_values.keys())
    values = tuple(project_values[field] for field in fields)

    placeholders = ", ".join(["?"] * len(fields))
    columns = ", ".join(fields)

    await execute(
        f"""
        INSERT INTO weddings ({columns})
        VALUES ({placeholders})
        """,
        values,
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
            "Project was created but could not be retrieved."
        )

    wedding_id = rows[0]["id"]

    settings = _prepare_settings(raw_data)

    await _insert_settings(wedding_id, settings)

    await _save_gallery(
        wedding_id,
        raw_data.get("gallery", []),
    )

    created_project = await get_project_by_id(wedding_id)

    if not created_project:
        raise RuntimeError(
            "Could not retrieve the created wedding project."
        )

    return created_project


# =========================================================
# UPDATE PROJECT
# =========================================================

async def update_project(
    project_id: int,
    data: Any,
) -> Optional[Dict[str, Any]]:

    existing_project = await get_project_by_id(project_id)

    if not existing_project:
        return None

    if isinstance(data, dict):
        raw_data = dict(data)

    elif hasattr(data, "model_dump"):
        raw_data = data.model_dump(exclude_unset=True)

    elif hasattr(data, "dict"):
        raw_data = data.dict(exclude_unset=True)

    else:
        raise TypeError(
            "Project update data must be a dictionary or Pydantic model."
        )

    # Update project information
    project_updates = {
        field: raw_data[field]
        for field in PROJECT_FIELDS
        if field in raw_data and raw_data[field] is not None
    }

    if project_updates:
        project_updates = _validate_project_values(project_updates)

        assignments = []
        values = []

        for field, value in project_updates.items():
            assignments.append(f"{field} = ?")
            values.append(value)

        values.append(project_id)

        await execute(
            f"""
            UPDATE weddings
            SET {", ".join(assignments)}
            WHERE id = ?
            """,
            tuple(values),
        )

    # Update project settings
    setting_updates = {
        field: raw_data[field]
        for field in SETTING_FIELDS
        if field in raw_data and raw_data[field] is not None
    }

    if setting_updates:
        await _update_settings(project_id, setting_updates)

    # Update project gallery
    if "gallery" in raw_data:
        await _save_gallery(project_id, raw_data["gallery"])

    return await get_project_by_id(project_id)


# =========================================================
# DELETE PROJECT
# =========================================================

async def delete_project(project_id: int) -> bool:

    existing_project = await get_project_by_id(project_id)

    if not existing_project:
        return False

    related_tables = (
        "rsvps",
        "guests",
        "wedding_events",
        "gallery",
        "wedding_settings",
    )

    for table in related_tables:
        await execute(
            f"""
            DELETE FROM {table}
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
