'use client'
import { use } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getPlayer, getPlayerStats } from '@/services/players'
import { getCurrentSeason } from '@/services/seasons'
import { QUERY_KEYS } from '@/lib/constants'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { getInitials, getRoleLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

function StatBox({ label, value }: { label: string; value: string | number | undefined }) {
  return (
    <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-3.5 text-center">
      <div className="text-xl font-black text-[#0D1635]">{value ?? '-'}</div>
      <div className="text-xs text-[#94A3C4] mt-0.5 font-medium">{label}</div>
    </div>
  )
}

export default function PlayerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: player, isLoading } = useQuery({
    queryKey: QUERY_KEYS.player(id),
    queryFn: () => getPlayer(id),
  })

  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })

  const { data: stats } = useQuery({
    queryKey: ['player-stats-detail', id, season?.id],
    queryFn: () => getPlayerStats(id, season!.id),
    enabled: !!season?.id && !!id,
  })

  if (isLoading) return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-pulse space-y-4">
      <div className="h-48 bg-[#EEF2FF] rounded-2xl" />
      <div className="h-64 bg-[#EEF2FF] rounded-2xl" />
    </div>
  )

  if (!player) return <div className="text-center py-16 text-[#94A3C4]">Player not found</div>

  const team = (player.team_players?.[0] as { team?: { id: string; name: string; short_name: string; primary_color: string; secondary_color: string } })?.team

  const roleVariant: Record<string, 'info' | 'success' | 'warning' | 'gold'> = {
    batsman: 'info',
    bowler: 'success',
    'all-rounder': 'warning',
    'wicket-keeper': 'gold',
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
      {/* Back to team */}
      {team && (
        <Link href="/players" className="inline-flex items-center gap-1.5 text-sm text-[#6874A0] hover:text-[#1B2B6B] transition-colors">
          <ChevronLeft className="h-4 w-4" /> All Teams
        </Link>
      )}

      {/* Player Header Card */}
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
        <div
          className="h-2"
          style={{ background: team ? `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` : 'linear-gradient(90deg, #1B2B6B, #2D4AB0)' }}
        />
        <div className="p-6">
          <div className="flex items-start gap-5">
            <div
              className="h-20 w-20 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg flex-shrink-0"
              style={{ background: team ? `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` : 'linear-gradient(135deg, #1B2B6B, #2D4AB0)' }}
            >
              {player.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={player.image_url} alt={player.name} className="h-full w-full object-cover rounded-2xl" />
              ) : (
                getInitials(player.name)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <h1 className="text-2xl font-extrabold text-[#0D1635]">{player.name}</h1>
                {player.jersey_number && (
                  <span className="text-xl font-black text-[#D6DFFC]">#{player.jersey_number}</span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <Badge variant={roleVariant[player.role] || 'info'}>{getRoleLabel(player.role)}</Badge>
                {team && (
                  <Link href={`/teams/${team.id}`}>
                    <span className="text-xs font-bold text-white px-2.5 py-0.5 rounded-full hover:opacity-80 transition-opacity"
                      style={{ background: team.primary_color }}>{team.name}</span>
                  </Link>
                )}
              </div>
              <div className={cn('flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-[#94A3C4]')}>
                {player.batting_style && <span>Batting: <span className="text-[#0D1635] font-medium">{player.batting_style}</span></span>}
                {player.bowling_style && <span>Bowling: <span className="text-[#0D1635] font-medium">{player.bowling_style}</span></span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Tabs */}
      <Tabs defaultValue="batting">
        <TabsList className="mb-4">
          <TabsTrigger value="batting">Batting</TabsTrigger>
          <TabsTrigger value="bowling">Bowling</TabsTrigger>
          <TabsTrigger value="fielding">Fielding</TabsTrigger>
        </TabsList>

        <TabsContent value="batting">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatBox label="Matches"  value={stats?.matches_played} />
            <StatBox label="Innings"  value={stats?.innings_batted} />
            <StatBox label="Runs"     value={stats?.total_runs} />
            <StatBox label="Average"  value={stats?.batting_average?.toFixed(1)} />
            <StatBox label="SR"       value={stats?.batting_strike_rate?.toFixed(1)} />
            <StatBox label="Highest"  value={stats?.highest_score} />
            <StatBox label="50s"      value={stats?.fifties} />
            <StatBox label="100s"     value={stats?.hundreds} />
            <StatBox label="4s"       value={stats?.fours} />
            <StatBox label="6s"       value={stats?.sixes} />
            <StatBox label="Not Outs" value={stats?.not_outs} />
            <StatBox label="Balls"    value={stats?.balls_faced} />
          </div>
        </TabsContent>

        <TabsContent value="bowling">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatBox label="Innings"  value={stats?.innings_bowled} />
            <StatBox label="Wickets"  value={stats?.wickets} />
            <StatBox label="Runs"     value={stats?.runs_conceded} />
            <StatBox label="Overs"    value={stats?.overs_bowled?.toFixed(1)} />
            <StatBox label="Economy"  value={stats?.economy?.toFixed(2)} />
            <StatBox label="Average"  value={stats?.bowling_average?.toFixed(1)} />
            <StatBox label="SR"       value={stats?.bowling_strike_rate?.toFixed(1)} />
            <StatBox label="Best"     value={stats?.best_bowling_wickets !== undefined ? `${stats.best_bowling_wickets}/${stats.best_bowling_runs}` : undefined} />
          </div>
        </TabsContent>

        <TabsContent value="fielding">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatBox label="Catches"        value={stats?.catches} />
            <StatBox label="Stumpings"      value={stats?.stumpings} />
            <StatBox label="Run Outs"       value={stats?.run_outs} />
            <StatBox label="Player of Match" value={stats?.player_of_match_count} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
