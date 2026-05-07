'use client'
import { useQuery } from '@tanstack/react-query'
import { getSponsors } from '@/services/content'
import { getCurrentSeason } from '@/services/seasons'
import { QUERY_KEYS, SPONSOR_CATEGORIES } from '@/lib/constants'
import { Card } from '@/components/ui/card'
import type { SponsorCategory } from '@/types/database'

function SponsorCard({ sponsor }: { sponsor: { id: string; name: string; logo_url: string | null; website_url: string | null; category: SponsorCategory } }) {
  const content = (
    <Card className="flex flex-col items-center p-6 hover:border-white/20 transition-colors gap-3">
      {sponsor.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={sponsor.logo_url} alt={sponsor.name} className="h-16 object-contain" />
      ) : (
        <div className="h-16 w-16 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 text-sm font-bold">
          {sponsor.name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <span className="text-sm font-medium text-gray-300">{sponsor.name}</span>
    </Card>
  )

  if (sponsor.website_url) {
    return (
      <a href={sponsor.website_url} target="_blank" rel="noopener noreferrer" className="block">
        {content}
      </a>
    )
  }
  return content
}

export default function SponsorsPage() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const seasonId = season?.id || ''

  const { data: sponsors, isLoading } = useQuery({
    queryKey: QUERY_KEYS.sponsors(seasonId),
    queryFn: () => getSponsors(seasonId),
    enabled: !!seasonId,
  })

  const grouped: Record<SponsorCategory, typeof sponsors> = {
    title: sponsors?.filter(s => s.category === 'title') || [],
    gold: sponsors?.filter(s => s.category === 'gold') || [],
    silver: sponsors?.filter(s => s.category === 'silver') || [],
    match: sponsors?.filter(s => s.category === 'match') || [],
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Our Sponsors</h1>
      <p className="text-gray-400 mb-8">We thank our sponsors for making FCL possible.</p>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-32 bg-white/5 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <>
          {(Object.entries(grouped) as [SponsorCategory, typeof sponsors][]).map(([cat, items]) => {
            if (!items || items.length === 0) return null
            return (
              <section key={cat} className="mb-10">
                <h2 className="text-lg font-semibold text-white mb-4">{SPONSOR_CATEGORIES[cat]}</h2>
                <div className={`grid gap-4 ${cat === 'title' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'}`}>
                  {items.map(s => <SponsorCard key={s.id} sponsor={s} />)}
                </div>
              </section>
            )
          })}
          {(!sponsors || sponsors.length === 0) && (
            <div className="text-center py-16 text-gray-500">No sponsors listed yet</div>
          )}
        </>
      )}
    </div>
  )
}
