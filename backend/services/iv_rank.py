import numpy as np
import pandas as pd


def compute_ivr(history_df: pd.DataFrame, current_iv: float) -> dict:
    """
    Compute IV Rank and IV Percentile using a 1-year rolling HV series as a
    proxy for historical IV (disclosed to users as an approximation).

    history_df: yfinance daily OHLCV DataFrame with a 'Close' column.
    current_iv: ATM implied volatility (decimal) from the options chain.
    Returns dict with ivr (0-100) and iv_percentile (0-100).
    """
    if history_df is None or len(history_df) < 31:
        return {"ivr": 50.0, "iv_percentile": 50.0}

    closes = history_df["Close"].dropna()
    log_returns = np.log(closes / closes.shift(1)).dropna()

    # 30-day rolling annualised HV as IV proxy
    rolling_hv = log_returns.rolling(30).std() * np.sqrt(252)
    rolling_hv = rolling_hv.dropna()

    if len(rolling_hv) == 0:
        return {"ivr": 50.0, "iv_percentile": 50.0}

    hv_min = float(rolling_hv.min())
    hv_max = float(rolling_hv.max())

    if hv_max == hv_min:
        return {"ivr": 50.0, "iv_percentile": 50.0}

    ivr = (current_iv - hv_min) / (hv_max - hv_min) * 100
    ivr = max(0.0, min(100.0, round(ivr, 1)))

    iv_pct = float((rolling_hv < current_iv).mean()) * 100
    iv_pct = round(iv_pct, 1)

    return {"ivr": ivr, "iv_percentile": iv_pct}
