DEFAULT_TICKERS = [
    # ETFs
    "SPY", "QQQ", "IWM", "GLD", "TLT",
    # Mega-cap tech
    "AAPL", "MSFT", "GOOGL", "AMZN", "META", "NVDA",
    # Semis / EV
    "TSLA", "AMD", "INTC", "MU", "AVGO",
    # Financials
    "JPM", "BAC", "GS",
    # Energy
    "XOM", "CVX", "OXY",
    # Retail
    "COST", "WMT", "HD",
    # Growth / other
    "DIS", "NFLX", "PYPL", "COIN",
]

CACHE_TTL_SECONDS = 900         # 15 minutes
MAX_CONCURRENT_FETCHES = 8      # asyncio.Semaphore cap

TARGET_DTE_MIN = 21
TARGET_DTE_MAX = 60
TARGET_DTE_IDEAL = 45

TARGET_DELTA_IDEAL = 0.25
TARGET_DELTA_MIN = 0.10
TARGET_DELTA_MAX = 0.45

RISK_FREE_RATE_DEFAULT = 0.053  # fallback if ^IRX fetch fails
IV_HISTORY_LOOKBACK_DAYS = 252  # 1 trading year for HV/IVR

SCORE_WEIGHTS = {
    "ivr": 0.30,
    "premium_yield": 0.25,
    "liquidity": 0.25,
    "iv_level": 0.10,
    "delta_quality": 0.10,
}
