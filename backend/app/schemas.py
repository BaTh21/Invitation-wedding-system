from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class LoginInput(BaseModel):
    email: EmailStr
    password: str


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)
    role: str = "admin"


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


class EventInput(BaseModel):
    title: str
    event_date: str = ""
    event_time: str = ""
    location: str = ""
    description: str = ""
    sort_order: int = 0


class GuestInput(BaseModel):
    name: str
    phone: str = ""
    email: str = ""
    group_name: str = ""
    invitation_code: Optional[str] = None


class RSVPInput(BaseModel):
    guest_name: str
    phone: str = ""
    attendance: str
    guests_count: int = Field(default=1, ge=1, le=20)
    message: str = ""


class GalleryInput(BaseModel):
    image_url: str
    caption: str = ""
    sort_order: int = 0
    



class WeddingProjectCreate(BaseModel):
    groom_name: str = Field(min_length=1, max_length=150)
    bride_name: str = Field(min_length=1, max_length=150)

    wedding_date: Optional[str] = None
    wedding_time: Optional[str] = None
    venue: Optional[str] = None
    address: Optional[str] = None

    map_url: Optional[str] = None
    phone: Optional[str] = None
    message: Optional[str] = None
    cover_image: Optional[str] = None
    music_url: Optional[str] = None
    video_url: Optional[str] = None

    design: str = "khmer"
    status: str = "draft"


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
    cover_image: Optional[str] = None
    music_url: Optional[str] = None
    video_url: Optional[str] = None

    design: Optional[str] = None
    status: Optional[str] = None
