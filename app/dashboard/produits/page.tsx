import { requireAuth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import ProduitsClient from '@/components/admin/ProduitsClient'

export const dynamic = 'force-dynamic'

export default async function ProduitsPage() {
  await requireAuth()

  const admin = createAdminClient()
  const { data: produits, error } = await admin
    .from('produits')
    .select(`
      id, nom, slug, categorie, prix_ma, prix_sn,
      description, photos, tailles_disponibles, couleurs,
      est_disponible, depart_prochain, created_at,
      variantes_produit(id, stock, taille, couleur, prix_ma, prix_sn)
    `)
    .is('supprime_le', null)
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-lg">
        Erreur de chargement : {error.message}
      </div>
    )
  }

  // Calculer stock_total et nb_variantes côté serveur
  const produitsEnrichis = (produits ?? []).map((p: any) => ({
    ...p,
    stock_total: (p.variantes_produit ?? []).reduce((s: number, v: any) => s + (v.stock ?? 0), 0),
    nb_variantes: (p.variantes_produit ?? []).length,
  }))

  return <ProduitsClient produits={produitsEnrichis} />
}