import { requireAuth } from '@/lib/auth'
import { getKpis, getRepartitionPays, getEvolutionReelle, getTopProduits, getAlertes } from '@/lib/stats'
import StatCard from '@/components/admin/StatCard'
import { LineChartBox, DonutBox } from '@/components/charts/ChartWrapper'
import { ShoppingCart, Banknote, CreditCard, Truck, AlertTriangle, Package } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const { profile } = await requireAuth()
  const [kpis, pays, evolution, top, alertes] = await Promise.all([
    getKpis(), getRepartitionPays(), getEvolutionReelle(), getTopProduits(), getAlertes(),
  ])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard titre="Commandes" valeur={String(kpis.nbCommandes)} sous="total" icone={ShoppingCart} couleur="rose" />
        <StatCard titre="Chiffre d'affaires" valeur={`${kpis.caDH.toLocaleString('fr-FR')} DH`} sous={`≈ ${kpis.caFCFA.toLocaleString('fr-FR')} FCFA`} icone={Banknote} couleur="emerald" />
        <StatCard titre="Paiements à vérifier" valeur={String(kpis.paiementsAVerifier)} icone={CreditCard} couleur="amber" />
        <StatCard titre="Expéditions en cours" valeur={String(kpis.expeditionsEnCours)} sous="vers le Sénégal" icone={Truck} couleur="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LineChartBox data={evolution} />
        <DonutBox data={pays} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" /> Alertes opérationnelles
          </h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2 text-amber-700"><CreditCard size={16}/> {alertes.paiementsAVerifier} paiements à vérifier</li>
            <li className="flex items-center gap-2 text-rose-700"><Package size={16}/> {alertes.stockFaible} variantes en stock faible</li>
            <li className="flex items-center gap-2 text-violet-700"><ShoppingCart size={16}/> {alertes.aPreparer} commandes à préparer</li>
          </ul>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Top produits</h3>
          {top.length === 0 ? (
            <p className="text-sm text-gray-400">Pas encore de données produits</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {top.map((p, i) => (
                <li key={i} className="flex justify-between"><span>{p.nom}</span><span className="font-semibold">{p.qty}</span></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}