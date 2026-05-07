'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTeams, useCreateTeam, useUpdateTeam, useDeleteTeam } from '@/hooks/use-teams'
import { getPlayers } from '@/services/players'
import { addPlayerToTeam, removePlayerFromTeam, updateTeamPlayerRole } from '@/services/teams'
import { useSeasonStore } from '@/stores/season-store'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Shield, Users, X, UserPlus, Crown, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { getInitials, getRoleLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Team } from '@/types/database'

const AVAIL_PAGE_SIZE = 10

const roleColor: Record<string, string> = {
  batsman: 'bg-blue-100 text-blue-700',
  bowler: 'bg-green-100 text-green-700',
  'all-rounder': 'bg-purple-100 text-purple-700',
  'wicket-keeper': 'bg-amber-100 text-amber-700',
}

function TeamForm({ team, seasonId, onSubmit, onCancel }: {
  team?: Partial<Team>; seasonId: string
  onSubmit: (data: Partial<Team>) => void; onCancel: () => void
}) {
  const [form, setForm] = useState({
    name:            team?.name            || '',
    short_name:      team?.short_name      || '',
    logo_url:        team?.logo_url        || '',
    primary_color:   team?.primary_color   || '#1B2B6B',
    secondary_color: team?.secondary_color || '#F59E0B',
    description:     team?.description     || '',
    season_id: seasonId,
  })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Team Name</Label>
          <Input placeholder="Farara Warriors" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label>Short Name</Label>
          <Input placeholder="FW" maxLength={4} value={form.short_name} onChange={e => setForm({ ...form, short_name: e.target.value.toUpperCase() })} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Primary Color</Label>
          <div className="flex gap-2">
            <input type="color" value={form.primary_color} onChange={e => setForm({ ...form, primary_color: e.target.value })} className="w-12 h-10 rounded-xl border border-[#D6DFFC] cursor-pointer p-1" />
            <Input value={form.primary_color} onChange={e => setForm({ ...form, primary_color: e.target.value })} className="font-mono text-xs" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Secondary Color</Label>
          <div className="flex gap-2">
            <input type="color" value={form.secondary_color} onChange={e => setForm({ ...form, secondary_color: e.target.value })} className="w-12 h-10 rounded-xl border border-[#D6DFFC] cursor-pointer p-1" />
            <Input value={form.secondary_color} onChange={e => setForm({ ...form, secondary_color: e.target.value })} className="font-mono text-xs" />
          </div>
        </div>
      </div>
      <div className="p-3 rounded-xl bg-[#F3F6FF] border border-[#D6DFFC] flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white text-sm font-black shrink-0"
          style={{ background: `linear-gradient(135deg, ${form.primary_color}, ${form.secondary_color})` }}>
          {form.short_name || '?'}
        </div>
        <div>
          <div className="text-sm font-bold text-[#0D1635]">{form.name || 'Team Name'}</div>
          <div className="text-xs text-[#94A3C4]">Preview</div>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Logo URL <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
        <Input placeholder="https://example.com/logo.png" value={form.logo_url} onChange={e => setForm({ ...form, logo_url: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Description <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
        <Input placeholder="Team description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="cricket">Save Team</Button>
      </DialogFooter>
    </form>
  )
}

function ManageSquadDialog({ team, seasonId, onClose }: {
  team: Team
  seasonId: string
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [playerSearch, setPlayerSearch] = useState('')
  const [availPage, setAvailPage] = useState(0)

  const { data: allPlayers } = useQuery({
    queryKey: QUERY_KEYS.players(seasonId),
    queryFn: () => getPlayers(seasonId),
    enabled: !!seasonId,
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentSquad = (team.team_players || []) as any[]
  const squadPlayerIds = new Set(currentSquad.map(tp => tp.player?.id || tp.player_id))

  // Free players = in this season, not already in any team's squad
  const freePlayers = allPlayers?.filter(p => {
    if (squadPlayerIds.has(p.id)) return false
    // Exclude players already assigned to any other team
    const assignments = (p.team_players || []) as Array<{ team_id: string }>
    return assignments.length === 0
  }) || []

  // Count of players already on other teams (for info)
  const takenElsewhere = allPlayers?.filter(p => {
    if (squadPlayerIds.has(p.id)) return false
    const assignments = (p.team_players || []) as Array<{ team_id: string }>
    return assignments.length > 0
  }).length || 0

  // Search filter
  const filteredAvail = freePlayers.filter(p =>
    playerSearch === '' || p.name.toLowerCase().includes(playerSearch.toLowerCase())
  )
  const totalAvailPages = Math.max(1, Math.ceil(filteredAvail.length / AVAIL_PAGE_SIZE))
  const safeAvailPage = Math.min(availPage, totalAvailPages - 1)
  const paginatedAvail = filteredAvail.slice(safeAvailPage * AVAIL_PAGE_SIZE, (safeAvailPage + 1) * AVAIL_PAGE_SIZE)

  function handleSearchChange(val: string) { setPlayerSearch(val); setAvailPage(0) }

  const addMutation = useMutation({
    mutationFn: ({ playerId }: { playerId: string }) =>
      addPlayerToTeam(team.id, playerId, false, false),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teams(seasonId) })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.players(seasonId) })
      toast.success('Player added to squad')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const roleMutation = useMutation({
    mutationFn: ({ playerId, isCaptain, isViceCaptain }: { playerId: string; isCaptain: boolean; isViceCaptain: boolean }) =>
      updateTeamPlayerRole(team.id, playerId, isCaptain, isViceCaptain),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teams(seasonId) })
      toast.success('Role updated')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const removeMutation = useMutation({
    mutationFn: (playerId: string) => removePlayerFromTeam(team.id, playerId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teams(seasonId) })
      qc.invalidateQueries({ queryKey: QUERY_KEYS.players(seasonId) })
      toast.success('Player removed from squad')
    },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent className="max-w-lg max-h-[92vh] flex flex-col p-0 gap-0">
        {/* Sticky header */}
        <div className="p-5 pb-3 border-b border-[#F3F6FF] shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-7 w-7 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0"
              style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}>
              {team.short_name}
            </div>
            <DialogTitle className="text-base">{team.name} — Squad</DialogTitle>
          </div>
          <p className="text-xs text-[#94A3C4]">
            {currentSquad.length} players in squad · {freePlayers.length} available
            {takenElsewhere > 0 && ` · ${takenElsewhere} assigned to other teams`}
          </p>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-5">
          {/* ── Current Squad ── */}
          <div>
            <p className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider mb-2">
              Current Squad ({currentSquad.length})
            </p>
            {currentSquad.length === 0 ? (
              <div className="py-6 text-center text-sm text-[#94A3C4] bg-[#F3F6FF] rounded-xl">
                No players assigned yet
              </div>
            ) : (
              <div className="space-y-1.5">
                {currentSquad.map(tp => {
                  const player = tp.player
                  if (!player) return null
                  return (
                    <div key={tp.id} className="flex items-center gap-2.5 p-2.5 bg-white rounded-xl border border-[#D6DFFC]">
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0"
                        style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}>
                        {getInitials(player.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-semibold text-[#0D1635] truncate">{player.name}</span>
                          {tp.is_captain && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 flex items-center gap-0.5">
                              <Crown className="h-2.5 w-2.5" />C
                            </span>
                          )}
                          {tp.is_vice_captain && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700">VC</span>
                          )}
                        </div>
                        <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-full', roleColor[player.role] || 'bg-slate-100 text-slate-600')}>
                          {getRoleLabel(player.role)}
                        </span>
                        {player.jersey_number != null && (
                          <span className="text-[10px] text-[#94A3C4] ml-1.5">#{player.jersey_number}</span>
                        )}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button
                          size="sm"
                          variant="secondary"
                          className={cn('h-7 px-2 rounded-lg text-[10px]', tp.is_captain ? 'bg-amber-100 text-amber-700' : 'hover:bg-amber-50')}
                          title={tp.is_captain ? 'Remove Captain' : 'Set as Captain'}
                          onClick={() => roleMutation.mutate({ playerId: player.id, isCaptain: !tp.is_captain, isViceCaptain: false })}
                          disabled={roleMutation.isPending}
                        >
                          {tp.is_captain ? '★C' : 'C'}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className={cn('h-7 px-2 rounded-lg text-[10px]', tp.is_vice_captain ? 'bg-blue-100 text-blue-700' : 'hover:bg-blue-50')}
                          title={tp.is_vice_captain ? 'Remove VC' : 'Set as Vice Captain'}
                          onClick={() => roleMutation.mutate({ playerId: player.id, isCaptain: false, isViceCaptain: !tp.is_vice_captain })}
                          disabled={roleMutation.isPending}
                        >
                          {tp.is_vice_captain ? '★VC' : 'VC'}
                        </Button>
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-7 w-7 rounded-lg hover:bg-red-50"
                          onClick={() => removeMutation.mutate(player.id)}
                          disabled={removeMutation.isPending}
                        >
                          <X className="h-3.5 w-3.5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ── Available Players ── */}
          <div>
            <p className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider mb-2">
              Add Players ({freePlayers.length} available)
            </p>

            {/* Search */}
            <div className="relative mb-2.5">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#94A3C4]" />
              <Input
                placeholder="Search players..."
                value={playerSearch}
                onChange={e => handleSearchChange(e.target.value)}
                className="pl-9 h-8 text-sm"
              />
              {playerSearch && (
                <button
                  onClick={() => handleSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3C4] hover:text-[#0D1635]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {freePlayers.length === 0 ? (
              <div className="py-6 text-center text-sm text-[#94A3C4] bg-[#F3F6FF] rounded-xl">
                {allPlayers?.length === 0
                  ? 'No players in this season — add players first'
                  : takenElsewhere > 0
                    ? `All unassigned players are in the squad. ${takenElsewhere} player${takenElsewhere > 1 ? 's' : ''} assigned to other teams.`
                    : 'All season players are already in the squad'}
              </div>
            ) : filteredAvail.length === 0 ? (
              <div className="py-4 text-center text-sm text-[#94A3C4] bg-[#F3F6FF] rounded-xl">
                No players match &quot;{playerSearch}&quot;
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  {paginatedAvail.map(player => (
                    <div key={player.id} className="flex items-center gap-2.5 p-2.5 bg-[#F3F6FF] rounded-xl border border-[#E8EDFB]">
                      <div className="h-8 w-8 rounded-lg bg-[#D6DFFC] flex items-center justify-center text-[#1B2B6B] text-xs font-black shrink-0">
                        {getInitials(player.name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-semibold text-[#0D1635] truncate block">{player.name}</span>
                        <div className="flex items-center gap-1.5">
                          <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-full', roleColor[player.role] || 'bg-slate-100 text-slate-600')}>
                            {getRoleLabel(player.role)}
                          </span>
                          {player.jersey_number != null && (
                            <span className="text-[10px] text-[#94A3C4]">#{player.jersey_number}</span>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="cricket"
                        className="rounded-lg h-7 px-2.5 text-xs gap-1 shrink-0"
                        onClick={() => addMutation.mutate({ playerId: player.id })}
                        disabled={addMutation.isPending}
                      >
                        <UserPlus className="h-3 w-3" /> Add
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {filteredAvail.length > AVAIL_PAGE_SIZE && (
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#F3F6FF]">
                    <p className="text-xs text-[#94A3C4]">
                      {safeAvailPage * AVAIL_PAGE_SIZE + 1}–{Math.min((safeAvailPage + 1) * AVAIL_PAGE_SIZE, filteredAvail.length)} of {filteredAvail.length}
                    </p>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="secondary"
                        size="icon"
                        className={cn('h-7 w-7 rounded-lg', safeAvailPage === 0 && 'opacity-40')}
                        onClick={() => setAvailPage(p => Math.max(0, p - 1))}
                        disabled={safeAvailPage === 0}
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </Button>
                      {Array.from({ length: totalAvailPages }, (_, i) => (
                        <Button
                          key={i}
                          variant={safeAvailPage === i ? 'cricket' : 'secondary'}
                          size="icon"
                          className="h-7 w-7 rounded-lg text-xs"
                          onClick={() => setAvailPage(i)}
                        >
                          {i + 1}
                        </Button>
                      ))}
                      <Button
                        variant="secondary"
                        size="icon"
                        className={cn('h-7 w-7 rounded-lg', safeAvailPage >= totalAvailPages - 1 && 'opacity-40')}
                        onClick={() => setAvailPage(p => Math.min(totalAvailPages - 1, p + 1))}
                        disabled={safeAvailPage >= totalAvailPages - 1}
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}

            {takenElsewhere > 0 && freePlayers.length > 0 && (
              <p className="text-[11px] text-[#94A3C4] mt-2.5 flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full bg-[#D6DFFC]" />
                {takenElsewhere} player{takenElsewhere > 1 ? 's' : ''} already assigned to other teams — not shown
              </p>
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[#F3F6FF] shrink-0">
          <p className="text-xs text-[#94A3C4]">
            Use C / VC buttons to assign captain and vice-captain roles.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function AdminTeamsPage() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''
  const { data: teams, isLoading } = useTeams(seasonId)
  const createMutation = useCreateTeam(seasonId)
  const updateMutation = useUpdateTeam(seasonId)
  const deleteMutation = useDeleteTeam(seasonId)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Team | null>(null)
  const [squadTeam, setSquadTeam] = useState<Team | null>(null)

  function handleSubmit(data: Partial<Team>) {
    if (editing) {
      updateMutation.mutate({ id: editing.id, updates: data }, { onSuccess: () => { setDialogOpen(false); setEditing(null) } })
    } else {
      createMutation.mutate(data as Team, { onSuccess: () => setDialogOpen(false) })
    }
  }

  if (!seasonId) return (
    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 text-sm flex items-center gap-2">
      <Shield className="h-4 w-4 shrink-0" /> Please select a season first.
    </div>
  )

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Teams</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">{teams?.length || 0} teams registered</p>
        </div>
        <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" /> New Team
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}
        </div>
      ) : teams?.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <Shield className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No teams yet</p>
          <p className="text-sm text-[#94A3C4] mt-1 mb-4">Add the first team to get started</p>
          <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Add Team
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {teams?.map(team => (
            <div key={team.id} className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow hover:card-shadow-hover transition-all">
              <div className="h-1.5 rounded-t-2xl" style={{ background: `linear-gradient(90deg, ${team.primary_color}, ${team.secondary_color})` }} />
              <div className="p-4 flex items-center gap-3">
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-black text-lg flex-shrink-0 shadow-md"
                  style={{ background: `linear-gradient(135deg, ${team.primary_color}, ${team.secondary_color})` }}>
                  {team.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={team.logo_url} alt={team.name} className="h-11 w-11 object-contain rounded-xl" />
                  ) : getInitials(team.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#0D1635] truncate">{team.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-bold text-white px-2 py-0.5 rounded-full"
                      style={{ background: team.primary_color }}>{team.short_name}</span>
                    <span className="text-xs text-[#94A3C4] flex items-center gap-1">
                      <Users className="h-3 w-3" />{team.team_players?.length || 0} players
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 shrink-0">
                  <Button size="sm" variant="secondary" className="h-8 rounded-xl text-xs gap-1 font-semibold"
                    onClick={() => setSquadTeam(team)}>
                    <Users className="h-3.5 w-3.5" /> Squad
                  </Button>
                  <div className="flex gap-1">
                    <Button size="icon" variant="secondary" className="h-7 w-7 rounded-lg"
                      onClick={() => { setEditing(team); setDialogOpen(true) }}>
                      <Edit className="h-3.5 w-3.5 text-[#1B2B6B]" />
                    </Button>
                    <Button size="icon" variant="secondary" className="h-7 w-7 rounded-lg hover:bg-red-50"
                      onClick={() => { if (confirm('Delete this team?')) deleteMutation.mutate(team.id) }}>
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Team' : 'Add New Team'}</DialogTitle>
          </DialogHeader>
          <TeamForm team={editing || undefined} seasonId={seasonId} onSubmit={handleSubmit} onCancel={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>

      {squadTeam && (
        <ManageSquadDialog
          team={squadTeam}
          seasonId={seasonId}
          onClose={() => setSquadTeam(null)}
        />
      )}
    </div>
  )
}
