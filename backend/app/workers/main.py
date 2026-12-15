import asyncio
import logging
import signal

from app.config import get_settings
from app.log import setup_logging
from app.observability import setup_sentry

logger = logging.getLogger(__name__)

IDLE_LOG_SECONDS = 60


async def run() -> None:
    settings = get_settings()
    setup_logging(settings.log_level)
    setup_sentry(settings, component="worker")

    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGTERM, signal.SIGINT):
        loop.add_signal_handler(sig, stop.set)

    logger.info("worker started", extra={"fields": {"env": settings.app_env}})
    while not stop.is_set():
        try:
            await asyncio.wait_for(stop.wait(), timeout=IDLE_LOG_SECONDS)
        except TimeoutError:
            logger.info("worker idle: no queue yet (Sprint 1, #14)")
    logger.info("worker stopped")


if __name__ == "__main__":
    asyncio.run(run())
