'use client'
import Link from 'next/link'
import { Zap, ChevronRight, Calendar, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCountdown } from '@/hooks/use-countdown'
import { useQuery } from '@tanstack/react-query'
import { getCurrentSeason } from '@/services/seasons'
import { getLiveMatches, getMatches } from '@/services/matches'
import { getTeams } from '@/services/teams'
import { getSettings } from '@/services/content'
import { QUERY_KEYS } from '@/lib/constants'

function CountdownBox({ value, label }: { value: number; label: string }) {
  const display = String(value).padStart(2, '0')
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-14 sm:w-16 h-14 sm:h-16 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-white/10 backdrop-blur-sm border border-white/20" />
        <div className="relative h-full flex items-center justify-center">
          <span className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums">
            {display}
          </span>
        </div>
      </div>
      <span className="text-[9px] text-blue-200/70 uppercase tracking-widest font-semibold">{label}</span>
    </div>
  )
}

function Separator() {
  return (
    <div className="flex flex-col gap-1.5 pb-5 self-start pt-4">
      <div className="w-1 h-1 rounded-full bg-amber-400/60" />
      <div className="w-1 h-1 rounded-full bg-amber-400/60" />
    </div>
  )
}

export function HeroSection() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const { data: settings } = useQuery({ queryKey: QUERY_KEYS.settings, queryFn: getSettings })
  const seasonId = season?.id || ''
  const tournamentName = settings?.tournament_name || 'Farara Cricket League'
  const tagline = settings?.tagline || 'Village Cricket, Champions Made'

  const { data: liveMatches } = useQuery({
    queryKey: QUERY_KEYS.liveMatches(seasonId),
    queryFn: () => getLiveMatches(seasonId),
    enabled: !!seasonId,
    refetchInterval: 30000,
  })

  const { data: allMatches } = useQuery({
    queryKey: QUERY_KEYS.matches(seasonId),
    queryFn: () => getMatches(seasonId),
    enabled: !!seasonId,
  })

  const { data: teams } = useQuery({
    queryKey: QUERY_KEYS.teams(seasonId),
    queryFn: () => getTeams(seasonId),
    enabled: !!seasonId,
  })

  const countdown = useCountdown(season?.start_date)
  const hasLiveMatches = liveMatches && liveMatches.length > 0
  const tournamentStarted = season?.status === 'active' || season?.status === 'completed'

  const totalTeams   = teams?.length || 0
  const totalPlayers = teams?.reduce((s, t) => s + (t.team_players?.length || 0), 0) || 0
  const totalMatches = allMatches?.length || 0

  return (
    <section className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #020B2D 0%, #0A1B52 55%, #0C2080 100%)' }}>
      <div className="absolute inset-0 hero-dots opacity-100" />
      <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(ellipse 70% 60% at 75% 30%, rgba(45,74,176,0.35) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 10% 70%, rgba(245,158,11,0.10) 0%, transparent 60%)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#EEF2FF] to-transparent pointer-events-none z-10" />

      <div className="relative z-[5] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-20 md:pt-20 md:pb-28">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">

          {/* ── LEFT COLUMN ── */}
          <div className="space-y-6">
            {/* Status pill */}
            {hasLiveMatches ? (
              <div className="inline-flex items-center gap-2 bg-red-500/20 border border-red-400/30 text-red-300 px-4 py-2 rounded-full text-xs font-bold tracking-wide">
                <span className="h-2 w-2 rounded-full bg-red-400 live-dot" />
                {liveMatches!.length} MATCH{liveMatches!.length > 1 ? 'ES' : ''} LIVE NOW
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 bg-amber-500/15 border border-amber-400/25 text-amber-300 px-4 py-2 rounded-full text-xs font-bold tracking-wide">
                <span className="text-base">🏆</span>
                {season?.name || 'FCL 2026'}
              </div>
            )}

            {/* Logo + Headline */}
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="FCL Logo" className="h-16 w-16 sm:h-20 sm:w-20 object-contain shrink-0 drop-shadow-[0_0_20px_rgba(251,191,36,0.4)]" />
              <div>
                <p className="text-blue-300/70 text-xs sm:text-sm font-semibold tracking-[0.2em] uppercase mb-1">
                  {tournamentName}
                </p>
                <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black text-white leading-[1.1] tracking-tight">
                  <span className="bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                    {tagline}
                  </span>
                </h1>
              </div>
            </div>

            {/* Description */}
            <p className="text-blue-100/60 text-sm sm:text-base max-w-lg leading-relaxed">
              The official cricket tournament of Farara village — watch local heroes compete for glory in a professional league experience right in our community.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">
              {hasLiveMatches ? (
                <Button asChild size="lg" variant="cricket-gold" className="gap-2 rounded-xl">
                  <Link href="/matches">
                    <Zap className="h-5 w-5" />
                    Watch Live
                  </Link>
                </Button>
              ) : (
                <Button asChild size="lg" className="gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-[#0D1635] font-bold hover:from-amber-500 hover:to-amber-600 shadow-gold">
                  <Link href="/matches">
                    <Calendar className="h-5 w-5" />
                    View Fixtures
                  </Link>
                </Button>
              )}
              <Button asChild size="lg" variant="cricket-ghost" className="gap-2 rounded-xl">
                <Link href="/teams">
                  <Shield className="h-4 w-4" />
                  All Teams
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 divide-x divide-white/10 bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm max-w-xs">
              {[
                { label: 'Teams',   value: totalTeams   || '—',  emoji: '🛡' },
                { label: 'Players', value: totalPlayers || '—',  emoji: '👤' },
                { label: 'Matches', value: totalMatches || '—',  emoji: '🏏' },
              ].map(s => (
                <div key={s.label} className="flex flex-col items-center py-3 px-2">
                  <span className="text-base mb-0.5">{s.emoji}</span>
                  <span className="text-lg sm:text-xl font-black text-white">{s.value}</span>
                  <span className="text-[10px] text-blue-200/50 font-medium">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="flex flex-col items-center justify-center gap-6">
            {/* Banner image */}
            <div className="relative w-full max-w-md">
              <div className="absolute inset-0 bg-amber-400/10 rounded-3xl blur-2xl scale-110" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/banner.png"
                alt="FCL Cricket"
                className="relative w-full h-auto object-contain rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.4)]"
              />
            </div>

            {/* Countdown */}
            {settings?.show_countdown === 'true' && !countdown.isExpired && !tournamentStarted && (
              <div className="w-full max-w-xs">
                <p className="text-center text-blue-200/60 text-[10px] font-semibold uppercase tracking-widest mb-3">
                  Tournament Begins In
                </p>
                <div className="flex items-center justify-center gap-2 sm:gap-3">
                  <CountdownBox value={countdown.days}    label="Days" />
                  <Separator />
                  <CountdownBox value={countdown.hours}   label="Hrs" />
                  <Separator />
                  <CountdownBox value={countdown.minutes} label="Mins" />
                  <Separator />
                  <CountdownBox value={countdown.seconds} label="Secs" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Ticker Strip */}
      {hasLiveMatches && (
        <div className="relative z-[5] bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 py-2.5 overflow-hidden">
          <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
            {[0, 1].map(copy => (
              <span key={copy} className="flex items-center gap-8 shrink-0">
                <span className="flex items-center gap-2 text-[#0D1635] font-black text-xs uppercase tracking-widest">
                  <Zap className="h-3.5 w-3.5" />
                  <span className="h-1.5 w-1.5 rounded-full bg-red-600 live-dot" /> LIVE SCORES
                </span>
                {liveMatches!.map((m, i) => (
                  <span key={`${copy}-${m.id}`} className="flex items-center gap-3 text-[#0D1635] text-sm font-semibold">
                    {i > 0 && <span className="text-[#0D1635]/40">|</span>}
                    <Link href={`/matches/${m.id}`} className="hover:underline">
                      {m.team1?.short_name} vs {m.team2?.short_name}
                      {m.innings && m.innings.length > 0 && (
                        <span className="ml-2 font-black">
                          {m.innings[m.innings.length - 1].total_runs}/{m.innings[m.innings.length - 1].total_wickets}
                          <span className="font-normal opacity-70 ml-1">({m.innings[m.innings.length - 1].total_overs} ov)</span>
                        </span>
                      )}
                    </Link>
                    <span className="text-[#0D1635]/30">•</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
