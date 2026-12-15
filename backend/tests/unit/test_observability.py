from typing import Any

import pytest
from fastapi.testclient import TestClient

from app import observability
from app.config import Settings
from app.main import create_app


def test_sentry_off_without_dsn(settings: Settings, monkeypatch: pytest.MonkeyPatch):
    called = False

    def fake_init(**_: Any) -> None:
        nonlocal called
        called = True

    monkeypatch.setattr(observability.sentry_sdk, "init", fake_init)
    assert observability.setup_sentry(settings, component="api") is False
    assert called is False


def test_sentry_on_with_dsn_sends_no_patient_data(
    settings: Settings, monkeypatch: pytest.MonkeyPatch
):
    seen: dict[str, Any] = {}
    monkeypatch.setattr(observability.sentry_sdk, "init", lambda **kw: seen.update(kw))
    monkeypatch.setattr(observability.sentry_sdk, "set_tag", lambda *_: None)
    settings.sentry_dsn = "https://key@o1.ingest.sentry.io/1"

    assert observability.setup_sentry(settings, component="api") is True
    assert seen["environment"] == "test"
    assert seen["release"] == "abc123"
    data = seen["data_collection"]
    assert data["http_bodies"] == []  # webhook bodies hold patient messages
    assert data["user_info"] is False
    assert data["stack_frame_variables"] is False
    assert data["gen_ai"] == {"inputs": False, "outputs": False}


def test_debug_route_raises_outside_production(settings: Settings):
    with TestClient(create_app(settings), raise_server_exceptions=False) as c:
        assert c.get("/debug/sentry-error").status_code == 500


def test_debug_route_absent_in_production(settings: Settings):
    settings.app_env = "production"
    with TestClient(create_app(settings)) as c:
        assert c.get("/debug/sentry-error").status_code == 404
