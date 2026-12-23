import { requireAuth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import CommandesClient from '@/components/admin/CommandesClient'

export const dynamic = 'force-dynamic'

export default async function CommandesPage() {
  await requireAuth()

  const admin = createAdminClient()
  const { data: commandes, error } = await admin
    .from('commandes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-lg">
        Erreur de chargement : {error.message}
      </div>
    )
  }

  const list = (commandes ?? []) as any[]

  return <CommandesClient commandes={list} />
}