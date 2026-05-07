'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getTeams, getTeam, createTeam, updateTeam, deleteTeam } from '@/services/teams'
import { QUERY_KEYS } from '@/lib/constants'
import { toast } from 'sonner'
import type { Team } from '@/types/database'

export function useTeams(seasonId: string) {
  return useQuery({ queryKey: QUERY_KEYS.teams(seasonId), queryFn: () => getTeams(seasonId), enabled: !!seasonId })
}

export function useTeam(id: string) {
  return useQuery({ queryKey: QUERY_KEYS.team(id), queryFn: () => getTeam(id), enabled: !!id })
}

export function useCreateTeam(seasonId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createTeam,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.teams(seasonId) }); toast.success('Team created') },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateTeam(seasonId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Team> }) => updateTeam(id, updates),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.teams(seasonId) }); toast.success('Team updated') },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteTeam(seasonId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: deleteTeam,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.teams(seasonId) }); toast.success('Team deleted') },
    onError: (e: Error) => toast.error(e.message),
  })
}
