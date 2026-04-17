import type { ChainResponse, ScreenerResponse, ValidateResponse } from '../types'

const BASE = '/api'

async function apiFetch<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`API error ${res.status}: ${url}`)
  return res.json() as Promise<T>
}

export const apiClient = {
  getScreener: (tickers: string[], refresh = false): Promise<ScreenerResponse> =>
    apiFetch(`${BASE}/screener?tickers=${tickers.join(',')}&refresh=${refresh}`),

  getChain: (ticker: string, expiry?: string, refresh = false): Promise<ChainResponse> => {
    const params = new URLSearchParams({ refresh: String(refresh) })
    if (expiry) params.set('expiry', expiry)
    return apiFetch(`${BASE}/stock/${ticker}/chain?${params}`)
  },

  validateTicker: (ticker: string): Promise<ValidateResponse> =>
    apiFetch(`${BASE}/tickers/validate?ticker=${ticker}`),
}
