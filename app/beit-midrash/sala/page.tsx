import type { Metadata } from 'next'
import Link from 'next/link'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { beitPresence, readBeitProfile } from '@/lib/beit-midrash'
import { BeitMidrashRoom } from '@/components/beit-midrash/BeitMidrashRoom'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sala do Beit Midrash',
  description: 'Sala de estudo com câmera e microfone, reservada aos talmidim autorizados.',
  robots: { index: false, follow: false },
}

export default async function BeitMidrashSalaPage() {
  await connection()
  if (!hasSupabaseServerEnv()) redirect('/beit-midrash')

  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth?next=/beit-midrash/sala')

  const profile = await readBeitProfile(supabase, user.id)

  const presence = beitPresence(profile)
  if (!presence) {
    return (
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <h1 className="font-cinzel text-3xl text-petroleum-800 dark:text-parchment-100">A sala é dos autorizados</h1>
        <p className="mt-4 font-inter text-sm text-warmgray-600 dark:text-warmgray-300 leading-relaxed">
          A sua conta ainda não tem cadeira no Beit Midrash. A aula pública continua no YouTube, nesta mesma casa.
        </p>
        <Link href="/beit-midrash" className="mt-6 inline-block font-inter text-sm text-gold-700 dark:text-gold-400">
          Voltar à transmissão
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-inter text-xs uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400">Beit Midrash</p>
          <h1 className="font-cinzel text-2xl text-petroleum-800 dark:text-parchment-100">Sala de estudo</h1>
        </div>
        <Link href="/beit-midrash" className="font-inter text-sm text-gold-700 dark:text-gold-400">
          Ver a página pública
        </Link>
      </div>
      <BeitMidrashRoom />
    </div>
  )
}
