
from typing import Any, Dict, List, Literal, Optional

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


# =========================================================
# AUTHENTICATION SCHEMAS
# =========================================================

class LoginInput(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=8, max_length=128)
    role: Literal["admin", "editor"] = "editor"

    @field_validator("name")
    @classmethod
    def normalize_name(cls, value: str) -> str:
        return value.strip()

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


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
    font_size: Optional[str] = None

    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    background_position: Optional[str] = None
    background_size: Optional[str] = None

    background_video: Optional[str] = None
    background_music: Optional[str] = None

    video_url: Optional[str] = None
    music_url: Optional[str] = None
    video_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    flower_animation: Optional[bool] = None
    flower_enabled: Optional[bool] = None
    flower_color: Optional[str] = None

    flower_density: Optional[int] = Field(
        default=None,
        ge=0,
        le=500,
    )

    flower_count: Optional[int] = Field(
        default=None,
        ge=0,
        le=500,
    )

    flower_image: Optional[str] = None
    flower_position: Optional[str] = None


# =========================================================
# WEDDING EVENTS
# =========================================================

class EventInput(AppSchema):
    title: str

    event_date: Optional[str] = Field(
        default=None,
        validation_alias="event_date",
    )

    event_time: Optional[str] = Field(
        default=None,
        validation_alias="event_time",
    )

    location: Optional[str] = None
    description: Optional[str] = None

    session: Optional[Literal["morning", "evening"]] = "morning"

    sort_order: int = 0

    @model_validator(mode="before")
    @classmethod
    def normalize_event_aliases(cls, value):
        if not isinstance(value, dict):
            return value

        data = dict(value)

        if not data.get("event_time") and data.get("time"):
            data["event_time"] = data["time"]

        if not data.get("location") and data.get("venue"):
            data["location"] = data["venue"]

        return data


# =========================================================
# WEDDING PROJECT CREATE / UPDATE
# =========================================================

class WeddingProjectCreate(AppSchema):
    name: str
    slug: Optional[str] = None

    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None

    phone: Optional[str] = None
    message: Optional[str] = None

    status: Literal[
        "draft",
        "published",
        "archived",
    ] = "draft"


class WeddingProjectUpdate(AppSchema):
    name: Optional[str] = None
    slug: Optional[str] = None

    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None

    phone: Optional[str] = None
    message: Optional[str] = None

    status: Optional[
        Literal["draft", "published", "archived"]
    ] = None


class WeddingProjectResponse(AppSchema):
    id: int

    name: Optional[str] = None
    slug: Optional[str] = None

    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None

    phone: Optional[str] = None
    message: Optional[str] = None

    design: Optional[str] = None
    status: Optional[str] = None


# =========================================================
# GUESTS
# =========================================================

class GuestInput(AppSchema):
    name: str = Field(..., min_length=1, max_length=255)

    phone: Optional[str] = None
    email: Optional[str] = None

    group_name: Optional[str] = None
    invitation_code: Optional[str] = None

    invitation_type: Literal[
        "individual",
        "couple",
        "family",
    ] = "individual"

    max_guests: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    invitation_title: Optional[str] = None

    @model_validator(mode="after")
    def validate_invitation_guest_count(self):
        if (
            self.invitation_type == "individual"
            and self.max_guests != 1
        ):
            raise ValueError(
                "Individual invitation must allow exactly 1 guest"
            )

        if (
            self.invitation_type == "couple"
            and self.max_guests != 2
        ):
            raise ValueError(
                "Couple invitation must allow exactly 2 guests"
            )

        return self


class GuestUpdate(AppSchema):
    name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=255,
    )

    phone: Optional[str] = None
    email: Optional[str] = None

    group_name: Optional[str] = None
    invitation_code: Optional[str] = None

    invitation_type: Optional[
        Literal[
            "individual",
            "couple",
            "family",
        ]
    ] = None

    max_guests: Optional[int] = Field(
        default=None,
        ge=1,
        le=1000,
    )

    invitation_title: Optional[str] = None

    @model_validator(mode="after")
    def validate_updated_invitation(self):
        if (
            self.invitation_type == "individual"
            and self.max_guests is not None
            and self.max_guests != 1
        ):
            raise ValueError(
                "Individual invitation must allow exactly 1 guest"
            )

        if (
            self.invitation_type == "couple"
            and self.max_guests is not None
            and self.max_guests != 2
        ):
            raise ValueError(
                "Couple invitation must allow exactly 2 guests"
            )

        return self


class GuestResponse(AppSchema):
    id: int
    wedding_id: int

    name: str

    phone: Optional[str] = None
    email: Optional[str] = None

    group_name: Optional[str] = None
    invitation_code: Optional[str] = None
    invitation_token: Optional[str] = None

    invitation_type: Optional[str] = "individual"
    max_guests: Optional[int] = 1
    invitation_title: Optional[str] = None

    invitation_url: Optional[str] = None
    created_at: Optional[str] = None


# =========================================================
# RSVP
# =========================================================

class RSVPResponse(AppSchema):
    id: int
    wedding_id: int

    guest_name: str
    phone: Optional[str] = None

    attendance: Optional[str] = None
    guests_count: Optional[int] = 1

    message: Optional[str] = None


class RSVPInput(AppSchema):
    invitation_code: str = Field(
        ...,
        min_length=1,
        max_length=100,
    )

    attendance: Literal[
        "yes",
        "no",
        "maybe",
    ]

    guests_count: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    message: Optional[str] = Field(
        default="",
        max_length=2000,
    )

    # Optional legacy fields for older frontend requests
    guest_name: Optional[str] = None
    phone: Optional[str] = None


class PublicRSVPInput(AppSchema):
    attendance: Literal[
        "yes",
        "no",
        "maybe",
    ]

    guests_count: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    message: Optional[str] = Field(
        default="",
        max_length=2000,
    )


# =========================================================
# GALLERY
# =========================================================

class GalleryInput(AppSchema):
    image_url: str
    caption: Optional[str] = None
    sort_order: int = 0


class GalleryResponse(AppSchema):
    id: int
    wedding_id: int

    image_url: str
    caption: Optional[str] = None
    sort_order: int = 0
