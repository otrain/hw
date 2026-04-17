import asyncio
import logging
from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta

import pandas as pd
import yfinance as yf

from config import (
    TARGET_DTE_MIN,
    TARGET_DTE_MAX,
    TARGET_DTE_IDEAL,
    RISK_FREE_RATE_DEFAULT,
    MAX_CONCURRENT_FETCHES,
)
from services.greeks_calculator import find_target_strike, bs_put_greeks
from services.iv_rank import compute_ivr
from services.scorer import compute_score

logger = logging.getLogger(__name__)
_executor = ThreadPoolExecutor(max_workers=MAX_CONCURRENT_FETCHES)


def fetch_risk_free_rate() -> float:
    try:
        irx = yf.Ticker("^IRX")
        hist = irx.history(period="5d")
        if not hist.empty:
            return float(hist["Close"].iloc[-1]) / 100.0
    except Exception:
        pass
    return RISK_FREE_RATE_DEFAULT


def _pick_best_expiry(expiries: list[str]) -> str | None:
    today = date.today()
    best = None
    best_diff = float("inf")
    for exp_str in expiries:
        exp = date.fromisoformat(exp_str)
        dte = (exp - today).days
        if TARGET_DTE_MIN <= dte <= TARGET_DTE_MAX:
            diff = abs(dte - TARGET_DTE_IDEAL)
            if diff < best_diff:
                best_diff = diff
                best = exp_str
    return best


def _fetch_ticker_data(ticker: str, risk_free_rate: float) -> dict | None:
    try:
        t = yf.Ticker(ticker)
        info = t.fast_info
        price = float(info.last_price) if info.last_price else None
        if not price:
            return None

        expiries = t.options
        if not expiries:
            return None

        expiry = _pick_best_expiry(list(expiries))
        if not expiry:
            # fallback to nearest expiry outside TARGET_DTE_MIN
            today = date.today()
            future = [e for e in expiries if (date.fromisoformat(e) - today).days >= TARGET_DTE_MIN]
            if not future:
                return None
            expiry = future[0]

        dte = (date.fromisoformat(expiry) - date.today()).days
        t_years = dte / 365.0

        chain = t.option_chain(expiry)
        puts = chain.puts
        if puts.empty:
            return None

        history = t.history(period="1y")

        # ATM IV: strike closest to current price
        atm_row = puts.iloc[(puts["strike"] - price).abs().argsort()[:1]]
        atm_iv = float(atm_row["impliedVolatility"].iloc[0]) if not atm_row.empty else 0.30

        ivr_data = compute_ivr(history, atm_iv)

        target_row, greeks = find_target_strike(puts, price, t_years, risk_free_rate)
        if target_row is None or greeks is None:
            return None

        bid = float(target_row.get("bid", 0))
        ask = float(target_row.get("ask", 0))
        mid = (bid + ask) / 2
        strike = float(target_row["strike"])
        oi = int(target_row.get("openInterest", 0) or 0)
        vol = int(target_row.get("volume", 0) or 0)
        iv = float(target_row.get("impliedVolatility", atm_iv))

        annualized_yield = (mid / strike) * (365 / dte) * 100 if mid > 0 and strike > 0 else 0.0
        bid_ask_spread_pct = ((ask - bid) / ((ask + bid) / 2) * 100) if (ask + bid) > 0 else 0.0

        score_data = compute_score(
            ivr=ivr_data["ivr"],
            annualized_yield=annualized_yield,
            bid=bid,
            ask=ask,
            open_interest=oi,
            volume=vol,
            iv=iv,
            delta=greeks["delta"],
        )

        try:
            name = info.exchange  # fallback
            long_name = getattr(info, "long_name", None) or ticker
        except Exception:
            long_name = ticker

        try:
            market_cap = float(info.market_cap) / 1e9 if info.market_cap else 0.0
        except Exception:
            market_cap = 0.0

        return {
            "ticker": ticker,
            "company_name": long_name,
            "price": round(price, 2),
            "market_cap_b": round(market_cap, 2),
            "iv": round(iv, 4),
            "atm_iv": round(atm_iv, 4),
            "iv_rank": ivr_data["ivr"],
            "iv_percentile": ivr_data["iv_percentile"],
            "delta": greeks["delta"],
            "gamma": greeks["gamma"],
            "theta": greeks["theta"],
            "vega": greeks["vega"],
            "strike": strike,
            "dte": dte,
            "expiry_date": expiry,
            "premium_mid": round(mid, 2),
            "premium_per_contract": round(mid * 100, 2),
            "annualized_yield": round(annualized_yield, 2),
            "bid_ask_spread": round(ask - bid, 2),
            "bid_ask_spread_pct": round(bid_ask_spread_pct, 2),
            "open_interest": oi,
            "volume": vol,
            "capital_required": round(strike * 100, 2),
            "score": score_data["score"],
            "score_breakdown": score_data["score_breakdown"],
            "available_expiries": list(expiries),
        }
    except Exception as e:
        logger.warning(f"Failed fetching {ticker}: {e}")
        return None


async def fetch_screener_data(tickers: list[str], risk_free_rate: float) -> tuple[list[dict], dict[str, str]]:
    semaphore = asyncio.Semaphore(MAX_CONCURRENT_FETCHES)
    loop = asyncio.get_event_loop()
    errors = {}

    async def fetch_one(ticker: str):
        async with semaphore:
            result = await loop.run_in_executor(_executor, _fetch_ticker_data, ticker, risk_free_rate)
            return ticker, result

    tasks = [fetch_one(t) for t in tickers]
    results = await asyncio.gather(*tasks, return_exceptions=True)

    rows = []
    for item in results:
        if isinstance(item, Exception):
            continue
        ticker, data = item
        if data is None:
            errors[ticker] = "No options data available"
        else:
            rows.append(data)

    return rows, errors


def fetch_chain_data(ticker: str, expiry: str | None, risk_free_rate: float) -> dict | None:
    try:
        t = yf.Ticker(ticker)
        info = t.fast_info
        price = float(info.last_price) if info.last_price else None
        if not price:
            return None

        expiries = list(t.options)
        if not expiries:
            return None

        if expiry is None:
            expiry = _pick_best_expiry(expiries) or expiries[0]

        dte = (date.fromisoformat(expiry) - date.today()).days
        t_years = max(dte / 365.0, 0.001)

        chain = t.option_chain(expiry)
        puts = chain.puts
        calls = chain.calls

        def enrich_chain(df: pd.DataFrame, option_type: str) -> list[dict]:
            rows = []
            for _, row in df.iterrows():
                K = float(row["strike"])
                sigma = float(row.get("impliedVolatility", 0))
                bid = float(row.get("bid", 0))
                ask = float(row.get("ask", 0))
                mid = (bid + ask) / 2
                oi = int(row.get("openInterest", 0) or 0)
                vol = int(row.get("volume", 0) or 0)

                greeks = bs_put_greeks(price, K, t_years, risk_free_rate, sigma) if sigma > 0 else None
                annualized_yield = (mid / K) * (365 / dte) * 100 if mid > 0 and K > 0 and dte > 0 else 0.0
                spread_pct = ((ask - bid) / ((ask + bid) / 2) * 100) if (ask + bid) > 0 else 0.0

                rows.append({
                    "strike": K,
                    "bid": bid,
                    "ask": ask,
                    "mid": round(mid, 2),
                    "iv": round(sigma, 4),
                    "delta": greeks["delta"] if greeks else None,
                    "gamma": greeks["gamma"] if greeks else None,
                    "theta": greeks["theta"] if greeks else None,
                    "vega": greeks["vega"] if greeks else None,
                    "open_interest": oi,
                    "volume": vol,
                    "annualized_yield": round(annualized_yield, 2),
                    "bid_ask_spread_pct": round(spread_pct, 2),
                    "in_the_money": bool(row.get("inTheMoney", False)),
                })
            return rows

        return {
            "ticker": ticker,
            "price": round(price, 2),
            "expiry": expiry,
            "dte": dte,
            "available_expiries": expiries,
            "puts": enrich_chain(puts, "put"),
            "calls": enrich_chain(calls, "call"),
        }
    except Exception as e:
        logger.warning(f"Chain fetch failed for {ticker}: {e}")
        return None


def validate_ticker(ticker: str) -> dict:
    try:
        t = yf.Ticker(ticker)
        info = t.fast_info
        price = float(info.last_price) if info.last_price else None
        if price and price > 0:
            name = getattr(info, "long_name", None) or ticker
            return {"valid": True, "name": name, "price": price}
    except Exception:
        pass
    return {"valid": False, "name": "", "price": 0.0}
