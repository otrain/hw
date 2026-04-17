import { useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../api/client'
import { useScreenerStore } from '../store/screenerStore'

export function useScreener() {
  const tickers = useScreenerStore((s) => s.tickers)
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['screener', tickers],
    queryFn: () => apiClient.getScreener(tickers),
    staleTime: 1000 * 60 * 15,
    refetchInterval: false,
    retry: 1,
  })

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['screener'] })
  }

  return { ...query, refresh }
}
