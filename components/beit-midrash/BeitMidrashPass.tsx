import Link from 'next/link'
import { type BeitPresence, youtubeWatchLink } from '@/lib/beit-midrash'

function accessLine(presence: BeitPresence | null) {
  if (presence === 'rav') return 'A sua conta conduz a sala e publica o link do YouTube.'
  if (presence === 'moreh') return 'A sua conta entra na sala com câmera, microfone e tela.'
  if (presence === 'talmid') return 'A sua conta de membro vê o vídeo nesta casa e entra na sala com câmera, microfone e tela.'
  return 'Quem está sem conta acompanha só pelo YouTube.'
}

export function BeitMidrashPass({
  presence,
  watchUrl,
}: {
  presence: BeitPresence | null
  watchUrl: string
}) {
  const youtubeHref = youtubeWatchLink(watchUrl)

  return (
    <div className="mt-4 grid gap-3">
      <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">{accessLine(presence)}</p>
      <div className="flex flex-wrap gap-3">
        {youtubeHref ? (
          <a
            href={youtubeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-petroleum-800 px-4 py-2.5 font-inter text-sm text-petroleum-800 dark:text-parchment-100"
          >
            Assistir no YouTube
          </a>
        ) : null}
        {presence ? (
          <Link href="/beit-midrash/sala" className="rounded-lg bg-petroleum-800 px-4 py-2.5 font-inter text-sm text-parchment-100">
            Entrar na sala
          </Link>
        ) : null}
      </div>
    </div>
  )
}
