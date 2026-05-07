'use client'
import { useState } from 'react'
import { useSeasons, useCreateSeason, useUpdateSeason, useDeleteSeason } from '@/hooks/use-season'
import { useSeasonStore } from '@/stores/season-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Calendar, CheckCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Season, SeasonStatus } from '@/types/database'

function SeasonForm({ season, onSubmit, onCancel }: {
  season?: Partial<Season>
  onSubmit: (data: Partial<Season>) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name:        season?.name        || '',
    year:        season?.year        || new Date().getFullYear(),
    status:      (season?.status     || 'upcoming') as SeasonStatus,
    start_date:  season?.start_date  || '',
    end_date:    season?.end_date    || '',
    description: season?.description || '',
    is_current:  season?.is_current  || false,
  })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Season Name</Label>
          <Input placeholder="FCL 2026" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label>Year</Label>
          <Input type="number" value={form.year} onChange={e => setForm({ ...form, year: parseInt(e.target.value) })} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Start Date</Label>
          <Input type="date" value={form.start_date || ''} onChange={e => setForm({ ...form, start_date: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label>End Date</Label>
          <Input type="date" value={form.end_date || ''} onChange={e => setForm({ ...form, end_date: e.target.value })} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Status</Label>
        <Select value={form.status} onValueChange={v => setForm({ ...form, status: v as SeasonStatus })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Description <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
        <Input placeholder="Season description..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
      </div>
      <label className="flex items-center gap-3 p-3 rounded-xl bg-[#EEF2FF] border border-[#D6DFFC] cursor-pointer hover:bg-[#D6DFFC] transition-colors">
        <input type="checkbox" checked={form.is_current} onChange={e => setForm({ ...form, is_current: e.target.checked })}
          className="h-4 w-4 rounded accent-[#1B2B6B]" />
        <div>
          <div className="text-sm font-semibold text-[#0D1635]">Set as current season</div>
          <div className="text-xs text-[#94A3C4]">This season will be shown on the public portal</div>
        </div>
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="cricket">Save Season</Button>
      </DialogFooter>
    </form>
  )
}

const statusConfig = {
  active:    { label: 'Active',    cls: 'bg-green-100 text-green-700 border border-green-200' },
  upcoming:  { label: 'Upcoming',  cls: 'bg-blue-100 text-blue-700 border border-blue-200' },
  completed: { label: 'Completed', cls: 'bg-slate-100 text-slate-600 border border-slate-200' },
}

export default function SeasonsPage() {
  const { data: seasons, isLoading } = useSeasons()
  const { selectedSeasonId, setSelectedSeason } = useSeasonStore()
  const createMutation = useCreateSeason()
  const updateMutation = useUpdateSeason()
  const deleteMutation = useDeleteSeason()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Season | null>(null)

  function handleSubmit(data: Partial<Season>) {
    if (editing) {
      updateMutation.mutate({ id: editing.id, updates: data }, { onSuccess: () => { setDialogOpen(false); setEditing(null) } })
    } else {
      createMutation.mutate(data as Season, { onSuccess: () => setDialogOpen(false) })
    }
  }

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Seasons</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">{seasons?.length || 0} season{seasons?.length !== 1 ? 's' : ''} total</p>
        </div>
        <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" /> New Season
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(2)].map((_, i) => <div key={i} className="h-24 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}</div>
      ) : seasons?.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <Calendar className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No seasons yet</p>
          <p className="text-sm text-[#94A3C4] mt-1 mb-4">Create the first tournament season</p>
          <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Create Season
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {seasons?.map(season => {
            const cfg = statusConfig[season.status]
            const isSelected = selectedSeasonId === season.id
            return (
              <div key={season.id} className={cn(
                'bg-white rounded-2xl border p-5 flex items-center justify-between transition-all card-shadow',
                isSelected ? 'border-[#1B2B6B]/30 shadow-[0_4px_20px_rgba(27,43,107,0.12)]' : 'border-[#D6DFFC] hover:card-shadow-hover'
              )}>
                <div className="flex items-center gap-4">
                  <div className={cn('h-12 w-12 rounded-xl flex items-center justify-center shrink-0',
                    season.status === 'active' ? 'bg-green-50' : season.status === 'completed' ? 'bg-slate-50' : 'bg-blue-50'
                  )}>
                    <Calendar className={cn('h-6 w-6', season.status === 'active' ? 'text-green-600' : season.status === 'completed' ? 'text-slate-500' : 'text-blue-600')} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-[#0D1635]">{season.name}</h3>
                      <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', cfg.cls)}>{cfg.label}</span>
                      {season.is_current && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1">
                          <CheckCircle className="h-2.5 w-2.5" />Current
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#94A3C4] mt-0.5">
                      {formatDate(season.start_date)} – {formatDate(season.end_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!isSelected && (
                    <Button size="sm" variant="secondary" className="rounded-xl text-xs h-8"
                      onClick={() => setSelectedSeason(season)}>
                      Select
                    </Button>
                  )}
                  {isSelected && (
                    <span className="text-xs font-semibold text-[#1B2B6B] bg-[#EEF2FF] px-2.5 py-1 rounded-lg">Active</span>
                  )}
                  <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl"
                    onClick={() => { setEditing(season); setDialogOpen(true) }}>
                    <Edit className="h-4 w-4 text-[#1B2B6B]" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl hover:bg-red-50"
                    onClick={() => { if (confirm('Delete this season?')) deleteMutation.mutate(season.id) }}>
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
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Season' : 'New Season'}</DialogTitle>
          </DialogHeader>
          <SeasonForm season={editing || undefined} onSubmit={handleSubmit} onCancel={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
