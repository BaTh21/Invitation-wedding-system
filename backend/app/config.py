from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    turso_database_url: str = ""
    turso_auth_token: str = ""

    jwt_secret_key: str = "CHANGE_ME_IN_PRODUCTION"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    frontend_url: str = "http://localhost:5173"

    admin_name: str = "Administrator"
    admin_email: str = "admin@gmail.com"
    admin_password: str = "admin123"

    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        case_sensitive=False
    )


settings = Settings()