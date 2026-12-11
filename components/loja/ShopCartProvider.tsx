'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { ShopOrderLine } from '@/lib/shop-order'

const KEY = 'acqua-rios-pedido'

type ShopCartValue = {
  ready: boolean
  lines: ShopOrderLine[]
  count: number
  add: (line: ShopOrderLine) => void
  setQty: (slug: string, qty: number) => void
  remove: (slug: string) => void
}

const ShopCartContext = createContext<ShopCartValue | null>(null)

function clampQty(value: number): number {
  if (!Number.isFinite(value)) return 1
  return Math.min(99, Math.max(1, Math.round(value)))
}

function sanitize(value: unknown): ShopOrderLine[] {
  if (!Array.isArray(value)) return []
  const lines: ShopOrderLine[] = []
  for (const row of value) {
    if (!row || typeof row !== 'object') continue
    const item = row as Partial<ShopOrderLine>
    if (typeof item.slug !== 'string' || typeof item.name !== 'string') continue
    const priceCents = Math.round(Number(item.priceCents))
    if (!Number.isFinite(priceCents) || priceCents < 0) continue
    lines.push({
      slug: item.slug,
      name: item.name,
      category: typeof item.category === 'string' ? item.category : '',
      priceCents,
      qty: clampQty(Number(item.qty)),
    })
  }
  return lines
}

export function ShopCartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<ShopOrderLine[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      setLines(sanitize(JSON.parse(localStorage.getItem(KEY) || '[]')))
    } catch {
      setLines([])
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    localStorage.setItem(KEY, JSON.stringify(lines))
  }, [lines, ready])

  const value: ShopCartValue = {
    ready,
    lines,
    count: lines.reduce((total, line) => total + line.qty, 0),
    add(line) {
      const qty = clampQty(line.qty)
      setLines((current) => {
        const found = current.find((item) => item.slug === line.slug)
        if (!found) return [...current, { ...line, qty }]
        return current.map((item) =>
          item.slug === line.slug
            ? {
                ...item,
                name: line.name,
                category: line.category,
                priceCents: line.priceCents,
                qty: Math.min(99, item.qty + qty),
              }
            : item,
        )
      })
    },
    setQty(slug, qty) {
      setLines((current) => current.map((item) => (item.slug === slug ? { ...item, qty: clampQty(qty) } : item)))
    },
    remove(slug) {
      setLines((current) => current.filter((item) => item.slug !== slug))
    },
  }

  return <ShopCartContext.Provider value={value}>{children}</ShopCartContext.Provider>
}

export function useShopCart(): ShopCartValue {
  const value = useContext(ShopCartContext)
  if (!value) throw new Error('Pedido da loja fora do provedor.')
  return value
}
