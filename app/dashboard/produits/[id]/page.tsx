import { requireAuth } from '@/lib/auth'
import { createAdminClient } from '@/lib/supabase/admin'
import ProduitForm from '@/components/admin/ProduitForm'

export const dynamic = 'force-dynamic'

export default async function EditProduitPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAuth()
  const { id } = await params
  const admin = createAdminClient()
  const { data: produit, error } = await admin
    .from('produits').select('*').eq('id', id).single()

  if (error || !produit) {
    return <div className="bg-red-50 text-red-700 p-4 rounded-lg">Produit introuvable</div>
  }
  return <ProduitForm produit={produit as any} />
}