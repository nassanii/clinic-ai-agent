"""Error tracking with Sentry (#9.4, NFR-OBS-02).

Off unless SENTRY_DSN is set, so local runs and tests send nothing.

Privacy: this app handles patient messages (health data). Sentry gets the error,
the stack trace and the request route, and nothing that could carry patient data:
no request bodies, no query params, no cookies, no user info, no local variables,
no LLM inputs/outputs, no SQL parameters. Never put patient text in log messages
or log fields: ERROR logs are sent to Sentry as events.
"""

import logging

import sentry_sdk
from sentry_sdk.integrations.logging import LoggingIntegration

from app.config import Settings

logger = logging.getLogger(__name__)

OFF = {"mode": "off"}

# What Sentry may collect. See the module docstring for why.
DATA_COLLECTION = {
    "user_info": False,
    "cookies": OFF,
    "http_headers": {"request": {"mode": "denylist"}},  # auth/token/cookie headers filtered
    "http_bodies": [],  # never: webhook bodies hold patient messages
    "url_query_params": OFF,
    "gen_ai": {"inputs": False, "outputs": False},
    "database_query_data": False,
    "queues": False,
    "stack_frame_variables": False,
}


def setup_sentry(settings: Settings, component: str) -> bool:
    """Start Sentry for "api" or "worker". Returns False when no DSN is set."""
    if not settings.sentry_dsn:
        return False

    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        environment=settings.app_env,
        release=settings.git_sha,  # the same commit the deploy checks on /health
        data_collection=DATA_COLLECTION,
        integrations=[
            # ERROR logs become Sentry events; no log breadcrumbs, no Sentry Logs.
            LoggingIntegration(level=None, breadcrumb_level=None, event_level=logging.ERROR),
        ],
        traces_sample_rate=0,  # errors only for now: no performance tracing
    )
    sentry_sdk.set_tag("component", component)
    logger.info("sentry enabled", extra={"fields": {"component": component}})
    return True
