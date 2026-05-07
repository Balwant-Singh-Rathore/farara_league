import { createClient } from '@/lib/supabase/client'
import type { Season } from '@/types/database'

export async function getSeasons(): Promise<Season[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('seasons')
    .select('*')
    .order('year', { ascending: false })
  if (error) throw error
  return data
}

export async function getCurrentSeason(): Promise<Season | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('seasons')
    .select('*')
    .eq('is_current', true)
    .single()
  if (error) return null
  return data
}

export async function getSeason(id: string): Promise<Season | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('seasons')
    .select('*')
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function createSeason(season: Omit<Season, 'id' | 'created_at' | 'updated_at'>): Promise<Season> {
  const supabase = createClient()
  if (season.is_current) {
    await supabase.from('seasons').update({ is_current: false }).neq('id', 'none')
  }
  const { data, error } = await supabase.from('seasons').insert(season).select().single()
  if (error) throw error
  return data
}

export async function updateSeason(id: string, updates: Partial<Season>): Promise<Season> {
  const supabase = createClient()
  if (updates.is_current) {
    await supabase.from('seasons').update({ is_current: false }).neq('id', id)
  }
  const { data, error } = await supabase.from('seasons').update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteSeason(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('seasons').delete().eq('id', id)
  if (error) throw error
}
