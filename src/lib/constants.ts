export const TOURNAMENT_NAME = 'Farara Cricket League'
export const TOURNAMENT_SHORT = 'FCL'
export const TOURNAMENT_TAGLINE = 'Village Cricket, Champions Made'

export const BRAND_COLORS = {
  primary: '#0f172a',
  secondary: '#e94560',
  accent: '#f59e0b',
  gradient: 'from-slate-900 via-blue-950 to-slate-900',
}

export const MATCH_STATUSES = {
  scheduled: 'Upcoming',
  toss: 'Toss',
  live: 'LIVE',
  innings_break: 'Break',
  completed: 'Completed',
  abandoned: 'Abandoned',
} as const

export const PLAYER_ROLES = {
  batsman: 'Batsman',
  bowler: 'Bowler',
  'all-rounder': 'All-Rounder',
  'wicket-keeper': 'Wicket-Keeper',
} as const

export const SPONSOR_CATEGORIES = {
  title: 'Title Sponsor',
  gold: 'Gold Sponsor',
  silver: 'Silver Sponsor',
  match: 'Match Sponsor',
} as const

export const PAGINATION = {
  default: 10,
  players: 20,
  matches: 12,
  gallery: 24,
} as const

export const QUERY_KEYS = {
  seasons: ['seasons'],
  season: (id: string) => ['seasons', id],
  currentSeason: ['seasons', 'current'],
  teams: (seasonId: string) => ['teams', seasonId],
  team: (id: string) => ['teams', 'detail', id],
  players: (seasonId: string) => ['players', seasonId],
  player: (id: string) => ['players', 'detail', id],
  matches: (seasonId: string) => ['matches', seasonId],
  liveMatches: (seasonId: string) => ['matches', seasonId, 'live'],
  match: (id: string) => ['matches', 'detail', id],
  standings: (seasonId: string) => ['standings', seasonId],
  playerStats: (seasonId: string) => ['player-stats', seasonId],
  sponsors: (seasonId: string) => ['sponsors', seasonId],
  announcements: ['announcements'],
  gallery: ['gallery'],
  banners: ['banners'],
  settings: ['settings'],
} as const
