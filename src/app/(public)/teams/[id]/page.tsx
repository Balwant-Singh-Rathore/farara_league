'use client'
import { use } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getTeam } from '@/services/teams'
import { getMatchesByTeam } from '@/services/matches'
import { QUERY_KEYS } from '@/lib/constants'
import { Badge } from '@/components/ui/badge'
import { getInitials, getRoleLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { Users, MapPin, ChevronRight, Crown, History } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import type { Match } from '@/types/database'

const roleColor: Record<string, string> = {
  batsman: 'bg-blue-100 text-blue-700 border border-blue-200',
  bowler: 'bg-green-100 text-green-700 border border-green-200',
  'all-rounder': 'bg-purple-100 text-purple-700 border border-purple-200',
  'wicket-keeper': 'bg-amber-100 text-amber-700 border border-amber-200',
}

function MatchHistoryRow({ match, teamId }: { match: Match; teamId: string }) {
  const isTeam1 = match.team1_id === teamId
  const opponent = isTeam1 ? match.team2 : match.team1
  const won = match.winner_id === teamId
  const lost = match.winner_id && match.winner_id !== teamId

  const innings1 = match.innings?.find(i => i.innings_number === 1)
  const innings2 = match.innings?.find(i => i.innings_number === 2)
  const myInnings = innings1?.batting_team_id === teamId ? innings1 : innings2
  const oppInnings = innings1?.batting_team_id === teamId ? innings2 : innings1

  return (
    <Link href={`/matches/${match.id}`}>
      <div className={cn(
        'bg-white rounded-2xl border card-shadow hover:card-shadow-hover transition-all p-4',
        won ? 'border-emerald-200' : lost ? 'border-red-200' : 'border-[#D6DFFC]'
      )}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0"
              style={{ background: `linear-gradient(135deg, ${(opponent as { primary_color?: string })?.primary_color || '#1B2B6B'}, ${(opponent as { secondary_color?: string })?.secondary_color || '#3D56B0'})` }}>
              {opponent?.short_name?.slice(0, 2) || '?'}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#0D1635] truncate">vs {opponent?.name}</div>
              <div className="text-xs text-[#94A3C4]">Match #{match.match_number}</div>
            </div>
          </div>

          <div className="text-right shrink-0">
            {myInnings && oppInnings && (
              <div className="text-xs text-[#4A5578] mb-0.5 font-mono">
                {myInnings.total_runs}/{myInnings.total_wickets} vs {oppInnings.total_runs}/{oppInnings.total_wickets}
              </div>
            )}
            <span className={cn(
              'text-[10px] font-black px-2 py-0.5 rounded-full',
              won  ? 'bg-emerald-100 text-emerald-700' :
              lost ? 'bg-red-100 text-red-700' :
                     'bg-[#EEF2FF] text-[#6874A0]'
            )}>
              {won ? 'WON' : lost ? 'LOST' : 'NO RESULT'}
            </span>
          </div>
        </div>
        {match.result_text && (
          <p className="text-xs text-[#94A3C4] mt-2 border-t border-[#F3F6FF] pt-2">{match.result_text}</p>
        )}
      </div>
    </Link>
  )
}

export default function TeamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: team, isLoading } = useQuery({
    queryKey: QUERY_KEYS.team(id),
    queryFn: () => getTeam(id),
  })

  const { data: matchHistory } = useQuery({
    queryKey: ['team-history', id],
    queryFn: () => getMatchesByTeam(id),
    enabled: !!id,
  })

  if (isLoading) return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-pulse space-y-4">
      <div className="h-48 bg-[#EEF2FF] rounded-2xl" />
      <div className="h-64 bg-[#EEF2FF] rounded-2xl" />
    </div>
  )

  if (!team) return (
    <div className="text-center py-16 text-[#94A3C4]">Team not found</div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 space-y-6">
      {/* Team Header */}
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
        <div className="h-2" style={{ background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` }} />
        <div className="p-6">
          <div className="flex items-center gap-5">
            <div
              className="h-20 w-20 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}
            >
              {team.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={team.logo_url} alt={team.name} className="h-16 w-16 object-contain" />
              ) : (
                getInitials(team.name)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-extrabold text-[#0D1635]">{team.name}</h1>
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <span className="text-xs font-bold text-white px-2.5 py-0.5 rounded-full"
                  style={{ background: team.primary_color }}>{team.short_name}</span>
                {team.season?.name && (
                  <span className="text-xs text-[#94A3C4]">{team.season.name}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-3 mt-2 text-sm text-[#94A3C4]">
                {team.captain && (
                  <span className="flex items-center gap-1">
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                    Captain: <span className="text-[#0D1635] font-semibold ml-0.5">{team.captain.name}</span>
                  </span>
                )}
                {team.home_venue && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />{team.home_venue.name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Squad + History */}
      <Tabs defaultValue="squad">
        <TabsList className="bg-[#EEF2FF] border border-[#D6DFFC] p-1 rounded-xl h-auto mb-4">
          <TabsTrigger value="squad" className="rounded-lg text-sm gap-2 data-[state=active]:bg-white data-[state=active]:text-[#1B2B6B] data-[state=active]:shadow-card text-[#6874A0]">
            <Users className="h-4 w-4" />
            Squad
            <span className="text-[10px] font-bold bg-[#EEF2FF] text-[#1B2B6B] px-1.5 py-0.5 rounded-full">{team.team_players?.length || 0}</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg text-sm gap-2 data-[state=active]:bg-white data-[state=active]:text-[#1B2B6B] data-[state=active]:shadow-card text-[#6874A0]">
            <History className="h-4 w-4" />
            Match History
            {matchHistory && matchHistory.length > 0 && (
              <span className="text-[10px] font-bold bg-[#EEF2FF] text-[#1B2B6B] px-1.5 py-0.5 rounded-full">{matchHistory.length}</span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Squad Tab */}
        <TabsContent value="squad">
          {!team.team_players || team.team_players.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
              <Users className="h-10 w-10 text-[#D6DFFC] mx-auto mb-2" />
              <p className="font-semibold text-[#0D1635]">No players in squad yet</p>
              <p className="text-sm text-[#94A3C4] mt-1">Players will appear here once assigned.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {team.team_players?.map(tp => {
                const player = tp.player as typeof tp.player & {
                  name: string; role: string; jersey_number: number | null; image_url: string | null
                }
                if (!player) return null
                const playerId = (tp as { player_id?: string }).player_id || player.id
                return (
                  <Link key={tp.id} href={`/players/${playerId}`}>
                    <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow hover:card-shadow-hover transition-all cursor-pointer p-3.5 flex items-center gap-3 group">
                      <div
                        className="h-11 w-11 rounded-xl flex items-center justify-center text-white text-sm font-black flex-shrink-0 group-hover:scale-105 transition-transform"
                        style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}
                      >
                        {player.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={player.image_url} alt={player.name} className="h-full w-full object-cover rounded-xl" />
                        ) : (
                          getInitials(player.name)
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-[#0D1635] text-sm truncate">{player.name}</span>
                          {tp.is_captain && <Badge variant="warning" className="text-[10px] px-1.5 py-0">C</Badge>}
                          {tp.is_vice_captain && <Badge variant="info" className="text-[10px] px-1.5 py-0">VC</Badge>}
                        </div>
                        <span className={cn(
                          'text-[10px] font-medium px-1.5 py-0.5 rounded-full mt-0.5 inline-block',
                          roleColor[player.role] || 'bg-slate-100 text-slate-600 border border-slate-200'
                        )}>
                          {getRoleLabel(player.role)}
                        </span>
                      </div>
                      {player.jersey_number != null && (
                        <span className="text-lg font-black text-[#D6DFFC] shrink-0">#{player.jersey_number}</span>
                      )}
                      <ChevronRight className="h-4 w-4 text-[#C4CEEA] shrink-0" />
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          {!matchHistory || matchHistory.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
              <History className="h-10 w-10 text-[#D6DFFC] mx-auto mb-2" />
              <p className="font-semibold text-[#0D1635]">No match history yet</p>
              <p className="text-sm text-[#94A3C4] mt-1">Completed matches will appear here.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {matchHistory.map(match => (
                <MatchHistoryRow key={match.id} match={match} teamId={id} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
