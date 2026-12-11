import type { Metadata } from 'next'
import Link from 'next/link'
import { ProductCard, ShopHero } from '@/components/loja/ProductCard'
import { ShopBuyBox } from '@/components/loja/ShopBuyBox'
import { getShopCatalog } from '@/lib/shop-catalog'
import { getActiveShopPromotions } from '@/lib/shop-promotions'
import { formatShopPrice, SHOP_NAME } from '@/lib/shop-brand'
import { shopLineLabel } from '@/lib/shop-order'
import type { ShopProduct } from '@/lib/shop-products'

function groupShopProducts(products: ShopProduct[]) {
  const parents: string[] = []
  const sections = new Map<string, Map<string, ShopProduct[]>>()
  for (const product of products) {
    const parent = product.parentCategory || product.category
    const child = product.category
    if (!sections.has(parent)) {
      sections.set(parent, new Map())
      parents.push(parent)
    }
    const group = sections.get(parent)!
    if (!group.has(child)) group.set(child, [])
    group.get(child)!.push(product)
  }
  return parents.map((parent) => ({
    parent,
    sections: [...(sections.get(parent)?.entries() ?? [])].map(([name, items]) => ({
      name,
      products: items,
    })),
  }))
}
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'

export const metadata: Metadata = {
  title: 'Acqua Rios',
  description: `${SHOP_NAME}: Casa & Luz, Botânica e Aromas. O pedido segue pelo WhatsApp. Brit Im Mashiach, Franca SP.`,
}

export const dynamic = 'force-dynamic'

export default async function LojaPage() {
  const products = await getShopCatalog()
  const promotions = await getActiveShopPromotions()
  let shopOwner = false
  if (hasSupabaseServerEnv()) {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_shop_owner, role')
        .eq('id', user.id)
        .maybeSingle()
      shopOwner = Boolean(profile?.is_shop_owner) && profile?.role !== 'admin'
    }
  }

  return (
    <div className="min-h-screen">
      <ShopHero />

      <section className="container mx-auto px-4 py-12 max-w-5xl">
        <p className="text-sm font-inter text-warmgray-600 dark:text-warmgray-400 text-center mb-8 max-w-2xl mx-auto">
          Escolha os produtos e a quantidade. Ao finalizar, o pedido segue pelo WhatsApp da {SHOP_NAME}, com as
          referências e o seu contato. O pagamento é combinado diretamente com a loja.
        </p>
        {promotions.length > 0 && (
          <div className="mb-10 space-y-4">
            <h2 className="font-cinzel text-2xl text-center text-petroleum-800 dark:text-parchment-100">Promoções</h2>
            {promotions.map((promotion) => (
              <article key={promotion.id} className="glass-card p-5 space-y-2">
                <h3 className="font-cinzel text-xl text-petroleum-800 dark:text-parchment-100">{promotion.title}</h3>
                <p className="text-sm font-inter text-warmgray-700 dark:text-warmgray-300 whitespace-pre-line">
                  {promotion.body}
                </p>
                {promotion.productSlug && (
                  <Link
                    href={`/loja/${promotion.productSlug}`}
                    className="inline-block text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline"
                  >
                    {promotion.productName ?? 'Ver o produto'}
                  </Link>
                )}
              </article>
            ))}
          </div>
        )}
        {shopOwner && (
          <p className="text-center mb-8">
            <Link href="/loja/painel" className="text-sm font-inter text-cyan-700 dark:text-cyan-400 hover:underline">
              Atualizar fotos e preços
            </Link>
          </p>
        )}
        {products.length === 0 ? (
          <p className="text-center text-warmgray-500 font-inter">Catálogo em preparação.</p>
        ) : (
          <div className="space-y-12">
            {groupShopProducts(products).map((group) => (
              <section key={group.parent} className="space-y-8">
                <h2 className="font-cinzel text-2xl text-center text-petroleum-800 dark:text-parchment-100">
                  {group.parent}
                </h2>
                {group.sections.map((section) => (
                  <div key={section.name} className="space-y-4">
                    {section.name !== group.parent && (
                      <h3 className="font-inter text-sm font-semibold uppercase tracking-wide text-cyan-800 dark:text-cyan-300">
                        {section.name}
                      </h3>
                    )}
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {section.products.map((product) => {
                        const forSale = product.priceCents > 0
                        return (
                          <ProductCard
                            key={product.slug}
                            product={product}
                            priceLabel={forSale ? formatShopPrice(product.priceCents) : undefined}
                            actions={
                              forSale ? (
                                <ShopBuyBox
                                  slug={product.slug}
                                  name={product.name}
                                  category={shopLineLabel(product)}
                                  priceCents={product.priceCents}
                                  compact
                                />
                              ) : undefined
                            }
                          />
                        )
                      })}
                    </div>
                  </div>
                ))}
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
