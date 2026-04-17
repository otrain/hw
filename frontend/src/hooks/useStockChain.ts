import { useQuery } from '@tanstack/react-query'
import { apiClient } from '../api/client'

export function useStockChain(ticker: string | null, expiry?: string) {
  return useQuery({
    queryKey: ['chain', ticker, expiry],
    queryFn: () => apiClient.getChain(ticker!, expiry),
    enabled: !!ticker,
    staleTime: 1000 * 60 * 15,
    retry: 1,
  })
}
