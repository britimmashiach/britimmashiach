import { createClient } from '@supabase/supabase-js'

export type PublicShopPromotion = {
  id: string
  title: string
  body: string
  productName: string | null
  productSlug: string | null
}

export async function getActiveShopPromotions(): Promise<PublicShopPromotion[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  if (!url || !key) return []

  try {
    const supabase = createClient(url, key)
    const { data, error } = await supabase
      .from('shop_promotions')
      .select('id, title, body, product_name, product_slug, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    if (error || !data) return []
    return data.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      productName: row.product_name,
      productSlug: row.product_slug,
    }))
  } catch {
    return []
  }
}
