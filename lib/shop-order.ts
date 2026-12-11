import { formatShopPrice, SHOP_NAME } from '@/lib/shop-brand'

export type ShopOrderLine = {
  slug: string
  name: string
  category: string
  priceCents: number
  qty: number
}

export function shopLineLabel(product: { category: string; parentCategory?: string }): string {
  if (product.parentCategory && product.parentCategory !== product.category) {
    return `${product.parentCategory} / ${product.category}`
  }
  return product.category
}

export function normalizeBuyerWhatsApp(raw: string): string | null {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) return digits
  return null
}

export function buildShopOrderMessage(input: {
  name: string
  whatsappDigits: string
  lines: ShopOrderLine[]
}): string {
  const soma = input.lines.reduce((total, line) => total + line.priceCents * line.qty, 0)
  const items = input.lines.map((line, index) => {
    const category = line.category ? `\nLinha: ${line.category}` : ''
    return `${index + 1}. ${line.name}${category}\nQtd: ${line.qty}\nValor no site: ${formatShopPrice(line.priceCents)}`
  })
  return [
    `Pedido ${SHOP_NAME}`,
    '',
    `Nome: ${input.name.trim()}`,
    `WhatsApp: +${input.whatsappDigits}`,
    '',
    'Itens:',
    items.join('\n\n'),
    '',
    `Soma no site: ${formatShopPrice(soma)}`,
    'O pagamento é combinado diretamente com a loja, fora do site.',
  ].join('\n')
}
