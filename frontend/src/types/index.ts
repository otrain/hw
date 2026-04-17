export interface ScoreBreakdown {
  ivr: number
  yield: number
  liquidity: number
  iv_level: number
  delta_quality: number
}

export interface ScreenerRow {
  ticker: string
  company_name: string
  price: number
  market_cap_b: number
  iv: number
  atm_iv: number
  iv_rank: number
  iv_percentile: number
  delta: number
  gamma: number
  theta: number
  vega: number
  strike: number
  dte: number
  expiry_date: string
  premium_mid: number
  premium_per_contract: number
  annualized_yield: number
  bid_ask_spread: number
  bid_ask_spread_pct: number
  open_interest: number
  volume: number
  capital_required: number
  score: number
  score_breakdown: ScoreBreakdown
  available_expiries: string[]
}

export interface ScreenerResponse {
  tickers: ScreenerRow[]
  last_updated: string
  errors: Record<string, string>
  risk_free_rate: number
}

export interface OptionContract {
  strike: number
  bid: number
  ask: number
  mid: number
  iv: number
  delta: number | null
  gamma: number | null
  theta: number | null
  vega: number | null
  open_interest: number
  volume: number
  annualized_yield: number
  bid_ask_spread_pct: number
  in_the_money: boolean
}

export interface ChainResponse {
  ticker: string
  price: number
  expiry: string
  dte: number
  available_expiries: string[]
  puts: OptionContract[]
  calls: OptionContract[]
}

export interface ValidateResponse {
  valid: boolean
  name: string
  price: number
}

export type SortDirection = 'asc' | 'desc'
export type SortColumn = keyof ScreenerRow
