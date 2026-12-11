import { createClient } from '@supabase/supabase-js'
import { FALLBACK_SHOP_PRODUCTS, type ShopProduct } from '@/lib/shop-products'

type DbRow = {
  slug: string
  name: string
  description: string
  price_cents: number
  category: string
  image_url: string | null
  category_id?: string | null
  sort_order?: number
}

type DbCategory = {
  id: string
  name: string
  parent_id: string | null
  sort_order: number
}

function rank(row: DbRow, categories: DbCategory[]): [number, number, number] {
  const current = categories.find((category) => category.id === row.category_id)
  const parent = current?.parent_id
    ? categories.find((category) => category.id === current.parent_id)
    : current
  return [parent?.sort_order ?? 999, current?.sort_order ?? 999, row.sort_order ?? 0]
}

function mapRow(row: DbRow, categories: DbCategory[]): ShopProduct {
  const current = categories.find((category) => category.id === row.category_id)
  const parent = current?.parent_id
    ? categories.find((category) => category.id === current.parent_id)
    : null
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    priceCents: row.price_cents,
    category: row.category,
    parentCategory: parent?.name || current?.name || row.category,
    imageUrl: row.image_url,
  }
}

function createAnonSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  if (!url || !key) return null
  return createClient(url, key)
}

/** Catálogo público via anon key (sem cookies — seguro para sitemap e SSG). */
export async function getShopCatalog(): Promise<ShopProduct[]> {
  const supabase = createAnonSupabase()
  if (!supabase) return FALLBACK_SHOP_PRODUCTS

  try {
    const listed = await supabase
      .from('shop_products')
      .select('slug, name, description, price_cents, category, image_url, category_id, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    const rows = listed.error
      ? (
          await supabase
            .from('shop_products')
            .select('slug, name, description, price_cents, category, image_url')
            .eq('is_active', true)
            .order('sort_order', { ascending: true })
        ).data
      : listed.data
    if (!rows?.length) return FALLBACK_SHOP_PRODUCTS

    const { data: categories } = await supabase
      .from('shop_categories')
      .select('id, name, parent_id, sort_order')
    const tree = categories ?? []
    return [...rows]
      .sort((a, b) => {
        const left = rank(a, tree)
        const right = rank(b, tree)
        return left[0] - right[0] || left[1] - right[1] || left[2] - right[2] || a.name.localeCompare(b.name, 'pt')
      })
      .map((row) => mapRow(row, tree))
  } catch {
    return FALLBACK_SHOP_PRODUCTS
  }
}

export async function getShopProduct(slug: string): Promise<ShopProduct | null> {
  const fallback = FALLBACK_SHOP_PRODUCTS.find((p) => p.slug === slug) ?? null
  const supabase = createAnonSupabase()
  if (!supabase) return fallback

  try {
    const { data, error } = await supabase
      .from('shop_products')
      .select('slug, name, description, price_cents, category, image_url, category_id')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle()

    if (error || !data) return fallback
    const { data: categories } = await supabase.from('shop_categories').select('id, name, parent_id, sort_order')
    return mapRow(data, categories ?? [])
  } catch {
    return fallback
  }
}
