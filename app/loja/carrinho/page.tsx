import type { Metadata } from 'next'
import { ShopCartCheckout } from '@/components/loja/ShopCartCheckout'
import { SHOP_NAME } from '@/lib/shop-brand'

export const metadata: Metadata = {
  title: `Pedido | ${SHOP_NAME}`,
  description: `Monte o pedido da ${SHOP_NAME} e envie pelo WhatsApp. O pagamento é combinado com a loja.`,
}

export default function LojaCarrinhoPage() {
  return (
    <div className="min-h-screen container mx-auto px-4 py-10 max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-inter uppercase tracking-wide text-cyan-700 dark:text-cyan-400">{SHOP_NAME}</p>
        <h1 className="font-cinzel text-3xl text-petroleum-800 dark:text-parchment-100">Pedido</h1>
      </header>
      <ShopCartCheckout />
    </div>
  )
}
