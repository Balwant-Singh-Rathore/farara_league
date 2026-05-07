import { Metadata } from 'next'
import { MatchDetailContent } from '@/components/public/matches/match-detail-content'

export const metadata: Metadata = { title: 'Match Details' }

export default async function MatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <MatchDetailContent matchId={id} />
}
