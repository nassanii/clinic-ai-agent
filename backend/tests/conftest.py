from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


@pytest.fixture
def settings() -> Settings:
    return Settings(
        _env_file=None,  # ignore the developer's real .env
        app_env="test",
        database_url="postgresql+asyncpg://test:test@localhost:1/test",
        redis_url="redis://localhost:1/0",
        app_version="test",
        git_sha="abc123",
    )


@pytest.fixture
def client(settings: Settings) -> Iterator[TestClient]:
    with TestClient(create_app(settings)) as c:  # "with" runs the lifespan
        yield c
