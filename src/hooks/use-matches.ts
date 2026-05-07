'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMatches, getLiveMatches, getMatch, createMatch, updateMatch, deleteMatch, getInnings, getBattingScorecard, getBowlingScorecard, getMatchEvents } from '@/services/matches'
import { QUERY_KEYS } from '@/lib/constants'
import { toast } from 'sonner'
import type { Match } from '@/types/database'

export function useMatches(seasonId: string, status?: string) {
  return useQuery({ queryKey: [...QUERY_KEYS.matches(seasonId), status], queryFn: () => getMatches(seasonId, status), enabled: !!seasonId })
}

export function useLiveMatches(seasonId: string) {
  return useQuery({ queryKey: QUERY_KEYS.liveMatches(seasonId), queryFn: () => getLiveMatches(seasonId), enabled: !!seasonId, refetchInterval: 30000 })
}

export function useMatch(id: string) {
  return useQuery({ queryKey: QUERY_KEYS.match(id), queryFn: () => getMatch(id), enabled: !!id })
}

export function useInnings(matchId: string) {
  return useQuery({ queryKey: ['innings', matchId], queryFn: () => getInnings(matchId), enabled: !!matchId })
}

export function useBattingScorecard(inningsId: string) {
  return useQuery({ queryKey: ['batting-scorecard', inningsId], queryFn: () => getBattingScorecard(inningsId), enabled: !!inningsId })
}

export function useBowlingScorecard(inningsId: string) {
  return useQuery({ queryKey: ['bowling-scorecard', inningsId], queryFn: () => getBowlingScorecard(inningsId), enabled: !!inningsId })
}

export function useMatchEvents(matchId: string) {
  return useQuery({ queryKey: ['match-events', matchId], queryFn: () => getMatchEvents(matchId), enabled: !!matchId })
}

export function useCreateMatch(seasonId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createMatch,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) }); toast.success('Match created') },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateMatch(seasonId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Match> }) => updateMatch(id, updates),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.match(id) })
      toast.success('Match updated')
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteMatch(seasonId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteMatch,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) }); toast.success('Match deleted') },
    onError: (e: Error) => toast.error(e.message),
  })
}
