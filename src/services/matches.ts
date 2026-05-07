import { createClient } from '@/lib/supabase/client'
import type { Match, Innings, Over, Ball, BattingScorecard, BowlingScorecard, MatchEvent } from '@/types/database'

const MATCH_SELECT = `
  *,
  team1:teams!matches_team1_id_fkey(id, name, short_name, logo_url, primary_color, secondary_color),
  team2:teams!matches_team2_id_fkey(id, name, short_name, logo_url, primary_color, secondary_color),
  venue:venues(id, name, location),
  toss_winner:teams!matches_toss_winner_id_fkey(id, name, short_name),
  winner:teams!matches_winner_id_fkey(id, name, short_name, logo_url),
  player_of_match_player:players!matches_player_of_match_fkey(id, name, image_url),
  innings(
    id, innings_number, total_runs, total_wickets, total_overs, extras, status,
    batting_team:teams!innings_batting_team_id_fkey(id, name, short_name, logo_url)
  )
`

// Richer select for single-match pages (scoring, detail) — includes squad rosters
const MATCH_DETAIL_SELECT = `
  *,
  team1:teams!matches_team1_id_fkey(
    id, name, short_name, logo_url, primary_color, secondary_color,
    team_players(
      id, player_id, is_captain, is_vice_captain,
      player:players(id, name, role, jersey_number)
    )
  ),
  team2:teams!matches_team2_id_fkey(
    id, name, short_name, logo_url, primary_color, secondary_color,
    team_players(
      id, player_id, is_captain, is_vice_captain,
      player:players(id, name, role, jersey_number)
    )
  ),
  venue:venues(id, name, location),
  toss_winner:teams!matches_toss_winner_id_fkey(id, name, short_name),
  winner:teams!matches_winner_id_fkey(id, name, short_name, logo_url),
  player_of_match_player:players!matches_player_of_match_fkey(id, name, image_url),
  innings(
    id, innings_number, total_runs, total_wickets, total_overs, extras, status,
    batting_team:teams!innings_batting_team_id_fkey(id, name, short_name, logo_url)
  )
`

export async function getMatches(seasonId: string, status?: string): Promise<Match[]> {
  const supabase = createClient()
  let query = supabase.from('matches').select(MATCH_SELECT).eq('season_id', seasonId).order('scheduled_at', { ascending: true })
  if (status) query = query.eq('status', status)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getMatchesByTeam(teamId: string): Promise<Match[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('matches')
    .select(MATCH_SELECT)
    .or(`team1_id.eq.${teamId},team2_id.eq.${teamId}`)
    .eq('status', 'completed')
    .order('scheduled_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getLiveMatches(seasonId: string): Promise<Match[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('matches')
    .select(MATCH_SELECT)
    .eq('season_id', seasonId)
    .in('status', ['live', 'toss', 'innings_break'])
    .order('scheduled_at')
  if (error) throw error
  return data
}

export async function getMatch(id: string): Promise<Match | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('matches')
    .select(MATCH_DETAIL_SELECT)
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createMatch(match: Omit<Match, 'id' | 'created_at' | 'updated_at' | 'team1' | 'team2' | 'venue' | 'toss_winner' | 'winner' | 'player_of_match_player' | 'innings' | 'batting_first' | 'season'>): Promise<Match> {
  const supabase = createClient()
  const { data, error } = await supabase.from('matches').insert(match).select().single()
  if (error) throw error
  return data
}

export async function updateMatch(id: string, updates: Partial<Match>): Promise<Match> {
  const supabase = createClient()
  const { data, error } = await supabase.from('matches').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteMatch(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('matches').delete().eq('id', id)
  if (error) throw error
}

// ---- Innings ----
export async function getInnings(matchId: string): Promise<Innings[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('innings')
    .select(`
      *,
      batting_team:teams!innings_batting_team_id_fkey(id, name, short_name, logo_url),
      bowling_team:teams!innings_bowling_team_id_fkey(id, name, short_name, logo_url)
    `)
    .eq('match_id', matchId)
    .order('innings_number')
  if (error) throw error
  return data
}

export async function createInnings(innings: Omit<Innings, 'id' | 'created_at' | 'updated_at' | 'batting_team' | 'bowling_team' | 'overs' | 'batting_scorecards' | 'bowling_scorecards'>): Promise<Innings> {
  const supabase = createClient()
  const { data, error } = await supabase.from('innings').insert(innings).select().single()
  if (error) throw error
  return data
}

export async function updateInnings(id: string, updates: Partial<Innings>): Promise<Innings> {
  const supabase = createClient()
  const { data, error } = await supabase.from('innings').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

// ---- Overs ----
export async function getOvers(inningsId: string): Promise<Over[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('overs')
    .select(`*, bowler:players(id, name), balls(*)`)
    .eq('innings_id', inningsId)
    .order('over_number')
  if (error) throw error
  return data
}

export async function createOver(over: Omit<Over, 'id' | 'created_at' | 'bowler' | 'balls'>): Promise<Over> {
  const supabase = createClient()
  const { data, error } = await supabase.from('overs').insert(over).select().single()
  if (error) throw error
  return data
}

export async function updateOver(id: string, updates: Partial<Over>): Promise<Over> {
  const supabase = createClient()
  const { data, error } = await supabase.from('overs').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

// ---- Balls ----
export async function addBall(ball: Omit<Ball, 'id' | 'created_at' | 'batsman' | 'bowler' | 'fielder'>): Promise<Ball> {
  const supabase = createClient()
  const { data, error } = await supabase.from('balls').insert(ball).select().single()
  if (error) throw error
  return data
}

export async function deleteBall(ballId: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('balls').delete().eq('id', ballId)
  if (error) throw error
}

export async function getLegalBallCount(inningsId: string): Promise<number> {
  const supabase = createClient()
  const { count, error } = await supabase
    .from('balls')
    .select('id', { count: 'exact', head: true })
    .eq('innings_id', inningsId)
    .eq('is_wide', false)
    .eq('is_no_ball', false)
  if (error) throw error
  return count || 0
}

export async function getLastBalls(inningsId: string, limit = 12): Promise<Ball[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('balls')
    .select(`*, batsman:players!balls_batsman_id_fkey(id, name), bowler:players!balls_bowler_id_fkey(id, name)`)
    .eq('innings_id', inningsId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data.reverse()
}

// ---- Scorecards ----
export async function getBattingScorecard(inningsId: string): Promise<BattingScorecard[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('batting_scorecards')
    .select(`
      *,
      player:players!batting_scorecards_player_id_fkey(id, name, image_url),
      bowler:players!batting_scorecards_bowler_id_fkey(id, name),
      fielder:players!batting_scorecards_fielder_id_fkey(id, name)
    `)
    .eq('innings_id', inningsId)
    .order('batting_position')
  if (error) throw error
  return data
}

export async function getBowlingScorecard(inningsId: string): Promise<BowlingScorecard[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('bowling_scorecards')
    .select(`*, player:players(id, name, image_url)`)
    .eq('innings_id', inningsId)
    .order('overs', { ascending: false })
  if (error) throw error
  return data
}

export async function upsertBattingScorecard(sc: Partial<BattingScorecard> & { innings_id: string; player_id: string }): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('batting_scorecards').upsert(sc, { onConflict: 'innings_id,player_id' })
  if (error) throw error
}

export async function upsertBowlingScorecard(sc: Partial<BowlingScorecard> & { innings_id: string; player_id: string }): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('bowling_scorecards').upsert(sc, { onConflict: 'innings_id,player_id' })
  if (error) throw error
}

// ---- Match Events ----
export async function getMatchEvents(matchId: string): Promise<MatchEvent[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('match_events')
    .select('*')
    .eq('match_id', matchId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) throw error
  return data
}

export async function addMatchEvent(event: Omit<MatchEvent, 'id' | 'created_at'>): Promise<MatchEvent> {
  const supabase = createClient()
  const { data, error } = await supabase.from('match_events').insert(event).select().single()
  if (error) throw error
  return data
}
