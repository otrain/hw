from pydantic import BaseModel


class ScreenerRow(BaseModel):
    ticker: str
    company_name: str
    price: float
    market_cap_b: float
    iv: float
    atm_iv: float
    iv_rank: float
    iv_percentile: float
    delta: float
    gamma: float
    theta: float
    vega: float
    strike: float
    dte: int
    expiry_date: str
    premium_mid: float
    premium_per_contract: float
    annualized_yield: float
    bid_ask_spread: float
    bid_ask_spread_pct: float
    open_interest: int
    volume: int
    capital_required: float
    score: float
    score_breakdown: dict
    available_expiries: list[str]


class ScreenerResponse(BaseModel):
    tickers: list[ScreenerRow]
    last_updated: str
    errors: dict[str, str]
    risk_free_rate: float
