import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from cache.ttl_cache import TTLCache
from config import CACHE_TTL_SECONDS, RISK_FREE_RATE_DEFAULT
from routers import screener, stock
from services.data_fetcher import fetch_risk_free_rate

logging.basicConfig(level=logging.INFO)

app = FastAPI(title="Option Wheel Screener", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    app.state.cache = TTLCache(ttl_seconds=CACHE_TTL_SECONDS)
    app.state.risk_free_rate = fetch_risk_free_rate()
    logging.getLogger(__name__).info(f"Risk-free rate: {app.state.risk_free_rate:.4f}")


app.include_router(screener.router)
app.include_router(stock.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "risk_free_rate": app.state.risk_free_rate}
