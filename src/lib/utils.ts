import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatOvers(balls: number): string {
  const completedOvers = Math.floor(balls / 6)
  const remainingBalls = balls % 6
  return remainingBalls === 0 ? `${completedOvers}` : `${completedOvers}.${remainingBalls}`
}

export function calcStrikeRate(runs: number, balls: number): number {
  if (balls === 0) return 0
  return parseFloat(((runs / balls) * 100).toFixed(2))
}

export function calcEconomy(runs: number, overs: number): number {
  if (overs === 0) return 0
  return parseFloat((runs / overs).toFixed(2))
}

export function calcNRR(runsFor: number, oversFor: number, runsAgainst: number, oversAgainst: number): number {
  if (oversFor === 0 || oversAgainst === 0) return 0
  return parseFloat(((runsFor / oversFor) - (runsAgainst / oversAgainst)).toFixed(3))
}

export function formatDate(date: string | null | undefined): string {
  if (!date) return 'TBD'
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) return 'TBD'
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getMatchStatusColor(status: string): string {
  switch (status) {
    case 'live': return 'text-red-400'
    case 'completed': return 'text-green-400'
    case 'scheduled': return 'text-blue-400'
    case 'toss': return 'text-yellow-400'
    case 'abandoned': return 'text-gray-400'
    default: return 'text-gray-400'
  }
}

export function getMatchStatusLabel(status: string): string {
  switch (status) {
    case 'live': return 'LIVE'
    case 'completed': return 'Completed'
    case 'scheduled': return 'Upcoming'
    case 'toss': return 'Toss'
    case 'innings_break': return 'Break'
    case 'abandoned': return 'Abandoned'
    default: return status
  }
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case 'batsman': return 'Batsman'
    case 'bowler': return 'Bowler'
    case 'all-rounder': return 'All-Rounder'
    case 'wicket-keeper': return 'Wicket-Keeper'
    default: return role
  }
}

export function abbreviateNumber(num: number): string {
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
  return num.toString()
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}
