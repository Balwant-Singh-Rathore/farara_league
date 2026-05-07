import { createClient } from '@/lib/supabase/client'
import type { Player, PlayerStatistics } from '@/types/database'

export async function getPlayers(seasonId: string): Promise<Player[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('players')
    .select(`
      *,
      team_players(
        team_id, is_captain,
        team:teams(id, name, short_name, logo_url, primary_color, secondary_color)
      )
    `)
    .eq('season_id', seasonId)
    .order('name')
  if (error) throw error
  return data
}

export async function getPlayer(id: string): Promise<Player | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('players')
    .select(`
      *,
      season:seasons(id, name, year),
      team_players(
        team_id, is_captain, is_vice_captain,
        team:teams(id, name, short_name, logo_url, primary_color, secondary_color)
      )
    `)
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createPlayer(player: Omit<Player, 'id' | 'created_at' | 'updated_at' | 'season' | 'team_players'>): Promise<Player> {
  const supabase = createClient()
  const { data, error } = await supabase.from('players').insert(player).select().single()
  if (error) throw error
  return data
}

export async function updatePlayer(id: string, updates: Partial<Player>): Promise<Player> {
  const supabase = createClient()
  const { data, error } = await supabase.from('players').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deletePlayer(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('players').delete().eq('id', id)
  if (error) throw error
}

export async function getPlayerStatistics(seasonId: string): Promise<PlayerStatistics[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('player_statistics')
    .select(`
      *,
      player:players(id, name, image_url, role),
      team:teams(id, name, short_name, logo_url)
    `)
    .eq('season_id', seasonId)
    .order('total_runs', { ascending: false })
  if (error) throw error
  return data
}

export async function getPlayerStats(playerId: string, seasonId: string): Promise<PlayerStatistics | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('player_statistics')
    .select('*')
    .eq('player_id', playerId)
    .eq('season_id', seasonId)
    .single()
  if (error) return null
  return data
}

export async function upsertPlayerStats(stats: Partial<PlayerStatistics> & { player_id: string; season_id: string }): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('player_statistics').upsert(stats, { onConflict: 'season_id,player_id' })
  if (error) throw error
}
