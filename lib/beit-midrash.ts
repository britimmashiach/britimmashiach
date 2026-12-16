import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import type { Profile, UserRole } from '@/types'

export const BEIT_MIDRASH_ROOM = 'brit-beit-midrash'

export type BeitSeat = 'none' | 'talmid' | 'moreh'
export type BeitPresence = 'rav' | 'moreh' | 'talmid'

export function beitPresence(profile: {
  role?: UserRole | null
  beit_midrash_seat?: BeitSeat | null
} | null): BeitPresence | null {
  if (!profile) return null
  if (profile.role === 'admin') return 'rav'
  if (profile.beit_midrash_seat === 'moreh') return 'moreh'
  if (profile.beit_midrash_seat === 'talmid') return 'talmid'
  return null
}

export function canEnterBeitRoom(profile: Pick<Profile, 'role'> & { beit_midrash_seat?: BeitSeat | null } | null) {
  return beitPresence(profile) !== null
}

export async function readBeitProfile(supabase: SupabaseClient<Database>, userId: string) {
  const full = await supabase
    .from('profiles')
    .select('role, full_name, beit_midrash_seat')
    .eq('id', userId)
    .maybeSingle()
  if (!full.error) return full.data
  const basic = await supabase.from('profiles').select('role, full_name').eq('id', userId).maybeSingle()
  return basic.data
}

export function canShareScreen(presence: BeitPresence) {
  return presence === 'rav' || presence === 'moreh'
}

/** Aceita o link público do YouTube e devolve só o id do vídeo. */
export function youtubeVideoId(input: string | null | undefined): string | null {
  const raw = (input ?? '').trim()
  if (!raw) return null
  if (/^[\w-]{11}$/.test(raw)) return raw
  try {
    const url = new URL(raw)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] ?? ''
      return /^[\w-]{11}$/.test(id) ? id : null
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const fromQuery = url.searchParams.get('v')
      if (fromQuery && /^[\w-]{11}$/.test(fromQuery)) return fromQuery
      const parts = url.pathname.split('/').filter(Boolean)
      const marker = parts.findIndex((part) => part === 'live' || part === 'embed' || part === 'shorts')
      const id = marker >= 0 ? parts[marker + 1] : ''
      return id && /^[\w-]{11}$/.test(id) ? id : null
    }
  } catch {
    return null
  }
  return null
}

export function livekitHttpHost(url: string) {
  return url.trim().replace(/^wss:/i, 'https:').replace(/^ws:/i, 'http:').replace(/\/$/, '')
}

export function livekitConfigured() {
  return Boolean(
    process.env.LIVEKIT_URL?.trim() &&
      process.env.LIVEKIT_API_KEY?.trim() &&
      process.env.LIVEKIT_API_SECRET?.trim(),
  )
}

export function youtubeStreamConfigured() {
  return Boolean(process.env.YOUTUBE_STREAM_KEY?.trim())
}
