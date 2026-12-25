import { requireAuth } from '@/lib/auth'
import ProduitForm from '@/components/admin/ProduitForm'

export const dynamic = 'force-dynamic'

export default async function NouveauProduitPage() {
  await requireAuth()
  return <ProduitForm />
}