import { NextResponse } from 'next/server'
import { EgressClient, StreamOutput, StreamProtocol } from 'livekit-server-sdk'
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import {
  BEIT_MIDRASH_ROOM,
  livekitConfigured,
  livekitHttpHost,
  youtubeStreamConfigured,
} from '@/lib/beit-midrash'

export const dynamic = 'force-dynamic'

async function requireRav() {
  if (!hasSupabaseServerEnv()) {
    return { ok: false as const, status: 503, message: 'O cadastro do site ainda não está ligado.' }
  }
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, status: 401, message: 'Entre com a conta do Rav.' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') {
    return { ok: false as const, status: 403, message: 'Só o Rav abre e fecha a transmissão pública.' }
  }
  return { ok: true as const, supabase }
}

export async function POST(request: Request) {
  const gate = await requireRav()
  if (!gate.ok) return NextResponse.json({ ok: false, message: gate.message }, { status: gate.status })
  if (!livekitConfigured() || !youtubeStreamConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Faltam as chaves do LiveKit ou a chave de transmissão do YouTube no servidor.' },
      { status: 503 },
    )
  }

  const body = (await request.json().catch(() => null)) as { action?: string } | null
  const action = body?.action
  const host = livekitHttpHost(process.env.LIVEKIT_URL!)
  const egress = new EgressClient(host, process.env.LIVEKIT_API_KEY!.trim(), process.env.LIVEKIT_API_SECRET!.trim())

  const { data: state } = await gate.supabase
    .from('beit_midrash_state')
    .select('egress_id, is_live')
    .eq('id', 1)
    .maybeSingle()

  if (action === 'stop') {
    if (state?.egress_id) {
      try {
        await egress.stopEgress(state.egress_id)
      } catch {
        // A transmissão pode já ter caído no YouTube. O site solta o registro mesmo assim.
      }
    }
    await gate.supabase
      .from('beit_midrash_state')
      .update({ egress_id: null, is_live: false, updated_at: new Date().toISOString() })
      .eq('id', 1)
    return NextResponse.json({ ok: true, isLive: false })
  }

  if (action !== 'start') {
    return NextResponse.json({ ok: false, message: 'Ação desconhecida.' }, { status: 400 })
  }

  if (state?.is_live && state.egress_id) {
    return NextResponse.json({ ok: true, isLive: true, egressId: state.egress_id })
  }

  const key = process.env.YOUTUBE_STREAM_KEY!.trim()
  const info = await egress.startRoomCompositeEgress(
    BEIT_MIDRASH_ROOM,
    new StreamOutput({
      protocol: StreamProtocol.RTMP,
      urls: [`rtmp://a.rtmp.youtube.com/live2/${key}`],
    }),
    { layout: 'speaker' },
  )

  await gate.supabase
    .from('beit_midrash_state')
    .update({ egress_id: info.egressId, is_live: true, updated_at: new Date().toISOString() })
    .eq('id', 1)

  return NextResponse.json({ ok: true, isLive: true, egressId: info.egressId })
}
