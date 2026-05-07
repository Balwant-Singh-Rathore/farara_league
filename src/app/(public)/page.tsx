import { Suspense } from 'react'
import { HeroSection } from '@/components/public/home/hero-section'
import { HomeContent } from '@/components/public/home/home-content'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <Suspense fallback={<HomeContentSkeleton />}>
        <HomeContent />
      </Suspense>
    </>
  )
}

function HomeContentSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 space-y-8">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="h-6 w-48 bg-white/5 rounded mb-4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, j) => <div key={j} className="h-40 bg-white/5 rounded-xl" />)}
          </div>
        </div>
      ))}
    </div>
  )
}
