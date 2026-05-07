'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Trophy, LayoutDashboard, Calendar, Shield, Users, Swords, Zap,
  Star, Settings, ExternalLink
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/admin',          label: 'Dashboard',    icon: LayoutDashboard, exact: true },
  { href: '/admin/seasons',  label: 'Seasons',      icon: Calendar },
  { href: '/admin/teams',    label: 'Teams',        icon: Shield },
  { href: '/admin/players',  label: 'Players',      icon: Users },
  { href: '/admin/matches',  label: 'Matches',      icon: Swords },
  { href: '/admin/scoring',  label: 'Live Scoring', icon: Zap, highlight: true },
  { href: '/admin/sponsors', label: 'Sponsors',     icon: Star },
  { href: '/admin/settings', label: 'Settings',     icon: Settings },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex flex-col w-60 bg-[#0D1635] flex-shrink-0 border-r border-white/5">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#1B2B6B] to-[#2D4AB0] flex items-center justify-center shadow-navy shrink-0">
          <Trophy className="h-4.5 w-4.5 text-white" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-white leading-tight">FCL Admin</div>
          <div className="text-[10px] text-[#4D6099] font-medium">Tournament Panel</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-[#1B2B6B] text-white shadow-sm'
                  : item.highlight
                    ? 'text-amber-400 hover:bg-amber-400/10'
                    : 'text-[#6B88BB] hover:text-white hover:bg-white/5'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', item.highlight && !isActive && 'text-amber-400')} />
              <span>{item.label}</span>
              {item.highlight && !isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400 live-dot" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/10">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#4D6099] hover:text-white hover:bg-white/5 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View Public Site
        </Link>
      </div>
    </aside>
  )
}

/* Mobile bottom nav for admin */
export function AdminMobileNav() {
  const pathname = usePathname()

  const mobileItems = [
    { href: '/admin',         label: 'Home',    icon: LayoutDashboard, exact: true },
    { href: '/admin/matches', label: 'Matches', icon: Swords },
    { href: '/admin/scoring', label: 'Scoring', icon: Zap, highlight: true },
    { href: '/admin/teams',   label: 'Teams',   icon: Shield },
    { href: '/admin/players', label: 'Players', icon: Users },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#0D1635] border-t border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]">
      <div className="flex">
        {mobileItems.map(item => {
          const Icon = item.icon
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-semibold transition-colors',
                isActive
                  ? 'text-white'
                  : item.highlight
                    ? 'text-amber-400'
                    : 'text-[#4D6099]'
              )}
            >
              <Icon className={cn('h-5 w-5', item.highlight && !isActive && 'text-amber-400')} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
