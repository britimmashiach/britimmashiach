import { NextResponse } from 'next/server'
import { AccessToken, TrackSource } from 'livekit-server-sdk'
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import {
  BEIT_MIDRASH_ROOM,
  beitPresence,
  canShareScreen,
  livekitConfigured,
  readBeitProfile,
} from '@/lib/beit-midrash'

export const dynamic = 'force-dynamic'

export async function POST() {
  if (!hasSupabaseServerEnv()) {
    return NextResponse.json({ ok: false, message: 'O cadastro do site ainda não está ligado.' }, { status: 503 })
  }
  if (!livekitConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'A sala ainda aguarda as chaves do LiveKit no servidor.' },
      { status: 503 },
    )
  }

  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ ok: false, message: 'Entre com a sua conta para participar da sala.' }, { status: 401 })
  }

  const profile = await readBeitProfile(supabase, user.id)

  const presence = beitPresence(profile)
  if (!presence) {
    return NextResponse.json(
      { ok: false, message: 'A câmera e o microfone ficam para os talmidim autorizados. A aula pública está no YouTube.' },
      { status: 403 },
    )
  }

  const name = profile?.full_name?.trim() || user.email || 'Talmid'
  const token = new AccessToken(process.env.LIVEKIT_API_KEY!.trim(), process.env.LIVEKIT_API_SECRET!.trim(), {
    identity: user.id,
    name,
    ttl: '4h',
    metadata: JSON.stringify({ presence }),
  })

  const sources = canShareScreen(presence)
    ? [TrackSource.CAMERA, TrackSource.MICROPHONE, TrackSource.SCREEN_SHARE, TrackSource.SCREEN_SHARE_AUDIO]
    : [TrackSource.CAMERA, TrackSource.MICROPHONE]

  token.addGrant({
    roomJoin: true,
    room: BEIT_MIDRASH_ROOM,
    canPublish: true,
    canPublishSources: sources,
    canSubscribe: true,
    canPublishData: true,
    roomAdmin: presence === 'rav',
  })

  return NextResponse.json({
    ok: true,
    token: await token.toJwt(),
    url: process.env.LIVEKIT_URL!.trim(),
    presence,
    name,
  })
}
