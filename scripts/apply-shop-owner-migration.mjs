#!/usr/bin/env node
/**
 * Aplica a flag da proprietária da Acqua Rios.
 * Uso: npx tsx --env-file=.env.local scripts/apply-shop-owner-migration.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dbUrl = process.env.SUPABASE_DB_URL?.trim()

if (!dbUrl) {
  console.error('SUPABASE_DB_URL ausente. Cole o SQL de supabase/migrations/20261123_shop_owner.sql no SQL Editor.')
  process.exit(1)
}

const sql = readFileSync(join(__dirname, '..', 'supabase', 'migrations', '20261123_shop_owner.sql'), 'utf8')
const client = new pg.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } })

try {
  await client.connect()
  await client.query(sql)
  const verify = await client.query(`
    select column_name
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'is_shop_owner'
  `)
  if (verify.rows.length === 1) console.log('APROVADO: is_shop_owner')
  else {
    console.error('REVISAR: coluna nao encontrada')
    process.exit(1)
  }
} catch (err) {
  console.error('Falha:', err instanceof Error ? err.message : String(err))
  process.exit(1)
} finally {
  await client.end()
}
