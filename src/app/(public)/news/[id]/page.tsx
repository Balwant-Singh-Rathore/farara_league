'use client'
import { use } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatDateTime } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: announcement, isLoading } = useQuery({
    queryKey: ['announcement', id],
    queryFn: async () => {
      const supabase = createClient()
      const { data } = await supabase.from('announcements').select('*').eq('id', id).single()
      return data
    },
  })

  if (isLoading) return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-pulse space-y-4">
      <div className="h-8 w-2/3 bg-white/5 rounded" />
      <div className="h-48 bg-white/5 rounded-xl" />
    </div>
  )

  if (!announcement) return <div className="text-center py-16 text-gray-500">Announcement not found</div>

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      <Link href="/news" className="inline-flex items-center gap-1 text-gray-400 hover:text-white text-sm mb-6 transition-colors">
        <ChevronLeft className="h-4 w-4" /> Back to News
      </Link>

      <Card className="p-6">
        {announcement.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={announcement.image_url} alt={announcement.title} className="w-full h-48 object-cover rounded-lg mb-4" />
        )}
        <h1 className="text-2xl font-bold text-white mb-2">{announcement.title}</h1>
        <p className="text-gray-500 text-sm mb-4">{formatDateTime(announcement.published_at)}</p>
        <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">{announcement.content}</div>
      </Card>
    </div>
  )
}
