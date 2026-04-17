from fastapi import APIRouter, Depends, HTTPException, Query, Request

from cache.ttl_cache import TTLCache
from models.chain_models import ChainResponse, OptionContract
from services.data_fetcher import fetch_chain_data, validate_ticker

router = APIRouter(prefix="/api")


def get_cache(request: Request) -> TTLCache:
    return request.app.state.cache


def get_rfr(request: Request) -> float:
    return request.app.state.risk_free_rate


@router.get("/stock/{ticker}/chain", response_model=ChainResponse)
def chain(
    ticker: str,
    expiry: str | None = Query(None),
    refresh: bool = Query(False),
    cache: TTLCache = Depends(get_cache),
    rfr: float = Depends(get_rfr),
):
    ticker = ticker.upper()
    cache_key = f"chain:{ticker}:{expiry or 'default'}"

    if not refresh:
        cached = cache.get(cache_key)
        if cached:
            return cached

    data = fetch_chain_data(ticker, expiry, rfr)
    if data is None:
        raise HTTPException(status_code=404, detail=f"No options data for {ticker}")

    def _contracts(lst):
        return [OptionContract(**c) for c in lst]

    response = ChainResponse(
        ticker=data["ticker"],
        price=data["price"],
        expiry=data["expiry"],
        dte=data["dte"],
        available_expiries=data["available_expiries"],
        puts=_contracts(data["puts"]),
        calls=_contracts(data["calls"]),
    )
    cache.set(cache_key, response)
    return response


@router.get("/tickers/validate")
def ticker_validate(ticker: str = Query(...)):
    return validate_ticker(ticker.upper())
