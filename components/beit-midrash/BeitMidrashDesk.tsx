'use client'

import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { saveBeitDeskAction } from '@/app/beit-midrash/actions'

export function BeitMidrashDesk({
  initialTitle,
  initialWatchUrl,
}: {
  initialTitle: string
  initialWatchUrl: string
}) {
  const [title, setTitle] = useState(initialTitle)
  const [watchUrl, setWatchUrl] = useState(initialWatchUrl)
  const [pending, startTransition] = useTransition()

  return (
    <section className="mt-10 rounded-2xl border border-gold-500/30 bg-gold-500/5 p-5 md:p-6">
      <h2 className="font-cinzel text-xl text-petroleum-800 dark:text-parchment-100">Mesa do Rav</h2>
      <p className="mt-2 font-inter text-sm text-warmgray-600 dark:text-warmgray-300">
        O público vê o título e o YouTube nesta página. A sala abre pela conta: membro, líder, mestre, morêh, moráh e premium.
      </p>

      <form
        className="mt-5 grid gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          startTransition(async () => {
            const result = await saveBeitDeskAction({ title, youtubeWatchUrl: watchUrl })
            if (result.ok) toast.success(result.message)
            else toast.error(result.message)
          })
        }}
      >
        <label className="grid gap-1 font-inter text-sm">
          Título do shiur
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="rounded-lg border border-border bg-background px-3 py-2"
            maxLength={120}
          />
        </label>
        <label className="grid gap-1 font-inter text-sm">
          Link público do YouTube
          <input
            value={watchUrl}
            onChange={(event) => setWatchUrl(event.target.value)}
            placeholder="https://www.youtube.com/watch?v="
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="justify-self-start rounded-lg bg-petroleum-800 px-4 py-2 font-inter text-sm text-parchment-100 disabled:opacity-60"
        >
          Publicar na página
        </button>
      </form>
    </section>
  )
}
