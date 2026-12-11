'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useShopCart } from '@/components/loja/ShopCartProvider'

export function ShopCartBar() {
  const path = usePathname()
  const { count } = useShopCart()
  if (path.startsWith('/loja/painel') || path === '/loja/carrinho') return null

  return (
    <div className="container mx-auto px-4 pt-4 max-w-5xl flex justify-end">
      <Link
        href="/loja/carrinho"
        className="text-sm font-inter font-semibold text-cyan-800 dark:text-cyan-300 hover:underline"
      >
        {count > 0 ? `Pedido (${count})` : 'Pedido'}
      </Link>
    </div>
  )
}
