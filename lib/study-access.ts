import { createServerSupabaseClient, hasSupabaseServerEnv } from '@/lib/supabase-server'
import { getSupabaseAdmin, hasServiceRoleEnv } from '@/lib/supabase-admin'
import { profileHasActivePremium, type PremiumProfileSlice } from '@/lib/premium-subscription'

type StudyReaderProfile = PremiumProfileSlice & { is_leader: boolean | null }

/** Líder aprovado, premium ativo ou admin. Membro comum não recebe o estudo. */
export async function userCanReadStudies(): Promise<boolean> {
  if (!hasSupabaseServerEnv()) return false
  try {
    const supabase = await createServerSupabaseClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) return false

    const profile = await readStudyReader(user.id, supabase)
    if (!profile) return false
    if (profile.is_leader) return true
    return profileHasActivePremium(profile)
  } catch {
    return false
  }
}

async function readStudyReader(
  userId: string,
  userClient: Awaited<ReturnType<typeof createServerSupabaseClient>>,
): Promise<StudyReaderProfile | null> {
  const fields = 'role, is_leader, subscription_status, subscription_current_period_end' as const

  if (hasServiceRoleEnv()) {
    const admin = getSupabaseAdmin()
    const { data } = await admin.from('profiles').select(fields).eq('id', userId).single()
    if (data) return data
  }

  const { data } = await userClient.from('profiles').select(fields).eq('id', userId).single()
  return data ?? null
}
