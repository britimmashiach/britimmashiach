import type { ReactNode } from 'react'
import { ShopCartProvider } from '@/components/loja/ShopCartProvider'
import { ShopCartBar } from '@/components/loja/ShopCartBar'

export default function LojaLayout({ children }: { children: ReactNode }) {
  return (
    <ShopCartProvider>
      <ShopCartBar />
      {children}
    </ShopCartProvider>
  )
}
