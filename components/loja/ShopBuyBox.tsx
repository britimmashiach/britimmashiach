'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useShopCart } from '@/components/loja/ShopCartProvider'

export function ShopBuyBox({
  slug,
  name,
  category,
  priceCents,
  compact = false,
}: {
  slug: string
  name: string
  category: string
  priceCents: number
  compact?: boolean
}) {
  const { add, ready } = useShopCart()
  const [qty, setQty] = useState(1)

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const next = Math.min(99, Math.max(1, Math.round(qty) || 1))
        add({ slug, name, category, priceCents, qty: next })
        toast.success('Incluído no pedido', { description: `${next} × ${name}` })
      }}
    >
      <label className="flex items-center justify-between gap-3 text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
        Quantidade
        <input
          type="number"
          min={1}
          max={99}
          value={qty}
          aria-label={`Quantidade de ${name}`}
          onChange={(event) => setQty(Number(event.target.value))}
          className="w-20 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
        />
      </label>
      <button
        type="submit"
        disabled={!ready}
        className="w-full rounded-lg bg-petroleum-800 text-parchment-50 py-2.5 text-sm font-inter font-semibold hover:opacity-90 disabled:opacity-60"
      >
        Adicionar ao pedido
      </button>
      {!compact && (
        <Link href="/loja/carrinho" className="text-center text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline">
          Ver pedido e finalizar
        </Link>
      )}
    </form>
  )
}
