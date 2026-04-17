import { useMemo } from 'react'
import { useScreenerStore } from '../../store/screenerStore'
import type { ScreenerRow } from '../../types'
import { ColumnHeader } from './ColumnHeader'
import { ScoreBar } from './ScoreBar'
import './ScreenerTable.css'

interface Props {
  rows: ScreenerRow[]
  errors: Record<string, string>
}

const COLUMNS: { col: keyof ScreenerRow; label: string; tooltip: string }[] = [
  { col: 'score', label: 'Score', tooltip: 'Composite wheel score (0–100).\nWeighted: IV Rank 30%, Yield 25%, Liquidity 25%, IV Level 10%, Delta Quality 10%.' },
  { col: 'ticker', label: 'Ticker', tooltip: 'Stock or ETF symbol.' },
  { col: 'price', label: 'Price', tooltip: 'Current underlying price.' },
  { col: 'iv_rank', label: 'IVR', tooltip: 'IV Rank (0–100). How elevated current IV is relative to its 52-week range.\n⚠ HV-based approximation — true IV rank requires paid data.' },
  { col: 'iv', label: 'IV%', tooltip: 'Implied volatility of the target put strike (decimal → displayed as %).' },
  { col: 'delta', label: 'Delta', tooltip: 'Put delta of the ~0.25-delta strike. Negative for puts; represents probability of finishing ITM.' },
  { col: 'strike', label: 'Strike', tooltip: 'Strike price of the target ~0.25-delta put.' },
  { col: 'dte', label: 'DTE', tooltip: 'Days to expiration. Target range 21–60, ideally 45.' },
  { col: 'annualized_yield', label: 'Yield%/yr', tooltip: 'Annualized premium yield = (mid / strike) × (365 / DTE) × 100.' },
  { col: 'theta', label: 'θ/day', tooltip: 'Theta per day per contract (100 shares). Daily time decay collected in $.' },
  { col: 'bid_ask_spread_pct', label: 'Spread%', tooltip: 'Bid-ask spread as % of midpoint. Lower is better (tighter market).' },
  { col: 'open_interest', label: 'OI', tooltip: 'Open interest on the target strike. Higher = more liquid.' },
  { col: 'volume', label: 'Vol', tooltip: 'Today\'s volume on the target strike.' },
]

function fmt(val: unknown, col: keyof ScreenerRow): string {
  if (val == null) return '—'
  const n = Number(val)
  switch (col) {
    case 'price': case 'strike': return `$${n.toFixed(2)}`
    case 'iv': case 'atm_iv': return `${(n * 100).toFixed(1)}%`
    case 'iv_rank': case 'iv_percentile': return `${n.toFixed(1)}`
    case 'delta': return n.toFixed(3)
    case 'annualized_yield': return `${n.toFixed(1)}%`
    case 'theta': return `$${n.toFixed(2)}`
    case 'bid_ask_spread_pct': return `${n.toFixed(1)}%`
    case 'open_interest': case 'volume': return n.toLocaleString()
    default: return String(val)
  }
}

export function ScreenerTable({ rows, errors }: Props) {
  const { sortColumn, sortDirection, filters, selectTicker } = useScreenerStore()

  const sorted = useMemo(() => {
    const filtered = rows.filter((r) => {
      if (r.iv_rank < filters.minIVR || r.iv_rank > filters.maxIVR) return false
      if (r.score < filters.minScore) return false
      if (r.price > filters.maxPrice) return false
      if (r.open_interest < filters.minOI) return false
      return true
    })

    return [...filtered].sort((a, b) => {
      const av = a[sortColumn] as number
      const bv = b[sortColumn] as number
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv))
      return sortDirection === 'desc' ? -cmp : cmp
    })
  }, [rows, sortColumn, sortDirection, filters])

  const errorTickers = Object.entries(errors)

  return (
    <div className="screener-table-wrap">
      {errorTickers.length > 0 && (
        <div className="screener-errors">
          Failed tickers: {errorTickers.map(([t, e]) => `${t} (${e})`).join(', ')}
        </div>
      )}
      <table className="screener-table">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <ColumnHeader key={c.col} col={c.col} label={c.label} tooltip={c.tooltip} />
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr
              key={row.ticker}
              className="screener-row"
              onClick={() => selectTicker(row.ticker)}
            >
              {COLUMNS.map((c) => (
                <td key={c.col} className={`screener-cell ${c.col === 'ticker' ? 'cell-ticker' : ''}`}>
                  {c.col === 'score' ? (
                    <ScoreBar score={row.score} />
                  ) : c.col === 'ticker' ? (
                    <div>
                      <div className="ticker-sym">{row.ticker}</div>
                      <div className="ticker-name">{row.company_name}</div>
                    </div>
                  ) : (
                    fmt(row[c.col], c.col)
                  )}
                </td>
              ))}
            </tr>
          ))}
          {sorted.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="screener-empty">
                No stocks match the current filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
