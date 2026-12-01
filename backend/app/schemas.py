
from typing import Optional, List

from pydantic import BaseModel, EmailStr, Field


# =========================================================
# AUTHENTICATION
# =========================================================

class LoginInput(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)
    role: str = "admin"


# =========================================================
# LEGACY WEDDING SETTINGS
# =========================================================

class WeddingSettingsInput(BaseModel):
    groom_name: str = ""
    bride_name: str = ""
    wedding_date: str = ""
    wedding_time: str = ""
    venue: str = ""
    address: str = ""
    map_url: str = ""
    phone: str = ""
    message: str = ""

    cover_image: str = ""
    background_image: str = ""
    background_color: str = "#21121F"

    # Custom design colors
    text_color: str = "#F5F0E6"
    accent_color: str = "#D4AF37"
    border_color: str = "#C5A880"
    card_background_color: str = "#392635"

    # Background overlay
    overlay_color: str = "#190D18"
    overlay_opacity: float = Field(default=0.55, ge=0, le=1)

    # Background image positioning
    background_position: str = "center center"
    background_size: str = "cover"

    music_url: str = ""
    video_url: str = ""


# =========================================================
# WEDDING EVENTS
# =========================================================

class EventInput(BaseModel):
    title: str
    event_date: str = ""
    event_time: str = ""
    location: str = ""
    description: str = ""
    sort_order: int = 0


# =========================================================
# GUESTS
# =========================================================

class GuestInput(BaseModel):
    name: str
    phone: str = ""
    email: str = ""
    group_name: str = ""
    invitation_code: Optional[str] = None


# =========================================================
# RSVP
# =========================================================

class RSVPInput(BaseModel):
    guest_name: str
    phone: str = ""
    attendance: str

    guests_count: int = Field(
        default=1,
        ge=1,
        le=20
    )

    message: str = ""


# =========================================================
# GALLERY
# =========================================================

class GalleryInput(BaseModel):
    image_url: str
    caption: str = ""
    sort_order: int = 0


# =========================================================
# WEDDING PROJECT CREATE
# =========================================================

class WeddingProjectCreate(BaseModel):
    groom_name: str = Field(
        min_length=1,
        max_length=150
    )

    bride_name: str = Field(
        min_length=1,
        max_length=150
    )

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None
    venue: Optional[str] = None
    address: Optional[str] = None

    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None

    # Images
    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    # Background
    background_color: Optional[str] = "#21121F"

    # Design colors
    text_color: Optional[str] = "#F5F0E6"
    accent_color: Optional[str] = "#D4AF37"
    border_color: Optional[str] = "#C5A880"
    card_background_color: Optional[str] = "#392635"

    # Overlay
    overlay_color: Optional[str] = "#190D18"
    overlay_opacity: Optional[float] = Field(
        default=0.55,
        ge=0,
        le=1
    )

    # Background image display
    background_position: Optional[str] = "center center"
    background_size: Optional[str] = "cover"

    # Media
    music_url: Optional[str] = None
    video_url: Optional[str] = None

    # Gallery
    gallery: List[GalleryInput] = Field(
        default_factory=list
    )

    design: str = "khmer"
    status: str = "draft"


# =========================================================
# WEDDING PROJECT UPDATE
# =========================================================

class WeddingProjectUpdate(BaseModel):
    groom_name: Optional[str] = None
    bride_name: Optional[str] = None

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None
    venue: Optional[str] = None
    address: Optional[str] = None

    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None

    # Images
    cover_image: Optional[str] = None
    background_image: Optional[str] = None

    # Background
    background_color: Optional[str] = None

    # Design colors
    text_color: Optional[str] = None
    accent_color: Optional[str] = None
    border_color: Optional[str] = None
    card_background_color: Optional[str] = None

    # Overlay
    overlay_color: Optional[str] = None
    overlay_opacity: Optional[float] = Field(
        default=None,
        ge=0,
        le=1
    )

    # Background image display
    background_position: Optional[str] = None
    background_size: Optional[str] = None

    # Media
    music_url: Optional[str] = None
    video_url: Optional[str] = None

    # Gallery
    gallery: Optional[List[GalleryInput]] = None

    design: Optional[str] = None
    status: Optional[str] = None
