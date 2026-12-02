
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field


# =========================================================
# AUTH
# =========================================================

class LoginInput(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


# =========================================================
# WEDDING SETTINGS
# =========================================================

class WeddingSettingsInput(BaseModel):
    groom_name: Optional[str] = None
    bride_name: Optional[str] = None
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
    text_color: Optional[str] = None
    accent_color: Optional[str] = None
    border_color: Optional[str] = None
    card_background_color: Optional[str] = None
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

    # Video settings
    video_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    # Flower settings
    flower_animation: Optional[bool] = None
    flower_color: Optional[str] = None
    flower_density: Optional[int] = Field(
        default=None,
        ge=0,
        le=20,
    )


# =========================================================
# WEDDING EVENTS
# =========================================================

class EventInput(BaseModel):
    title: str
    event_date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    sort_order: int = 0


# =========================================================
# GUESTS
# =========================================================

class GuestInput(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    group_name: Optional[str] = None
    invitation_code: Optional[str] = None


# =========================================================
# RSVP
# =========================================================

class RSVPInput(BaseModel):
    guest_name: str
    phone: Optional[str] = None
    attendance: str
    guests_count: int = Field(
        default=1,
        ge=1,
        le=20,
    )
    message: Optional[str] = None


# =========================================================
# GALLERY
# =========================================================

class GalleryInput(BaseModel):
    image_url: str
    caption: Optional[str] = None
    sort_order: int = 0


# =========================================================
# CREATE WEDDING PROJECT
# =========================================================

class WeddingProjectCreate(BaseModel):
    # Project information
    groom_name: str
    bride_name: str

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None
    venue: Optional[str] = None
    address: Optional[str] = None

    design: str = "khmer"
    status: str = "draft"

    # Basic settings
    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None
    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    # Theme colors
    background_color: str = "#190D18"
    text_color: str = "#FFF4EA"
    accent_color: str = "#E8B86D"
    border_color: str = "#D8A6A1"
    card_background_color: str = "#38202F"
    overlay_color: str = "#160B14"
    overlay_opacity: float = Field(
        default=0.48,
        ge=0,
        le=1,
    )

    # Background settings
    background_position: str = "center"
    background_size: str = "cover"

    # Media
    music_url: Optional[str] = None
    video_url: Optional[str] = None

    # Video settings
    video_opacity: float = Field(
        default=0.2,
        ge=0,
        le=1,
    )

    # Flower settings
    flower_animation: bool = True
    flower_color: str = "#E8A0B0"
    flower_density: int = Field(
        default=7,
        ge=0,
        le=20,
    )

    # Gallery
    gallery: List[GalleryInput] = Field(default_factory=list)


# =========================================================
# UPDATE WEDDING PROJECT
# =========================================================

class WeddingProjectUpdate(BaseModel):
    # Project information
    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None
    venue: Optional[str] = None
    address: Optional[str] = None

    design: Optional[str] = None
    status: Optional[str] = None

    # Basic settings
    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None
    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    # Theme colors
    background_color: Optional[str] = None
    text_color: Optional[str] = None
    accent_color: Optional[str] = None
    border_color: Optional[str] = None
    card_background_color: Optional[str] = None
    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    # Background settings
    background_position: Optional[str] = None
    background_size: Optional[str] = None

    # Media
    music_url: Optional[str] = None
    video_url: Optional[str] = None

    # Video settings
    video_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1,
    )

    # Flower settings
    flower_animation: Optional[bool] = None
    flower_color: Optional[str] = None
    flower_density: Optional[int] = Field(
        default=None,
        ge=0,
        le=20,
    )

    # Gallery
    gallery: Optional[List[GalleryInput]] = None
