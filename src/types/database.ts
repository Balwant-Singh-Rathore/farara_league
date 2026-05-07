export type MatchStatus = 'scheduled' | 'toss' | 'live' | 'innings_break' | 'completed' | 'abandoned'
export type SeasonStatus = 'upcoming' | 'active' | 'completed'
export type PlayerRole = 'batsman' | 'bowler' | 'all-rounder' | 'wicket-keeper'
export type BattingStyle = 'right-hand' | 'left-hand'
export type TossDecision = 'bat' | 'bowl'
export type SponsorCategory = 'title' | 'gold' | 'silver' | 'match'
export type GalleryCategory = 'match' | 'team' | 'ceremony' | 'training' | 'other'
export type MatchType = 'league' | 'qualifier' | 'eliminator' | 'semi-final' | 'final'
export type WicketType = 'bowled' | 'caught' | 'lbw' | 'run_out' | 'stumped' | 'hit_wicket' | 'handled_ball' | 'obstructed_field'
export type EventType = 'ball' | 'wicket' | 'four' | 'six' | 'over' | 'innings_end' | 'match_start' | 'match_end' | 'toss' | 'drinks' | 'custom'

export interface Season {
  id: string
  name: string
  year: number
  status: SeasonStatus
  start_date: string | null
  end_date: string | null
  description: string | null
  logo_url: string | null
  banner_url: string | null
  is_current: boolean
  created_at: string
  updated_at: string
}

export interface Venue {
  id: string
  name: string
  location: string | null
  capacity: number | null
  created_at: string
}

export interface Team {
  id: string
  season_id: string
  name: string
  short_name: string
  logo_url: string | null
  primary_color: string
  secondary_color: string
  home_venue_id: string | null
  captain_id: string | null
  description: string | null
  created_at: string
  updated_at: string
  // Joined
  season?: Season
  captain?: Player
  home_venue?: Venue
  team_players?: TeamPlayer[]
}

export interface Player {
  id: string
  season_id: string
  name: string
  date_of_birth: string | null
  batting_style: BattingStyle | null
  bowling_style: string | null
  role: PlayerRole
  image_url: string | null
  jersey_number: number | null
  created_at: string
  updated_at: string
  // Joined
  season?: Season
  team_players?: TeamPlayer[]
}

export interface TeamPlayer {
  id: string
  team_id: string
  player_id: string
  is_captain: boolean
  is_vice_captain: boolean
  created_at: string
  // Joined
  team?: Team
  player?: Player
}

export interface Match {
  id: string
  season_id: string
  match_number: number
  match_type: MatchType
  team1_id: string
  team2_id: string
  venue_id: string | null
  scheduled_at: string | null
  status: MatchStatus
  toss_winner_id: string | null
  toss_decision: TossDecision | null
  batting_first_id: string | null
  winner_id: string | null
  result_text: string | null
  player_of_match: string | null
  overs: number
  notes: string | null
  created_at: string
  updated_at: string
  // Joined
  season?: Season
  team1?: Team
  team2?: Team
  venue?: Venue
  toss_winner?: Team
  batting_first?: Team
  winner?: Team
  player_of_match_player?: Player
  innings?: Innings[]
}

export interface Innings {
  id: string
  match_id: string
  batting_team_id: string
  bowling_team_id: string
  innings_number: 1 | 2
  total_runs: number
  total_wickets: number
  total_overs: number
  extras: number
  wide_balls: number
  no_balls: number
  byes: number
  leg_byes: number
  status: 'not_started' | 'in_progress' | 'completed'
  created_at: string
  updated_at: string
  // Joined
  batting_team?: Team
  bowling_team?: Team
  overs?: Over[]
  batting_scorecards?: BattingScorecard[]
  bowling_scorecards?: BowlingScorecard[]
}

export interface Over {
  id: string
  innings_id: string
  over_number: number
  bowler_id: string
  runs_in_over: number
  wickets_in_over: number
  is_maiden: boolean
  created_at: string
  // Joined
  bowler?: Player
  balls?: Ball[]
}

export interface Ball {
  id: string
  over_id: string
  innings_id: string
  ball_number: number
  batsman_id: string
  bowler_id: string
  runs: number
  is_four: boolean
  is_six: boolean
  is_wide: boolean
  is_no_ball: boolean
  is_bye: boolean
  is_leg_bye: boolean
  is_wicket: boolean
  wicket_type: WicketType | null
  fielder_id: string | null
  commentary: string | null
  created_at: string
  // Joined
  batsman?: Player
  bowler?: Player
  fielder?: Player
}

export interface BattingScorecard {
  id: string
  innings_id: string
  player_id: string
  batting_position: number | null
  runs: number
  balls_faced: number
  fours: number
  sixes: number
  strike_rate: number
  is_out: boolean
  dismissal_type: string | null
  bowler_id: string | null
  fielder_id: string | null
  is_not_out: boolean
  created_at: string
  updated_at: string
  // Joined
  player?: Player
  bowler?: Player
  fielder?: Player
}

export interface BowlingScorecard {
  id: string
  innings_id: string
  player_id: string
  overs: number
  maidens: number
  runs_conceded: number
  wickets: number
  economy: number
  wides: number
  no_balls: number
  created_at: string
  updated_at: string
  // Joined
  player?: Player
}

export interface Standing {
  id: string
  season_id: string
  team_id: string
  matches_played: number
  wins: number
  losses: number
  ties: number
  no_results: number
  points: number
  runs_for: number
  overs_for: number
  runs_against: number
  overs_against: number
  net_run_rate: number
  created_at: string
  updated_at: string
  // Joined
  team?: Team
}

export interface PlayerStatistics {
  id: string
  season_id: string
  player_id: string
  team_id: string | null
  matches_played: number
  innings_batted: number
  total_runs: number
  balls_faced: number
  highest_score: number
  fours: number
  sixes: number
  fifties: number
  hundreds: number
  batting_average: number
  batting_strike_rate: number
  not_outs: number
  innings_bowled: number
  overs_bowled: number
  wickets: number
  runs_conceded: number
  best_bowling_wickets: number
  best_bowling_runs: number
  bowling_average: number
  economy: number
  bowling_strike_rate: number
  catches: number
  stumpings: number
  run_outs: number
  player_of_match_count: number
  created_at: string
  updated_at: string
  // Joined
  player?: Player
  team?: Team
}

export interface Sponsor {
  id: string
  season_id: string
  name: string
  logo_url: string | null
  banner_url: string | null
  website_url: string | null
  category: SponsorCategory
  display_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Announcement {
  id: string
  season_id: string | null
  title: string
  content: string
  image_url: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface Gallery {
  id: string
  season_id: string | null
  match_id: string | null
  title: string | null
  image_url: string
  caption: string | null
  category: GalleryCategory
  display_order: number
  is_published: boolean
  created_at: string
}

export interface MatchEvent {
  id: string
  match_id: string
  innings_id: string | null
  event_type: EventType
  description: string
  over_number: number | null
  runs_at_event: number | null
  wickets_at_event: number | null
  created_at: string
}

export interface Banner {
  id: string
  title: string
  subtitle: string | null
  image_url: string
  link_url: string | null
  display_order: number
  is_active: boolean
  season_id: string | null
  created_at: string
  updated_at: string
}

export interface TournamentSetting {
  id: string
  key: string
  value: string | null
  description: string | null
  updated_at: string
}

export interface LiveMatchData {
  match: Match
  current_innings: Innings | null
  batting_scorecard: BattingScorecard[]
  bowling_scorecard: BowlingScorecard[]
  current_over: Over | null
  last_balls: Ball[]
  events: MatchEvent[]
  run_rate: number
  required_run_rate: number | null
  partnership_runs: number
  partnership_balls: number
}
