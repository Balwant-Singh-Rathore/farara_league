'use client'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { getMatches } from '@/services/matches'
import { getTeams } from '@/services/teams'
import { getPlayers } from '@/services/players'
import { getSponsors } from '@/services/content'
import { QUERY_KEYS } from '@/lib/constants'
import { useSeasonStore } from '@/stores/season-store'
import { Shield, Users, Swords, Zap, Star, CheckCircle, ChevronRight, Calendar, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'

function StatCard({ title, value, icon: Icon, color, bg, href }: {
  title: string; value: number | string; icon: React.ElementType; color: string; bg: string; href?: string
}) {
  const content = (
    <div className={cn('bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-5 flex items-center justify-between group transition-all', href && 'hover:card-shadow-hover hover:-translate-y-0.5 cursor-pointer')}>
      <div>
        <p className="text-xs font-semibold text-[#94A3C4] uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-black text-[#0D1635] mt-1.5">{value}</p>
      </div>
      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${bg} shrink-0`}>
        <Icon className={`h-6 w-6 ${color}`} />
      </div>
    </div>
  )
  return href ? <Link href={href}>{content}</Link> : <div>{content}</div>
}

function QuickAction({ href, icon: Icon, label, desc, highlight }: {
  href: string; icon: React.ElementType; label: string; desc: string; highlight?: boolean
}) {
  return (
    <Link href={href} className={cn(
      'flex items-center gap-4 p-4 rounded-2xl border transition-all hover:-translate-y-0.5 group',
      highlight
        ? 'bg-gradient-to-r from-[#1B2B6B] to-[#2D4AB0] border-transparent text-white shadow-navy'
        : 'bg-white border-[#D6DFFC] card-shadow hover:card-shadow-hover'
    )}>
      <div className={cn('h-11 w-11 rounded-xl flex items-center justify-center shrink-0', highlight ? 'bg-white/15' : 'bg-[#EEF2FF]')}>
        <Icon className={cn('h-5 w-5', highlight ? 'text-amber-300' : 'text-[#1B2B6B]')} />
      </div>
      <div className="min-w-0 flex-1">
        <div className={cn('text-sm font-bold', highlight ? 'text-white' : 'text-[#0D1635]')}>{label}</div>
        <div className={cn('text-xs', highlight ? 'text-blue-200' : 'text-[#94A3C4]')}>{desc}</div>
      </div>
      <ChevronRight className={cn('h-4 w-4 shrink-0', highlight ? 'text-white/50' : 'text-[#C4CEEA] group-hover:text-[#1B2B6B]')} />
    </Link>
  )
}

const statusConfig: Record<string, { label: string; cls: string }> = {
  live:           { label: 'Live',      cls: 'bg-red-100 text-red-600' },
  toss:           { label: 'Toss',      cls: 'bg-amber-100 text-amber-700' },
  innings_break:  { label: 'Break',     cls: 'bg-orange-100 text-orange-700' },
  completed:      { label: 'Done',      cls: 'bg-green-100 text-green-700' },
  scheduled:      { label: 'Scheduled', cls: 'bg-blue-100 text-blue-700' },
  abandoned:      { label: 'Abandoned', cls: 'bg-slate-100 text-slate-600' },
}

export default function AdminDashboard() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''

  const { data: teams }   = useQuery({ queryKey: QUERY_KEYS.teams(seasonId),   queryFn: () => getTeams(seasonId),   enabled: !!seasonId })
  const { data: players } = useQuery({ queryKey: QUERY_KEYS.players(seasonId), queryFn: () => getPlayers(seasonId), enabled: !!seasonId })
  const { data: matches } = useQuery({ queryKey: QUERY_KEYS.matches(seasonId), queryFn: () => getMatches(seasonId), enabled: !!seasonId })
  const { data: sponsors } = useQuery({ queryKey: QUERY_KEYS.sponsors(seasonId), queryFn: () => getSponsors(seasonId), enabled: !!seasonId })

  const liveMatches      = matches?.filter(m => m.status === 'live' || m.status === 'toss' || m.status === 'innings_break') || []
  const completedMatches = matches?.filter(m => m.status === 'completed') || []
  const recentMatches    = [...(matches || [])].reverse().slice(0, 6)

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Dashboard</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">FCL Tournament Overview</p>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1.5 rounded-full text-xs font-bold">
          <Trophy className="h-3.5 w-3.5" />
          FCL 2026
        </div>
      </div>

      {!seasonId && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 text-sm flex items-center gap-3">
          <Calendar className="h-5 w-5 shrink-0" />
          Select a season from the top bar to view tournament data.
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatCard title="Teams"        value={teams?.length || 0}          icon={Shield}       bg="bg-blue-50"   color="text-blue-600"   href="/admin/teams" />
        <StatCard title="Players"      value={players?.length || 0}        icon={Users}        bg="bg-green-50"  color="text-green-600"  href="/admin/players" />
        <StatCard title="Matches"      value={matches?.length || 0}        icon={Swords}       bg="bg-purple-50" color="text-purple-600" href="/admin/matches" />
        <StatCard title="Live Now"     value={liveMatches.length}          icon={Zap}          bg="bg-red-50"    color="text-red-500"    href="/admin/scoring" />
        <StatCard title="Completed"    value={completedMatches.length}     icon={CheckCircle}  bg="bg-emerald-50" color="text-emerald-600" />
        <StatCard title="Sponsors"     value={sponsors?.length || 0}       icon={Star}         bg="bg-amber-50"  color="text-amber-600"  href="/admin/sponsors" />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-bold text-[#94A3C4] uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <QuickAction href="/admin/scoring" icon={Zap}    label="Start Live Scoring"  desc="Score a match ball-by-ball" highlight />
          <QuickAction href="/admin/matches" icon={Swords} label="Schedule Match"       desc="Add or update fixtures" />
          <QuickAction href="/admin/teams"   icon={Shield} label="Manage Teams"         desc="Add players, edit squads" />
          <QuickAction href="/admin/players" icon={Users}  label="Add Player"           desc="Register new tournament player" />
        </div>
      </div>

      {/* Recent Matches */}
      {recentMatches.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-[#94A3C4] uppercase tracking-wider">Recent Matches</h2>
            <Link href="/admin/matches" className="text-xs text-[#1B2B6B] font-semibold hover:underline">View all →</Link>
          </div>
          <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow overflow-hidden">
            {recentMatches.map((m, i) => {
              const cfg = statusConfig[m.status] || { label: m.status, cls: 'bg-slate-100 text-slate-600' }
              return (
                <Link key={m.id} href={m.status === 'live' || m.status === 'toss' ? `/admin/scoring/${m.id}` : `/admin/matches`}>
                  <div className={cn(
                    'flex items-center gap-3 px-4 py-3.5 hover:bg-[#F8FAFF] transition-colors',
                    i < recentMatches.length - 1 && 'border-b border-[#F3F6FF]'
                  )}>
                    <div className="h-9 w-9 rounded-xl bg-[#EEF2FF] flex items-center justify-center shrink-0">
                      <Swords className="h-4 w-4 text-[#1B2B6B]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#0D1635] truncate">
                        {m.team1?.short_name} <span className="text-[#94A3C4] font-normal">vs</span> {m.team2?.short_name}
                      </p>
                      <p className="text-xs text-[#94A3C4]">Match {m.match_number} · {m.match_type}</p>
                    </div>
                    <span className={cn('text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0', cfg.cls)}>{cfg.label}</span>
                    <ChevronRight className="h-4 w-4 text-[#C4CEEA] shrink-0" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
