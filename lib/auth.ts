import { createClient } from '@/lib/supabase/server'      // cookies → getUser
import { createAdminClient } from '@/lib/supabase/admin'  // bypass RLS → lire profil
import { redirect } from 'next/navigation'

export type RoleAdmin = 'SUPER_ADMIN' | 'GESTIONNAIRE' | 'RESPONSABLE_STOCK' | 'COMPTABLE'

export async function requireAuth(roles?: RoleAdmin[]) {
  // 1. Qui est connecté ? (via cookies, client anon)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 2. Quel rôle a-t-il ? (via service_role → PAS de RLS récursive)
  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('admin_profiles')
    .select('role, nom, actif, email')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.actif) redirect('/login')
  if (roles && !roles.includes(profile.role)) redirect('/dashboard')

  return { user, profile }
}