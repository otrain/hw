import { useScreener } from './hooks/useScreener'
import { ScreenerTable } from './components/ScreenerTable/ScreenerTable'
import { FilterBar } from './components/FilterBar/FilterBar'
import { StockDetail } from './components/StockDetail/StockDetail'
import { AddTicker } from './components/AddTicker/AddTicker'
import { LoadingSpinner } from './components/common/LoadingSpinner'
import { ErrorBanner } from './components/common/ErrorBanner'
import './App.css'

export function App() {
  const { data, isLoading, isError, refresh, isFetching } = useScreener()

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>Option Wheel Screener</h1>
          <span className="header-sub">
            {data ? `${data.tickers.length} stocks · updated ${new Date(data.last_updated).toLocaleTimeString()}` : ''}
          </span>
        </div>
        <div className="header-right">
          <AddTicker />
          <button className="btn-refresh" onClick={refresh} disabled={isFetching}>
            {isFetching ? 'Refreshing…' : '↺ Refresh'}
          </button>
        </div>
      </header>

      <FilterBar />

      <main className="app-main">
        {isLoading && <LoadingSpinner />}
        {isError && (
          <ErrorBanner
            message="Failed to load screener data. Check backend is running."
            onRetry={refresh}
          />
        )}
        {data && (
          <ScreenerTable rows={data.tickers} errors={data.errors} />
        )}
      </main>

      <StockDetail />
    </div>
  )
}
