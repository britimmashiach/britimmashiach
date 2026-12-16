'use server'

import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { youtubeVideoId } from '@/lib/beit-midrash'

type Result = { ok: true; message: string } | { ok: false; message: string }

async function requireRav() {
  if (!hasSupabaseServerEnv()) return { ok: false as const, message: 'O cadastro do site ainda não está ligado.' }
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, message: 'Entre com a conta do Rav.' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return { ok: false as const, message: 'Só o Rav publica o shiur.' }
  return { ok: true as const, supabase }
}

export async function saveBeitDeskAction(input: { title: string; youtubeWatchUrl: string }): Promise<Result> {
  const gate = await requireRav()
  if (!gate.ok) return gate

  const title = input.title.trim()
  if (!title) return { ok: false, message: 'O shiur precisa de um título.' }

  const rawUrl = input.youtubeWatchUrl.trim()
  let youtubeWatchUrl: string | null = null
  if (rawUrl) {
    const id = youtubeVideoId(rawUrl)
    if (!id) return { ok: false, message: 'O link do YouTube não foi reconhecido. Cole o endereço da transmissão.' }
    youtubeWatchUrl = `https://www.youtube.com/watch?v=${id}`
  }

  const { error } = await gate.supabase
    .from('beit_midrash_state')
    .update({ title, youtube_watch_url: youtubeWatchUrl, updated_at: new Date().toISOString() })
    .eq('id', 1)

  if (error) {
    return { ok: false, message: 'A mesa da sala ainda não existe no banco. Aplique a migration do Beit Midrash.' }
  }
  return { ok: true, message: 'A página pública foi atualizada.' }
}
