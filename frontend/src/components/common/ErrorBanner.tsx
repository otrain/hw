import './ErrorBanner.css'

interface Props {
  message: string
  onRetry?: () => void
}

export function ErrorBanner({ message, onRetry }: Props) {
  return (
    <div className="error-banner">
      <span>⚠ {message}</span>
      {onRetry && <button onClick={onRetry}>Retry</button>}
    </div>
  )
}
