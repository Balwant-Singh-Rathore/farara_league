'use client'
import { useQuery } from '@tanstack/react-query'
import { getLiveMatches, getMatches } from '@/services/matches'
import { useSeasonStore } from '@/stores/season-store'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Zap, Swords } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function AdminScoringIndex() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''

  const { data: liveMatches } = useQuery({
    queryKey: QUERY_KEYS.liveMatches(seasonId),
    queryFn: () => getLiveMatches(seasonId),
    enabled: !!seasonId,
  })

  const { data: allMatches } = useQuery({
    queryKey: QUERY_KEYS.matches(seasonId),
    queryFn: () => getMatches(seasonId),
    enabled: !!seasonId,
  })

  const scheduledMatches = allMatches?.filter(m => m.status === 'scheduled') || []

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0D1635]">Live Scoring</h1>
        <p className="text-sm text-[#94A3C4] mt-0.5">Score matches ball-by-ball</p>
      </div>

      {liveMatches && liveMatches.length > 0 && (
        <section>
          <h2 className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider mb-3">In Progress</h2>
          <div className="space-y-2">
            {liveMatches.map(m => (
              <div key={m.id} className="bg-red-50 rounded-2xl border border-red-200 p-4 flex items-center justify-between shadow-[0_4px_20px_rgba(220,38,38,0.08)]">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
                    <Zap className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0D1635] text-sm">{m.team1?.short_name} vs {m.team2?.short_name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-600 border border-red-200 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 live-dot inline-block" />LIVE
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3C4] mt-0.5">{formatDateTime(m.scheduled_at)}</p>
                  </div>
                </div>
                <Button variant="cricket" size="sm" asChild className="rounded-xl gap-1.5">
                  <Link href={`/admin/scoring/${m.id}`}><Zap className="h-3.5 w-3.5" /> Continue</Link>
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider mb-3">Ready to Score</h2>
        {scheduledMatches.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
            <Swords className="h-10 w-10 text-[#D6DFFC] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#0D1635]">No scheduled matches</p>
            <p className="text-xs text-[#94A3C4] mt-1">
              Schedule matches from the{' '}
              <Link href="/admin/matches" className="text-[#1B2B6B] font-semibold hover:underline">Matches</Link> page first.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {scheduledMatches.map(m => (
              <div key={m.id} className={cn('bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4 flex items-center justify-between hover:card-shadow-hover transition-all')}>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#EEF2FF] flex items-center justify-center shrink-0">
                    <Swords className="h-5 w-5 text-[#1B2B6B]" />
                  </div>
                  <div>
                    <span className="font-bold text-[#0D1635] text-sm">{m.team1?.short_name} vs {m.team2?.short_name}</span>
                    <p className="text-xs text-[#94A3C4] mt-0.5">Match {m.match_number} · {formatDateTime(m.scheduled_at)}</p>
                  </div>
                </div>
                <Button variant="cricket" size="sm" asChild className="rounded-xl gap-1.5">
                  <Link href={`/admin/scoring/${m.id}`}><Zap className="h-3.5 w-3.5" /> Start</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
