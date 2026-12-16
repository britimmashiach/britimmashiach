import type { Metadata } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { beitPresence, readBeitProfile, youtubeVideoId } from '@/lib/beit-midrash'
import { BeitMidrashDesk } from '@/components/beit-midrash/BeitMidrashDesk'
import { SITE_NAME_ALT } from '@/lib/site-brand'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Beit Midrash',
  description: 'Shiur ao vivo da Sinagoga Brit Im Mashiach. O público acompanha no YouTube. A sala com câmera é dos talmidim autorizados.',
  openGraph: {
    title: `Beit Midrash | ${SITE_NAME_ALT}`,
    description: 'Aula ao vivo. A transmissão pública fica no YouTube. A conversa com câmera fica na sala.',
    locale: 'pt_BR',
  },
}

export default async function BeitMidrashPage() {
  await connection()

  let title = 'Shiur'
  let watchUrl = ''
  let videoId: string | null = null
  let isLive = false
  let presence: ReturnType<typeof beitPresence> = null
  let signedIn = false

  if (hasSupabaseServerEnv()) {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    signedIn = Boolean(user)
    if (user) {
      const profile = await readBeitProfile(supabase, user.id)
      presence = beitPresence(profile)
    }
    const { data: state } = await supabase
      .from('beit_midrash_state')
      .select('title, youtube_watch_url, is_live')
      .eq('id', 1)
      .maybeSingle()
    if (state) {
      title = state.title || title
      watchUrl = state.youtube_watch_url || ''
      videoId = youtubeVideoId(watchUrl)
      isLive = state.is_live
    }
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl">
      <p className="font-inter text-xs uppercase tracking-[0.2em] text-gold-700 dark:text-gold-400">Sinagoga Brit Im Mashiach</p>
      <h1 className="mt-2 font-cinzel text-3xl md:text-4xl text-petroleum-800 dark:text-parchment-100">Beit Midrash</h1>
      <p className="mt-4 font-inter text-base text-warmgray-600 dark:text-warmgray-300 leading-relaxed">
        {title} {isLive ? 'está no ar.' : 'reúne a casa em dois lugares.'} A imagem pública sai no YouTube, para quem acompanha em silêncio.
        A câmera e o microfone ficam na sala, para o Rav, os morim e os talmidim autorizados.
      </p>

      {videoId ? (
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-black aspect-video">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${videoId}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border px-5 py-8">
          <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">
            Quando o Rav publicar o link, a transmissão aparece aqui. O chat de quem assiste fica no próprio YouTube.
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {presence ? (
          <Link href="/beit-midrash/sala" className="rounded-lg bg-petroleum-800 px-4 py-2.5 font-inter text-sm text-parchment-100">
            Entrar na sala
          </Link>
        ) : signedIn ? (
          <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">
            A sua conta acompanha por aqui. Para falar com o Rav, a cadeira precisa ser autorizada.
          </p>
        ) : (
          <Link href="/auth?next=/beit-midrash/sala" className="rounded-lg border border-petroleum-800 px-4 py-2.5 font-inter text-sm text-petroleum-800 dark:text-parchment-100">
            Entrar para pedir a sala
          </Link>
        )}
      </div>

      {presence === 'rav' ? <BeitMidrashDesk initialTitle={title} initialWatchUrl={watchUrl} /> : null}
    </div>
  )
}
