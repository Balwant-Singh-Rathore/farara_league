'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createSeason, deleteSeason, getCurrentSeason, getSeasons, updateSeason } from '@/services/seasons'
import { QUERY_KEYS } from '@/lib/constants'
import { toast } from 'sonner'
import type { Season } from '@/types/database'

export function useSeasons() {
  return useQuery({ queryKey: QUERY_KEYS.seasons, queryFn: getSeasons })
}

export function useCurrentSeason() {
  return useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
}

export function useCreateSeason() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createSeason,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.seasons }); toast.success('Season created') },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateSeason() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Season> }) => updateSeason(id, updates),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.seasons }); toast.success('Season updated') },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteSeason() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteSeason,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.seasons }); toast.success('Season deleted') },
    onError: (e: Error) => toast.error(e.message),
  })
}
