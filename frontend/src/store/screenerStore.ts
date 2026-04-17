import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SortColumn, SortDirection } from '../types'

const DEFAULT_TICKERS = [
  'SPY', 'QQQ', 'IWM', 'GLD', 'TLT',
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA',
  'TSLA', 'AMD', 'INTC', 'MU', 'AVGO',
  'JPM', 'BAC', 'GS',
  'XOM', 'CVX', 'OXY',
  'COST', 'WMT', 'HD',
  'DIS', 'NFLX', 'PYPL', 'COIN',
]

export interface FilterState {
  minIVR: number
  maxIVR: number
  minScore: number
  maxPrice: number
  minOI: number
}

interface ScreenerStore {
  tickers: string[]
  sortColumn: SortColumn
  sortDirection: SortDirection
  filters: FilterState
  selectedTicker: string | null
  addTicker: (ticker: string) => void
  removeTicker: (ticker: string) => void
  setSort: (col: SortColumn, dir: SortDirection) => void
  setFilters: (f: Partial<FilterState>) => void
  selectTicker: (ticker: string | null) => void
}

export const useScreenerStore = create<ScreenerStore>()(
  persist(
    (set) => ({
      tickers: DEFAULT_TICKERS,
      sortColumn: 'score',
      sortDirection: 'desc',
      filters: {
        minIVR: 0,
        maxIVR: 100,
        minScore: 0,
        maxPrice: 10000,
        minOI: 0,
      },
      selectedTicker: null,

      addTicker: (ticker) =>
        set((s) => ({
          tickers: s.tickers.includes(ticker) ? s.tickers : [...s.tickers, ticker],
        })),

      removeTicker: (ticker) =>
        set((s) => ({ tickers: s.tickers.filter((t) => t !== ticker) })),

      setSort: (col, dir) => set({ sortColumn: col, sortDirection: dir }),

      setFilters: (f) =>
        set((s) => ({ filters: { ...s.filters, ...f } })),

      selectTicker: (ticker) => set({ selectedTicker: ticker }),
    }),
    { name: 'wheel-screener', partialize: (s) => ({ tickers: s.tickers }) }
  )
)
