
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    # =====================================================
    # TURSO DATABASE
    # =====================================================

    turso_database_url: str = ""
    turso_auth_token: str = ""

    # =====================================================
    # JWT SECURITY
    # =====================================================

    jwt_secret_key: str = Field(
        default="",
        min_length=32,
    )

    jwt_algorithm: str = "HS256"

    access_token_expire_minutes: int = Field(
        default=60,
        ge=1,
        le=1440,
    )

    # =====================================================
    # FRONTEND
    # =====================================================

    frontend_url: str = "http://localhost:5173"

    # =====================================================
    # DEFAULT ADMIN
    # =====================================================

    admin_name: str = "Administrator"
    admin_email: str = ""
    admin_password: str = Field(
        default="",
        min_length=8,
    )

    # =====================================================
    # CLOUDINARY
    # =====================================================

    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""

    # =====================================================
    # ENVIRONMENT CONFIGURATION
    # =====================================================

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )


settings = Settings()
