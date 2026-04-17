import math
from scipy.stats import norm


def _d1_d2(S: float, K: float, t: float, r: float, sigma: float):
    d1 = (math.log(S / K) + (r + 0.5 * sigma ** 2) * t) / (sigma * math.sqrt(t))
    d2 = d1 - sigma * math.sqrt(t)
    return d1, d2


def bs_put_greeks(S: float, K: float, t: float, r: float, sigma: float) -> dict | None:
    """
    Black-Scholes put Greeks.
    S: spot price, K: strike, t: years to expiry, r: risk-free rate, sigma: IV
    Returns delta, gamma, theta ($/day/contract), vega (per 1% IV move/contract).
    """
    if t <= 0 or sigma <= 0 or S <= 0 or K <= 0:
        return None
    try:
        d1, d2 = _d1_d2(S, K, t, r, sigma)
        delta = norm.cdf(d1) - 1                          # negative for puts
        gamma = norm.pdf(d1) / (S * sigma * math.sqrt(t))
        # theta per year per share, convert to per day per contract
        theta_annual = (
            -(S * norm.pdf(d1) * sigma) / (2 * math.sqrt(t))
            + r * K * math.exp(-r * t) * norm.cdf(-d2)
        )
        theta_per_day = theta_annual / 365 * 100          # per contract (100 shares)
        vega_per_pct = S * norm.pdf(d1) * math.sqrt(t) * 0.01 * 100  # per 1% IV / contract
        return {
            "delta": round(delta, 4),
            "gamma": round(gamma, 6),
            "theta": round(theta_per_day, 4),
            "vega": round(vega_per_pct, 4),
        }
    except Exception:
        return None


def find_target_strike(puts_df, S: float, t: float, r: float, target_delta: float = 0.25):
    """
    Iterate a puts DataFrame and return the (row, greeks) pair whose |delta|
    is closest to target_delta.
    """
    best_row = None
    best_greeks = None
    best_diff = float("inf")

    for _, row in puts_df.iterrows():
        K = float(row["strike"])
        sigma = float(row.get("impliedVolatility", 0))
        if sigma <= 0 or K <= 0:
            continue
        greeks = bs_put_greeks(S, K, t, r, sigma)
        if greeks is None:
            continue
        diff = abs(abs(greeks["delta"]) - target_delta)
        if diff < best_diff:
            best_diff = diff
            best_row = row
            best_greeks = greeks

    return best_row, best_greeks
