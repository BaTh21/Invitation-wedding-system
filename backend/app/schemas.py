
from typing import List, Optional, Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    AliasChoices,
    model_validator,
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
# AUTHENTICATION
# =========================================================

class LoginInput(AppSchema):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class UserCreate(AppSchema):
    name: str = Field(min_length=1, max_length=200)
    email: EmailStr
    password: str = Field(min_length=8, max_length=200)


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

    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    accent_color: Optional[str] = None

    font_family: Optional[str] = None
    font_size: Optional[str] = None

    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    background_video: Optional[str] = None
    background_music: Optional[str] = None

    flower_image: Optional[str] = None
    flower_position: Optional[str] = None


# =========================================================
# WEDDING EVENTS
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

    session: Optional[
        Literal["morning", "evening"]
    ] = None

    sort_order: int = Field(default=0, ge=0)


# =========================================================
# GUESTS - CREATE
# =========================================================

class GuestInput(AppSchema):
    name: str = Field(
        min_length=1,
        max_length=200,
    )

    phone: Optional[str] = None
    email: Optional[EmailStr] = None

    group_name: Optional[str] = None

    invitation_code: Optional[str] = Field(
        default=None,
        max_length=50,
    )

    invitation_type: Literal[
        "individual",
        "family",
    ] = "individual"

    max_guests: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    invitation_title: Optional[str] = Field(
        default=None,
        max_length=200,
    )

    @model_validator(mode="after")
    def validate_invitation(self):
        if (
            self.invitation_type == "individual"
            and self.max_guests != 1
        ):
            raise ValueError(
                "Individual invitations must allow exactly 1 guest"
            )

        return self


# =========================================================
# GUESTS - UPDATE
# =========================================================

class GuestUpdate(AppSchema):
    name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
    )

    phone: Optional[str] = None
    email: Optional[EmailStr] = None

    group_name: Optional[str] = None

    invitation_code: Optional[str] = Field(
        default=None,
        max_length=50,
    )

    invitation_type: Optional[
        Literal["individual", "family"]
    ] = None

    max_guests: Optional[int] = Field(
        default=None,
        ge=1,
        le=1000,
    )

    invitation_title: Optional[str] = Field(
        default=None,
        max_length=200,
    )


# =========================================================
# ADMIN GUEST RESPONSE
# =========================================================

class GuestResponse(AppSchema):
    id: int
    wedding_id: int

    name: str

    phone: Optional[str] = None
    email: Optional[EmailStr] = None

    group_name: Optional[str] = None

    invitation_code: Optional[str] = None
    invitation_token: Optional[str] = None

    invitation_type: Optional[
        Literal["individual", "family"]
    ] = None

    max_guests: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    invitation_title: Optional[str] = None
    invitation_url: Optional[str] = None

    created_at: Optional[str] = None


# =========================================================
# PUBLIC GUEST RESPONSE
# Never expose private guest information
# =========================================================

class PublicGuestResponse(AppSchema):
    id: int
    name: str

    invitation_type: Optional[
        Literal["individual", "family"]
    ] = None

    max_guests: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    invitation_title: Optional[str] = None


class PublicGuestInvitationResponse(AppSchema):
    wedding_id: int
    wedding_slug: str
    guest: PublicGuestResponse


# =========================================================
# RSVP - LEGACY / ADMIN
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
    ]

    guests_count: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    message: Optional[str] = None


# =========================================================
# PUBLIC RSVP
# =========================================================

class PublicRSVPInput(AppSchema):
    attendance: Literal[
        "yes",
        "no",
    ]

    guests_count: int = Field(
        default=1,
        ge=1,
        le=1000,
    )

    message: Optional[str] = Field(
        default=None,
        max_length=2000,
    )


# =========================================================
# RSVP RESPONSE
# =========================================================

class RSVPResponse(AppSchema):
    id: int
    wedding_id: int

    guest_id: Optional[int] = None

    guest_name: Optional[str] = None
    phone: Optional[str] = None

    attendance: Optional[str] = None
    guests_count: int = 1

    message: Optional[str] = None
    created_at: Optional[str] = None


class PublicRSVPResponse(AppSchema):
    success: bool = True
    message: str


# =========================================================
# GALLERY
# =========================================================

class GalleryInput(AppSchema):
    image_url: str = Field(
        min_length=1,
        max_length=2000,
    )

    caption: Optional[str] = None

    sort_order: int = Field(
        default=0,
        ge=0,
    )


# =========================================================
# WEDDING PROJECT - CREATE
# =========================================================

class WeddingProjectCreate(AppSchema):
    name: str = Field(
        min_length=1,
        max_length=200,
    )

    slug: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
    )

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


# =========================================================
# WEDDING PROJECT - UPDATE
# =========================================================

class WeddingProjectUpdate(AppSchema):
    name: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
    )

    slug: Optional[str] = Field(
        default=None,
        min_length=1,
        max_length=200,
    )

    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None

    venue: Optional[str] = None
    address: Optional[str] = None

    phone: Optional[str] = None
    message: Optional[str] = None

    status: Optional[
        Literal[
            "draft",
            "published",
            "archived",
        ]
    ] = None


# =========================================================
# WEDDING PROJECT RESPONSE
# =========================================================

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

    status: Optional[str] = None

    created_at: Optional[str] = None
    updated_at: Optional[str] = None


# =========================================================
# INVITATION RESPONSE
# =========================================================

class InvitationResponse(AppSchema):
    invitation_url: str
    invitation_token: Optional[str] = None
    invitation_code: Optional[str] = None


# =========================================================
# GENERAL MESSAGE RESPONSE
# =========================================================

class MessageResponse(AppSchema):
    message: str
    success: bool = True
