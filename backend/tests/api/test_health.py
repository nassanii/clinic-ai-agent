import pytest

from app.api import health


async def _ok(_: object) -> None:
    return None


async def _down(_: object) -> None:
    raise ConnectionError("down")


def test_health_returns_version_and_commit(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "version": "test", "commit": "abc123"}


def test_ready_200_when_all_up(client, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(health, "ping_db", _ok)
    monkeypatch.setattr(health, "ping_redis", _ok)
    r = client.get("/health/ready")
    assert r.status_code == 200
    assert r.json() == {"status": "ok", "db": "ok", "redis": "ok"}


def test_ready_503_when_db_down(client, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(health, "ping_db", _down)
    monkeypatch.setattr(health, "ping_redis", _ok)
    r = client.get("/health/ready")
    assert r.status_code == 503
    assert r.json() == {"status": "down", "db": "down", "redis": "ok"}


def test_ready_503_when_redis_down(client, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(health, "ping_db", _ok)
    monkeypatch.setattr(health, "ping_redis", _down)
    r = client.get("/health/ready")
    assert r.status_code == 503
    assert r.json()["redis"] == "down"


def test_ready_503_on_real_unreachable_services(client):
    # No mocks: the test settings point at port 1, where nothing listens.
    r = client.get("/health/ready")
    assert r.status_code == 503
    assert r.json() == {"status": "down", "db": "down", "redis": "down"}


def test_cors_allows_the_dashboard_origin(client):
    r = client.get("/health", headers={"Origin": "http://localhost:5173"})
    assert r.headers["access-control-allow-origin"] == "http://localhost:5173"


def test_cors_blocks_other_origins(client):
    r = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in r.headers


def test_ci_blocks_merge():
    assert 1 == 2
