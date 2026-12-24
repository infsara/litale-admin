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

  // URLs signées pour les captures (bucket privé)
  const commandesAvecUrls = await Promise.all(
    list.map(async (c) => {
      if (!c.capture_path) return { ...c, capture_url: null }
      try {
        const { data, error } = await admin.storage
          .from('captures')
          .createSignedUrl(c.capture_path, 3600)
        return { ...c, capture_url: data?.signedUrl ?? null }
      } catch {
        return { ...c, capture_url: null }
      }
    })
  )

  return <CommandesClient commandes={commandesAvecUrls} />
}