import { createClient } from '@/lib/supabase/client'
import type { Standing } from '@/types/database'

export async function getStandings(seasonId: string): Promise<Standing[]> {
  const supabase = createClient()

  const [standingsRes, teamsRes] = await Promise.all([
    supabase
      .from('standings')
      .select(`*, team:teams(id, name, short_name, logo_url, primary_color, secondary_color)`)
      .eq('season_id', seasonId)
      .order('points', { ascending: false })
      .order('net_run_rate', { ascending: false }),
    supabase
      .from('teams')
      .select('id, name, short_name, logo_url, primary_color, secondary_color')
      .eq('season_id', seasonId),
  ])

  if (standingsRes.error) throw standingsRes.error

  const standings: Standing[] = standingsRes.data || []
  const teams = teamsRes.data || []

  const standingTeamIds = new Set(standings.map(s => s.team_id))
  const teamsWithoutStanding = teams.filter(t => !standingTeamIds.has(t.id))

  const extraEntries: Standing[] = teamsWithoutStanding.map(team => ({
    id: `placeholder-${team.id}`,
    season_id: seasonId,
    team_id: team.id,
    team,
    matches_played: 0,
    wins: 0,
    losses: 0,
    ties: 0,
    no_results: 0,
    points: 0,
    net_run_rate: 0,
    runs_for: 0,
    overs_for: 0,
    runs_against: 0,
    overs_against: 0,
    created_at: '',
    updated_at: '',
  } as Standing))

  return [...standings, ...extraEntries]
}

export async function getTeamStanding(seasonId: string, teamId: string): Promise<Standing | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('standings')
    .select('*')
    .eq('season_id', seasonId)
    .eq('team_id', teamId)
    .single()
  if (error) return null
  return data
}

export async function upsertStanding(standing: Partial<Standing> & { season_id: string; team_id: string }): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('standings').upsert(standing, { onConflict: 'season_id,team_id' })
  if (error) throw error
}
