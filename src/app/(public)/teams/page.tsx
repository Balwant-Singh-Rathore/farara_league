'use client'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { getTeams } from '@/services/teams'
import { getCurrentSeason } from '@/services/seasons'
import { QUERY_KEYS } from '@/lib/constants'
import { getInitials } from '@/lib/utils'
import { Users, MapPin, Shield } from 'lucide-react'
import type { Team } from '@/types/database'

function TeamCard({ team }: { team: Team }) {
  const playerCount = team.team_players?.length || 0
  return (
    <Link href={`/teams/${team.id}`}>
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow hover:card-shadow-hover hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden group">
        <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` }} />
        <div className="p-5">
          <div className="flex items-start gap-4">
            <div
              className="h-16 w-16 rounded-2xl flex items-center justify-center text-white font-black text-xl flex-shrink-0 shadow-md group-hover:scale-105 transition-transform"
              style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}
            >
              {team.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={team.logo_url} alt={team.name} className="h-12 w-12 object-contain" />
              ) : (
                getInitials(team.name)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-extrabold text-[#0D1635] text-lg truncate">{team.name}</h3>
              <span className="inline-block text-xs font-bold text-white px-2.5 py-0.5 rounded-full mt-0.5"
                style={{ background: team.primary_color }}>{team.short_name}</span>
              {team.captain && (
                <p className="text-[#94A3C4] text-xs mt-1.5">
                  Captain: <span className="text-[#0D1635] font-semibold">{team.captain.name}</span>
                </p>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F3F6FF] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#94A3C4] flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />{playerCount} Players
            </span>
            {team.home_venue && (
              <span className="text-xs text-[#94A3C4] flex items-center gap-1 truncate ml-2">
                <MapPin className="h-3 w-3 shrink-0" />{team.home_venue.name}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

export default function TeamsPage() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const seasonId = season?.id || ''

  const { data: teams, isLoading } = useQuery({
    queryKey: QUERY_KEYS.teams(seasonId),
    queryFn: () => getTeams(seasonId),
    enabled: !!seasonId,
  })

  if (isLoading) return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="h-8 w-32 bg-[#EEF2FF] rounded-xl mb-6 animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => <div key={i} className="h-40 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#0D1635]">Teams</h1>
        <p className="text-sm text-[#94A3C4] mt-0.5">{teams?.length || 0} teams this season</p>
      </div>
      {!teams || teams.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <Shield className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No teams yet</p>
          <p className="text-sm text-[#94A3C4] mt-1">Teams will appear here once the season begins.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {teams.map(team => <TeamCard key={team.id} team={team} />)}
        </div>
      )}
    </div>
  )
}
