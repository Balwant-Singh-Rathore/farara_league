'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getPlayers, createPlayer, updatePlayer, deletePlayer } from '@/services/players'
import { useSeasonStore } from '@/stores/season-store'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getInitials, getRoleLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Player, PlayerRole } from '@/types/database'

const PLAYERS_PER_PAGE = 15

const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All Roles' },
  { value: 'batsman', label: 'Batsman' },
  { value: 'bowler', label: 'Bowler' },
  { value: 'all-rounder', label: 'All-Rounder' },
  { value: 'wicket-keeper', label: 'Wicket-Keeper' },
]

const roleColors: Record<string, 'info' | 'success' | 'warning' | 'gold'> = {
  batsman: 'info',
  bowler: 'success',
  'all-rounder': 'warning',
  'wicket-keeper': 'gold',
}

function PlayerForm({ player, seasonId, onSubmit, onCancel }: {
  player?: Partial<Player>
  seasonId: string
  onSubmit: (data: Partial<Player>) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name: player?.name || '',
    role: (player?.role || 'batsman') as PlayerRole,
    batting_style: player?.batting_style || 'right-hand',
    bowling_style: player?.bowling_style || '',
    jersey_number: player?.jersey_number?.toString() || '',
    season_id: seasonId,
  })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, jersey_number: form.jersey_number ? parseInt(form.jersey_number) : null }) }} className="space-y-4">
      <div className="space-y-1">
        <Label>Player Name</Label>
        <Input placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Role</Label>
          <Select value={form.role} onValueChange={v => setForm({ ...form, role: v as PlayerRole })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="batsman">Batsman</SelectItem>
              <SelectItem value="bowler">Bowler</SelectItem>
              <SelectItem value="all-rounder">All-Rounder</SelectItem>
              <SelectItem value="wicket-keeper">Wicket-Keeper</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Jersey Number</Label>
          <Input type="number" placeholder="10" value={form.jersey_number} onChange={e => setForm({ ...form, jersey_number: e.target.value })} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Batting Style</Label>
          <Select value={form.batting_style} onValueChange={v => setForm({ ...form, batting_style: v as 'right-hand' | 'left-hand' })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="right-hand">Right-hand</SelectItem>
              <SelectItem value="left-hand">Left-hand</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Bowling Style</Label>
          <Input placeholder="Right-arm medium" value={form.bowling_style} onChange={e => setForm({ ...form, bowling_style: e.target.value })} />
        </div>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="cricket">Save Player</Button>
      </DialogFooter>
    </form>
  )
}

export default function AdminPlayersPage() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [page, setPage] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Player | null>(null)

  const { data: players, isLoading } = useQuery({
    queryKey: QUERY_KEYS.players(seasonId),
    queryFn: () => getPlayers(seasonId),
    enabled: !!seasonId,
  })

  const createMutation = useMutation({
    mutationFn: createPlayer,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.players(seasonId) }); setDialogOpen(false); toast.success('Player created') },
    onError: (e: Error) => toast.error(e.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Player> }) => updatePlayer(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.players(seasonId) }); setDialogOpen(false); setEditing(null); toast.success('Player updated') },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deletePlayer,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.players(seasonId) }); toast.success('Player deleted') },
    onError: (e: Error) => toast.error(e.message),
  })

  function handleSubmit(data: Partial<Player>) {
    if (editing) {
      updateMutation.mutate({ id: editing.id, data })
    } else {
      createMutation.mutate(data as Player)
    }
  }

  // Filter
  const filtered = (players || []).filter(p => {
    const matchesSearch = search === '' || p.name.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === 'all' || p.role === roleFilter
    return matchesSearch && matchesRole
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PLAYERS_PER_PAGE))
  const safePage = Math.min(page, totalPages - 1)
  const paginated = filtered.slice(safePage * PLAYERS_PER_PAGE, (safePage + 1) * PLAYERS_PER_PAGE)

  function handleSearchChange(val: string) { setSearch(val); setPage(0) }
  function handleRoleChange(val: string) { setRoleFilter(val); setPage(0) }

  if (!seasonId) return (
    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 text-sm flex items-center gap-2">
      Please select a season first.
    </div>
  )

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Players</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">
            {players?.length || 0} total
            {filtered.length !== players?.length && ` · ${filtered.length} shown`}
          </p>
        </div>
        <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" /> New Player
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3C4]" />
          <Input
            placeholder="Search by name..."
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={roleFilter} onValueChange={handleRoleChange}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLE_OPTIONS.map(o => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(search || roleFilter !== 'all') && (
          <Button
            variant="secondary"
            className="rounded-xl text-xs"
            onClick={() => { handleSearchChange(''); handleRoleChange('all') }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-20 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}
        </div>
      ) : paginated.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-[#D6DFFC] card-shadow text-[#94A3C4]">
          {search || roleFilter !== 'all'
            ? `No players match your filters`
            : 'No players yet. Add the first player!'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {paginated.map(player => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const assignedTeam = (player.team_players as any[])?.[0]?.team
            return (
              <div key={player.id} className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-3.5 flex items-center gap-3 hover:card-shadow-hover transition-all">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#1B2B6B] to-[#2D4AB0] flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                  {getInitials(player.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[#0D1635] text-sm truncate">{player.name}</div>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <Badge variant={roleColors[player.role]} className="text-[10px]">{getRoleLabel(player.role)}</Badge>
                    {player.jersey_number != null && <span className="text-[10px] text-[#94A3C4]">#{player.jersey_number}</span>}
                  </div>
                  {assignedTeam && (
                    <div className="mt-0.5">
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full text-white inline-block"
                        style={{ background: assignedTeam.primary_color || '#1B2B6B' }}
                      >
                        {assignedTeam.short_name}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="secondary" className="h-8 w-8 rounded-xl" onClick={() => { setEditing(player); setDialogOpen(true) }}>
                    <Edit className="h-3.5 w-3.5 text-[#1B2B6B]" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-8 w-8 rounded-xl hover:bg-red-50"
                    onClick={() => { if (confirm('Delete this player?')) deleteMutation.mutate(player.id) }}>
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && filtered.length > PLAYERS_PER_PAGE && (
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-[#94A3C4]">
            Showing {safePage * PLAYERS_PER_PAGE + 1}–{Math.min((safePage + 1) * PLAYERS_PER_PAGE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="icon"
              className={cn('h-8 w-8 rounded-xl', safePage === 0 && 'opacity-40')}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={safePage === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i}
                variant={safePage === i ? 'cricket' : 'secondary'}
                size="icon"
                className="h-8 w-8 rounded-xl text-xs"
                onClick={() => setPage(i)}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="secondary"
              size="icon"
              className={cn('h-8 w-8 rounded-xl', safePage >= totalPages - 1 && 'opacity-40')}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Edit Player' : 'New Player'}</DialogTitle></DialogHeader>
          <PlayerForm player={editing || undefined} seasonId={seasonId} onSubmit={handleSubmit} onCancel={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
