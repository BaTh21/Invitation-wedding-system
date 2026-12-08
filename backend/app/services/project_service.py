
import re
from typing import Any, Dict, List, Optional

from app.database import (
    execute,
    fetch,
    fetch_all,
)


# =========================================================
# PROJECT FIELDS
# =========================================================

PROJECT_FIELDS = [
    "name",
    "slug",
    "groom_name",
    "bride_name",
    "wedding_date",
    "wedding_time",
    "venue",
    "address",
    "phone",
    "message",
    "design",
    "status",
]


# =========================================================
# SETTINGS FIELDS
# =========================================================

SETTING_FIELDS = [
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
    "font_size",
    "overlay_color",
    "overlay_opacity",
    "background_position",
    "background_size",
    "background_video",
    "background_music",
    "video_url",
    "music_url",
    "video_opacity",
    "flower_animation",
    "flower_color",
    "flower_density",
    "flower_image",
    "flower_position",
]


# =========================================================
# DEFAULT DESIGN SETTINGS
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
    "background_color": "#21121F",
    "primary_color": "#650F22",
    "secondary_color": "#D4AF37",
    "text_color": "#FFF4D6",
    "accent_color": "#D4AF37",
    "border_color": "#D4AF37",
    "card_background_color": "#2B1726",
    "font_family": "Battambang",
    "font_size": "16px",
    "overlay_color": "#000000",
    "overlay_opacity": 0.25,
    "background_position": "center",
    "background_size": "cover",
    "background_video": "",
    "background_music": "",
    "video_url": "",
    "music_url": "",
    "video_opacity": 0.2,
    "flower_animation": 1,
    "flower_color": "#D4AF37",
    "flower_density": 20,
    "flower_image": "",
    "flower_position": "top",
}


# =========================================================
# BASIC HELPERS
# =========================================================

def _to_dict(value: Any) -> Dict[str, Any]:
    if value is None:
        return {}

    if isinstance(value, dict):
        return value.copy()

    if hasattr(value, "model_dump"):
        return value.model_dump(exclude_unset=True)

    if hasattr(value, "dict"):
        return value.dict(exclude_unset=True)

    return {}


def _normalize_text(value: Any) -> Optional[str]:
    if value is None:
        return None

    if isinstance(value, str):
        value = value.strip()
        return value if value else None

    return str(value)


def _normalize_number(value: Any, default: float = 0) -> float:
    try:
        if value is None or value == "":
            return default

        return float(value)

    except (ValueError, TypeError):
        return default


def _normalize_integer(value: Any, default: int = 0) -> int:
    try:
        if value is None or value == "":
            return default

        return int(float(value))

    except (ValueError, TypeError):
        return default


def _normalize_boolean(
    value: Any,
    default: bool = False,
) -> int:

    if value is None:
        return 1 if default else 0

    if isinstance(value, bool):
        return 1 if value else 0

    if isinstance(value, (int, float)):
        return 1 if value else 0

    return 1 if str(value).lower() in (
        "true",
        "1",
        "yes",
        "on",
    ) else 0


# =========================================================
# SLUG HELPERS
# =========================================================

def _slugify(value: str) -> str:
    value = (value or "").strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    value = re.sub(r"-+", "-", value)

    return value.strip("-") or "wedding"


async def _generate_unique_slug(
    requested_slug: Optional[str],
    groom_name: Optional[str],
    bride_name: Optional[str],
    exclude_id: Optional[int] = None,
) -> str:

    base = requested_slug or (
        f"{groom_name or 'groom'}-{bride_name or 'bride'}"
    )

    base = _slugify(base)

    candidate = base
    counter = 2

    while True:
        if exclude_id is None:
            existing = await fetch(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                LIMIT 1
                """,
                [candidate],
            )
        else:
            existing = await fetch(
                """
                SELECT id
                FROM weddings
                WHERE slug = ?
                  AND id != ?
                LIMIT 1
                """,
                [candidate, exclude_id],
            )

        if not existing:
            return candidate

        candidate = f"{base}-{counter}"
        counter += 1


# =========================================================
# EXTRACT SETTINGS
# =========================================================

def _extract_settings(
    data: Dict[str, Any],
) -> Dict[str, Any]:

    result = {}

    nested = data.get("settings")

    if isinstance(nested, dict):
        result.update(nested)

    for field in SETTING_FIELDS:
        if field in data:
            result[field] = data[field]

    if "flower_enabled" in data:
        if "flower_animation" not in result:
            result["flower_animation"] = data["flower_enabled"]

    if "flower_count" in data:
        if "flower_density" not in result:
            result["flower_density"] = data["flower_count"]

    if isinstance(nested, dict):
        if "flower_enabled" in nested:
            if "flower_animation" not in result:
                result["flower_animation"] = nested["flower_enabled"]

        if "flower_count" in nested:
            if "flower_density" not in result:
                result["flower_density"] = nested["flower_count"]

    return result


# =========================================================
# NORMALIZE PROJECT DATA
# =========================================================

def _normalize_project_data(
    data: Dict[str, Any],
) -> Dict[str, Any]:

    source = _to_dict(data)
    result = {}

    for field in PROJECT_FIELDS:
        if field in source:
            result[field] = _normalize_text(source[field])

    result["groom_name"] = _normalize_text(
        source.get("groom_name")
    )

    result["bride_name"] = _normalize_text(
        source.get("bride_name")
    )

    result["name"] = (
        _normalize_text(source.get("name"))
        or (
            f"{result.get('groom_name') or ''} & "
            f"{result.get('bride_name') or ''}"
        ).strip(" &")
    )

    result["design"] = result.get("design") or "floral3d"
    result["status"] = result.get("status") or "draft"

    return result


# =========================================================
# NORMALIZE EVENT
# =========================================================

def _normalize_event(
    event: Dict[str, Any],
    index: int = 0,
) -> Optional[Dict[str, Any]]:

    source = _to_dict(event)

    title = _normalize_text(source.get("title"))

    if not title:
        return None

    return {
        "title": title,
        "event_date": _normalize_text(source.get("event_date")),
        "event_time": _normalize_text(source.get("event_time")),
        "location": _normalize_text(source.get("location")),
        "description": _normalize_text(source.get("description")),
        "session": (
            _normalize_text(source.get("session"))
            or "morning"
        ),
        "sort_order": _normalize_integer(
            source.get("sort_order"),
            index,
        ),
    }


# =========================================================
# NORMALIZE GALLERY ITEM
# =========================================================

def _normalize_gallery_item(
    item: Dict[str, Any],
    index: int = 0,
) -> Optional[Dict[str, Any]]:

    source = _to_dict(item)

    image_url = (
        _normalize_text(source.get("image_url"))
        or _normalize_text(source.get("url"))
    )

    if not image_url:
        return None

    return {
        "image_url": image_url,
        "caption": _normalize_text(source.get("caption")),
        "sort_order": _normalize_integer(
            source.get("sort_order"),
            index,
        ),
    }


# =========================================================
# SAVE PROJECT SETTINGS
# =========================================================

async def save_project_settings(
    wedding_id: int,
    settings_data: Dict[str, Any],
):

    source = _to_dict(settings_data)

    existing = await fetch(
        """
        SELECT *
        FROM wedding_settings
        WHERE wedding_id = ?
        LIMIT 1
        """,
        [wedding_id],
    )

    normalized = DEFAULT_SETTINGS.copy()

    if existing:
        for field in SETTING_FIELDS:
            if existing.get(field) is not None:
                normalized[field] = existing[field]

    if "flower_enabled" in source:
        if "flower_animation" not in source:
            source["flower_animation"] = source["flower_enabled"]

    if "flower_count" in source:
        if "flower_density" not in source:
            source["flower_density"] = source["flower_count"]

    for field in SETTING_FIELDS:
        if field not in source:
            continue

        value = source[field]

        if field in (
            "overlay_opacity",
            "video_opacity",
        ):
            normalized[field] = _normalize_number(
                value,
                _normalize_number(
                    normalized.get(field),
                    0,
                ),
            )

        elif field == "flower_density":
            normalized[field] = _normalize_integer(
                value,
                _normalize_integer(
                    normalized.get(field),
                    20,
                ),
            )

        elif field == "flower_animation":
            normalized[field] = _normalize_boolean(
                value,
                bool(normalized.get(field, 1)),
            )

        else:
            normalized[field] = _normalize_text(value)

    values = [
        normalized.get(field)
        for field in SETTING_FIELDS
    ]

    if existing:
        assignments = ", ".join(
            f"{field} = ?"
            for field in SETTING_FIELDS
        )

        await execute(
            f"""
            UPDATE wedding_settings
            SET {assignments},
                updated_at = CURRENT_TIMESTAMP
            WHERE wedding_id = ?
            """,
            values + [wedding_id],
        )

    else:
        columns = ["wedding_id"] + SETTING_FIELDS

        placeholders = ", ".join(
            ["?"] * len(columns)
        )

        await execute(
            f"""
            INSERT INTO wedding_settings (
                {", ".join(columns)}
            )
            VALUES ({placeholders})
            """,
            [wedding_id] + values,
        )

    return await get_project_settings(wedding_id)


# =========================================================
# SAVE PROJECT EVENTS
# =========================================================

async def save_project_events(
    wedding_id: int,
    events: List[Dict[str, Any]],
):

    if events is None:
        return await get_project_events(wedding_id)

    normalized_events = []

    for index, event in enumerate(events):
        normalized = _normalize_event(event, index)

        if normalized:
            normalized_events.append(normalized)

    await execute(
        """
        DELETE FROM wedding_events
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    for event in normalized_events:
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
# SAVE PROJECT GALLERY
# =========================================================

async def save_project_gallery(
    wedding_id: int,
    gallery: List[Dict[str, Any]],
):

    if gallery is None:
        return await get_project_gallery(wedding_id)

    normalized_items = []

    for index, item in enumerate(gallery):
        normalized = _normalize_gallery_item(
            item,
            index,
        )

        if normalized:
            normalized_items.append(normalized)

    await execute(
        """
        DELETE FROM gallery
        WHERE wedding_id = ?
        """,
        [wedding_id],
    )

    for item in normalized_items:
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
# GET PROJECT SETTINGS
# =========================================================

async def get_project_settings(
    wedding_id: int,
) -> Dict[str, Any]:

    row = await fetch(
        """
        SELECT *
        FROM wedding_settings
        WHERE wedding_id = ?
        LIMIT 1
        """,
        [wedding_id],
    )

    settings = DEFAULT_SETTINGS.copy()

    if row:
        for field in SETTING_FIELDS:
            if field in row and row[field] is not None:
                settings[field] = row[field]

    settings["flower_enabled"] = bool(
        settings.get("flower_animation", 1)
    )

    settings["flower_count"] = settings.get(
        "flower_density",
        20,
    )

    return settings


# =========================================================
# GET PROJECT EVENTS
# =========================================================

async def get_project_events(
    wedding_id: int,
) -> List[Dict[str, Any]]:

    return await fetch_all(
        """
        SELECT *
        FROM wedding_events
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        [wedding_id],
    )


# =========================================================
# GET PROJECT GALLERY
# =========================================================

async def get_project_gallery(
    wedding_id: int,
) -> List[Dict[str, Any]]:

    return await fetch_all(
        """
        SELECT *
        FROM gallery
        WHERE wedding_id = ?
        ORDER BY sort_order ASC, id ASC
        """,
        [wedding_id],
    )


# =========================================================
# GET PROJECT IMAGES
# =========================================================


async def get_project_images(
    wedding_id: int,
) -> List[Dict[str, Any]]:
    return await fetch_all(
        """
        SELECT *
        FROM project_images
        WHERE wedding_id = ?
        ORDER BY
            sort_order ASC,
            created_at ASC,
            public_id ASC
        """,
        [wedding_id],
    )



# =========================================================
# ATTACH PROJECT DATA
# =========================================================

async def _attach_project_data(
    project: Dict[str, Any],
) -> Dict[str, Any]:

    if not project:
        return project

    wedding_id = project["id"]

    settings = await get_project_settings(wedding_id)
    events = await get_project_events(wedding_id)
    gallery = await get_project_gallery(wedding_id)
    images = await get_project_images(wedding_id)

    project["settings"] = settings
    project["events"] = events
    project["gallery"] = gallery
    project["images"] = images

    for field in SETTING_FIELDS:
        if field not in project:
            project[field] = settings.get(field)

    project["flower_enabled"] = settings.get(
        "flower_enabled",
        True,
    )

    project["flower_count"] = settings.get(
        "flower_count",
        20,
    )

    return project


# =========================================================
# GET PROJECT BY ID
# =========================================================

async def get_project_by_id(
    project_id: int,
) -> Optional[Dict[str, Any]]:

    project = await fetch(
        """
        SELECT *
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [project_id],
    )

    if not project:
        return None

    return await _attach_project_data(project)


# =========================================================
# GET PROJECT BY SLUG
# =========================================================

async def get_project_by_slug(
    slug: str,
) -> Optional[Dict[str, Any]]:

    project = await fetch(
        """
        SELECT *
        FROM weddings
        WHERE slug = ?
        LIMIT 1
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

    projects = await fetch_all(
        """
        SELECT *
        FROM weddings
        ORDER BY id DESC
        """
    )

    result = []

    for project in projects:
        result.append(
            await _attach_project_data(project)
        )

    return result


# =========================================================
# CREATE PROJECT
# =========================================================

async def create_project(
    data: Dict[str, Any],
) -> Dict[str, Any]:

    source = _to_dict(data)

    project_data = _normalize_project_data(source)

    if not project_data.get("groom_name"):
        raise ValueError("Groom name is required")

    if not project_data.get("bride_name"):
        raise ValueError("Bride name is required")

    project_data["slug"] = await _generate_unique_slug(
        requested_slug=project_data.get("slug"),
        groom_name=project_data.get("groom_name"),
        bride_name=project_data.get("bride_name"),
    )

    settings_data = _extract_settings(source)

    events_data = source.get("events", []) or []
    gallery_data = source.get("gallery", []) or []

    if not isinstance(events_data, list):
        raise ValueError("Events must be a list")

    if not isinstance(gallery_data, list):
        raise ValueError("Gallery must be a list")

    await execute(
        """
        INSERT INTO weddings (
            name,
            groom_name,
            bride_name,
            slug,
            wedding_date,
            wedding_time,
            venue,
            address,
            phone,
            message,
            design,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [
            project_data.get("name"),
            project_data.get("groom_name"),
            project_data.get("bride_name"),
            project_data.get("slug"),
            project_data.get("wedding_date"),
            project_data.get("wedding_time"),
            project_data.get("venue"),
            project_data.get("address"),
            project_data.get("phone"),
            project_data.get("message"),
            project_data.get("design"),
            project_data.get("status"),
        ],
    )

    inserted = await fetch(
        """
        SELECT id
        FROM weddings
        WHERE slug = ?
        LIMIT 1
        """,
        [project_data["slug"]],
    )

    if not inserted:
        raise RuntimeError(
            "Project was inserted but its ID could not be retrieved"
        )

    wedding_id = int(inserted["id"])

    await save_project_settings(
        wedding_id,
        settings_data,
    )

    await save_project_events(
        wedding_id,
        events_data,
    )

    await save_project_gallery(
        wedding_id,
        gallery_data,
    )

    project = await get_project_by_id(wedding_id)

    if not project:
        raise RuntimeError(
            "Project was created but could not be loaded"
        )

    return project


# =========================================================
# UPDATE PROJECT
# =========================================================

async def update_project(
    project_id: int,
    data: Dict[str, Any],
) -> Optional[Dict[str, Any]]:

    source = _to_dict(data)

    existing = await fetch(
        """
        SELECT *
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [project_id],
    )

    if not existing:
        return None

    project_data = _normalize_project_data(source)

    update_fields = [
        field
        for field in PROJECT_FIELDS
        if field in source and field != "slug"
    ]

    if "slug" in source:
        project_data["slug"] = await _generate_unique_slug(
            requested_slug=_normalize_text(
                source.get("slug")
            ),
            groom_name=(
                project_data.get("groom_name")
                or existing.get("groom_name")
            ),
            bride_name=(
                project_data.get("bride_name")
                or existing.get("bride_name")
            ),
            exclude_id=project_id,
        )

        update_fields.append("slug")

    if update_fields:
        assignments = ", ".join(
            f"{field} = ?"
            for field in update_fields
        )

        values = [
            project_data.get(field)
            for field in update_fields
        ]

        await execute(
            f"""
            UPDATE weddings
            SET {assignments},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            values + [project_id],
        )

    settings_data = _extract_settings(source)

    if (
        "settings" in source
        or any(
            field in source
            for field in SETTING_FIELDS
        )
        or "flower_enabled" in source
        or "flower_count" in source
    ):
        await save_project_settings(
            project_id,
            settings_data,
        )

    if "events" in source:
        events_data = source.get("events") or []

        if not isinstance(events_data, list):
            raise ValueError("Events must be a list")

        await save_project_events(
            project_id,
            events_data,
        )

    if "gallery" in source:
        gallery_data = source.get("gallery") or []

        if not isinstance(gallery_data, list):
            raise ValueError("Gallery must be a list")

        await save_project_gallery(
            project_id,
            gallery_data,
        )

    return await get_project_by_id(project_id)


# =========================================================
# DELETE PROJECT
# =========================================================

async def delete_project(
    project_id: int,
) -> bool:

    existing = await fetch(
        """
        SELECT id
        FROM weddings
        WHERE id = ?
        LIMIT 1
        """,
        [project_id],
    )

    if not existing:
        return False

    await execute(
        """
        DELETE FROM rsvps
        WHERE wedding_id = ?
        """,
        [project_id],
    )

    await execute(
        """
        DELETE FROM guests
        WHERE wedding_id = ?
        """,
        [project_id],
    )

    await execute(
        """
        DELETE FROM wedding_events
        WHERE wedding_id = ?
        """,
        [project_id],
    )

    await execute(
        """
        DELETE FROM wedding_settings
        WHERE wedding_id = ?
        """,
        [project_id],
    )

    await execute(
        """
        DELETE FROM gallery
        WHERE wedding_id = ?
        """,
        [project_id],
    )

    await execute(
        """
        DELETE FROM project_images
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
