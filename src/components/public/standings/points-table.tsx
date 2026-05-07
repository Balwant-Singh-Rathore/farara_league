'use client'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { getStandings } from '@/services/standings'
import { QUERY_KEYS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Standing } from '@/types/database'

interface PointsTableProps {
  seasonId: string
  compact?: boolean
  className?: string
}

const PLAYOFF_SPOTS = 4

function PositionBadge({ position }: { position: number }) {
  if (position === 1) return (
    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-gold">
      <span className="text-xs font-black text-white">1</span>
    </div>
  )
  if (position === 2) return (
    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center">
      <span className="text-xs font-black text-white">2</span>
    </div>
  )
  if (position === 3) return (
    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center">
      <span className="text-xs font-black text-white">3</span>
    </div>
  )
  return (
    <div className="h-7 w-7 rounded-full bg-[#EEF2FF] flex items-center justify-center">
      <span className="text-xs font-bold text-[#6874A0]">{position}</span>
    </div>
  )
}

function NRRDisplay({ nrr }: { nrr: number }) {
  const isPositive = nrr > 0
  const isNegative = nrr < 0
  return (
    <span className={cn(
      'text-xs font-mono font-semibold',
      isPositive ? 'text-emerald-600' : isNegative ? 'text-red-500' : 'text-[#94A3C4]'
    )}>
      {isPositive ? '+' : ''}{nrr.toFixed(3)}
    </span>
  )
}

function TeamCell({ standing }: { standing: Standing }) {
  const team = standing.team
  if (!team) return null

  return (
    <Link href={`/teams/${team.id}`} className="flex items-center gap-3 group min-w-0">
      <div
        className="h-9 w-9 rounded-xl flex items-center justify-center text-white text-xs font-black shrink-0 shadow-sm"
        style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}
      >
        {team.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={team.logo_url} alt={team.short_name} className="h-7 w-7 object-contain rounded-lg" />
        ) : (
          team.short_name.slice(0, 2)
        )}
      </div>
      <div className="min-w-0">
        <div className="font-semibold text-[#0D1635] text-sm truncate group-hover:text-[#1B2B6B] transition-colors">
          {team.name}
        </div>
        <div className="text-[10px] text-[#94A3C4] font-medium">{team.short_name}</div>
      </div>
    </Link>
  )
}

function StatCell({ value, highlight }: { value: number | string; highlight?: 'win' | 'loss' | 'pts' }) {
  return (
    <td className="text-center py-3.5 px-2">
      <span className={cn(
        'text-sm font-semibold',
        highlight === 'win'  && 'text-emerald-600',
        highlight === 'loss' && 'text-red-500',
        highlight === 'pts'  && 'text-[#1B2B6B] font-black text-base',
        !highlight           && 'text-[#4A5578]'
      )}>
        {value}
      </span>
    </td>
  )
}

export function PointsTable({ seasonId, compact = false, className }: PointsTableProps) {
  const { data: standings, isLoading } = useQuery({
    queryKey: QUERY_KEYS.standings(seasonId),
    queryFn: () => getStandings(seasonId),
    enabled: !!seasonId,
    refetchInterval: 60000,
  })

  if (isLoading) return (
    <div className="animate-pulse space-y-2">
      {[...Array(compact ? 4 : 8)].map((_, i) => (
        <div key={i} className="h-14 bg-[#EEF2FF] rounded-xl" />
      ))}
    </div>
  )

  if (!standings || standings.length === 0) return (
    <div className="text-center py-12 text-[#94A3C4]">
      <div className="text-4xl mb-3">📊</div>
      <p className="font-medium text-[#4A5578]">No standings data yet</p>
      <p className="text-sm mt-1">Standings update automatically after each match</p>
    </div>
  )

  const displayStandings = compact ? standings.slice(0, PLAYOFF_SPOTS) : standings
  const playoffLine = Math.min(PLAYOFF_SPOTS, standings.length)

  return (
    <div className={cn('overflow-x-auto', className)}>
      {/* Playoff legend */}
      {!compact && (
        <div className="flex items-center gap-4 mb-4 px-1">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-sm bg-[#1B2B6B]" />
            <span className="text-xs text-[#6874A0]">Qualifies for Playoffs (Top {PLAYOFF_SPOTS})</span>
          </div>
        </div>
      )}

      <table className="w-full min-w-[520px]">
        <thead>
          <tr className="bg-[#F3F6FF] rounded-xl">
            <th className="text-left py-3 px-3 text-xs text-[#94A3C4] font-semibold rounded-l-xl w-10 first:pl-4">#</th>
            <th className="text-left py-3 px-3 text-xs text-[#94A3C4] font-semibold">Team</th>
            <th className="text-center py-3 px-2 text-xs text-[#94A3C4] font-semibold">M</th>
            <th className="text-center py-3 px-2 text-xs text-[#94A3C4] font-semibold">W</th>
            <th className="text-center py-3 px-2 text-xs text-[#94A3C4] font-semibold">L</th>
            {!compact && <th className="text-center py-3 px-2 text-xs text-[#94A3C4] font-semibold">T</th>}
            <th className="text-center py-3 px-2 text-xs text-[#94A3C4] font-semibold">NRR</th>
            <th className="text-center py-3 px-2 text-xs text-[#94A3C4] font-semibold rounded-r-xl pr-4">Pts</th>
          </tr>
        </thead>
        <tbody>
          {displayStandings.map((standing, index) => {
            const isPlayoff = index < playoffLine
            const isFirst = index === 0
            const isLast = index === displayStandings.length - 1

            return (
              <tr
                key={standing.id}
                className={cn(
                  'border-b border-[#F3F6FF] transition-all duration-150 hover:bg-[#F8FAFF] group',
                  isFirst && 'bg-gradient-to-r from-amber-50/60 to-transparent'
                )}
              >
                <td className={cn('py-3.5 px-3 first:pl-4 rounded-l-lg', isLast && 'rounded-bl-xl')}>
                  <div className="flex items-center gap-2">
                    {isPlayoff && (
                      <div className="w-0.5 h-7 rounded-full bg-[#1B2B6B] mr-1 opacity-70" />
                    )}
                    <PositionBadge position={index + 1} />
                  </div>
                </td>
                <td className="py-3.5 px-3">
                  <TeamCell standing={standing} />
                </td>
                <StatCell value={standing.matches_played} />
                <StatCell value={standing.wins} highlight="win" />
                <StatCell value={standing.losses} highlight="loss" />
                {!compact && <StatCell value={standing.ties} />}
                <td className="text-center py-3.5 px-2">
                  <NRRDisplay nrr={standing.net_run_rate} />
                </td>
                <td className={cn('text-center py-3.5 px-2 pr-4 rounded-r-lg', isLast && 'rounded-br-xl')}>
                  <div className={cn(
                    'inline-flex items-center justify-center h-8 w-8 rounded-lg text-sm font-black transition-colors',
                    isPlayoff
                      ? 'bg-[#1B2B6B] text-white group-hover:bg-[#2D4AB0]'
                      : 'bg-[#EEF2FF] text-[#1B2B6B]'
                  )}>
                    {standing.points}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {compact && standings.length > PLAYOFF_SPOTS && (
        <div className="mt-4 text-center">
          <Link href="/standings" className="text-xs text-[#1B2B6B] font-semibold hover:underline underline-offset-4">
            View full points table →
          </Link>
        </div>
      )}
    </div>
  )
}
