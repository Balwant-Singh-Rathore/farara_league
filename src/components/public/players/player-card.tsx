import Link from 'next/link'
import { getInitials, getRoleLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Player } from '@/types/database'

interface PlayerCardProps {
  player: Player & {
    team_players?: Array<{
      team?: { id: string; name: string; short_name: string; primary_color: string; secondary_color: string }
    }>
  }
  stats?: { total_runs?: number; wickets?: number; batting_strike_rate?: number }
}

const roleColor: Record<string, string> = {
  batsman: 'bg-blue-100 text-blue-700 border border-blue-200',
  bowler: 'bg-green-100 text-green-700 border border-green-200',
  'all-rounder': 'bg-purple-100 text-purple-700 border border-purple-200',
  'wicket-keeper': 'bg-amber-100 text-amber-700 border border-amber-200',
}

export function PlayerCard({ player, stats }: PlayerCardProps) {
  const team = player.team_players?.[0]?.team

  return (
    <Link href={`/players/${player.id}`}>
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow hover:card-shadow-hover hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden">
        <div
          className="h-1.5"
          style={{ background: team ? `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` : 'linear-gradient(90deg, #1B2B6B, #2D4AB0)' }}
        />
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div
              className="h-14 w-14 rounded-xl flex items-center justify-center text-white font-black text-lg flex-shrink-0"
              style={{ background: team ? `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` : 'linear-gradient(135deg, #1B2B6B, #2D4AB0)' }}
            >
              {player.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={player.image_url} alt={player.name} className="h-full w-full object-cover rounded-xl" />
              ) : (
                getInitials(player.name)
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-[#0D1635] truncate">{player.name}</h3>
              {team && <p className="text-xs text-[#94A3C4] mb-1">{team.short_name}</p>}
              <span className={cn('inline-block text-[10px] font-medium px-2 py-0.5 rounded-full',
                roleColor[player.role] || 'bg-slate-100 text-slate-600 border border-slate-200'
              )}>
                {getRoleLabel(player.role)}
              </span>
            </div>

            {player.jersey_number && (
              <div className="text-2xl font-black text-[#D6DFFC]">#{player.jersey_number}</div>
            )}
          </div>

          {stats && (
            <div className="mt-3 pt-3 border-t border-[#F3F6FF] grid grid-cols-3 gap-2">
              <div className="text-center">
                <div className="text-sm font-black text-[#0D1635]">{stats.total_runs ?? '-'}</div>
                <div className="text-[10px] text-[#94A3C4] font-medium">Runs</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-[#0D1635]">{stats.wickets ?? '-'}</div>
                <div className="text-[10px] text-[#94A3C4] font-medium">Wkts</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-[#0D1635]">{stats.batting_strike_rate ? stats.batting_strike_rate.toFixed(0) : '-'}</div>
                <div className="text-[10px] text-[#94A3C4] font-medium">SR</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
