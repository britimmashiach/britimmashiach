import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { ShopOwnerPanel } from '@/components/loja/ShopOwnerPanel'
import { ShopPromotionForm } from '@/components/loja/ShopPromotionForm'
import {
  listShopOwnerCategoriesAction,
  listShopOwnerProductsAction,
  listShopOwnerPromotionsAction,
} from '@/app/loja/painel/actions'

export const metadata: Metadata = {
  title: 'Minha loja',
  description: 'Produtos da Acqua Rios: nome, foto e preço nas categorias já existentes.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function LojaPainelPage() {
  if (!hasSupabaseServerEnv()) redirect('/auth?next=/loja/painel')

  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth?next=/loja/painel')

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, is_shop_owner')
    .eq('id', user.id)
    .single()

  const missingFlag = error?.message?.toLowerCase().includes('is_shop_owner')
  const allowed = profile?.role === 'admin' || Boolean(profile?.is_shop_owner)
  if (missingFlag || !allowed) redirect('/loja')

  const listed = await listShopOwnerProductsAction()
  const categories = await listShopOwnerCategoriesAction()
  const promotions = await listShopOwnerPromotionsAction()

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-inter uppercase tracking-wide text-cyan-700 dark:text-cyan-400">Acqua Rios</p>
        <h1 className="font-cinzel text-3xl text-petroleum-800 dark:text-parchment-100">Produtos</h1>
        <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400">
          Inclua um produto numa categoria e numa subcategoria que já existem, e troque o nome, a descrição, a foto e o preço. A promoção da loja avisa os membros por e-mail e WhatsApp. Categoria nova fica com o administrador.
        </p>
        <Link href="/loja" className="inline-block text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline">
          Ver a vitrine
        </Link>
      </header>

      {!listed.ok ? (
        <p className="text-sm font-inter text-amber-800 dark:text-amber-200">{listed.message}</p>
      ) : (
        <>
          <ShopPromotionForm
            products={listed.products.map((product) => ({
              id: product.id,
              name: product.name,
              category: product.parent_category || product.category,
            }))}
            promotions={promotions.ok ? promotions.promotions : []}
          />
          <ShopOwnerPanel
            products={listed.products}
            categories={categories.ok ? categories.categories : []}
          />
        </>
      )}
    </div>
  )
}
