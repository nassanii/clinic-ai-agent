import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import create_async_engine

from app.api.debug import router as debug_router
from app.api.health import router as health_router
from app.config import Settings, get_settings
from app.log import setup_logging
from app.observability import setup_sentry

logger = logging.getLogger(__name__)


def create_app(settings: Settings | None = None) -> FastAPI:
    """Build the app. Run with: uvicorn app.main:create_app --factory"""
    settings = settings or get_settings()
    setup_logging(settings.log_level)
    setup_sentry(settings, component="api")

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncIterator[None]:
        # Both are lazy: nothing connects until the first query or ping.
        app.state.db = create_async_engine(settings.database_url, pool_pre_ping=True)
        app.state.redis = Redis.from_url(settings.redis_url)
        logger.info(
            "app started",
            extra={"fields": {"env": settings.app_env, "version": settings.app_version}},
        )
        yield
        await app.state.redis.aclose()
        await app.state.db.dispose()

    app = FastAPI(title="Clinic AI Agent", version=settings.app_version, lifespan=lifespan)
    app.state.settings = settings
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
        allow_credentials=True,
    )
    app.include_router(health_router)
    if settings.app_env != "production":
        app.include_router(debug_router)
    return app
