'use server'

import { revalidatePath } from 'next/cache'
import { after } from 'next/server'
import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { getSupabaseAdmin, hasServiceRoleEnv } from '@/lib/supabase-admin'
import { broadcastShopPromotion } from '@/lib/broadcast-shop-promotion'
import { isResendConfigured } from '@/lib/email'
import { getWhatsAppProvider } from '@/lib/whatsapp-notify'

type Gate = { ok: true } | { ok: false; message: string }

export type ShopOwnerProduct = {
  id: string
  slug: string
  name: string
  price_cents: number
  image_url: string | null
  is_active: boolean
  category: string
  parent_category: string
  description: string
}

export type ShopCategoryChoice = {
  id: string
  name: string
  children: { id: string; name: string }[]
}

const SHOP_BUCKET = 'loja'
const SHOP_IMAGE_MAX_BYTES = 4 * 1024 * 1024
const SHOP_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

async function requireShopOwner(): Promise<Gate> {
  if (!hasSupabaseServerEnv()) {
    return { ok: false, message: 'Supabase não configurado no servidor.' }
  }
  if (!hasServiceRoleEnv()) {
    return { ok: false, message: 'A chave de serviço da loja não está configurada no servidor.' }
  }

  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, message: 'Entre novamente para continuar.' }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, is_shop_owner')
    .eq('id', user.id)
    .single()

  if (error) {
    if (error.message.toLowerCase().includes('is_shop_owner')) {
      return { ok: false, message: 'O acesso da loja ainda não foi ativado no banco.' }
    }
    return { ok: false, message: error.message }
  }

  if (profile?.role === 'admin' || profile?.is_shop_owner) return { ok: true }
  return { ok: false, message: 'Este acesso é só da proprietária da Acqua Rios.' }
}

export async function listShopOwnerProductsAction(): Promise<
  { ok: true; products: ShopOwnerProduct[] } | { ok: false; message: string }
> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('shop_products')
    .select('id, slug, name, description, price_cents, image_url, is_active, category, category_id')
    .order('sort_order', { ascending: true })

  if (error) return { ok: false, message: error.message }

  const { data: categories } = await admin.from('shop_categories').select('id, name, parent_id, sort_order')
  const byId = new Map((categories ?? []).map((category) => [category.id, category]))

  const products: ShopOwnerProduct[] = (data ?? []).map((product) => {
    const current = product.category_id ? byId.get(product.category_id) : undefined
    const parent = current?.parent_id ? byId.get(current.parent_id) : undefined
    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price_cents: product.price_cents,
      image_url: product.image_url,
      is_active: product.is_active,
      category: product.category,
      parent_category: parent?.name || current?.name || product.category,
      description: product.description ?? '',
    }
  })

  return { ok: true, products }
}

export async function listShopOwnerCategoriesAction(): Promise<
  { ok: true; categories: ShopCategoryChoice[] } | { ok: false; message: string }
> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('shop_categories')
    .select('id, name, parent_id, sort_order')
    .order('sort_order', { ascending: true })

  if (error) return { ok: false, message: error.message }

  const rows = data ?? []
  const parents = rows.filter((row) => !row.parent_id)
  const categories = parents.map((parent) => ({
    id: parent.id,
    name: parent.name,
    children: rows
      .filter((row) => row.parent_id === parent.id)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((row) => ({ id: row.id, name: row.name })),
  }))
  return { ok: true, categories }
}

export async function updateShopOwnerPriceAction(
  id: string,
  priceCents: number,
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate
  if (!id) return { ok: false, message: 'Produto não encontrado.' }
  if (!Number.isFinite(priceCents) || priceCents < 0 || priceCents > 10_000_000) {
    return { ok: false, message: 'Preço inválido. Use um valor em reais, como 45,00.' }
  }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('shop_products')
    .update({ price_cents: Math.round(priceCents), updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('slug')
    .maybeSingle()

  if (error) return { ok: false, message: error.message }
  if (!data) return { ok: false, message: 'Produto não encontrado.' }

  revalidatePath('/loja')
  revalidatePath(`/loja/${data.slug}`)
  return { ok: true, message: 'Preço atualizado.' }
}

export async function updateShopOwnerNameAction(
  id: string,
  name: string,
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate
  if (!id) return { ok: false, message: 'Produto não encontrado.' }

  const nextName = name.trim()
  if (!nextName || nextName.length > 120) {
    return { ok: false, message: 'Escreva o nome do produto, com até 120 caracteres.' }
  }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('shop_products')
    .update({ name: nextName, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('slug')
    .maybeSingle()

  if (error) return { ok: false, message: error.message }
  if (!data) return { ok: false, message: 'Produto não encontrado.' }

  revalidatePath('/loja')
  revalidatePath(`/loja/${data.slug}`)
  return { ok: true, message: 'Nome atualizado.' }
}

export async function updateShopOwnerDescriptionAction(
  id: string,
  description: string,
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate
  if (!id) return { ok: false, message: 'Produto não encontrado.' }

  const next = description.trim()
  if (next.length > 2000) {
    return { ok: false, message: 'A descrição pode ter até 2000 caracteres.' }
  }

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('shop_products')
    .update({ description: next, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('slug')
    .maybeSingle()

  if (error) return { ok: false, message: error.message }
  if (!data) return { ok: false, message: 'Produto não encontrado.' }

  revalidatePath('/loja')
  revalidatePath(`/loja/${data.slug}`)
  return { ok: true, message: 'Descrição atualizada.' }
}

function slugifyProductName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export async function createShopOwnerProductAction(input: {
  name: string
  priceCents: number
  categoryId: string
  description?: string
}): Promise<{ ok: true; id: string; message: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate

  const name = input.name.trim()
  if (!name || name.length > 120) {
    return { ok: false, message: 'Escreva o nome do produto, com até 120 caracteres.' }
  }
  if (!Number.isFinite(input.priceCents) || input.priceCents < 0 || input.priceCents > 10_000_000) {
    return { ok: false, message: 'Preço inválido. Use um valor em reais, como 45,00.' }
  }

  const categoryId = input.categoryId.trim()
  if (!categoryId) return { ok: false, message: 'Escolha uma categoria que já existe.' }

  const admin = getSupabaseAdmin()
  const { data: chosen, error: categoryError } = await admin
    .from('shop_categories')
    .select('id, name')
    .eq('id', categoryId)
    .maybeSingle()
  if (categoryError) return { ok: false, message: categoryError.message }
  if (!chosen) return { ok: false, message: 'Essa categoria ainda não existe. Peça ao administrador para criá-la.' }

  const { data: children, error: childError } = await admin
    .from('shop_categories')
    .select('id')
    .eq('parent_id', chosen.id)
    .limit(1)
  if (childError) return { ok: false, message: childError.message }
  if (children && children.length > 0) {
    return { ok: false, message: 'Escolha a subcategoria. Categoria nova não pode ser criada aqui.' }
  }

  const category = chosen.name
  const description = (input.description ?? '').trim()
  if (description.length > 2000) {
    return { ok: false, message: 'A descrição pode ter até 2000 caracteres.' }
  }

  const base = slugifyProductName(name)
  if (!base) return { ok: false, message: 'Não foi possível gerar o endereço do produto a partir do nome.' }

  let slug = base
  for (let n = 2; n <= 40; n += 1) {
    const { data: taken } = await admin.from('shop_products').select('id').eq('slug', slug).maybeSingle()
    if (!taken) break
    slug = `${base}-${n}`
  }

  const { data: last } = await admin
    .from('shop_products')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data, error } = await admin
    .from('shop_products')
    .insert({
      slug,
      name,
      description,
      price_cents: Math.round(input.priceCents),
      category,
      category_id: chosen.id,
      image_url: null,
      is_active: true,
      sort_order: (last?.sort_order ?? 0) + 1,
    })
    .select('id, slug')
    .single()

  if (error || !data) {
    if (error?.code === '23505') return { ok: false, message: 'Já existe um produto com esse nome. Tente outro.' }
    return { ok: false, message: error?.message ?? 'Não foi possível incluir o produto.' }
  }

  revalidatePath('/loja')
  revalidatePath(`/loja/${data.slug}`)
  return { ok: true, id: data.id, message: 'Produto incluído.' }
}

async function ensureShopBucket(admin: ReturnType<typeof getSupabaseAdmin>): Promise<string | null> {
  const { data } = await admin.storage.getBucket(SHOP_BUCKET)
  if (data) return null
  const { error } = await admin.storage.createBucket(SHOP_BUCKET, {
    public: true,
    fileSizeLimit: SHOP_IMAGE_MAX_BYTES,
    allowedMimeTypes: SHOP_IMAGE_TYPES,
  })
  if (error && !/already exists/i.test(error.message)) return error.message
  return null
}

export async function uploadShopOwnerImageAction(
  productId: string,
  formData: FormData,
): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate
  if (!productId) return { ok: false, message: 'Produto não encontrado.' }

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: 'Nenhuma imagem recebida.' }
  }
  if (!SHOP_IMAGE_TYPES.includes(file.type)) {
    return { ok: false, message: 'Formato inválido. Use JPG, PNG, WebP, AVIF ou GIF.' }
  }
  if (file.size > SHOP_IMAGE_MAX_BYTES) {
    return { ok: false, message: 'Imagem muito grande. O limite é 4 MB.' }
  }

  const admin = getSupabaseAdmin()
  const { data: product, error: productError } = await admin
    .from('shop_products')
    .select('slug')
    .eq('id', productId)
    .maybeSingle()
  if (productError) return { ok: false, message: productError.message }
  if (!product) return { ok: false, message: 'Produto não encontrado.' }

  const bucketErr = await ensureShopBucket(admin)
  if (bucketErr) return { ok: false, message: `Storage: ${bucketErr}` }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `produtos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const bytes = Buffer.from(await file.arrayBuffer())

  const { error } = await admin.storage
    .from(SHOP_BUCKET)
    .upload(path, bytes, { contentType: file.type, upsert: false })
  if (error) return { ok: false, message: error.message }

  const { data } = admin.storage.from(SHOP_BUCKET).getPublicUrl(path)
  const { error: updateError } = await admin
    .from('shop_products')
    .update({ image_url: data.publicUrl, updated_at: new Date().toISOString() })
    .eq('id', productId)
  if (updateError) return { ok: false, message: updateError.message }

  revalidatePath('/loja')
  revalidatePath(`/loja/${product.slug}`)
  return { ok: true, url: data.publicUrl }
}

export type ShopOwnerPromotion = {
  id: string
  title: string
  body: string
  product_name: string | null
}

export async function listShopOwnerPromotionsAction(): Promise<
  { ok: true; promotions: ShopOwnerPromotion[] } | { ok: false; message: string }
> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate

  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('shop_promotions')
    .select('id, title, body, product_name, created_at')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) return { ok: false, message: error.message }
  return {
    ok: true,
    promotions: (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      product_name: row.product_name,
    })),
  }
}

export async function createShopPromotionAction(input: {
  title: string
  body: string
  productId?: string
}): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate

  const title = input.title.trim()
  const body = input.body.trim()
  if (!title || title.length > 120) return { ok: false, message: 'Escreva o título da promoção, com até 120 caracteres.' }
  if (!body || body.length > 1000) return { ok: false, message: 'Escreva os detalhes da promoção, com até 1000 caracteres.' }

  const admin = getSupabaseAdmin()
  let productName: string | null = null
  let productSlug: string | null = null
  let productId: string | null = null
  if (input.productId) {
    const { data: product, error: productError } = await admin
      .from('shop_products')
      .select('id, name, slug')
      .eq('id', input.productId)
      .maybeSingle()
    if (productError) return { ok: false, message: productError.message }
    if (!product) return { ok: false, message: 'Produto não encontrado.' }
    productId = product.id
    productName = product.name
    productSlug = product.slug
  }

  const { error } = await admin.from('shop_promotions').insert({
    title,
    body,
    product_id: productId,
    product_name: productName,
    product_slug: productSlug,
    is_active: true,
  })
  if (error) return { ok: false, message: error.message }

  const { count: emailCount } = await admin
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .not('email', 'is', null)
  const { count: whatsappCount } = await admin
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('whatsapp_notify', true)
    .not('whatsapp', 'is', null)

  after(async () => {
    await broadcastShopPromotion({ title, body, productName })
  })

  revalidatePath('/loja')

  const emailNote = isResendConfigured()
    ? `E-mail para ${emailCount ?? 0} membro(s) com conta.`
    : 'O e-mail ainda não está configurado no servidor, então o aviso ficou só na loja.'
  const whatsappNote =
    getWhatsAppProvider() === 'none'
      ? 'O WhatsApp ainda não está configurado no servidor.'
      : `WhatsApp para ${whatsappCount ?? 0} membro(s) que aceitaram receber aviso.`

  return { ok: true, message: `Promoção publicada na loja. ${emailNote} ${whatsappNote}` }
}

export async function endShopPromotionAction(
  id: string,
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const gate = await requireShopOwner()
  if (!gate.ok) return gate
  if (!id) return { ok: false, message: 'Promoção não encontrada.' }

  const admin = getSupabaseAdmin()
  const { error } = await admin.from('shop_promotions').update({ is_active: false }).eq('id', id)
  if (error) return { ok: false, message: error.message }

  revalidatePath('/loja')
  return { ok: true, message: 'Promoção encerrada. Ela saiu da vitrine.' }
}
