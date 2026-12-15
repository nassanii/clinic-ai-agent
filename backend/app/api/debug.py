from fastapi import APIRouter

router = APIRouter(prefix="/debug", tags=["debug"])


@router.get("/sentry-error")
async def sentry_error() -> None:
    """Raise on purpose to check that errors reach Sentry (#9.4). Not mounted in production."""
    raise RuntimeError("Sentry test error from the API")
