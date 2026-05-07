import { createClient } from '@/lib/supabase/client'
import type { Team } from '@/types/database'

export async function getTeams(seasonId: string): Promise<Team[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('teams')
    .select(`
      *,
      captain:players!teams_captain_fk(id, name, image_url, role),
      home_venue:venues(id, name, location),
      team_players(
        id, is_captain, is_vice_captain,
        player:players(id, name, image_url, role, jersey_number)
      )
    `)
    .eq('season_id', seasonId)
    .order('name')
  if (error) throw error
  return data
}

export async function getTeam(id: string): Promise<Team | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('teams')
    .select(`
      *,
      season:seasons(id, name, year),
      captain:players!teams_captain_fk(id, name, image_url, role),
      home_venue:venues(id, name, location),
      team_players(
        id, is_captain, is_vice_captain,
        player:players(id, name, image_url, role, jersey_number, batting_style, bowling_style)
      )
    `)
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createTeam(team: Omit<Team, 'id' | 'created_at' | 'updated_at' | 'season' | 'captain' | 'home_venue' | 'team_players'>): Promise<Team> {
  const supabase = createClient()
  const { data, error } = await supabase.from('teams').insert(team).select().single()
  if (error) throw error
  return data
}

export async function updateTeam(id: string, updates: Partial<Team>): Promise<Team> {
  const supabase = createClient()
  const { data, error } = await supabase.from('teams').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteTeam(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('teams').delete().eq('id', id)
  if (error) throw error
}

export async function addPlayerToTeam(teamId: string, playerId: string, isCaptain = false, isViceCaptain = false) {
  const supabase = createClient()
  const { error } = await supabase.from('team_players').insert({ team_id: teamId, player_id: playerId, is_captain: isCaptain, is_vice_captain: isViceCaptain })
  if (error) throw error
}

export async function updateTeamPlayerRole(teamId: string, playerId: string, isCaptain: boolean, isViceCaptain: boolean) {
  const supabase = createClient()
  const { error } = await supabase
    .from('team_players')
    .update({ is_captain: isCaptain, is_vice_captain: isViceCaptain })
    .eq('team_id', teamId)
    .eq('player_id', playerId)
  if (error) throw error
}

export async function removePlayerFromTeam(teamId: string, playerId: string) {
  const supabase = createClient()
  const { error } = await supabase.from('team_players').delete().eq('team_id', teamId).eq('player_id', playerId)
  if (error) throw error
}
