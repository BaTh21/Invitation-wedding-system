
import re
import uuid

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
# SETTINGS FIELDS
# =========================================================

SETTING_FIELDS = (
    "groom_name",
    "bride_name",
    "groom_father_name",
    "groom_mother_name",
    "bride_father_name",
    "bride_mother_name",
    "wedding_date",
    "wedding_time",
    "venue",
    "address",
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
)


# =========================================================
# DEFAULT SETTINGS
# =========================================================

DEFAULT_SETTINGS = {
    "groom_name": "",
    "bride_name": "",
    "groom_father_name": "",
    "groom_mother_name": "",
    "bride_father_name": "",
    "bride_mother_name": "",

    "wedding_date": "",
    "wedding_time": "",
    "venue": "",
    "address": "",

    "map_url": "",
    "phone": "",
    "message": "",

    "cover_image": "",
    "background_image": "",

    "background_color": "#190D18",
    "primary_color": "#8B1735",
    "secondary_color": "#D4AF37",
    "text_color": "#FFF4EA",
    "accent_color": "#E8B86D",
    "border_color": "#D8A6A1",
    "card_background_color": "#38202F",
    "font_family": "Battambang",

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


# =========================================================
# IMAGE CATEGORIES
# =========================================================

IMAGE_CATEGORIES = (
    "cover",
    "background",
    "decoration",
    "gallery",
    "flower",
    "ornament",
)


# =========================================================
# BASIC HELPERS
# =========================================================

def _to_dict(data: Any) -> Dict[str, Any]:
    if data is None:
        return {}

    if isinstance(data, dict):
        return dict(data)

    if hasattr(data, "model_dump"):
        return data.model_dump(
            exclude_unset=True,
            exclude_none=True,
        )

    if hasattr(data, "dict"):
        return data.dict(
            exclude_unset=True,
            exclude_none=True,
        )

    return {}


def _filter_fields(
    data: Dict[str, Any],
    allowed_fields,
) -> Dict[str, Any]:
    return {
        key: value
        for key, value in data.items()
        if key in allowed_fields
    }


def _normalize_text(value: Any) -> Optional[str]:
    if value is None:
        return None

    if isinstance(value, str):
        value = value.strip()

        return value if value else None

    return str(value)


def _normalize_boolean(value: Any) -> int:
    if isinstance(value, str):
        return 1 if value.lower() in (
            "true",
            "1",
            "yes",
            "on",
        ) else 0

    return 1 if bool(value) else 0


def _normalize_settings(
    data: Dict[str, Any],
) -> Dict[str, Any]:

    result = {}

    for key, value in data.items():

        if key not in SETTING_FIELDS:
            continue

        if key == "flower_animation":
            result[key] = _normalize_boolean(value)

        elif key in (
            "overlay_opacity",
            "video_opacity",
        ):
            if value is not None:
                result[key] = float(value)

        elif key == "flower_density":
            if value is not None:
                result[key] = int(value)

        else:
            result[key] = value

    return result


def _extract_settings(
    data: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Merge nested settings and top-level settings.

    Priority:
    1. Nested settings
    2. Top-level fields override nested values
    """

    nested = _to_dict(
        data.get("settings")
    )

    nested_settings = _filter_fields(
        nested,
        SETTING_FIELDS,
    )

    top_level_settings = _filter_fields(
        data,
        SETTING_FIELDS,
    )

    merged = {
        **nested_settings,
        **top_level_settings,
    }

    return _normalize_settings(merged)


def _normalize_project_data(
    data: Dict[str, Any],
) -> Dict[str, Any]:

    result = _filter_fields(
        data,
        PROJECT_FIELDS,
    )

    for key in (
        "groom_name",
        "bride_name",
        "wedding_date",
        "wedding_time",
        "venue",
        "address",
        "design",
        "status",
    ):
        if key in result:
            result[key] = _normalize_text(
                result[key]
            )

    if not result.get("design"):
        result["design"] = "floral3d"

    if not result.get("status"):
        result["status"] = "draft"

    return result


# =========================================================
# SLUG HELPERS
# =========================================================

def _normalize_slug(value: str) -> str:

    value = str(value or "").strip().lower()

    value = re.sub(
        r"[^\w]+",
        "-",
        value,
        flags=re.UNICODE,
    )

    value = value.strip("-_")

    return value or "wedding"


async def generate_unique_slug(
    groom_name: str,
    bride_name: str,
    exclude_id: Optional[int] = None,
) -> str:

    base = _normalize_slug(
        f"{groom_name}-{bride_name}"
    )

    slug = base
    counter = 1

    while True:

        if exclude_id is None:
            row = await fetch_project_by_slug(slug)

        else:
            row = await _fetch_one(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                  AND id != ?
                """,
                [slug, exclude_id],
            )

        if not row:
            return slug

        counter += 1
        slug = f"{base}-{counter}"


# =========================================================
# DATABASE HELPERS
# =========================================================

async def _fetch_all(
    sql: str,
    args: Optional[List[Any]] = None,
) -> List[Dict[str, Any]]:

    result = await execute(
        sql,
        args or [],
    )

    return await rows_as_dicts(result)


async def _fetch_one(
    sql: str,
    args: Optional[List[Any]] = None,
) -> Optional[Dict[str, Any]]:

    rows = await _fetch_all(sql, args)

    return rows[0] if rows else None


async def fetch_project_by_slug(
    slug: str,
) -> Optional[Dict[str, Any]]:

    return await _fetch_one(
        """
        SELECT id
        FROM weddings
        WHERE slug = ?
        """,
        [slug],
    )


# =========================================================
# SETTINGS HELPERS
# =========================================================

async def get_project_settings(
    wedding_id: int,
) -> Dict[str, Any]:

    row = await _fetch_one(
        """
        SELECT *
        FROM wedding_settings
        WHERE wedding_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        [wedding_id],
    )

    settings = dict(DEFAULT_SETTINGS)

    if row:
        for key in SETTING_FIELDS:
            if key in row and row[key] is not None:
                settings[key] = row[key]

    settings["flower_animation"] = bool(
        settings["flower_animation"]
    )

    return settings


async def save_project_settings(
    wedding_id: int,
    settings_data: Dict[str, Any],
) -> Dict[str, Any]:

    settings_data = _normalize_settings(
        settings_data
    )

    if not settings_data:
        return await get_project_settings(wedding_id)

    existing = await _fetch_one(
        """
        SELECT id
        FROM wedding_settings
        WHERE wedding_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        [wedding_id],
    )

    if existing:

        columns = list(settings_data.keys())

        assignments = ", ".join(
            f"{column} = ?"
            for column in columns
        )

        values = [
            settings_data[column]
            for column in columns
        ]

        values.append(existing["id"])

        await execute(
            f"""
            UPDATE wedding_settings
            SET {assignments},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            values,
        )

    else:

        columns = [
            "wedding_id",
            *settings_data.keys(),
        ]

        placeholders = ", ".join(
            "?" for _ in columns
        )

        values = [
            wedding_id,
            *settings_data.values(),
        ]

        await execute(
            f"""
            INSERT INTO wedding_settings (
                {", ".join(columns)}
            )
            VALUES ({placeholders})
            """,
            values,
        )

    return await get_project_settings(wedding_id)


# =========================================================
# EVENT HELPERS
# =========================================================

def _normalize_event(
    event: Any,
    index: int = 0,
) -> Dict[str, Any]:

    data = _to_dict(event)

    title = _normalize_text(
        data.get("title")
    )

    if not title:
        raise ValueError(
            f"Event #{index + 1}: title is required"
        )

    event_date = (
        data.get("event_date")
        or data.get("date")
    )

    event_time = (
        data.get("event_time")
        or data.get("time")
    )

    location = (
        data.get("location")
        or data.get("venue")
    )

    session = (
        data.get("session")
        or "morning"
    )

    if session not in (
        "morning",
        "evening",
    ):
        raise ValueError(
            f"Event #{index + 1}: invalid session"
        )

    return {
        "title": title,
        "event_date": _normalize_text(event_date),
        "event_time": _normalize_text(event_time),
        "location": _normalize_text(location),
        "description": _normalize_text(
            data.get("description")
        ),
        "session": session,
        "sort_order": int(
            data.get("sort_order", index)
        ),
    }


async def get_project_events(
    wedding_id: int,
) -> List[Dict[str, Any]]:

    return await _fetch_all(
        """
        SELECT *
        FROM wedding_events
        WHERE wedding_id = ?
        ORDER BY
            CASE session
                WHEN 'morning' THEN 1
                WHEN 'evening' THEN 2
                ELSE 3
            END,
            sort_order ASC,
            id ASC
        """,
        [wedding_id],
    )


async def save_project_events(
    wedding_id: int,
    events: List[Any],
) -> List[Dict[str, Any]]:

    normalized = [
        _normalize_event(event, index)
        for index, event in enumerate(events)
    ]

    # Validate every event before deleting old data.
    await execute(
        """
        DELETE FROM wedding_events
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    for event in normalized:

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
                event["title"],
                event["event_date"],
                event["event_time"],
                event["location"],
                event["description"],
                event["session"],
                event["sort_order"],
            ],
        )

    return await get_project_events(wedding_id)


# =========================================================
# GALLERY HELPERS
# =========================================================

def _normalize_gallery_item(
    item: Any,
    index: int = 0,
) -> Dict[str, Any]:

    data = _to_dict(item)

    image_url = _normalize_text(
        data.get("image_url")
    )

    if not image_url:
        raise ValueError(
            f"Gallery image #{index + 1}: image_url is required"
        )

    return {
        "image_url": image_url,
        "caption": _normalize_text(
            data.get("caption")
        ),
        "sort_order": int(
            data.get("sort_order", index)
        ),
    }


async def get_project_gallery(
    wedding_id: int,
) -> List[Dict[str, Any]]:

    return await _fetch_all(
        """
        SELECT *
        FROM gallery
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        [wedding_id],
    )


async def save_project_gallery(
    wedding_id: int,
    gallery: List[Any],
) -> List[Dict[str, Any]]:

    normalized = [
        _normalize_gallery_item(item, index)
        for index, item in enumerate(gallery)
    ]

    # Validate before deleting existing gallery.
    await execute(
        """
        DELETE FROM gallery
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    for item in normalized:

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
            [
                wedding_id,
                item["image_url"],
                item["caption"],
                item["sort_order"],
            ],
        )

    return await get_project_gallery(wedding_id)


# =========================================================
# PROJECT IMAGES HELPERS
# =========================================================

async def get_project_images(
    wedding_id: int,
) -> List[Dict[str, Any]]:

    return await _fetch_all(
        """
        SELECT *
        FROM project_images
        WHERE wedding_id = ?
        ORDER BY category ASC, sort_order ASC
        """,
        [wedding_id],
    )


async def get_project_images_by_ids(
    wedding_ids: List[int],
) -> Dict[int, List[Dict[str, Any]]]:

    if not wedding_ids:
        return {}

    placeholders = ", ".join(
        "?" for _ in wedding_ids
    )

    rows = await _fetch_all(
        f"""
        SELECT *
        FROM project_images
        WHERE wedding_id IN ({placeholders})
        ORDER BY category ASC, sort_order ASC
        """,
        wedding_ids,
    )

    result = {
        wedding_id: []
        for wedding_id in wedding_ids
    }

    for row in rows:

        wedding_id = row.get("wedding_id")

        if wedding_id in result:
            result[wedding_id].append(row)

    return result


def _attach_project_images(
    project: Dict[str, Any],
    images: List[Dict[str, Any]],
) -> Dict[str, Any]:

    images_by_category = {
        category: []
        for category in IMAGE_CATEGORIES
    }

    for image in images:

        category = image.get("category")

        if category not in images_by_category:
            images_by_category[category] = []

        images_by_category[category].append(image)

    project["images"] = images
    project["images_by_category"] = images_by_category

    return project


# =========================================================
# PROJECT DATA ASSEMBLY
# =========================================================

async def _attach_project_data(
    project: Dict[str, Any],
) -> Dict[str, Any]:

    if not project:
        return project

    wedding_id = project["id"]

    project["settings"] = await get_project_settings(
        wedding_id
    )

    project["events"] = await get_project_events(
        wedding_id
    )

    project["gallery"] = await get_project_gallery(
        wedding_id
    )

    images = await get_project_images(
        wedding_id
    )

    _attach_project_images(
        project,
        images,
    )

    return project


# =========================================================
# GET PROJECT BY ID
# =========================================================

async def get_project_by_id(
    project_id: int,
) -> Optional[Dict[str, Any]]:

    project = await _fetch_one(
        """
        SELECT *
        FROM weddings
        WHERE id = ?
        """,
        [project_id],
    )

    if not project:
        return None

    return await _attach_project_data(project)


# =========================================================
# GET PUBLIC PROJECT BY SLUG
# =========================================================

async def get_project_by_slug(
    slug: str,
) -> Optional[Dict[str, Any]]:

    project = await _fetch_one(
        """
        SELECT *
        FROM weddings
        WHERE slug = ?
          AND status = 'published'
        """,
        [slug],
    )

    if not project:
        return None

    return await _attach_project_data(project)


# =========================================================
# LIST PROJECTS
# =========================================================

async def list_projects() -> List[Dict[str, Any]]:

    projects = await _fetch_all(
        """
        SELECT *
        FROM weddings
        ORDER BY id DESC
        """
    )

    if not projects:
        return []

    wedding_ids = [
        project["id"]
        for project in projects
    ]

    placeholders = ", ".join(
        "?" for _ in wedding_ids
    )

    settings_rows = await _fetch_all(
        f"""
        SELECT *
        FROM wedding_settings
        WHERE wedding_id IN ({placeholders})
        ORDER BY id DESC
        """,
        wedding_ids,
    )

    events_rows = await _fetch_all(
        f"""
        SELECT *
        FROM wedding_events
        WHERE wedding_id IN ({placeholders})
        ORDER BY sort_order ASC, id ASC
        """,
        wedding_ids,
    )

    gallery_rows = await _fetch_all(
        f"""
        SELECT *
        FROM gallery
        WHERE wedding_id IN ({placeholders})
        ORDER BY sort_order ASC, id ASC
        """,
        wedding_ids,
    )

    images_by_id = await get_project_images_by_ids(
        wedding_ids
    )

    settings_by_id = {}
    events_by_id = {}
    gallery_by_id = {}

    for row in settings_rows:
        wedding_id = row.get("wedding_id")

        if wedding_id not in settings_by_id:
            settings_by_id[wedding_id] = row

    for row in events_rows:
        wedding_id = row.get("wedding_id")

        events_by_id.setdefault(
            wedding_id,
            [],
        ).append(row)

    for row in gallery_rows:
        wedding_id = row.get("wedding_id")

        gallery_by_id.setdefault(
            wedding_id,
            [],
        ).append(row)

    result = []

    for project in projects:

        wedding_id = project["id"]

        project_settings = dict(
            DEFAULT_SETTINGS
        )

        saved_settings = settings_by_id.get(
            wedding_id
        )

        if saved_settings:

            for key in SETTING_FIELDS:
                value = saved_settings.get(key)

                if value is not None:
                    project_settings[key] = value

        project_settings["flower_animation"] = bool(
            project_settings["flower_animation"]
        )

        project["settings"] = project_settings

        project["events"] = events_by_id.get(
            wedding_id,
            [],
        )

        project["gallery"] = gallery_by_id.get(
            wedding_id,
            [],
        )

        _attach_project_images(
            project,
            images_by_id.get(wedding_id, []),
        )

        result.append(project)

    return result


# =========================================================
# CREATE PROJECT
# =========================================================

async def create_project(
    data: Any,
) -> Dict[str, Any]:

    data = _to_dict(data)

    groom_name = _normalize_text(
        data.get("groom_name")
    )

    bride_name = _normalize_text(
        data.get("bride_name")
    )

    if not groom_name:
        raise ValueError(
            "Groom name is required"
        )

    if not bride_name:
        raise ValueError(
            "Bride name is required"
        )

    project_data = _normalize_project_data(
        data
    )

    project_data["groom_name"] = groom_name
    project_data["bride_name"] = bride_name

    slug = await generate_unique_slug(
        groom_name,
        bride_name,
    )

    events = data.get("events") or []
    gallery = data.get("gallery") or []

    # Validate before creating the project.
    normalized_events = [
        _normalize_event(item, index)
        for index, item in enumerate(events)
    ]

    normalized_gallery = [
        _normalize_gallery_item(item, index)
        for index, item in enumerate(gallery)
    ]

    settings_data = _extract_settings(data)

    project_columns = [
        "groom_name",
        "bride_name",
        "slug",
        "wedding_date",
        "wedding_time",
        "venue",
        "address",
        "design",
        "status",
    ]

    values = [
        project_data.get("groom_name"),
        project_data.get("bride_name"),
        slug,
        project_data.get("wedding_date"),
        project_data.get("wedding_time"),
        project_data.get("venue"),
        project_data.get("address"),
        project_data.get("design") or "floral3d",
        project_data.get("status") or "draft",
    ]

    await execute(
        f"""
        INSERT INTO weddings (
            {", ".join(project_columns)}
        )
        VALUES (
            {", ".join("?" for _ in project_columns)}
        )
        """,
        values,
    )

    project_row = await _fetch_one(
        """
        SELECT *
        FROM weddings
        WHERE slug = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        [slug],
    )

    if not project_row:
        raise RuntimeError(
            "Project was created but could not be retrieved"
        )

    wedding_id = project_row["id"]

    # Copy core project details into settings
    # only when those fields were not explicitly supplied.
    for key in (
        "groom_name",
        "bride_name",
        "wedding_date",
        "wedding_time",
        "venue",
        "address",
    ):
        if key not in settings_data:
            settings_data[key] = project_data.get(key)

    await save_project_settings(
        wedding_id,
        settings_data,
    )

    await save_project_events(
        wedding_id,
        normalized_events,
    )

    await save_project_gallery(
        wedding_id,
        normalized_gallery,
    )

    result = await get_project_by_id(
        wedding_id
    )

    if not result:
        raise RuntimeError(
            "Unable to load created project"
        )

    return result


# =========================================================
# UPDATE PROJECT
# =========================================================

async def update_project(
    project_id: int,
    data: Any,
) -> Optional[Dict[str, Any]]:

    existing = await _fetch_one(
        """
        SELECT *
        FROM weddings
        WHERE id = ?
        """,
        [project_id],
    )

    if not existing:
        return None

    data = _to_dict(data)

    project_data = _filter_fields(
        data,
        PROJECT_FIELDS,
    )

    settings_data = _extract_settings(data)

    # Preserve existing slug.
    if "groom_name" in project_data:
        project_data["groom_name"] = (
            _normalize_text(
                project_data["groom_name"]
            )
        )

    if "bride_name" in project_data:
        project_data["bride_name"] = (
            _normalize_text(
                project_data["bride_name"]
            )
        )

    if (
        "groom_name" in project_data
        and not project_data["groom_name"]
    ):
        raise ValueError(
            "Groom name cannot be empty"
        )

    if (
        "bride_name" in project_data
        and not project_data["bride_name"]
    ):
        raise ValueError(
            "Bride name cannot be empty"
        )

    # Validate event and gallery replacements first.
    normalized_events = None
    normalized_gallery = None

    if "events" in data and data["events"] is not None:

        normalized_events = [
            _normalize_event(item, index)
            for index, item in enumerate(data["events"])
        ]

    if "gallery" in data and data["gallery"] is not None:

        normalized_gallery = [
            _normalize_gallery_item(item, index)
            for index, item in enumerate(data["gallery"])
        ]

    # Update project core fields.
    if project_data:

        columns = list(project_data.keys())

        assignments = ", ".join(
            f"{column} = ?"
            for column in columns
        )

        values = [
            project_data[column]
            for column in columns
        ]

        values.append(project_id)

        await execute(
            f"""
            UPDATE weddings
            SET {assignments}
            WHERE id = ?
            """,
            values,
        )

    # Merge updated core values into settings
    # unless the settings object explicitly overrides them.
    for key in (
        "groom_name",
        "bride_name",
        "wedding_date",
        "wedding_time",
        "venue",
        "address",
    ):
        if key in project_data and key not in settings_data:
            settings_data[key] = project_data[key]

    if settings_data:
        await save_project_settings(
            project_id,
            settings_data,
        )

    if normalized_events is not None:
        await save_project_events(
            project_id,
            normalized_events,
        )

    if normalized_gallery is not None:
        await save_project_gallery(
            project_id,
            normalized_gallery,
        )

    return await get_project_by_id(
        project_id
    )


# =========================================================
# DELETE PROJECT
# =========================================================

async def delete_project(
    project_id: int,
) -> bool:

    existing = await _fetch_one(
        """
        SELECT id
        FROM weddings
        WHERE id = ?
        """,
        [project_id],
    )

    if not existing:
        return False

    # Delete related records first.
    related_tables = (
        "project_images",
        "gallery",
        "wedding_events",
        "rsvps",
        "guests",
        "wedding_settings",
    )

    for table in related_tables:

        await execute(
            f"""
            DELETE FROM {table}
            WHERE wedding_id = ?
            """,
            [project_id],
        )

    await execute(
        """
        DELETE FROM weddings
        WHERE id = ?
        """,
        [project_id],
    )

    return True
