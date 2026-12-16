'use server'

import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { getSupabaseAdmin, hasServiceRoleEnv } from '@/lib/supabase-admin'
import { youtubeVideoId, type BeitSeat } from '@/lib/beit-midrash'

type Result = { ok: true; message: string } | { ok: false; message: string }

async function requireRav() {
  if (!hasSupabaseServerEnv()) return { ok: false as const, message: 'O cadastro do site ainda não está ligado.' }
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, message: 'Entre com a conta do Rav.' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return { ok: false as const, message: 'Só o Rav altera a sala e as cadeiras.' }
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

export async function setBeitSeatAction(input: { email: string; seat: BeitSeat }): Promise<Result> {
  const gate = await requireRav()
  if (!gate.ok) return gate
  if (!hasServiceRoleEnv()) return { ok: false, message: 'Falta a chave de serviço do Supabase para autorizar cadeiras.' }

  const email = input.email.trim().toLowerCase()
  if (!email.includes('@')) return { ok: false, message: 'Informe o e-mail da conta.' }
  if (input.seat !== 'none' && input.seat !== 'talmid' && input.seat !== 'moreh') {
    return { ok: false, message: 'A cadeira não é válida.' }
  }

  const admin = getSupabaseAdmin()
  const { data: found, error: findError } = await admin
    .from('profiles')
    .select('id, email, role')
    .ilike('email', email)
    .maybeSingle()

  if (findError || !found) return { ok: false, message: 'Não há conta com esse e-mail.' }

  const { error } = await admin.from('profiles').update({ beit_midrash_seat: input.seat }).eq('id', found.id)
  if (error) return { ok: false, message: 'A coluna da cadeira ainda não existe. Aplique a migration do Beit Midrash.' }

  if (found.role === 'admin') {
    return { ok: true, message: 'O Rav já entra na sala pela conta de administrador.' }
  }
  if (input.seat === 'none') return { ok: true, message: `${found.email} acompanha pelo YouTube.` }
  if (input.seat === 'moreh') return { ok: true, message: `${found.email} pode falar e compartilhar a tela.` }
  return { ok: true, message: `${found.email} pode entrar com câmera e microfone.` }
}
