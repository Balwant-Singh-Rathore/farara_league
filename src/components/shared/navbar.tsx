'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const navLinks = [
  { href: '/',           label: 'Home' },
  { href: '/matches',    label: 'Matches' },
  { href: '/teams',      label: 'Teams' },
  { href: '/standings',  label: 'Points Table' },
]

export function Navbar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-[#D6DFFC] shadow-[0_2px_16px_rgba(27,43,107,0.08)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="FCL" className="h-10 w-10 object-contain rounded-xl group-hover:scale-105 transition-transform" />
            <div className="hidden sm:block">
              <div className="text-base font-extrabold text-[#0D1635] leading-tight tracking-tight">FCL</div>
              <div className="text-[10px] text-[#6874A0] leading-tight font-medium">Farara Cricket League</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                  pathname === link.href
                    ? 'text-[#1B2B6B] bg-[#EEF2FF]'
                    : 'text-[#4A5578] hover:text-[#1B2B6B] hover:bg-[#F3F6FF]'
                )}
              >
                {link.label}
                {pathname === link.href && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-[#1B2B6B] rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <Link
              href="/matches"
              className="hidden sm:flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-red-100 transition-colors"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 live-dot" />
              <Zap className="h-3 w-3" />
              LIVE
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-[#4A5578] hover:text-[#1B2B6B] hover:bg-[#EEF2FF] transition-colors"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden border-t border-[#D6DFFC] py-2 bg-white">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'block px-4 py-2.5 text-sm font-medium rounded-lg mx-2 transition-colors',
                  pathname === link.href
                    ? 'text-[#1B2B6B] bg-[#EEF2FF]'
                    : 'text-[#4A5578] hover:text-[#1B2B6B] hover:bg-[#F3F6FF]'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}

export function MobileBottomNav() {
  const pathname = usePathname()

  const items = [
    { href: '/',          label: 'Home',    icon: '🏠' },
    { href: '/matches',   label: 'Matches', icon: '🏏' },
    { href: '/standings', label: 'Table',   icon: '📊' },
    { href: '/teams',     label: 'Teams',   icon: '🛡' },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-[#D6DFFC] bg-white shadow-[0_-4px_20px_rgba(27,43,107,0.08)]">
      <div className="flex">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold transition-colors',
              pathname === item.href ? 'text-[#1B2B6B]' : 'text-[#94A3C4] hover:text-[#1B2B6B]'
            )}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
