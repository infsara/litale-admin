import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'

export type RoleAdmin = 'SUPER_ADMIN' | 'GESTIONNAIRE' | 'RESPONSABLE_STOCK' | 'COMPTABLE'

export async function requireAuth(roles?: RoleAdmin[]) {
  // 1. Qui est connecté ? (via cookies)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 2. Quel rôle a-t-il ? (via service_role → bypass RLS)
  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('admin_profiles')
    .select('role, nom, actif, email')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.actif) redirect('/login')

  // 3. Vérification du rôle → /access-denied (pas /dashboard = boucle)
  if (roles && !roles.includes(profile.role)) {
    redirect('/access-denied')
  }

  return { user, profile }
}