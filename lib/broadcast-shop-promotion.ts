import { emailLayout, isResendConfigured, sendEmail } from '@/lib/email'
import { getSupabaseAdmin, hasServiceRoleEnv } from '@/lib/supabase-admin'
import { getPublicSiteOrigin } from '@/lib/public-site-url'
import {
  getWhatsAppProvider,
  normalizeBrWhatsAppE164,
  sendWhatsAppMessage,
  whatsappBroadcastDelayMs,
} from '@/lib/whatsapp-notify'

const EMAIL_CHUNK = 40
const WHATSAPP_LIMIT = 200

export type ShopPromotionNotice = {
  title: string
  body: string
  productName?: string | null
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function shopLink(): string {
  return `${getPublicSiteOrigin()}/loja`
}

function messageText(notice: ShopPromotionNotice, link: string): string {
  const lines = ['Acqua Rios', '', `Promoção: ${notice.title}`, '', notice.body]
  if (notice.productName) lines.push('', `Produto: ${notice.productName}`)
  lines.push('', `Veja na loja: ${link}`)
  return lines.join('\n')
}

async function sendPromotionEmails(notice: ShopPromotionNotice, link: string): Promise<number> {
  if (!isResendConfigured() || !hasServiceRoleEnv()) return 0
  const admin = getSupabaseAdmin()
  const { data, error } = await admin.from('profiles').select('email').limit(400)
  if (error || !data) {
    console.warn('[promo-email]', error?.message)
    return 0
  }

  const emails = Array.from(
    new Set(
      data
        .map((row) => row.email?.trim().toLowerCase())
        .filter((email): email is string => Boolean(email && email.includes('@'))),
    ),
  )
  if (emails.length === 0) return 0

  const productLine = notice.productName
    ? `<p><strong>Produto:</strong> ${escapeHtml(notice.productName)}</p>`
    : ''
  const html = emailLayout({
    title: notice.title,
    bodyHtml: `<p>${escapeHtml(notice.body).replace(/\n/g, '<br>')}</p>${productLine}<p>Acqua Rios, loja da Brit Im Mashiach.</p>`,
    ctaHref: link,
    ctaLabel: 'Ver a loja',
  })
  const text = messageText(notice, link)
  const subject = `Acqua Rios: ${notice.title}`

  let sent = 0
  for (let i = 0; i < emails.length; i += EMAIL_CHUNK) {
    const chunk = emails.slice(i, i + EMAIL_CHUNK)
    const [first, ...rest] = chunk
    if (!first) continue
    const ok = await sendEmail({
      to: first,
      bcc: rest,
      subject,
      html,
      text,
    })
    if (ok) sent += chunk.length
  }
  return sent
}

async function sendPromotionWhatsApp(notice: ShopPromotionNotice, link: string): Promise<number> {
  if (getWhatsAppProvider() === 'none' || !hasServiceRoleEnv()) return 0
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('profiles')
    .select('whatsapp')
    .eq('whatsapp_notify', true)
    .not('whatsapp', 'is', null)
    .limit(WHATSAPP_LIMIT)
  if (error || !data) {
    console.warn('[promo-whatsapp]', error?.message)
    return 0
  }

  const fullText = messageText(notice, link)
  const delay = whatsappBroadcastDelayMs()
  let sent = 0
  for (const row of data) {
    const toE164 = normalizeBrWhatsAppE164(row.whatsapp?.trim() ?? '')
    if (toE164.length < 12) continue
    const ok = await sendWhatsAppMessage({
      toE164,
      title: notice.title,
      link,
      fullText,
    })
    if (ok) sent += 1
    await new Promise((resolve) => setTimeout(resolve, delay))
  }
  return sent
}

export async function broadcastShopPromotion(notice: ShopPromotionNotice): Promise<void> {
  const link = shopLink()
  try {
    const emails = await sendPromotionEmails(notice, link)
    const whatsapp = await sendPromotionWhatsApp(notice, link)
    console.info(`[promo] email=${emails} whatsapp=${whatsapp}`)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.warn('[promo]', message)
  }
}
