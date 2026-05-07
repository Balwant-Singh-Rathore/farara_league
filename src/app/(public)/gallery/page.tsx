'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getGallery } from '@/services/content'
import { QUERY_KEYS } from '@/lib/constants'
import { Dialog, DialogContent } from '@/components/ui/dialog'

export default function GalleryPage() {
  const [selected, setSelected] = useState<string | null>(null)

  const { data: gallery, isLoading } = useQuery({
    queryKey: QUERY_KEYS.gallery,
    queryFn: () => getGallery(),
  })

  const selectedItem = gallery?.find(g => g.id === selected)

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Gallery</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[...Array(12)].map((_, i) => <div key={i} className="aspect-square bg-white/5 rounded-xl animate-pulse" />)}
        </div>
      ) : !gallery || gallery.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No photos yet</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {gallery.map(item => (
            <div
              key={item.id}
              className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:ring-2 hover:ring-red-500/50 transition-all group bg-slate-800"
              onClick={() => setSelected(item.id)}
            >
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image_url}
                  alt={item.title || ''}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-gray-600">📷</div>
              )}
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl p-0 overflow-hidden">
          {selectedItem && (
            <>
              {selectedItem.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selectedItem.image_url} alt={selectedItem.title || ''} className="w-full object-contain max-h-[70vh]" />
              )}
              {(selectedItem.title || selectedItem.caption) && (
                <div className="p-4">
                  {selectedItem.title && <h3 className="font-semibold text-white">{selectedItem.title}</h3>}
                  {selectedItem.caption && <p className="text-gray-400 text-sm mt-1">{selectedItem.caption}</p>}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
