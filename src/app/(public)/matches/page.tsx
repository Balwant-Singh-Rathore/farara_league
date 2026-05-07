'use client'
import { useQuery } from '@tanstack/react-query'
import { getMatches, getLiveMatches } from '@/services/matches'
import { getCurrentSeason } from '@/services/seasons'
import { QUERY_KEYS } from '@/lib/constants'
import { MatchCard } from '@/components/public/matches/match-card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Suspense } from 'react'

export default function MatchesPage() {
  return (
    <Suspense>
      <MatchesContent />
    </Suspense>
  )
}

function MatchesContent() {
  const { data: season } = useQuery({ queryKey: QUERY_KEYS.currentSeason, queryFn: getCurrentSeason })
  const seasonId = season?.id || ''

  const { data: liveMatches } = useQuery({
    queryKey: QUERY_KEYS.liveMatches(seasonId),
    queryFn: () => getLiveMatches(seasonId),
    enabled: !!seasonId,
    refetchInterval: 30000,
  })

  const { data: allMatches } = useQuery({
    queryKey: QUERY_KEYS.matches(seasonId),
    queryFn: () => getMatches(seasonId),
    enabled: !!seasonId,
  })

  const completedMatches = allMatches?.filter(m => m.status === 'completed') || []
  const upcomingMatches = allMatches?.filter(m => m.status === 'scheduled') || []

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Matches</h1>

      <Tabs defaultValue="live">
        <TabsList className="mb-6">
          <TabsTrigger value="live" className="flex items-center gap-1.5">
            Live
            {liveMatches && liveMatches.length > 0 && (
              <Badge variant="live" className="h-4 px-1 text-[10px]">{liveMatches.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="live">
          {!liveMatches || liveMatches.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No live matches right now</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming">
          {upcomingMatches.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No upcoming matches scheduled</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {completedMatches.length === 0 ? (
            <div className="text-center py-16 text-gray-500">No completed matches yet</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedMatches.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
