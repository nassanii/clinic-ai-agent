import asyncio
import logging
from collections.abc import Awaitable

from fastapi import APIRouter, Request, Response, status
from pydantic import BaseModel
from redis.asyncio import Redis
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/health", tags=["health"])

CHECK_TIMEOUT_SECONDS = 2.0


class HealthOut(BaseModel):
    status: str
    version: str
    commit: str


class ReadyOut(BaseModel):
    status: str
    db: str
    redis: str


@router.get("", response_model=HealthOut)
async def health(request: Request) -> HealthOut:
    """Liveness: is the process up? Never touches the database."""
    s = request.app.state.settings
    return HealthOut(status="ok", version=s.app_version, commit=s.git_sha)


async def ping_db(engine: AsyncEngine) -> None:
    async with engine.connect() as conn:
        await conn.execute(text("SELECT 1"))


async def ping_redis(client: Redis) -> None:
    await client.ping()


async def _check(name: str, check: Awaitable[None]) -> str:
    try:
        await asyncio.wait_for(check, CHECK_TIMEOUT_SECONDS)
    except Exception as exc:
        logger.warning(
            "readiness check failed",
            extra={"fields": {"check": name, "error": repr(exc)}},
        )
        return "down"
    return "ok"


@router.get("/ready", response_model=ReadyOut)
async def ready(request: Request, response: Response) -> ReadyOut:
    """Readiness: 200 only when PostgreSQL and Redis both answer, else 503."""
    db, redis = await asyncio.gather(
        _check("db", ping_db(request.app.state.db)),
        _check("redis", ping_redis(request.app.state.redis)),
    )
    ok = db == "ok" and redis == "ok"
    if not ok:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return ReadyOut(status="ok" if ok else "down", db=db, redis=redis)
