
from typing import List, Optional, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    AliasChoices,
)


# =========================================================
# BASE SCHEMA
# =========================================================

class AppSchema(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
        populate_by_name=True,
        from_attributes=True,
    )


# =========================================================
# AUTH
# =========================================================

class LoginInput(AppSchema):
    email: EmailStr
    password: str = Field(min_length=1)


class UserCreate(AppSchema):
    name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    password: str = Field(min_length=6)


# =========================================================
# WEDDING SETTINGS
# =========================================================

class WeddingSettingsInput(AppSchema):
    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    groom_father_name: Optional[str] = None
    groom_mother_name: Optional[str] = None
    bride_father_name: Optional[str] = None
    bride_mother_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None
    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None

    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    background_color: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    text_color: Optional[str] = None
    accent_color: Optional[str] = None
    border_color: Optional[str] = None
    card_background_color: Optional[str] = None
    font_family: Optional[str] = None

    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    background_position: Optional[str] = None
    background_size: Optional[str] = None

    music_url: Optional[str] = None
    video_url: Optional[str] = None
    video_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    flower_animation: Optional[bool] = None
    flower_color: Optional[str] = None
    flower_density: Optional[int] = Field(
        default=None,
        ge=0,
        le=100,
    )


# =========================================================
# EVENTS
# =========================================================

class EventInput(AppSchema):
    title: str = Field(min_length=1, max_length=200)

    event_date: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices(
            "event_date",
            "date",
        ),
    )

    event_time: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices(
            "event_time",
            "time",
        ),
    )

    location: Optional[str] = Field(
        default=None,
        validation_alias=AliasChoices(
            "location",
            "venue",
        ),
    )

    description: Optional[str] = None

    session: Literal[
        "morning",
        "evening",
    ] = "morning"

    sort_order: int = 0


# =========================================================
# GUESTS
# =========================================================

class GuestInput(AppSchema):
    name: str = Field(min_length=1, max_length=200)

    phone: Optional[str] = None
    email: Optional[EmailStr] = None

    group_name: Optional[str] = None
    invitation_code: Optional[str] = None

    invitation_type: Optional[str] = None

    max_guests: int = Field(
        default=1,
        ge=1,
        le=100,
    )

    invitation_title: Optional[str] = None


# =========================================================
# RSVP
# =========================================================

class RSVPInput(AppSchema):
    guest_name: str = Field(
        min_length=1,
        max_length=200,
    )

    phone: Optional[str] = None

    attendance: Literal[
        "yes",
        "no",
        "maybe",
    ]

    guests_count: int = Field(
        default=1,
        ge=1,
        le=20,
    )

    message: Optional[str] = None


class RSVPResponse(AppSchema):
    id: int
    wedding_id: Optional[int] = None
    guest_id: Optional[int] = None
    guest_name: Optional[str] = None
    phone: Optional[str] = None
    attendance: Optional[str] = None
    guests_count: int = 1
    message: Optional[str] = None


# =========================================================
# GALLERY
# =========================================================

class GalleryInput(AppSchema):
    image_url: str = Field(min_length=1)
    caption: Optional[str] = None
    sort_order: int = 0


# =========================================================
# WEDDING PROJECT CREATE
# =========================================================

class WeddingProjectCreate(AppSchema):
    groom_name: str = Field(
        min_length=1,
        max_length=200,
    )

    bride_name: str = Field(
        min_length=1,
        max_length=200,
    )

    groom_father_name: Optional[str] = None
    groom_mother_name: Optional[str] = None
    bride_father_name: Optional[str] = None
    bride_mother_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None

    design: Optional[str] = "floral3d"

    status: Literal[
        "draft",
        "published",
    ] = "draft"

    # Nested settings object is supported.
    settings: Optional[WeddingSettingsInput] = None

    # Top-level settings are also supported.
    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None
    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    background_color: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    text_color: Optional[str] = None
    accent_color: Optional[str] = None
    border_color: Optional[str] = None
    card_background_color: Optional[str] = None
    font_family: Optional[str] = None

    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    background_position: Optional[str] = None
    background_size: Optional[str] = None

    music_url: Optional[str] = None
    video_url: Optional[str] = None
    video_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    flower_animation: Optional[bool] = None
    flower_color: Optional[str] = None
    flower_density: Optional[int] = Field(
        default=None,
        ge=0,
        le=100,
    )

    events: List[EventInput] = Field(
        default_factory=list,
    )

    gallery: List[GalleryInput] = Field(
        default_factory=list,
    )


# =========================================================
# WEDDING PROJECT UPDATE
# =========================================================

class WeddingProjectUpdate(AppSchema):
    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    groom_father_name: Optional[str] = None
    groom_mother_name: Optional[str] = None
    bride_father_name: Optional[str] = None
    bride_mother_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None

    design: Optional[str] = None

    status: Optional[
        Literal[
            "draft",
            "published",
        ]
    ] = None

    settings: Optional[WeddingSettingsInput] = None

    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None
    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    background_color: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    text_color: Optional[str] = None
    accent_color: Optional[str] = None
    border_color: Optional[str] = None
    card_background_color: Optional[str] = None
    font_family: Optional[str] = None

    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    background_position: Optional[str] = None
    background_size: Optional[str] = None

    music_url: Optional[str] = None
    video_url: Optional[str] = None
    video_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    flower_animation: Optional[bool] = None
    flower_color: Optional[str] = None
    flower_density: Optional[int] = Field(
        default=None,
        ge=0,
        le=100,
    )

    # None means preserve existing events.
    # [] means remove all events.
    events: Optional[List[EventInput]] = None

    # None means preserve existing gallery.
    # [] means remove all gallery images.
    gallery: Optional[List[GalleryInput]] = None


# =========================================================
# PUBLIC INVITATION RESPONSE
# =========================================================

class InvitationResponse(AppSchema):
    wedding: dict
    settings: dict
    events: List[dict] = Field(
        default_factory=list,
    )
    gallery: List[dict] = Field(
        default_factory=list,
    )


# =========================================================
# GENERIC RESPONSE
# =========================================================

class MessageResponse(AppSchema):
    success: bool = True
    message: str
