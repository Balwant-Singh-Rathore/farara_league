'use client'
import { useQuery } from '@tanstack/react-query'
import { getCurrentSeason } from '@/services/seasons'
import { QUERY_KEYS } from '@/lib/constants'
import { PointsTable } from '@/components/public/standings/points-table'
import { useRealtimeStandings } from '@/hooks/use-realtime'

export default function StandingsPage() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const seasonId = season?.id || ''
  useRealtimeStandings(seasonId)

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Points Table</h1>
          {season && <p className="text-sm text-[#94A3C4] mt-0.5">{season.name}</p>}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-3 pb-4 border-b border-[#F3F6FF]">
          <div className="h-3 w-1 bg-[#1B2B6B] rounded-full" />
          <span className="text-xs text-[#6874A0] font-medium">Top 4 qualify for playoffs</span>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live updates
          </div>
        </div>
        {seasonId ? (
          <PointsTable seasonId={seasonId} />
        ) : (
          <div className="text-center py-8 text-[#94A3C4]">No active season</div>
        )}
      </div>

      <div className="mt-4 text-xs text-[#94A3C4] text-center">
        M = Matches • W = Wins • L = Losses • T = Ties • NRR = Net Run Rate • Pts = Points
      </div>
    </div>
  )
}
