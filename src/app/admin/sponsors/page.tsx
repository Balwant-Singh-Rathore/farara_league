'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllSponsors, upsertSponsor, deleteSponsor } from '@/services/content'
import { useSeasonStore } from '@/stores/season-store'
import { SPONSOR_CATEGORIES } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Star, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Sponsor, SponsorCategory } from '@/types/database'

const categoryConfig: Record<string, { cls: string }> = {
  title:    { cls: 'bg-amber-100 text-amber-700 border border-amber-200' },
  gold:     { cls: 'bg-yellow-100 text-yellow-700 border border-yellow-200' },
  silver:   { cls: 'bg-slate-100 text-slate-600 border border-slate-200' },
  bronze:   { cls: 'bg-orange-100 text-orange-700 border border-orange-200' },
  associate:{ cls: 'bg-blue-100 text-blue-700 border border-blue-200' },
}

function SponsorForm({ sponsor, seasonId, onSubmit, onCancel }: {
  sponsor?: Partial<Sponsor>
  seasonId: string
  onSubmit: (data: Partial<Sponsor>) => void
  onCancel: () => void
}) {
  const [form, setForm] = useState({
    name: sponsor?.name || '',
    logo_url: sponsor?.logo_url || '',
    website_url: sponsor?.website_url || '',
    category: (sponsor?.category || 'silver') as SponsorCategory,
    display_order: sponsor?.display_order || 0,
    is_active: sponsor?.is_active !== false,
    season_id: seasonId,
  })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Sponsor Name</Label>
        <Input placeholder="Village Mart" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div className="space-y-1.5">
        <Label>Logo URL <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
        <Input placeholder="https://example.com/sponsor-logo.png" value={form.logo_url} onChange={e => setForm({ ...form, logo_url: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <Label>Website URL <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
        <Input placeholder="https://..." value={form.website_url} onChange={e => setForm({ ...form, website_url: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={v => setForm({ ...form, category: v as SponsorCategory })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(SPONSOR_CATEGORIES).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Display Order</Label>
          <Input type="number" value={form.display_order} onChange={e => setForm({ ...form, display_order: parseInt(e.target.value) })} />
        </div>
      </div>
      <label className="flex items-center gap-3 p-3 rounded-xl bg-[#EEF2FF] border border-[#D6DFFC] cursor-pointer hover:bg-[#D6DFFC] transition-colors">
        <input type="checkbox" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })}
          className="h-4 w-4 rounded accent-[#1B2B6B]" />
        <div className="text-sm font-semibold text-[#0D1635]">Active (visible on public site)</div>
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="cricket">Save Sponsor</Button>
      </DialogFooter>
    </form>
  )
}

export default function AdminSponsorsPage() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''
  const qc = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Sponsor | null>(null)

  const { data: sponsors, isLoading } = useQuery({
    queryKey: ['all-sponsors', seasonId],
    queryFn: () => getAllSponsors(seasonId),
    enabled: !!seasonId,
  })

  const upsertMutation = useMutation({
    mutationFn: (data: Partial<Sponsor>) => upsertSponsor(editing ? { ...data, id: editing.id } : data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['all-sponsors', seasonId] }); setDialogOpen(false); setEditing(null); toast.success('Sponsor saved') },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteSponsor,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['all-sponsors', seasonId] }); toast.success('Sponsor deleted') },
    onError: (e: Error) => toast.error(e.message),
  })

  if (!seasonId) return (
    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 text-sm flex items-center gap-2">
      Please select a season first.
    </div>
  )

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Sponsors</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">{sponsors?.length || 0} sponsor{sponsors?.length !== 1 ? 's' : ''} total</p>
        </div>
        <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" /> Add Sponsor
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-[#EEF2FF] rounded-2xl animate-pulse" />)}</div>
      ) : sponsors?.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <Star className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No sponsors yet</p>
          <p className="text-sm text-[#94A3C4] mt-1 mb-4">Add your first tournament sponsor</p>
          <Button variant="cricket" onClick={() => { setEditing(null); setDialogOpen(true) }} className="rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Add Sponsor
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {sponsors?.map(sponsor => {
            const cfg = categoryConfig[sponsor.category] || categoryConfig.silver
            return (
              <div key={sponsor.id} className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4 flex items-center justify-between hover:card-shadow-hover transition-all">
                <div className="flex items-center gap-3">
                  <div className={cn('h-11 w-11 rounded-xl flex items-center justify-center shrink-0 overflow-hidden',
                    sponsor.category === 'title' ? 'bg-amber-50' : sponsor.category === 'gold' ? 'bg-yellow-50' : 'bg-[#EEF2FF]'
                  )}>
                    {sponsor.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sponsor.logo_url} alt={sponsor.name} className="h-9 w-9 object-contain" />
                    ) : (
                      <Star className={cn('h-5 w-5',
                        sponsor.category === 'title' ? 'text-amber-500' : sponsor.category === 'gold' ? 'text-yellow-500' : 'text-[#1B2B6B]'
                      )} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-[#0D1635] text-sm">{sponsor.name}</span>
                      <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full', cfg.cls)}>
                        {SPONSOR_CATEGORIES[sponsor.category]}
                      </span>
                      {!sponsor.is_active && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">Inactive</span>
                      )}
                    </div>
                    {sponsor.website_url && (
                      <p className="text-xs text-[#94A3C4] mt-0.5 flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" />{sponsor.website_url}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl"
                    onClick={() => { setEditing(sponsor); setDialogOpen(true) }}>
                    <Edit className="h-4 w-4 text-[#1B2B6B]" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl hover:bg-red-50"
                    onClick={() => { if (confirm('Delete sponsor?')) deleteMutation.mutate(sponsor.id) }}>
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
          <DialogHeader><DialogTitle>{editing ? 'Edit Sponsor' : 'Add Sponsor'}</DialogTitle></DialogHeader>
          <SponsorForm sponsor={editing || undefined} seasonId={seasonId} onSubmit={upsertMutation.mutate} onCancel={() => setDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
