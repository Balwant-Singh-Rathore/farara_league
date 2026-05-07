'use client'
import { useRouter } from 'next/navigation'
import { LogOut, User, Trophy, Menu, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useSeasons } from '@/hooks/use-season'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useSeasonStore } from '@/stores/season-store'
import { AdminMobileNav } from './admin-sidebar'
import Link from 'next/link'
import { useState } from 'react'
import React from 'react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Calendar, Shield, Users, Swords, Zap,
  Star, Image, Settings
} from 'lucide-react'

const allNavItems = [
  { href: '/admin',          label: 'Dashboard',    icon: LayoutDashboard, exact: true },
  { href: '/admin/seasons',  label: 'Seasons',      icon: Calendar },
  { href: '/admin/teams',    label: 'Teams',        icon: Shield },
  { href: '/admin/players',  label: 'Players',      icon: Users },
  { href: '/admin/matches',  label: 'Matches',      icon: Swords },
  { href: '/admin/scoring',  label: 'Live Scoring', icon: Zap, highlight: true },
  { href: '/admin/sponsors', label: 'Sponsors',     icon: Star },
  { href: '/admin/gallery',  label: 'Gallery',      icon: Image },
  { href: '/admin/settings', label: 'Settings',     icon: Settings },
]

export function AdminHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: seasons } = useSeasons()
  const { selectedSeasonId, setSelectedSeason } = useSeasonStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Auto-select current season when seasons load and none is selected
  React.useEffect(() => {
    if (seasons && seasons.length > 0 && !selectedSeasonId) {
      const current = seasons.find(s => s.is_current) || seasons[0]
      setSelectedSeason(current)
    }
  }, [seasons, selectedSeasonId, setSelectedSeason])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Signed out successfully')
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <>
      <header className="h-14 flex items-center justify-between px-4 sm:px-6 border-b border-[#D6DFFC] bg-white shadow-[0_1px_8px_rgba(27,43,107,0.06)] flex-shrink-0 z-40">
        {/* Left: Mobile menu + Logo on mobile / Season selector on desktop */}
        <div className="flex items-center gap-3">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-[#6874A0] hover:bg-[#EEF2FF] transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Logo — mobile only */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#1B2B6B] to-[#2D4AB0] flex items-center justify-center">
              <Trophy className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-extrabold text-[#0D1635]">FCL Admin</span>
          </div>

          {/* Season selector — desktop */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs font-semibold text-[#94A3C4] uppercase tracking-wider">Season</span>
            <Select
              value={selectedSeasonId || ''}
              onValueChange={id => {
                const season = seasons?.find(s => s.id === id)
                if (season) setSelectedSeason(season)
              }}
            >
              <SelectTrigger className="w-40 h-8 text-sm rounded-lg border-[#D6DFFC]">
                <SelectValue placeholder="Select season" />
              </SelectTrigger>
              <SelectContent>
                {seasons?.map(s => (
                  <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Right: User actions */}
        <div className="flex items-center gap-2">
          <Link href="/" className="hidden sm:flex items-center gap-1.5 text-xs text-[#6874A0] hover:text-[#1B2B6B] transition-colors px-2 py-1.5 rounded-lg hover:bg-[#EEF2FF]">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Public Site</span>
          </Link>
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#1B2B6B] to-[#2D4AB0] flex items-center justify-center">
            <User className="h-3.5 w-3.5 text-white" />
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-[#6874A0] hover:text-[#DC2626] hover:bg-red-50 text-xs rounded-lg gap-1.5">
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute inset-0 bg-[#0D1635]/50 backdrop-blur-sm" />
          <div className="absolute top-0 left-0 bottom-0 w-72 bg-[#0D1635] shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#1B2B6B] to-[#2D4AB0] flex items-center justify-center">
                <Trophy className="h-4 w-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-white">FCL Admin</div>
                <div className="text-[10px] text-[#4D6099]">Tournament Panel</div>
              </div>
            </div>

            {/* Season selector in mobile menu */}
            <div className="px-4 py-3 border-b border-white/10">
              <p className="text-[10px] text-[#4D6099] font-bold uppercase tracking-wider mb-2">Season</p>
              <Select
                value={selectedSeasonId || ''}
                onValueChange={id => {
                  const season = seasons?.find(s => s.id === id)
                  if (season) { setSelectedSeason(season); setMobileMenuOpen(false) }
                }}
              >
                <SelectTrigger className="w-full h-9 text-sm bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select season" />
                </SelectTrigger>
                <SelectContent>
                  {seasons?.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <nav className="px-3 py-3 space-y-0.5 overflow-y-auto">
              {allNavItems.map(item => {
                const Icon = item.icon
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors',
                      isActive ? 'bg-[#1B2B6B] text-white' : item.highlight ? 'text-amber-400 hover:bg-amber-400/10' : 'text-[#6B88BB] hover:text-white hover:bg-white/5'
                    )}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    {item.label}
                    {item.highlight && !isActive && <span className="ml-auto h-2 w-2 rounded-full bg-amber-400 live-dot" />}
                  </Link>
                )
              })}
            </nav>

            <div className="px-3 py-3 border-t border-white/10 mt-2">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs text-[#4D6099] hover:text-white rounded-xl hover:bg-white/5 transition-colors">
                <ExternalLink className="h-3.5 w-3.5" />View Public Site
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <AdminMobileNav />
    </>
  )
}
