import { useState } from 'react'
import { useScreenerStore } from '../../store/screenerStore'
import { useStockChain } from '../../hooks/useStockChain'
import { ExpirySelector } from './ExpirySelector'
import { OptionsChainTable } from './OptionsChainTable'
import { LoadingSpinner } from '../common/LoadingSpinner'
import { ErrorBanner } from '../common/ErrorBanner'
import './StockDetail.css'

export function StockDetail() {
  const { selectedTicker, selectTicker } = useScreenerStore()
  const [selectedExpiry, setSelectedExpiry] = useState<string | undefined>()

  const { data, isLoading, isError, refetch } = useStockChain(selectedTicker, selectedExpiry)

  if (!selectedTicker) return null

  return (
    <>
      <div className="drawer-backdrop" onClick={() => selectTicker(null)} />
      <div className="stock-drawer">
        <div className="drawer-header">
          <div>
            <span className="drawer-ticker">{selectedTicker}</span>
            {data && <span className="drawer-price">${data.price.toFixed(2)}</span>}
          </div>
          <div className="drawer-controls">
            {data && (
              <ExpirySelector
                expiries={data.available_expiries}
                selected={selectedExpiry ?? data.expiry}
                onChange={(e) => setSelectedExpiry(e)}
              />
            )}
            <button className="drawer-close" onClick={() => selectTicker(null)}>✕</button>
          </div>
        </div>

        <div className="drawer-body">
          {isLoading && <LoadingSpinner />}
          {isError && <ErrorBanner message="Failed to load options chain." onRetry={refetch} />}
          {data && (
            <>
              <div className="chain-meta">
                Puts chain &nbsp;·&nbsp; {data.dte} DTE &nbsp;·&nbsp; expires {selectedExpiry ?? data.expiry}
                <span className="chain-legend">
                  <span className="legend-target" /> Target (~0.25Δ)
                  <span className="legend-range" /> 0.15–0.35Δ range
                </span>
              </div>
              <OptionsChainTable puts={data.puts} />
            </>
          )}
        </div>
      </div>
    </>
  )
}
