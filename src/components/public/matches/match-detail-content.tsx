'use client'
import { useEffect, useRef, useState } from 'react'
import { useMatch, useInnings, useBattingScorecard, useBowlingScorecard, useMatchEvents } from '@/hooks/use-matches'
import { useRealtimeMatch } from '@/hooks/use-realtime'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { cn, formatDateTime, getMatchStatusLabel } from '@/lib/utils'

interface MatchDetailContentProps { matchId: string }

// ─── Boundary Animation Overlay ───────────────────────────────────────────

function BoundaryFlash({ type }: { type: '4' | '6' | null }) {
  if (!type) return null
  const isSix = type === '6'
  return (
    <div className={cn(
      'absolute inset-0 flex items-center justify-center z-20 pointer-events-none',
      'animate-[fadeInOut_1.8s_ease-in-out_forwards]'
    )}>
      <div className={cn(
        'px-8 py-5 rounded-2xl shadow-2xl flex flex-col items-center gap-1',
        isSix
          ? 'bg-gradient-to-br from-green-500 to-emerald-600 border-2 border-green-300'
          : 'bg-gradient-to-br from-blue-500 to-indigo-600 border-2 border-blue-300'
      )}>
        <span className="text-5xl font-black text-white tracking-tight drop-shadow-lg">
          {isSix ? '6️⃣' : '4️⃣'}
        </span>
        <span className="text-white font-black text-lg uppercase tracking-widest">
          {isSix ? 'SIX!' : 'FOUR!'}
        </span>
      </div>
    </div>
  )
}

// ─── Score Header ─────────────────────────────────────────────────────────

function ScoreHeader({ match, boundary }: {
  match: NonNullable<ReturnType<typeof useMatch>['data']>
  boundary: '4' | '6' | null
}) {
  const isLive = ['live', 'toss', 'innings_break'].includes(match.status)
  return (
    <div className={cn(
      'bg-white rounded-2xl border card-shadow overflow-hidden mb-6 relative',
      isLive ? 'border-red-200' : 'border-[#D6DFFC]'
    )}>
      {/* Color bar */}
      <div className={cn('h-1.5', isLive ? 'bg-gradient-to-r from-red-500 to-red-400' : 'bg-gradient-to-r from-[#1B2B6B] to-[#2D4AB0]')} />

      {/* Boundary animation overlay */}
      <BoundaryFlash type={boundary} />

      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <span className="text-xs font-medium text-[#94A3C4]">
            Match {match.match_number} · {match.match_type.replace('-', ' ').toUpperCase()}
          </span>
          <Badge variant={isLive ? 'live' : match.status === 'completed' ? 'success' : 'info'}>
            {isLive && <span className="h-1.5 w-1.5 rounded-full bg-white mr-1 live-dot" />}
            {getMatchStatusLabel(match.status)}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-4 items-center">
          <div className="text-center">
            <div
              className="h-16 w-16 mx-auto rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-2 shadow-md"
              style={{ background: `linear-gradient(135deg, ${match.team1?.primary_color}, ${match.team1?.secondary_color})` }}
            >
              {match.team1?.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={match.team1.logo_url} alt={match.team1.name} className="h-12 w-12 object-contain rounded-xl" />
              ) : match.team1?.short_name?.slice(0, 2)}
            </div>
            <div className="font-bold text-[#0D1635] text-sm mb-1">{match.team1?.name}</div>
            {match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team1_id) && (
              <div className="text-2xl font-black text-[#0D1635]">
                {(() => { const inn = match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team1_id); return inn ? `${inn.total_runs}/${inn.total_wickets}` : '-' })()}
              </div>
            )}
            {match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team1_id) && (
              <div className="text-xs text-[#94A3C4]">
                {(() => { const inn = match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team1_id); return inn ? `(${inn.total_overs} ov)` : '' })()}
              </div>
            )}
          </div>

          <div className="text-center space-y-2">
            <div className="text-[#94A3C4] text-sm font-medium">vs</div>
            {match.toss_winner && (
              <div className="text-xs text-[#94A3C4] bg-[#F3F6FF] rounded-lg px-2 py-1">
                Toss: {match.toss_winner.name} chose to {match.toss_decision}
              </div>
            )}
            {isLive && (() => {
              const liveInn = match.innings?.find(i => (i as { status?: string }).status === 'in_progress')
              if (!liveInn || liveInn.total_overs === 0) return null
              const oversReal = Math.floor(liveInn.total_overs) + Math.round((liveInn.total_overs % 1) * 10) / 6
              const crr = oversReal > 0 ? (liveInn.total_runs / oversReal).toFixed(2) : '0.00'
              return (
                <div className="text-xs bg-[#F3F6FF] rounded-lg px-2 py-1">
                  CRR <span className="font-bold text-amber-600">{crr}</span>
                </div>
              )
            })()}
            {match.result_text && (
              <div className="text-sm text-emerald-600 font-semibold">{match.result_text}</div>
            )}
          </div>

          <div className="text-center">
            <div
              className="h-16 w-16 mx-auto rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-2 shadow-md"
              style={{ background: `linear-gradient(135deg, ${match.team2?.primary_color}, ${match.team2?.secondary_color})` }}
            >
              {match.team2?.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={match.team2.logo_url} alt={match.team2.name} className="h-12 w-12 object-contain rounded-xl" />
              ) : match.team2?.short_name?.slice(0, 2)}
            </div>
            <div className="font-bold text-[#0D1635] text-sm mb-1">{match.team2?.name}</div>
            {match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team2_id) && (
              <div className="text-2xl font-black text-[#0D1635]">
                {(() => { const inn = match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team2_id); return inn ? `${inn.total_runs}/${inn.total_wickets}` : '-' })()}
              </div>
            )}
            {match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team2_id) && (
              <div className="text-xs text-[#94A3C4]">
                {(() => { const inn = match.innings?.find(i => (i.batting_team as { id: string })?.id === match.team2_id); return inn ? `(${inn.total_overs} ov)` : '' })()}
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[#94A3C4]">
          {match.venue && <span className="flex items-center gap-1">📍 {match.venue.name}</span>}
          {match.scheduled_at && <span className="flex items-center gap-1">📅 {formatDateTime(match.scheduled_at)}</span>}
          <span className="flex items-center gap-1">🏏 {match.overs} overs</span>
        </div>
      </div>
    </div>
  )
}

function BattingScorecardTable({ inningsId }: { inningsId: string }) {
  const { data: batting } = useBattingScorecard(inningsId)
  if (!batting || batting.length === 0) return (
    <div className="text-center py-6 text-[#94A3C4] text-sm">No batting data yet</div>
  )
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[500px]">
        <thead>
          <tr className="bg-[#F3F6FF]">
            <th className="text-left py-2.5 px-3 text-xs text-[#94A3C4] font-semibold rounded-l-xl">Batsman</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">R</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">B</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">4s</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">6s</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold rounded-r-xl">SR</th>
          </tr>
        </thead>
        <tbody>
          {batting.map(b => (
            <tr key={b.id} className="border-b border-[#F3F6FF] hover:bg-[#F8FAFF]">
              <td className="py-2.5 px-3">
                <div className="font-semibold text-[#0D1635]">{b.player?.name}</div>
                <div className="text-xs text-[#94A3C4]">
                  {b.is_out
                    ? b.dismissal_type?.replace('_', ' ')
                    : b.is_not_out ? 'not out' : 'batting'}
                  {b.is_out && b.fielder?.name && ` (${b.fielder.name})`}
                </div>
              </td>
              <td className="text-right py-2.5 px-2 font-black text-[#0D1635]">{b.runs}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.balls_faced}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.fours}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.sixes}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.strike_rate.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BowlingScorecardTable({ inningsId }: { inningsId: string }) {
  const { data: bowling } = useBowlingScorecard(inningsId)
  if (!bowling || bowling.length === 0) return (
    <div className="text-center py-6 text-[#94A3C4] text-sm">No bowling data yet</div>
  )
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[400px]">
        <thead>
          <tr className="bg-[#F3F6FF]">
            <th className="text-left py-2.5 px-3 text-xs text-[#94A3C4] font-semibold rounded-l-xl">Bowler</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">O</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">M</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">R</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold">W</th>
            <th className="text-right py-2.5 px-2 text-xs text-[#94A3C4] font-semibold rounded-r-xl">Eco</th>
          </tr>
        </thead>
        <tbody>
          {bowling.map(b => (
            <tr key={b.id} className="border-b border-[#F3F6FF] hover:bg-[#F8FAFF]">
              <td className="py-2.5 px-3 font-semibold text-[#0D1635]">{b.player?.name}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.overs}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.maidens}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.runs_conceded}</td>
              <td className="text-right py-2.5 px-2 font-black text-[#0D1635]">{b.wickets}</td>
              <td className="text-right py-2.5 px-2 text-[#4A5578]">{b.economy.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function InningsTabs({ innings }: { innings: ReturnType<typeof useInnings>['data'] }) {
  if (!innings || innings.length === 0) return (
    <div className="text-center py-12 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
      <div className="text-4xl mb-3">🏏</div>
      <p className="font-medium text-[#0D1635]">Match not started yet</p>
      <p className="text-sm text-[#94A3C4] mt-1">Scorecard will appear here once play begins</p>
    </div>
  )
  return (
    <Tabs defaultValue={`innings-${innings[0].id}`}>
      <TabsList className="mb-4">
        {innings.map(inn => (
          <TabsTrigger key={inn.id} value={`innings-${inn.id}`}>
            {(inn.batting_team as { short_name: string })?.short_name} Innings {inn.innings_number}
          </TabsTrigger>
        ))}
      </TabsList>
      {innings.map(inn => (
        <TabsContent key={inn.id} value={`innings-${inn.id}`} className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-[#F3F6FF]">
              <h3 className="font-bold text-[#0D1635] text-sm">Batting</h3>
              <span className="text-sm font-bold text-[#1B2B6B]">
                {inn.total_runs}/{inn.total_wickets}
                <span className="text-xs font-normal text-[#94A3C4] ml-1">({inn.total_overs} ov)</span>
              </span>
            </div>
            <BattingScorecardTable inningsId={inn.id} />
            <div className="mt-3 pt-3 border-t border-[#F3F6FF] text-xs text-[#94A3C4]">
              Extras: {inn.extras} (w {inn.wide_balls}, nb {inn.no_balls}, b {inn.byes}, lb {inn.leg_byes})
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4">
            <h3 className="font-bold text-[#0D1635] text-sm mb-3">Bowling</h3>
            <BowlingScorecardTable inningsId={inn.id} />
          </div>
        </TabsContent>
      ))}
    </Tabs>
  )
}

function CommentaryFeed({ matchId }: { matchId: string }) {
  const { data: events } = useMatchEvents(matchId)
  if (!events || events.length === 0) return (
    <div className="text-center py-12 text-[#94A3C4]">
      <div className="text-4xl mb-3">📢</div>
      <p className="font-medium text-[#0D1635]">No commentary yet</p>
      <p className="text-sm mt-1">Ball-by-ball commentary will appear here during play</p>
    </div>
  )
  return (
    <div className="space-y-2">
      {events.map(event => (
        <div key={event.id} className={cn(
          'flex gap-3 p-3 rounded-xl border transition-colors',
          event.event_type === 'six'
            ? 'bg-green-50 border-green-200'
            : event.event_type === 'four'
              ? 'bg-blue-50 border-blue-200'
              : event.event_type === 'wicket'
                ? 'bg-red-50 border-red-200'
                : 'bg-[#F8FAFF] border-[#F3F6FF] hover:border-[#D6DFFC]'
        )}>
          <div className={cn(
            'text-xs font-mono font-bold w-12 flex-shrink-0 pt-0.5 rounded-lg px-1.5 py-0.5 h-fit text-center',
            event.event_type === 'six'    ? 'bg-green-100 text-green-700'  :
            event.event_type === 'four'   ? 'bg-blue-100 text-blue-700'    :
            event.event_type === 'wicket' ? 'bg-red-100 text-red-700'      :
            'bg-[#EEF2FF] text-[#1B2B6B]'
          )}>
            {event.over_number !== null ? `${event.over_number}` : '--'}
          </div>
          <div className="flex-1">
            <p className={cn(
              'text-sm',
              event.event_type === 'six'    ? 'text-green-800 font-semibold'  :
              event.event_type === 'four'   ? 'text-blue-800 font-semibold'   :
              event.event_type === 'wicket' ? 'text-red-800 font-semibold'    :
              'text-[#0D1635]'
            )}>
              {event.event_type === 'six'    ? '🟢 ' :
               event.event_type === 'four'   ? '🔵 ' :
               event.event_type === 'wicket' ? '🔴 ' : ''}
              {event.description}
            </p>
          </div>
          {event.runs_at_event !== null && (
            <div className="text-xs font-bold text-[#1B2B6B] shrink-0">
              {event.runs_at_event}/{event.wickets_at_event ?? 0}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Main ─────────────────────────────────────────────────────────────────

export function MatchDetailContent({ matchId }: MatchDetailContentProps) {
  const { data: match, isLoading } = useMatch(matchId)
  const { data: innings } = useInnings(matchId)
  useRealtimeMatch(matchId, match?.season_id || '')

  // Boundary animation: detect when latest event is a four or six
  const [boundary, setBoundary] = useState<'4' | '6' | null>(null)
  const lastEventIdRef = useRef<string | null>(null)
  const { data: events } = useMatchEvents(matchId) as { data: Array<{ id: string; event_type: string }> | undefined }

  useEffect(() => {
    if (!events || events.length === 0) return
    const latest = events[0]  // newest first ordering
    if (latest.id === lastEventIdRef.current) return
    lastEventIdRef.current = latest.id

    if (latest.event_type === 'six') {
      setBoundary('6')
      setTimeout(() => setBoundary(null), 1800)
    } else if (latest.event_type === 'four') {
      setBoundary('4')
      setTimeout(() => setBoundary(null), 1800)
    }
  }, [events])

  if (isLoading) return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-pulse space-y-4">
      <div className="h-48 bg-[#EEF2FF] rounded-2xl" />
      <div className="h-64 bg-[#EEF2FF] rounded-2xl" />
    </div>
  )

  if (!match) return (
    <div className="text-center py-16 text-[#94A3C4]">
      <div className="text-4xl mb-3">🔍</div>
      <p className="font-medium text-[#0D1635]">Match not found</p>
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      <ScoreHeader match={match} boundary={boundary} />

      <Tabs defaultValue="scorecard">
        <TabsList className="mb-4">
          <TabsTrigger value="scorecard">Scorecard</TabsTrigger>
          <TabsTrigger value="commentary">Commentary</TabsTrigger>
        </TabsList>

        <TabsContent value="scorecard">
          <InningsTabs innings={innings} />
        </TabsContent>

        <TabsContent value="commentary">
          <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4">
            <CommentaryFeed matchId={matchId} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
