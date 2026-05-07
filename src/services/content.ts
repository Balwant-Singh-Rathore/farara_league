import { createClient } from '@/lib/supabase/client'
import type { Sponsor, Announcement, Gallery, Banner } from '@/types/database'

// --- Sponsors ---
export async function getSponsors(seasonId: string): Promise<Sponsor[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('sponsors')
    .select('*')
    .eq('season_id', seasonId)
    .eq('is_active', true)
    .order('display_order')
  if (error) throw error
  return data
}

export async function getAllSponsors(seasonId: string): Promise<Sponsor[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('sponsors')
    .select('*')
    .eq('season_id', seasonId)
    .order('display_order')
  if (error) throw error
  return data
}

export async function upsertSponsor(sponsor: Partial<Sponsor>): Promise<Sponsor> {
  const supabase = createClient()
  const { data, error } = await supabase.from('sponsors').upsert(sponsor).select().single()
  if (error) throw error
  return data
}

export async function deleteSponsor(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('sponsors').delete().eq('id', id)
  if (error) throw error
}

// --- Announcements ---
export async function getAnnouncements(limit = 10): Promise<Announcement[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

export async function getAllAnnouncements(): Promise<Announcement[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function upsertAnnouncement(announcement: Partial<Announcement>): Promise<Announcement> {
  const supabase = createClient()
  const { data, error } = await supabase.from('announcements').upsert(announcement).select().single()
  if (error) throw error
  return data
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('announcements').delete().eq('id', id)
  if (error) throw error
}

// --- Gallery ---
export async function getGallery(seasonId?: string, limit = 24): Promise<Gallery[]> {
  const supabase = createClient()
  let query = supabase.from('gallery').select('*').eq('is_published', true).order('display_order').limit(limit)
  if (seasonId) query = query.eq('season_id', seasonId)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function upsertGallery(item: Partial<Gallery>): Promise<Gallery> {
  const supabase = createClient()
  const { data, error } = await supabase.from('gallery').upsert(item).select().single()
  if (error) throw error
  return data
}

export async function deleteGalleryItem(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('gallery').delete().eq('id', id)
  if (error) throw error
}

// --- Banners ---
export async function getBanners(): Promise<Banner[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  if (error) throw error
  return data
}

// --- Settings ---
export async function getSettings(): Promise<Record<string, string>> {
  const supabase = createClient()
  const { data, error } = await supabase.from('tournament_settings').select('key, value')
  if (error) throw error
  return Object.fromEntries((data || []).map(s => [s.key, s.value || '']))
}

export async function updateSetting(key: string, value: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('tournament_settings').upsert({ key, value }, { onConflict: 'key' })
  if (error) throw error
}
