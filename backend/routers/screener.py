from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query, Request

from cache.ttl_cache import TTLCache
from models.screener_models import ScreenerResponse, ScreenerRow
from services.data_fetcher import fetch_screener_data

router = APIRouter(prefix="/api")


def get_cache(request: Request) -> TTLCache:
    return request.app.state.cache


def get_rfr(request: Request) -> float:
    return request.app.state.risk_free_rate


@router.get("/screener", response_model=ScreenerResponse)
async def screener(
    tickers: str = Query(..., description="Comma-separated ticker symbols"),
    refresh: bool = Query(False),
    cache: TTLCache = Depends(get_cache),
    rfr: float = Depends(get_rfr),
):
    ticker_list = [t.strip().upper() for t in tickers.split(",") if t.strip()]
    cache_key = "screener:" + ",".join(sorted(ticker_list))

    if not refresh:
        cached = cache.get(cache_key)
        if cached:
            return cached

    rows_raw, errors = await fetch_screener_data(ticker_list, rfr)
    rows = [ScreenerRow(**r) for r in rows_raw]

    response = ScreenerResponse(
        tickers=rows,
        last_updated=datetime.now(timezone.utc).isoformat(),
        errors=errors,
        risk_free_rate=rfr,
    )
    cache.set(cache_key, response)
    return response
