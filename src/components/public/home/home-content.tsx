'use client'
import Link from 'next/link'
import { ChevronRight, Star, Trophy, TrendingUp, Zap, Calendar, Shield } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getLiveMatches, getMatches } from '@/services/matches'
import { getPlayerStatistics } from '@/services/players'
import { getSponsors } from '@/services/content'
import { getCurrentSeason } from '@/services/seasons'
import { getTeams } from '@/services/teams'
import { QUERY_KEYS } from '@/lib/constants'
import { MatchCard } from '@/components/public/matches/match-card'
import { PointsTable } from '@/components/public/standings/points-table'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { getInitials } from '@/lib/utils'

/* ─── Section Header ─────────────────────────────────────── */
function SectionHeader({ title, href, icon: Icon }: {
  title: string; href: string; icon?: React.ElementType
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="h-9 w-9 rounded-xl bg-[#1B2B6B] flex items-center justify-center shadow-navy">
            <Icon className="h-4 w-4 text-white" />
          </div>
        )}
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D1635]">{title}</h2>
      </div>
      <Button asChild variant="ghost" size="sm" className="text-[#6874A0] hover:text-[#1B2B6B] text-xs gap-1 rounded-lg">
        <Link href={href}>View All <ChevronRight className="h-3.5 w-3.5" /></Link>
      </Button>
    </div>
  )
}

/* ─── Sponsor Strip ────────────────────────────────────── */
function SponsorsStrip({ seasonId }: { seasonId: string }) {
  const { data: sponsors } = useQuery({
    queryKey: QUERY_KEYS.sponsors(seasonId),
    queryFn: () => getSponsors(seasonId),
    enabled: !!seasonId,
  })
  if (!sponsors || sponsors.length === 0) return null

  return (
    <section className="bg-white border-y border-[#D6DFFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <p className="text-center text-[10px] text-[#94A3C4] uppercase tracking-[0.2em] font-bold mb-5">
          Our Sponsors &amp; Partners
        </p>
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
          {sponsors.map(sponsor => (
            <a
              key={sponsor.id}
              href={sponsor.website_url || '#'}
              target={sponsor.website_url ? '_blank' : '_self'}
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 group"
            >
              {sponsor.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sponsor.logo_url} alt={sponsor.name} className="h-10 object-contain opacity-60 group-hover:opacity-100 transition-opacity" />
              ) : (
                <div className="h-10 px-6 bg-[#EEF2FF] border border-[#D6DFFC] rounded-xl flex items-center justify-center text-sm font-bold text-[#1B2B6B] group-hover:bg-[#D6DFFC] transition-all">
                  {sponsor.name}
                </div>
              )}
              <span className="text-[10px] text-[#94A3C4] group-hover:text-[#6874A0] transition-colors font-medium">
                {sponsor.category === 'title' ? 'Title Sponsor' : sponsor.category === 'gold' ? 'Gold Partner' : sponsor.category === 'silver' ? 'Silver Partner' : 'Match Sponsor'}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Match Tabs ──────────────────────────────────────── */
function MatchTabs({ seasonId }: { seasonId: string }) {
  const { data: liveMatches } = useQuery({
    queryKey: QUERY_KEYS.liveMatches(seasonId),
    queryFn: () => getLiveMatches(seasonId),
    enabled: !!seasonId,
    refetchInterval: 30000,
  })
  const { data: allMatches } = useQuery({
    queryKey: QUERY_KEYS.matches(seasonId),
    queryFn: () => getMatches(seasonId),
    enabled: !!seasonId,
  })

  const upcomingMatches = allMatches?.filter(m => m.status === 'scheduled').slice(0, 6) || []
  const recentMatches   = allMatches?.filter(m => m.status === 'completed').slice(-6).reverse() || []
  const hasLive = liveMatches && liveMatches.length > 0
  const defaultTab = hasLive ? 'live' : upcomingMatches.length > 0 ? 'upcoming' : 'results'

  return (
    <section>
      <SectionHeader title="Matches" href="/matches" icon={Zap} />
      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-6 bg-[#EEF2FF] border border-[#D6DFFC] p-1 rounded-xl h-auto">
          <TabsTrigger value="live" className="rounded-lg text-xs sm:text-sm gap-2 data-[state=active]:bg-white data-[state=active]:text-[#1B2B6B] data-[state=active]:shadow-card text-[#6874A0]">
            {hasLive && <span className="h-2 w-2 rounded-full bg-red-500 live-dot shrink-0" />}
            Live
            {hasLive && <span className="bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{liveMatches!.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="rounded-lg text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:text-[#1B2B6B] data-[state=active]:shadow-card text-[#6874A0]">
            Upcoming
            {upcomingMatches.length > 0 && <span className="ml-1.5 bg-[#EEF2FF] text-[#1B2B6B] text-[10px] font-bold px-1.5 py-0.5 rounded-full">{upcomingMatches.length}</span>}
          </TabsTrigger>
          <TabsTrigger value="results" className="rounded-lg text-xs sm:text-sm data-[state=active]:bg-white data-[state=active]:text-[#1B2B6B] data-[state=active]:shadow-card text-[#6874A0]">
            Results
          </TabsTrigger>
        </TabsList>

        <TabsContent value="live">
          {!hasLive ? (
            <EmptyState icon="📡" title="No live matches right now" desc="Check back during match hours for live scores" href="/matches" cta="See all matches" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {liveMatches!.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming">
          {upcomingMatches.length === 0 ? (
            <EmptyState icon="📅" title="No upcoming matches scheduled yet" desc="Check back soon for the fixture list" href="/matches" cta="View all matches" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {upcomingMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="results">
          {recentMatches.length === 0 ? (
            <EmptyState icon="🏁" title="No completed matches yet" desc="Results will appear here after matches are played" href="/matches" cta="View all matches" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {recentMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </section>
  )
}

function EmptyState({ icon, title, desc, href, cta }: { icon: string; title: string; desc: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl border border-[#D6DFFC] bg-white">
      <span className="text-5xl mb-4">{icon}</span>
      <p className="font-semibold text-[#0D1635]">{title}</p>
      <p className="text-[#94A3C4] text-sm mt-1 mb-5">{desc}</p>
      <Button asChild variant="cricket-outline" size="sm" className="rounded-xl">
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  )
}

/* ─── Points Table Section ─────────────────────────────── */
function PointsSection({ seasonId }: { seasonId: string }) {
  return (
    <section>
      <SectionHeader title="Points Table" href="/standings" icon={Star} />
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-5 pb-4 border-b border-[#F3F6FF]">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-sm bg-[#1B2B6B]" />
            <span className="text-xs text-[#6874A0] font-medium">Top 4 qualify for Playoffs</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live updates
          </div>
        </div>
        <PointsTable seasonId={seasonId} />
      </div>
    </section>
  )
}

/* ─── Cap Leaderboard Row ────────────────────────────────── */
function CapRow({ rank, name, team, value, unit, gradient, playerId }: {
  rank: number; name: string; team?: string; value: number; unit: string; gradient: string; playerId: string
}) {
  return (
    <Link href={`/players/${playerId}`} className="flex items-center gap-3 px-4 py-3 hover:bg-[#F8FAFF] transition-colors group rounded-xl">
      <span className={`text-sm font-black w-5 shrink-0 ${rank === 1 ? 'text-amber-500' : rank === 2 ? 'text-slate-400' : rank === 3 ? 'text-amber-700' : 'text-[#C4CEEA]'}`}>
        {rank}
      </span>
      <div className={`h-9 w-9 rounded-xl flex items-center justify-center text-xs font-black text-white shrink-0 ${gradient}`}>
        {getInitials(name)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[#0D1635] truncate group-hover:text-[#1B2B6B] transition-colors">{name}</div>
        {team && <div className="text-xs text-[#94A3C4]">{team}</div>}
      </div>
      <div className="text-right shrink-0">
        <div className="text-sm font-black text-[#0D1635]">{value}</div>
        <div className="text-[10px] text-[#94A3C4] font-medium">{unit}</div>
      </div>
    </Link>
  )
}

/* ─── Top Performers ─────────────────────────────────────── */
function TopPerformers({ seasonId }: { seasonId: string }) {
  const { data: playerStats } = useQuery({
    queryKey: QUERY_KEYS.playerStats(seasonId),
    queryFn: () => getPlayerStatistics(seasonId),
    enabled: !!seasonId,
  })

  const topScorers = [...(playerStats || [])].sort((a, b) => b.total_runs - a.total_runs).slice(0, 5)
  const topWickets = [...(playerStats || [])].sort((a, b) => b.wickets - a.wickets).slice(0, 5)

  return (
    <section>
      <SectionHeader title="Top Performers" href="/players" icon={TrendingUp} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Orange Cap */}
        <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100">
            <div className="h-9 w-9 rounded-xl orange-cap flex items-center justify-center shadow-sm">
              <span className="text-base">🧢</span>
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#0D1635]">Orange Cap</div>
              <div className="text-xs text-[#94A3C4]">Top Run Scorers</div>
            </div>
          </div>
          {topScorers.length === 0 ? (
            <div className="py-10 text-center text-[#94A3C4] text-sm">Stats appear after matches are played</div>
          ) : (
            <div className="p-2">
              {topScorers.map((s, i) => (
                <CapRow
                  key={s.id} rank={i + 1} playerId={s.player_id}
                  name={s.player?.name || 'Unknown'} team={s.team?.short_name}
                  value={s.total_runs} unit="runs"
                  gradient="bg-gradient-to-br from-orange-400 to-red-500"
                />
              ))}
            </div>
          )}
        </div>

        {/* Purple Cap */}
        <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-purple-100">
            <div className="h-9 w-9 rounded-xl purple-cap flex items-center justify-center shadow-sm">
              <span className="text-base">🧢</span>
            </div>
            <div>
              <div className="text-sm font-extrabold text-[#0D1635]">Purple Cap</div>
              <div className="text-xs text-[#94A3C4]">Top Wicket Takers</div>
            </div>
          </div>
          {topWickets.length === 0 ? (
            <div className="py-10 text-center text-[#94A3C4] text-sm">Stats appear after matches are played</div>
          ) : (
            <div className="p-2">
              {topWickets.map((s, i) => (
                <CapRow
                  key={s.id} rank={i + 1} playerId={s.player_id}
                  name={s.player?.name || 'Unknown'} team={s.team?.short_name}
                  value={s.wickets} unit="wickets"
                  gradient="bg-gradient-to-br from-purple-500 to-indigo-600"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ─── About / Tournament Info ─────────────────────────── */
function TournamentInfo({ season, teamCount, playerCount, matchCount }: {
  season: { name: string; description: string | null; start_date: string | null } | null
  teamCount: number
  playerCount: number
  matchCount: number
}) {
  if (!season) return null
  return (
    <section className="bg-gradient-to-br from-[#0A1B52] to-[#1B2B6B] rounded-3xl overflow-hidden">
      <div className="grid md:grid-cols-2">
        <div className="p-8 sm:p-10">
          <div className="inline-flex items-center gap-2 bg-amber-400/15 border border-amber-400/25 text-amber-300 text-xs font-bold px-3 py-1.5 rounded-full mb-6">
            <Trophy className="h-3.5 w-3.5" /> About {season.name}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 leading-snug">
            The Pride of Farara Village
          </h2>
          <p className="text-blue-100/70 leading-relaxed mb-7">
            {season.description || `The Farara Cricket League brings together the best cricketing talent of Farara village. FCL creates a professional tournament experience right here in our community, giving local players a platform to shine and families a reason to celebrate.`}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="sm" className="bg-amber-400 hover:bg-amber-500 text-[#0D1635] font-bold rounded-xl shadow-gold">
              <Link href="/teams"><Shield className="h-4 w-4 mr-1" />Meet the Teams</Link>
            </Button>
          </div>
        </div>

        <div className="p-8 sm:p-10 flex items-center">
          <div className="grid grid-cols-2 gap-4 w-full">
            {[
              { label: 'Teams',         value: teamCount   || '—', icon: '🛡', bg: 'bg-blue-500/15',  color: 'text-blue-300' },
              { label: 'Players',       value: playerCount || '—', icon: '👤', bg: 'bg-green-500/15', color: 'text-green-300' },
              { label: 'Total Matches', value: matchCount  || '—', icon: '🏏', bg: 'bg-amber-500/15', color: 'text-amber-300' },
              { label: 'Prize Trophy',  value: '🏆',               icon: '🥇', bg: 'bg-red-500/15',   color: 'text-red-300' },
            ].map(item => (
              <div key={item.label} className={`${item.bg} border border-white/10 rounded-2xl p-4`}>
                <span className="text-2xl">{item.icon}</span>
                <div className={`text-2xl font-black mt-2 ${item.color}`}>{item.value}</div>
                <div className="text-xs text-blue-200/50 mt-0.5 font-medium">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── CTA Banner ──────────────────────────────────────── */
function CTABanner() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0A1B52] via-[#1B2B6B] to-[#0E2270] p-8 sm:p-12 text-center">
      <div className="absolute inset-0 hero-dots opacity-50" />
      <div className="absolute top-0 right-0 h-48 w-48 bg-amber-400/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 h-32 w-32 bg-blue-400/10 rounded-full blur-2xl" />
      <div className="relative">
        <div className="inline-flex items-center gap-2 bg-amber-400/15 border border-amber-400/25 text-amber-300 text-xs font-bold px-3 py-1.5 rounded-full mb-5">
          <Zap className="h-3.5 w-3.5" /> Real-time Updates
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">Stay Updated with FCL</h2>
        <p className="text-blue-200/70 mb-7 max-w-md mx-auto">Follow every ball, every wicket, every boundary — in real time.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-amber-400 hover:bg-amber-500 text-[#0D1635] font-bold rounded-xl shadow-gold">
            <Link href="/matches"><Zap className="h-4 w-4" />Live Scores</Link>
          </Button>
          <Button asChild size="lg" variant="cricket-ghost" className="rounded-xl">
            <Link href="/standings"><Calendar className="h-4 w-4" />Points Table</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

/* ─── Home Content ───────────────────────────────────── */
export function HomeContent() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const seasonId = season?.id || ''

  const { data: teams } = useQuery({
    queryKey: QUERY_KEYS.teams(seasonId),
    queryFn: () => getTeams(seasonId),
    enabled: !!seasonId,
  })

  const { data: allMatches } = useQuery({
    queryKey: QUERY_KEYS.matches(seasonId),
    queryFn: () => getMatches(seasonId),
    enabled: !!seasonId,
  })

  const teamCount   = teams?.length || 0
  const playerCount = teams?.reduce((s, t) => s + (t.team_players?.length || 0), 0) || 0
  const matchCount  = allMatches?.length || 0

  return (
    <div className="pb-16">
      {seasonId && <SponsorsStrip seasonId={seasonId} />}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        <TournamentInfo season={season ?? null} teamCount={teamCount} playerCount={playerCount} matchCount={matchCount} />
        {seasonId && <MatchTabs seasonId={seasonId} />}
        {seasonId && <PointsSection seasonId={seasonId} />}
        {seasonId && <TopPerformers seasonId={seasonId} />}
        <CTABanner />
      </div>
    </div>
  )
}
