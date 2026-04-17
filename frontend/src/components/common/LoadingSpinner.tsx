import './LoadingSpinner.css'

export function LoadingSpinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <span>Loading options data…</span>
    </div>
  )
}
