'use client'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { getTeams } from '@/services/teams'
import { getCurrentSeason } from '@/services/seasons'
import { QUERY_KEYS } from '@/lib/constants'
import { getInitials } from '@/lib/utils'
import { Users, ChevronRight, Shield } from 'lucide-react'

export default function PlayersPage() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const seasonId = season?.id || ''

  const { data: teams, isLoading } = useQuery({
    queryKey: QUERY_KEYS.teams(seasonId),
    queryFn: () => getTeams(seasonId),
    enabled: !!seasonId,
  })

  if (isLoading) return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-3">
      <div className="h-8 w-48 bg-[#EEF2FF] rounded-xl animate-pulse mb-6" />
      {[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0D1635]">Players</h1>
        <p className="text-sm text-[#94A3C4] mt-0.5">Browse players by team</p>
      </div>

      {!teams || teams.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <Shield className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No teams yet</p>
          <p className="text-sm text-[#94A3C4] mt-1">Teams and their players will appear here once the season begins.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {teams.map(team => {
            const players = (team.team_players || []) as { id: string; player?: { name: string; role: string; jersey_number?: number | null } }[]
            return (
              <Link key={team.id} href={`/teams/${team.id}`}>
                <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow hover:card-shadow-hover transition-all overflow-hidden group">
                  <div className="h-1" style={{ background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` }} />
                  <div className="p-4 flex items-center gap-4">
                    <div
                      className="h-13 w-13 h-[52px] w-[52px] rounded-xl flex items-center justify-center text-white font-black text-base flex-shrink-0"
                      style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}
                    >
                      {team.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={team.logo_url} alt={team.name} className="h-10 w-10 object-contain" />
                      ) : (
                        getInitials(team.name)
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-[#0D1635] truncate">{team.name}</h3>
                        <span className="text-xs font-bold text-white px-2 py-0.5 rounded-full shrink-0"
                          style={{ background: team.primary_color }}>{team.short_name}</span>
                      </div>
                      {players.length > 0 ? (
                        <div className="flex items-center gap-1.5 mt-1.5">
                          {/* Player avatar strip */}
                          <div className="flex -space-x-2">
                            {players.slice(0, 5).map((tp, idx) => (
                              <div key={tp.id} className="h-6 w-6 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-black text-white"
                                style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})`, zIndex: 5 - idx }}>
                                {getInitials(tp.player?.name || '')}
                              </div>
                            ))}
                          </div>
                          <span className="text-xs text-[#94A3C4] flex items-center gap-1">
                            <Users className="h-3 w-3" />{players.length} players
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-[#94A3C4] mt-1">No players assigned yet</p>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-[#C4CEEA] shrink-0 group-hover:text-[#1B2B6B] transition-colors" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
