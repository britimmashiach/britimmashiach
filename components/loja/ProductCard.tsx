import type { ReactNode } from 'react'
import Link from 'next/link'
import { shopWhatsAppUrl, SHOP_NAME, SHOP_TAGLINE, SHOP_AVAILABILITY_LABEL } from '@/lib/shop-brand'
import type { ShopProduct } from '@/lib/shop-products'
import { ShopLogo } from '@/components/loja/ShopLogo'
import { Flame, type LucideIcon } from 'lucide-react'

type ProductCardProps = {
  product: ShopProduct
  href?: string
  shopName?: string
  availabilityLabel?: string
  whatsappUrl?: string
  priceLabel?: string
  actions?: ReactNode
  PlaceholderIcon?: LucideIcon
  availabilityClassName?: string
}

export function ProductCard({
  product,
  href = `/loja/${product.slug}`,
  shopName = SHOP_NAME,
  availabilityLabel = SHOP_AVAILABILITY_LABEL,
  whatsappUrl,
  priceLabel,
  actions,
  PlaceholderIcon = Flame,
  availabilityClassName = 'text-cyan-800 dark:text-cyan-400',
}: ProductCardProps) {
  const wa =
    whatsappUrl ??
    shopWhatsAppUrl(`${shopName}. Shalom! Tenho interesse em: ${product.name}.`)

  return (
    <article className="glass-card overflow-hidden flex flex-col h-full">
      <div className="aspect-[4/3] bg-gradient-to-br from-petroleum-800/10 via-gold-500/10 to-petroleum-900/5 dark:from-petroleum-800/40 dark:via-gold-500/15 flex items-center justify-center border-b border-border/40">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center space-y-2 p-6">
            <PlaceholderIcon className="w-10 h-10 mx-auto text-gold-600 dark:text-gold-400 opacity-80" aria-hidden />
            <p className="text-xs font-inter text-warmgray-500 uppercase tracking-widest">Foto em breve</p>
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <p className="text-[10px] font-inter font-semibold uppercase tracking-widest text-gold-700 dark:text-gold-400 mb-1">
            {product.category}
          </p>
          <h2 className="font-cinzel text-lg font-semibold text-petroleum-800 dark:text-parchment-100">
            {product.name}
          </h2>
        </div>
        {product.description ? (
          <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400 leading-relaxed flex-1 line-clamp-3 whitespace-pre-line">
            {product.description}
          </p>
        ) : (
          <div className="flex-1" />
        )}
        {priceLabel ? (
          <p className="font-inter text-base font-semibold text-petroleum-800 dark:text-parchment-100">
            {priceLabel}
          </p>
        ) : (
          <p className={`font-inter text-sm font-medium italic ${availabilityClassName}`}>
            {availabilityLabel}
          </p>
        )}
        <div className="flex flex-col gap-2 pt-1">
          <Link
            href={href}
            className="w-full text-center rounded-lg border border-border py-2.5 text-sm font-inter font-medium hover:bg-muted transition-colors"
          >
            Ver detalhes
          </Link>
          {actions ?? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white py-2.5 text-sm font-inter font-semibold transition-colors"
            >
              Tenho interesse
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export function ShopHero() {
  return (
    <section className="relative overflow-hidden border-b border-border/40 bg-parchment-50 dark:bg-petroleum-950">
      <div
        className="absolute inset-0 opacity-[0.07] dark:opacity-[0.14]"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(34,211,238,0.45) 0%, rgba(14,116,144,0.2) 45%, transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div className="relative container mx-auto px-4 py-12 md:py-16 max-w-3xl text-center space-y-5">
        <h1 className="flex justify-center">
          <ShopLogo priority />
        </h1>
        <p className="font-cormorant text-lg md:text-xl text-warmgray-600 dark:text-warmgray-400 italic max-w-prose mx-auto leading-relaxed">
          {SHOP_TAGLINE}
        </p>
        <p className="text-[11px] font-inter font-medium text-warmgray-500 dark:text-warmgray-500 uppercase tracking-[0.18em]">
          Brit Im Mashiach · Franca SP
        </p>
      </div>
    </section>
  )
}
