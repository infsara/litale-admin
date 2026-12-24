import { requireAuth } from '@/lib/auth'
import {
  getKpis,
  getAlertes,
  getRepartitionPays,
  getEvolutionReelle,
  getTopProduits,
} from '@/lib/stats'
import StatCard from '@/components/admin/StatCard'
import { LineChart as LineChartBox, DonutChart as DonutBox } from '@/components/charts'
import { Banknote, Clock, Package, AlertTriangle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  await requireAuth()

  const [kpis, alertes, pays, evolution, topProduits] = await Promise.all([
    getKpis(),
    getAlertes(),
    getRepartitionPays(),
    getEvolutionReelle(),
    getTopProduits(),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
      <p className="text-sm text-gray-500 mt-1">Vue d'ensemble de l'activité LITALE Fashion</p>

      {/* KPI principaux */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <StatCard
          titre="CA total"
          valeur={`${kpis.caDH.toLocaleString('fr-FR')} DH`}
          sous={`${kpis.caFCFA.toLocaleString('fr-FR')} FCFA`}
          icone={Banknote}
          couleur="emerald"
        />
        <StatCard
          titre="À vérifier"
          valeur={String(alertes.paiementsAVerifier)}
          sous="Paiements en attente"
          icone={Clock}
          couleur={alertes.paiementsAVerifier > 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          titre="À préparer"
          valeur={String(alertes.aPreparer)}
          sous="Commandes confirmées"
          icone={Package}
          couleur="violet"
        />
        <StatCard
          titre="Stock faible"
          valeur={String(alertes.stockFaible)}
          sous="Variantes < 5 unités"
          icone={AlertTriangle}
          couleur={alertes.stockFaible > 0 ? 'rose' : 'emerald'}
        />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
        <DonutBox data={pays} />
        <LineChartBox data={evolution} />
      </div>

      {/* Top produits */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm mt-6">
        <h2 className="font-semibold text-gray-900 mb-3">Top 5 produits</h2>
        <div className="space-y-2">
          {topProduits.length === 0 ? (
            <p className="text-sm text-gray-500">Aucune vente enregistrée</p>
          ) : (
            topProduits.map((p, i) => (
              <div key={p.nom} className="flex items-center justify-between py-1">
                <span className="text-sm text-gray-700">
                  <span className="font-mono text-xs text-gray-400 mr-2">#{i + 1}</span>
                  {p.nom}
                </span>
                <span className="text-sm font-semibold text-gray-900">{p.qty} vendus</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}