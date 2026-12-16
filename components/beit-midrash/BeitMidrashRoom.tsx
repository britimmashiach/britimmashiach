'use client'

import { useEffect, useState } from 'react'
import '@livekit/components-styles'
import {
  LiveKitRoom,
  VideoConference,
  useLocalParticipant,
  useParticipants,
} from '@livekit/components-react'
import type { BeitPresence } from '@/lib/beit-midrash'

type Join = {
  token: string
  url: string
  presence: BeitPresence
}

export function BeitMidrashRoom() {
  const [join, setJoin] = useState<Join | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void fetch('/api/beit-midrash/token', { method: 'POST' })
      .then(async (response) => {
        const body = (await response.json()) as { ok?: boolean; message?: string; token?: string; url?: string; presence?: BeitPresence }
        if (cancelled) return
        if (!response.ok || !body.ok || !body.token || !body.url || !body.presence) {
          setError(body.message || 'A sala não abriu.')
          return
        }
        setJoin({ token: body.token, url: body.url, presence: body.presence })
      })
      .catch(() => {
        if (!cancelled) setError('A sala não respondeu.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (error) {
    return <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">{error}</p>
  }
  if (!join) {
    return <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">Abrindo a sala...</p>
  }

  return (
    <div className="grid gap-4">
      {join.presence === 'rav' ? <EgressBar /> : null}
      <HandRaise presence={join.presence} />
      <div className="h-[70vh] min-h-[420px] overflow-hidden rounded-2xl border border-border bg-petroleum-950">
        <LiveKitRoom
          token={join.token}
          serverUrl={join.url}
          connect
          audio
          video
          data-lk-theme="default"
          style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
        >
          <HandRoster />
          <div style={{ flex: 1, minHeight: 0 }}>
            <VideoConference />
          </div>
        </LiveKitRoom>
      </div>
    </div>
  )
}

function EgressBar() {
  const [live, setLive] = useState<boolean | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function send(action: 'start' | 'stop') {
    setPending(true)
    setMessage(null)
    try {
      const response = await fetch('/api/beit-midrash/egress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const body = (await response.json()) as { ok?: boolean; message?: string; isLive?: boolean }
      if (!response.ok || !body.ok) {
        setMessage(body.message || 'A transmissão não saiu.')
        return
      }
      setLive(Boolean(body.isLive))
      setMessage(body.isLive ? 'A aula está indo ao YouTube.' : 'A transmissão pública foi encerrada.')
    } catch {
      setMessage('A transmissão não respondeu.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending || live === true}
        onClick={() => void send('start')}
        className="rounded-lg bg-petroleum-800 px-4 py-2 font-inter text-sm text-parchment-100 disabled:opacity-60"
      >
        Transmitir ao YouTube
      </button>
      <button
        type="button"
        disabled={pending || live === false}
        onClick={() => void send('stop')}
        className="rounded-lg border border-border px-4 py-2 font-inter text-sm disabled:opacity-60"
      >
        Encerrar transmissão
      </button>
      {message ? <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">{message}</p> : null}
    </div>
  )
}

function HandRaise({ presence }: { presence: BeitPresence }) {
  return (
    <p className="font-inter text-sm text-warmgray-600 dark:text-warmgray-300">
      {presence === 'rav'
        ? 'Você administra a sala. Quem levanta a mão aparece na lista, e o microfone de cada um se controla no vídeo.'
        : presence === 'moreh'
          ? 'Você pode falar e compartilhar a tela. Levante a mão quando quiser a palavra.'
          : 'Você pode abrir câmera e microfone. Levante a mão para pedir a palavra. A tela fica com o Rav e com os morim.'}
    </p>
  )
}

function HandRoster() {
  const { localParticipant } = useLocalParticipant()
  const participants = useParticipants()
  const [raised, setRaised] = useState(false)

  async function toggle() {
    const next = !raised
    setRaised(next)
    await localParticipant.setAttributes({ hand: next ? '1' : '' })
  }

  const hands = participants.filter((person) => person.attributes?.hand === '1')

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-black/40 px-3 py-2 text-parchment-100">
      <button
        type="button"
        onClick={() => void toggle()}
        className="rounded-lg bg-gold-500 px-3 py-1.5 font-inter text-xs font-semibold text-petroleum-950"
      >
        {raised ? 'Baixar a mão' : 'Levantar a mão'}
      </button>
      {hands.length > 0 ? (
        <ul className="flex flex-wrap gap-2 font-inter text-xs">
          {hands.map((person) => (
            <li key={person.identity}>{person.name || person.identity} pediu a palavra</li>
          ))}
        </ul>
      ) : (
        <span className="font-inter text-xs text-white/70">Ninguém com a mão levantada.</span>
      )}
    </div>
  )
}
