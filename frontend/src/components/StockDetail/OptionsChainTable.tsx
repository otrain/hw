import type { OptionContract } from '../../types'
import './OptionsChainTable.css'

interface Props {
  puts: OptionContract[]
}

function fmt(val: number | null | undefined, type: string): string {
  if (val == null) return '—'
  switch (type) {
    case 'strike': return `$${val.toFixed(2)}`
    case 'price': return `$${val.toFixed(2)}`
    case 'iv': return `${(val * 100).toFixed(1)}%`
    case 'delta': return val.toFixed(3)
    case 'theta': return `$${val.toFixed(2)}`
    case 'vega': return `$${val.toFixed(2)}`
    case 'pct': return `${val.toFixed(1)}%`
    case 'int': return val.toLocaleString()
    default: return val.toFixed(2)
  }
}

export function OptionsChainTable({ puts }: Props) {
  const targetRow = puts.reduce<OptionContract | null>((best, row) => {
    if (!row.delta) return best
    if (!best || !best.delta) return row
    return Math.abs(Math.abs(row.delta) - 0.25) < Math.abs(Math.abs(best.delta) - 0.25) ? row : best
  }, null)

  return (
    <div className="chain-table-wrap">
      <table className="chain-table">
        <thead>
          <tr>
            <th>Strike</th>
            <th>Delta</th>
            <th>θ/day</th>
            <th>Vega</th>
            <th>IV%</th>
            <th>Bid</th>
            <th>Ask</th>
            <th>Mid</th>
            <th>Yield%/yr</th>
            <th>OI</th>
            <th>Volume</th>
            <th>Spread%</th>
          </tr>
        </thead>
        <tbody>
          {puts.map((row) => {
            const deltaAbs = Math.abs(row.delta ?? 0)
            const isTarget = targetRow?.strike === row.strike
            const inRange = deltaAbs >= 0.15 && deltaAbs <= 0.35
            return (
              <tr
                key={row.strike}
                className={`chain-row ${isTarget ? 'chain-row--target' : ''} ${inRange ? 'chain-row--range' : ''} ${row.in_the_money ? 'chain-row--itm' : ''}`}
              >
                <td className="chain-strike">{fmt(row.strike, 'strike')}</td>
                <td>{fmt(row.delta, 'delta')}</td>
                <td>{fmt(row.theta, 'theta')}</td>
                <td>{fmt(row.vega, 'vega')}</td>
                <td>{fmt(row.iv, 'iv')}</td>
                <td>{fmt(row.bid, 'price')}</td>
                <td>{fmt(row.ask, 'price')}</td>
                <td className="chain-mid">{fmt(row.mid, 'price')}</td>
                <td>{fmt(row.annualized_yield, 'pct')}</td>
                <td>{fmt(row.open_interest, 'int')}</td>
                <td>{fmt(row.volume, 'int')}</td>
                <td>{fmt(row.bid_ask_spread_pct, 'pct')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
