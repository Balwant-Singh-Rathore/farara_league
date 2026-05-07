import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Season } from '@/types/database'

interface SeasonStore {
  selectedSeasonId: string | null
  selectedSeason: Season | null
  setSelectedSeason: (season: Season) => void
  clearSeason: () => void
}

export const useSeasonStore = create<SeasonStore>()(
  persist(
    (set) => ({
      selectedSeasonId: null,
      selectedSeason: null,
      setSelectedSeason: (season) => set({ selectedSeasonId: season.id, selectedSeason: season }),
      clearSeason: () => set({ selectedSeasonId: null, selectedSeason: null }),
    }),
    { name: 'fcl-season' }
  )
)
