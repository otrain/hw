from pydantic import BaseModel


class OptionContract(BaseModel):
    strike: float
    bid: float
    ask: float
    mid: float
    iv: float
    delta: float | None
    gamma: float | None
    theta: float | None
    vega: float | None
    open_interest: int
    volume: int
    annualized_yield: float
    bid_ask_spread_pct: float
    in_the_money: bool


class ChainResponse(BaseModel):
    ticker: str
    price: float
    expiry: str
    dte: int
    available_expiries: list[str]
    puts: list[OptionContract]
    calls: list[OptionContract]
