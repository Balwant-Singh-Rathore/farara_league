'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getGallery, upsertGallery, deleteGalleryItem } from '@/services/content'
import { useSeasonStore } from '@/stores/season-store'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Plus, Trash2, ImageIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { Gallery } from '@/types/database'

export default function AdminGalleryPage() {
  const { selectedSeasonId } = useSeasonStore()
  const seasonId = selectedSeasonId || ''
  const qc = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ title: '', image_url: '', caption: '', season_id: seasonId })

  const { data: gallery, isLoading } = useQuery({
    queryKey: [...QUERY_KEYS.gallery, seasonId],
    queryFn: () => getGallery(seasonId || undefined, 100),
  })

  const addMutation = useMutation({
    mutationFn: (data: Partial<Gallery>) => upsertGallery({ ...data, season_id: seasonId, is_published: true }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.gallery }); setDialogOpen(false); toast.success('Image added') },
    onError: (e: Error) => toast.error(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteGalleryItem,
    onSuccess: () => { qc.invalidateQueries({ queryKey: QUERY_KEYS.gallery }); toast.success('Image deleted') },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0D1635]">Gallery</h1>
          <p className="text-sm text-[#94A3C4] mt-0.5">{gallery?.length || 0} image{gallery?.length !== 1 ? 's' : ''}</p>
        </div>
        <Button variant="cricket" onClick={() => { setForm({ title: '', image_url: '', caption: '', season_id: seasonId }); setDialogOpen(true) }} className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" /> Add Image
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => <div key={i} className="aspect-square bg-[#EEF2FF] rounded-2xl animate-pulse" />)}
        </div>
      ) : gallery?.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#D6DFFC] card-shadow">
          <ImageIcon className="h-12 w-12 text-[#D6DFFC] mx-auto mb-3" />
          <p className="font-semibold text-[#0D1635]">No images yet</p>
          <p className="text-sm text-[#94A3C4] mt-1 mb-4">Add photos from your matches and events</p>
          <Button variant="cricket" onClick={() => setDialogOpen(true)} className="rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Add Image
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {gallery?.map(item => (
            <div key={item.id} className="relative group aspect-square rounded-2xl overflow-hidden bg-[#EEF2FF] border border-[#D6DFFC]">
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt={item.title || ''} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <ImageIcon className="h-8 w-8 text-[#C4CEEA]" />
                </div>
              )}
              <div className="absolute inset-0 bg-[#0D1635]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="icon" variant="destructive" className="h-9 w-9 rounded-xl"
                  onClick={() => { if (confirm('Delete this image?')) deleteMutation.mutate(item.id) }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {item.title && (
                <div className="absolute bottom-0 left-0 right-0 p-2.5 bg-gradient-to-t from-[#0D1635]/80 to-transparent">
                  <p className="text-white text-xs font-medium truncate">{item.title}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Gallery Image</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Image URL</Label>
              <Input placeholder="https://..." value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} required />
            </div>
            <div className="space-y-1.5">
              <Label>Title <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
              <Input placeholder="Match highlights" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Caption <span className="text-[#94A3C4] font-normal">(optional)</span></Label>
              <Input placeholder="Photo caption..." value={form.caption} onChange={e => setForm({ ...form, caption: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button variant="cricket" onClick={() => addMutation.mutate(form)} className="rounded-xl">Add Image</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
