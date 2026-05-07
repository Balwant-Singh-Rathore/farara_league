'use client'
import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { QUERY_KEYS } from '@/lib/constants'

export function useRealtimeMatch(matchId: string, seasonId: string) {
  const qc = useQueryClient()
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase.channel(`match:${matchId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `id=eq.${matchId}` }, () => {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.match(matchId) })
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'innings', filter: `match_id=eq.${matchId}` }, () => {
        qc.invalidateQueries({ queryKey: ['innings', matchId] })
        qc.invalidateQueries({ queryKey: QUERY_KEYS.match(matchId) })
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'balls' }, () => {
        qc.invalidateQueries({ queryKey: ['batting-scorecard'] })
        qc.invalidateQueries({ queryKey: ['bowling-scorecard'] })
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'match_events', filter: `match_id=eq.${matchId}` }, () => {
        qc.invalidateQueries({ queryKey: ['match-events', matchId] })
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [matchId, seasonId, qc, supabase])
}

export function useRealtimeStandings(seasonId: string) {
  const qc = useQueryClient()
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase.channel(`standings:${seasonId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'standings', filter: `season_id=eq.${seasonId}` }, () => {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.standings(seasonId) })
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [seasonId, qc, supabase])
}

export function useRealtimeLiveMatches(seasonId: string) {
  const qc = useQueryClient()
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase.channel(`live-matches:${seasonId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches', filter: `season_id=eq.${seasonId}` }, () => {
        qc.invalidateQueries({ queryKey: QUERY_KEYS.liveMatches(seasonId) })
        qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) })
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [seasonId, qc, supabase])
}
