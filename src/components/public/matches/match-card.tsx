import Link from 'next/link'
import { MapPin, Calendar, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn, formatDateTime, getMatchStatusLabel } from '@/lib/utils'
import type { Match } from '@/types/database'

interface MatchCardProps {
  match: Match
  compact?: boolean
}

function TeamLogo({ team }: { team: { name: string; short_name: string; logo_url: string | null; primary_color: string } }) {
  return (
    <div className="flex flex-col items-center gap-2 min-w-[72px]">
      <div
        className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-bold text-sm shadow-md"
        style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.primary_color}BB)` }}
      >
        {team.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={team.logo_url} alt={team.name} className="h-11 w-11 object-contain rounded-xl" />
        ) : (
          <span className="text-xs font-extrabold">{team.short_name}</span>
        )}
      </div>
      <span className="text-xs text-[#0D1635] font-semibold text-center leading-tight">{team.short_name}</span>
    </div>
  )
}

function InningsScore({ innings }: { innings: Match['innings'] }) {
  if (!innings || innings.length === 0) return null
  return (
    <div className="flex flex-col items-center gap-1">
      {innings.map((inn) => (
        <div key={inn.id} className="text-center">
          <span className="text-xs text-[#6874A0]">{(inn.batting_team as { short_name: string })?.short_name}: </span>
          <span className="text-base font-extrabold text-[#0D1635]">{inn.total_runs}/{inn.total_wickets}</span>
          <span className="text-xs text-[#6874A0]"> ({inn.total_overs} ov)</span>
        </div>
      ))}
    </div>
  )
}

export function MatchCard({ match, compact = false }: MatchCardProps) {
  const isLive = match.status === 'live' || match.status === 'toss' || match.status === 'innings_break'

  return (
    <Link href={`/matches/${match.id}`}>
      <div className={cn(
        'bg-white rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden group',
        isLive
          ? 'border-[#1B2B6B]/30 shadow-[0_4px_24px_rgba(27,43,107,0.15)] hover:shadow-[0_8px_32px_rgba(27,43,107,0.20)]'
          : 'border-[#D6DFFC] card-shadow hover:card-shadow-hover hover:-translate-y-0.5'
      )}>
        {/* Live strip at top */}
        {isLive && (
          <div className="h-1 bg-gradient-to-r from-[#1B2B6B] via-[#2D4AB0] to-[#F59E0B]" />
        )}

        <div className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-[#94A3C4] font-medium">
              Match {match.match_number} · {match.match_type.replace('-', ' ').toUpperCase()}
            </span>
            <Badge variant={isLive ? 'live' : match.status === 'completed' ? 'success' : 'navy'} className="text-[10px]">
              {isLive && <Zap className="h-2.5 w-2.5 mr-1" />}
              {getMatchStatusLabel(match.status)}
            </Badge>
          </div>

          {/* Teams + Score */}
          <div className="flex items-center justify-between gap-3">
            {match.team1 && <TeamLogo team={match.team1} />}

            <div className="flex-1 text-center px-2">
              {(match.status === 'completed' || match.status === 'live' || match.status === 'innings_break') && match.innings && match.innings.length > 0 ? (
                <InningsScore innings={match.innings} />
              ) : (
                <div className="space-y-1">
                  <div className="text-[#D6DFFC] text-lg font-black">VS</div>
                  {match.scheduled_at && (
                    <div className="text-xs text-[#6874A0]">{formatDateTime(match.scheduled_at)}</div>
                  )}
                </div>
              )}

              {match.status === 'completed' && match.result_text && (
                <div className="mt-2 text-xs text-[#1B2B6B] font-semibold bg-[#EEF2FF] rounded-lg px-2 py-1 leading-tight">
                  {match.result_text}
                </div>
              )}
            </div>

            {match.team2 && <TeamLogo team={match.team2} />}
          </div>

          {/* Footer */}
          {!compact && (
            <div className="mt-4 pt-3 border-t border-[#F3F6FF] flex items-center justify-between text-xs text-[#94A3C4]">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3 w-3" />
                <span>{formatDateTime(match.scheduled_at)}</span>
              </div>
              {match.venue && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" />
                  <span>{match.venue.name}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
