import { requireAuth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import OrderCard from '@/components/admin/OrderCard'

export const dynamic = 'force-dynamic'

export default async function CommandesPage() {
  await requireAuth()

  const admin = createAdminClient()
  const { data: commandes, error } = await admin
    .from('commandes')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-lg">
        Erreur de chargement : {error.message}
      </div>
    )
  }

  const list = (commandes ?? []) as any[]

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Commandes</h1>
        <p className="text-sm text-gray-500">
          {list.length} commande{list.length > 1 ? 's' : ''} — les plus récentes
        </p>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
          <p className="text-gray-400">Aucune commande pour le moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {list.map((c: any) => (
            <OrderCard key={c.numero} commande={c} />
          ))}
        </div>
      )}
    </div>
  )
}