'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMatches, createMatch, updateMatch, deleteMatch } from '@/services/matches'
import { getTeams } from '@/services/teams'
import { useSeasonStore } from '@/stores/season-store'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Zap, Swords, Calendar } from 'lucide-react'
import { formatDateTime } from '@/lib/utils'
import { toast } from 'sonner'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { Match, MatchType } from '@/types/database'

function MatchForm({ match, seasonId, teams, onSubmit, onCancel }: {
  match?: Partial<Match>
  seasonId: string
  teams: { id: string; name: string }[]
  onSubmit: (data: Partial<Match>) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    match_number: match?.match_number || '',
    match_type: (match?.match_type || 'league') as MatchType,
    team1_id: match?.team1_id || '',
    team2_id: match?.team2_id || '',
    scheduled_at: match?.scheduled_at?.slice(0, 16) || '',
    overs: match?.overs || 6,
    season_id: seasonId,
  })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, match_number: parseInt(String(form.match_number)), scheduled_at: form.scheduled_at || null }) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Match Number</Label>
          <Input type="number" value={form.match_number} onChange={e => setForm({ ...form, match_number: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label>Overs</Label>
          <Input type="number" value={form.overs} onChange={e => setForm({ ...form, overs: parseInt(e.target.value) })} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Match Type</Label>
        <Select value={form.match_type} onValueChange={v => setForm({ ...form, match_type: v as MatchType })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="league">League</SelectItem>
            <SelectItem value="qualifier">Qualifier</SelectItem>
            <SelectItem value="eliminator">Eliminator</SelectItem>
            <SelectItem value="semi-final">Semi-Final</SelectItem>
            <SelectItem value="final">Final</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Team 1</Label>
          <Select value={form.team1_id} onValueChange={v => setForm({ ...form, team1_id: v })}>
            <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
            <SelectContent>
              {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Team 2</Label>
          <Select value={form.team2_id} onValueChange={v => setForm({ ...form, team2_id: v })}>
            <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
            <SelectContent>
              {teams.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Scheduled Date & Time</Label>
        <Input type="datetime-local" value={form.scheduled_at} onChange={e => setForm({ ...form, scheduled_at: e.target.value })} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="cricket">Save Match</Button>
      </DialogFooter>
    </form>
  )
}

const statusConfig: Record<string, { label: string; cls: string }> = {
  live:           { label: 'Live',      cls: 'bg-red-100 text-red-600 border border-red-200' },
  toss:           { label: 'Toss',      cls: 'bg-amber-100 text-amber-700 border border-amber-200' },
  innings_break:  { label: 'Break',     cls: 'bg-orange-100 text-orange-700 border border-orange-200' },
  completed:      { label: 'Done',      cls: 'bg-green-100 text-green-700 border border-green-200' },
  scheduled:      { label: 'Scheduled', cls: 'bg-blue-100 text-blue-700 border border-blue-200' },
  abandoned:      { label: 'Abandoned', cls: 'bg-slate-100 text-slate-600 border border-slate-200' },
}

export default function AdminMatchesPage() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''
  const qc = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Match | null>(null)

  const { data: matches, isLoading } = useQuery({
    queryKey: QUERY_KEYS.matches(seasonId),
    queryFn: () => getMatches(seasonId),
    enabled: !!seasonId,
  })

  const { data: teams } = useQuery({
    queryKey: QUERY_KEYS.teams(seasonId),
    queryFn: () => getTeams(seasonId),
    enabled: !!seasonId,
  })

  const createMutation = useMutation({
    mutationFn: createMatch,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) }); setDialogOpen(false); toast.success('Match created') },
    onError: (e: Error) => toast.error(e.message),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Match> }) => updateMatch(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) }); setDialogOpen(false); setEditing(null); toast.success('Match updated') },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteMatch,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.matches(seasonId) }); toast.success('Match deleted') },
    onError: (e: Error) => toast.error(e.message),
  })

  function handleSubmit(data: Partial<Match>) {
    if (editing) {
      updateMutation.mutate({ id: editing.id, data })
    } else {
      createMutation.mutate(data as Match)
    }
  }

  if (!seasonId) return (
    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 text-sm flex items-center gap-2">
      Please select a season first.
    </div>
  )

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Matches</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">{matches?.length || 0} match{matches?.length !== 1 ? 'es' : ''} scheduled</p>
        </div>
        <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" /> New Match
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}</div>
      ) : matches?.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <Swords className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No matches yet</p>
          <p className="text-sm text-[#94A3C4] mt-1 mb-4">Schedule the first match for this season</p>
          <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Schedule Match
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {matches?.map(match => {
            const cfg = statusConfig[match.status] || { label: match.status, cls: 'bg-slate-100 text-slate-600 border border-slate-200' }
            const isLive = match.status === 'live' || match.status === 'toss' || match.status === 'innings_break'
            return (
              <div key={match.id} className={cn(
                'bg-white rounded-2xl border p-4 flex items-center gap-4 transition-all card-shadow',
                isLive ? 'border-red-200 shadow-[0_4px_20px_rgba(220,38,38,0.10)]' : 'border-[#D6DFFC] hover:card-shadow-hover'
              )}>
                <div className={cn('h-11 w-11 rounded-xl flex items-center justify-center shrink-0',
                  isLive ? 'bg-red-50' : match.status === 'completed' ? 'bg-green-50' : 'bg-[#EEF2FF]'
                )}>
                  <Swords className={cn('h-5 w-5', isLive ? 'text-red-500' : match.status === 'completed' ? 'text-green-600' : 'text-[#1B2B6B]')} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className="font-bold text-[#0D1635] text-sm">
                      {match.team1?.short_name} <span className="text-[#94A3C4] font-normal">vs</span> {match.team2?.short_name}
                    </span>
                    <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', cfg.cls)}>{cfg.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#94A3C4]">
                    <Calendar className="h-3 w-3" />
                    Match {match.match_number} · {match.match_type} · {formatDateTime(match.scheduled_at)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {(match.status === 'scheduled' || isLive) && (
                    <Button size="sm" variant="cricket" asChild className="rounded-xl h-8 gap-1.5 text-xs">
                      <Link href={`/admin/scoring/${match.id}`}><Zap className="h-3.5 w-3.5" /> Score</Link>
                    </Button>
                  )}
                  <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl"
                    onClick={() => { setEditing(match); setDialogOpen(true) }}>
                    <Edit className="h-4 w-4 text-[#1B2B6B]" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl hover:bg-red-50"
                    onClick={() => { if (confirm('Delete match?')) deleteMutation.mutate(match.id) }}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Match' : 'New Match'}</DialogTitle></DialogHeader>
          <MatchForm
            match={editing || undefined}
            seasonId={seasonId}
            teams={teams?.map(t => ({ id: t.id, name: t.name })) || []}
            onSubmit={handleSubmit}
            onCancel={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
