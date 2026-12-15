from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"),  # repo-root .env, or one inside backend/
        extra="ignore",
    )

    app_env: Literal["local", "test", "staging", "production"] = "local"
    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"
    database_url: str  # no default: the app must not start without it
    redis_url: str
    app_version: str = "0.1.0"
    git_sha: str = "unknown"
    # Browser origins allowed to call the API (the dashboard). JSON list in the env.
    cors_origins: list[str] = ["http://localhost:5173"]
    # Error tracking (#9.4). Empty = Sentry off.
    sentry_dsn: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()
