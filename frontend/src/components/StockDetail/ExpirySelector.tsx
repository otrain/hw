import './ExpirySelector.css'

interface Props {
  expiries: string[]
  selected: string
  onChange: (expiry: string) => void
}

function dte(expiry: string): number {
  const diff = new Date(expiry).getTime() - Date.now()
  return Math.round(diff / (1000 * 60 * 60 * 24))
}

export function ExpirySelector({ expiries, selected, onChange }: Props) {
  return (
    <div className="expiry-selector">
      <label>Expiry</label>
      <select value={selected} onChange={(e) => onChange(e.target.value)}>
        {expiries.map((e) => (
          <option key={e} value={e}>
            {e} ({dte(e)}d)
          </option>
        ))}
      </select>
    </div>
  )
}
