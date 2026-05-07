'use client'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { getAnnouncements } from '@/services/content'
import { QUERY_KEYS } from '@/lib/constants'
import { Card } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import { Newspaper } from 'lucide-react'

export default function NewsPage() {
  const { data: announcements, isLoading } = useQuery({
    queryKey: QUERY_KEYS.announcements,
    queryFn: () => getAnnouncements(50),
  })

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">News & Announcements</h1>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-white/5 rounded-xl animate-pulse" />)}
        </div>
      ) : !announcements || announcements.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No announcements yet</div>
      ) : (
        <div className="space-y-4">
          {announcements.map(a => (
            <Link key={a.id} href={`/news/${a.id}`}>
              <Card className="p-5 hover:border-white/20 transition-colors cursor-pointer">
                <div className="flex gap-4">
                  {a.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.image_url} alt={a.title} className="h-16 w-20 object-cover rounded-lg flex-shrink-0" />
                  ) : (
                    <div className="h-14 w-14 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                      <Newspaper className="h-6 w-6 text-red-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-white mb-1">{a.title}</h2>
                    <p className="text-gray-400 text-sm line-clamp-2">{a.content}</p>
                    <p className="text-gray-600 text-xs mt-2">{formatDate(a.published_at)}</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
