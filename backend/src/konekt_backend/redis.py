import json
from typing import Any

import redis.asyncio as aioredis

from konekt_backend.config import settings

_pool: aioredis.Redis | None = None

SHARE_PREFIX = "share:"


async def get_redis() -> aioredis.Redis:
    global _pool
    if _pool is None:
        _pool = aioredis.from_url(settings.redis_url, decode_responses=True)
    return _pool


async def set_share(uuid: str, data: dict[str, Any], ttl: int | None = None) -> None:
    r = await get_redis()
    payload = json.dumps(data)
    if ttl:
        await r.setex(f"{SHARE_PREFIX}{uuid}", ttl, payload)
    else:
        await r.set(f"{SHARE_PREFIX}{uuid}", payload)


async def get_share(uuid: str) -> dict[str, Any] | None:
    r = await get_redis()
    raw = await r.get(f"{SHARE_PREFIX}{uuid}")
    if raw is None:
        return None
    return json.loads(raw)


async def delete_share(uuid: str) -> None:
    r = await get_redis()
    await r.delete(f"{SHARE_PREFIX}{uuid}")
