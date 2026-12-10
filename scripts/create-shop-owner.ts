/**
 * Cria ou atualiza a conta da proprietária da Acqua Rios.
 * Ela entra em /loja/painel. O papel continua free, sem acesso de admin.
 *
 * Uso:
 *   npx tsx --env-file=.env.local scripts/create-shop-owner.ts email@exemplo.com "Nome da proprietaria"
 */
import { createClient } from '@supabase/supabase-js'
import { randomBytes } from 'node:crypto'

const email = (process.argv[2] ?? '').trim().toLowerCase()
const fullName = (process.argv[3] ?? 'Acqua Rios').trim() || 'Acqua Rios'

if (!email || !email.includes('@')) {
  console.error('Uso: npx tsx --env-file=.env.local scripts/create-shop-owner.ts email@exemplo.com "Nome"')
  process.exit(1)
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('Faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.')
  process.exit(1)
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })

async function findUserId(): Promise<string | null> {
  const { data: profile } = await supabase.from('profiles').select('id').ilike('email', email).maybeSingle()
  return profile?.id ?? null
}

async function main() {
  const temp = `Acqua${randomBytes(3).toString('hex')}!${new Date().getFullYear()}`
  let userId = await findUserId()

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password: temp,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    })
    if (error || !data.user) {
      console.error(error?.message ?? 'Nao foi possivel criar a conta.')
      process.exit(1)
    }
    userId = data.user.id
  } else {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password: temp,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    })
    if (error) {
      console.error(error.message)
      process.exit(1)
    }
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      role: 'free',
      is_leader: false,
      is_mestre: false,
      is_shop_owner: true,
    })
    .eq('id', userId)

  if (profileError) {
    console.error(profileError.message)
    console.error('Se a coluna is_shop_owner nao existir, aplique a migration 20261123_shop_owner.sql.')
    process.exit(1)
  }

  console.log('OK')
  console.log('nome:', fullName)
  console.log('email:', email)
  console.log('senha_temporaria:', temp)
  console.log('papel: free, is_shop_owner=true, sem admin')
  console.log('entrada: https://britimmashiach.com/auth?next=/loja/painel')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
