import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import Sidebar from '@/components/admin/Sidebar'
import TopBar from '@/components/admin/TopBar'
import MobileNav from '@/components/admin/MobileNav'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // 1. Vérifier la session
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 2. Vérifier le profil admin
  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('admin_profiles')
    .select('role, nom, actif, email')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.actif) redirect('/login')

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop (masquée sur mobile) */}
      <Sidebar />
      {/* Navigation mobile (burger + drawer, masquée sur desktop) */}
      <MobileNav />

      <div className="flex-1 flex flex-col">
        <TopBar user={{ email: user.email || 'admin' }} profile={profile} />
        <main className="flex-1 p-4 md:p-6 pt-20 md:pt-6">
          {children}
        </main>
      </div>
    </div>
  )
}