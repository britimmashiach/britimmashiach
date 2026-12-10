'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  createShopPromotionAction,
  endShopPromotionAction,
  type ShopOwnerPromotion,
} from '@/app/loja/painel/actions'

const fieldClass =
  'mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30'

export function ShopPromotionForm({
  products,
  promotions,
}: {
  products: { id: string; name: string; category: string }[]
  promotions: ShopOwnerPromotion[]
}) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [productId, setProductId] = useState('')
  const [busy, setBusy] = useState(false)

  async function publish() {
    if (!title.trim() || !body.trim()) {
      toast.error('Promoção', { description: 'Escreva o título e os detalhes.' })
      return
    }
    setBusy(true)
    try {
      const result = await createShopPromotionAction({
        title,
        body,
        productId: productId || undefined,
      })
      if (!result.ok) {
        toast.error('Promoção', { description: result.message })
        return
      }
      toast.success('Promoção publicada', { description: result.message })
      setTitle('')
      setBody('')
      setProductId('')
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  async function endPromotion(id: string) {
    setBusy(true)
    try {
      const result = await endShopPromotionAction(id)
      if (!result.ok) {
        toast.error('Promoção', { description: result.message })
        return
      }
      toast.success('Promoção encerrada')
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="glass-card p-4 sm:p-5 space-y-4">
      <h2 className="font-cinzel text-lg text-petroleum-800 dark:text-parchment-100">Promoção</h2>
      <p className="text-xs font-inter text-warmgray-500">
        A promoção aparece na página da loja. O e-mail vai para os membros com conta. O WhatsApp vai só para quem aceitou receber aviso.
      </p>
      <label className="block text-sm font-inter text-foreground">
        Título
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={fieldClass}
          maxLength={120}
        />
      </label>
      <label className="block text-sm font-inter text-foreground">
        Detalhes
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className={`${fieldClass} min-h-24 resize-y`}
          maxLength={1000}
          placeholder="O que está em promoção, até quando, e o valor."
        />
      </label>
      <label className="block text-sm font-inter text-foreground">
        Produto, se a promoção for de um item
        <select value={productId} onChange={(event) => setProductId(event.target.value)} className={fieldClass}>
          <option value="">Nenhum produto específico</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.category}: {product.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={() => void publish()}
        className="rounded-lg bg-petroleum-800 px-4 py-2 text-sm font-inter text-parchment-100 disabled:opacity-60"
      >
        {busy ? 'Publicando…' : 'Publicar promoção'}
      </button>

      {promotions.length > 0 && (
        <ul className="space-y-3 pt-2">
          {promotions.map((promotion) => (
            <li key={promotion.id} className="rounded-lg border border-border p-3 space-y-2">
              <p className="font-inter text-sm font-semibold text-petroleum-800 dark:text-parchment-100">
                {promotion.title}
              </p>
              <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400 whitespace-pre-line">
                {promotion.body}
              </p>
              {promotion.product_name && (
                <p className="text-xs font-inter text-warmgray-500">{promotion.product_name}</p>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => void endPromotion(promotion.id)}
                className="text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline disabled:opacity-60"
              >
                Encerrar promoção
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
