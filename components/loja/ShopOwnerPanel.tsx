'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Upload } from 'lucide-react'
import {
  updateShopOwnerPriceAction,
  uploadShopOwnerImageAction,
  type ShopOwnerProduct,
} from '@/app/loja/painel/actions'

function reais(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseReais(value: string): number {
  const normalized = value.replace(/\./g, '').replace(',', '.').trim()
  const n = Number(normalized)
  return Number.isFinite(n) ? Math.round(n * 100) : NaN
}

export function ShopOwnerPanel({ products }: { products: ShopOwnerProduct[] }) {
  const router = useRouter()
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, reais(p.price_cents)])),
  )
  const [busy, setBusy] = useState<string | null>(null)

  async function savePrice(product: ShopOwnerProduct) {
    const cents = parseReais(prices[product.id] ?? '')
    if (Number.isNaN(cents)) {
      toast.error('Preço', { description: 'Use um valor como 45,00.' })
      return
    }
    setBusy(product.id)
    try {
      const result = await updateShopOwnerPriceAction(product.id, cents)
      if (!result.ok) {
        toast.error('Preço', { description: result.message })
        return
      }
      toast.success('Preço salvo', { description: product.name })
      router.refresh()
    } finally {
      setBusy(null)
    }
  }

  async function onImage(product: ShopOwnerProduct, file: File | undefined) {
    if (!file) return
    setBusy(product.id)
    try {
      const fd = new FormData()
      fd.set('file', file)
      const result = await uploadShopOwnerImageAction(product.id, fd)
      if (!result.ok) {
        toast.error('Imagem', { description: result.message })
        return
      }
      toast.success('Imagem atualizada', { description: product.name })
      router.refresh()
    } finally {
      setBusy(null)
    }
  }

  if (products.length === 0) {
    return (
      <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
        Ainda não há produtos cadastrados. Peça ao Rav para incluir o item. Depois você coloca a foto e o preço aqui.
      </p>
    )
  }

  return (
    <ul className="space-y-4">
      {products.map((product) => {
        const locked = busy === product.id
        return (
          <li key={product.id} className="glass-card p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="h-28 w-full sm:w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs font-inter text-warmgray-500">
                    Sem foto
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <h2 className="font-cinzel text-lg text-petroleum-800 dark:text-parchment-100">{product.name}</h2>
                  <p className="text-xs font-inter text-warmgray-500">
                    {product.category}
                    {product.is_active ? '' : ' · oculto na vitrine'}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <label className="block text-sm font-inter text-foreground">
                    Preço em reais
                    <input
                      type="text"
                      inputMode="decimal"
                      value={prices[product.id] ?? ''}
                      onChange={(e) => setPrices((prev) => ({ ...prev, [product.id]: e.target.value }))}
                      className="mt-1 w-full sm:w-40 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
                      aria-label={`Preço de ${product.name}`}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => void savePrice(product)}
                    className="rounded-lg bg-petroleum-800 px-4 py-2 text-sm font-inter text-parchment-100 disabled:opacity-60"
                  >
                    Salvar preço
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-inter hover:bg-muted">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {locked ? 'Enviando…' : 'Enviar foto'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                      className="sr-only"
                      disabled={locked}
                      aria-label={`Foto de ${product.name}`}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = ''
                        void onImage(product, file)
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
