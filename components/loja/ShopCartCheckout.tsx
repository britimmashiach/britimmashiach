'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { shopWhatsAppUrl, formatShopPrice, SHOP_NAME } from '@/lib/shop-brand'
import { buildShopOrderMessage, normalizeBuyerWhatsApp } from '@/lib/shop-order'
import { useShopCart } from '@/components/loja/ShopCartProvider'

const fieldClass =
  'mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/30'

export function ShopCartCheckout() {
  const { ready, lines, setQty, remove } = useShopCart()
  const [name, setName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [error, setError] = useState('')
  const [orderUrl, setOrderUrl] = useState('')

  const soma = lines.reduce((total, line) => total + line.priceCents * line.qty, 0)

  function finish(event: FormEvent) {
    event.preventDefault()
    setError('')
    setOrderUrl('')
    const buyer = name.trim()
    if (buyer.length < 2 || buyer.length > 80) {
      setError('Escreva seu nome, com até 80 caracteres.')
      return
    }
    const digits = normalizeBuyerWhatsApp(whatsapp)
    if (!digits) {
      setError('Informe seu WhatsApp com DDD para a loja poder falar com você.')
      return
    }
    if (lines.length === 0) {
      setError('Inclua ao menos um produto no pedido.')
      return
    }
    const url = shopWhatsAppUrl(buildShopOrderMessage({ name: buyer, whatsappDigits: digits, lines }))
    setOrderUrl(url)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (!ready) {
    return <p className="text-sm font-inter text-warmgray-500">Carregando o pedido.</p>
  }

  if (lines.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
          O pedido ainda está vazio. Escolha os produtos na vitrine e a quantidade de cada um.
        </p>
        <Link href="/loja" className="text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline">
          Voltar a {SHOP_NAME}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <ul className="space-y-4">
        {lines.map((line) => (
          <li key={line.slug} className="glass-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-inter font-semibold uppercase tracking-widest text-gold-700 dark:text-gold-400">
                  {line.category}
                </p>
                <h2 className="font-cinzel text-lg text-petroleum-800 dark:text-parchment-100">{line.name}</h2>
                <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
                  {formatShopPrice(line.priceCents)} cada
                </p>
              </div>
              <button
                type="button"
                onClick={() => remove(line.slug)}
                className="text-sm font-inter text-warmgray-500 hover:text-foreground"
              >
                Retirar
              </button>
            </div>
            <label className="flex items-center justify-between gap-3 text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
              Quantidade
              <input
                type="number"
                min={1}
                max={99}
                value={line.qty}
                aria-label={`Quantidade de ${line.name}`}
                onChange={(event) => setQty(line.slug, Number(event.target.value))}
                className="w-20 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </label>
          </li>
        ))}
      </ul>

      <p className="font-inter text-base font-semibold text-petroleum-800 dark:text-parchment-100">
        Soma no site: {formatShopPrice(soma)}
      </p>

      <form onSubmit={finish} className="glass-card p-5 space-y-4">
        <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
          Ao finalizar, o pedido abre no WhatsApp da {SHOP_NAME} com os produtos, as quantidades e o seu contato. O
          pagamento é combinado diretamente com a loja, fora do site.
        </p>
        <label className="block text-sm font-inter text-warmgray-700 dark:text-warmgray-300">
          Seu nome
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
            maxLength={80}
            className={fieldClass}
          />
        </label>
        <label className="block text-sm font-inter text-warmgray-700 dark:text-warmgray-300">
          Seu WhatsApp
          <input
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            autoComplete="tel"
            inputMode="tel"
            required
            placeholder="DDD e número"
            className={fieldClass}
          />
        </label>
        {error ? <p className="text-sm font-inter text-red-700 dark:text-red-300">{error}</p> : null}
        <button
          type="submit"
          className="w-full rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white py-3 text-sm font-inter font-semibold"
        >
          Finalizar pedido
        </button>
        {orderUrl ? (
          <a href={orderUrl} target="_blank" rel="noopener noreferrer" className="block text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline">
            Se o WhatsApp não abriu, toque aqui.
          </a>
        ) : null}
      </form>

      <Link href="/loja" className="inline-block text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline">
        Continuar escolhendo
      </Link>
    </div>
  )
}
