from config import SCORE_WEIGHTS


def _ivr_score(ivr: float) -> float:
    return max(0.0, min(100.0, ivr))


def _yield_score(annualized_yield: float) -> float:
    capped = min(annualized_yield, 40.0)
    return (capped / 40.0) * 100.0


def _liquidity_score(bid: float, ask: float, open_interest: int, volume: int) -> float:
    mid = (bid + ask) / 2 if (bid + ask) > 0 else 0
    spread_pct = ((ask - bid) / mid * 100) if mid > 0 else 100.0
    spread_score = max(0.0, 100.0 - (spread_pct / 0.10) * 100.0)
    spread_score = min(spread_score, 100.0)

    oi_score = min(open_interest / 500.0, 1.0) * 100.0
    vol_score = min((volume or 0) / 100.0, 1.0) * 100.0

    return spread_score * 0.50 + oi_score * 0.30 + vol_score * 0.20


def _iv_level_score(iv: float) -> float:
    iv_pct = iv * 100
    if iv_pct < 15:
        return 0.0
    elif iv_pct < 25:
        return 25.0
    elif iv_pct < 35:
        return 55.0
    elif iv_pct < 50:
        return 80.0
    return 100.0


def _delta_quality_score(delta: float) -> float:
    delta_abs = abs(delta)
    return max(0.0, 1.0 - abs(delta_abs - 0.25) / 0.25) * 100.0


def compute_score(
    ivr: float,
    annualized_yield: float,
    bid: float,
    ask: float,
    open_interest: int,
    volume: int,
    iv: float,
    delta: float,
) -> dict:
    ivr_s = _ivr_score(ivr)
    yield_s = _yield_score(annualized_yield)
    liq_s = _liquidity_score(bid, ask, open_interest, volume)
    iv_s = _iv_level_score(iv)
    delta_s = _delta_quality_score(delta)

    w = SCORE_WEIGHTS
    total = (
        ivr_s * w["ivr"]
        + yield_s * w["premium_yield"]
        + liq_s * w["liquidity"]
        + iv_s * w["iv_level"]
        + delta_s * w["delta_quality"]
    )
    total = round(min(max(total, 0.0), 100.0), 1)

    return {
        "score": total,
        "score_breakdown": {
            "ivr": round(ivr_s, 1),
            "yield": round(yield_s, 1),
            "liquidity": round(liq_s, 1),
            "iv_level": round(iv_s, 1),
            "delta_quality": round(delta_s, 1),
        },
    }
