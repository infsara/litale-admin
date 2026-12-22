import { createAdminClient } from '@/lib/supabase/admin'

export type Kpis = {
  nbCommandes: number
  caDH: number
  caFCFA: number
  paiementsAVerifier: number
  expeditionsEnCours: number
}

export async function getKpis(): Promise<Kpis> {
  const admin = createAdminClient()
  const { data: commandes } = await admin
    .from('commandes')
    .select('total, statut_paiement')

  const nbCommandes = commandes?.length ?? 0
  const caDH = (commandes ?? []).reduce((s, c) => s + (Number(c.total) || 0), 0)
  const paiementsAVerifier = (commandes ?? []).filter(
    c => c.statut_paiement === 'en_attente' || c.statut_paiement === 'a_verifier'
  ).length

  const { count: expeditionsEnCours } = await admin
    .from('expeditions')
    .select('id', { count: 'exact', head: true })
    .eq('statut', 'en_preparation')

  return { nbCommandes, caDH, caFCFA: caDH * 60, paiementsAVerifier, expeditionsEnCours: expeditionsEnCours ?? 0 }
}

// ✅ RÉEL — répartition par pays depuis adresse->>'pays'
export async function getRepartitionPays() {
  const admin = createAdminClient()
  const { data: commandes } = await admin.from('commandes').select('adresse')
  const map: Record<string, number> = {}
  for (const c of commandes ?? []) {
    const pays = (c.adresse as any)?.pays ?? 'Autres'
    map[pays] = (map[pays] || 0) + 1
  }
  return [
    { name: 'Maroc', value: map['MA'] || 0, color: '#3b82f6' },
    { name: 'Sénégal', value: map['SN'] || 0, color: '#ec4899' },
    { name: 'France', value: map['FR'] || 0, color: '#8b5cf6' },
    { name: 'Autres', value: map['Autres'] || 0, color: '#9ca3af' },
  ].filter(d => d.value > 0)
}

// ✅ RÉEL — évolution sur les 7 derniers jours (groupé par jour)
export async function getEvolutionReelle() {
  const admin = createAdminClient()
  const debut = new Date()
  debut.setDate(debut.getDate() - 6)
  debut.setHours(0, 0, 0, 0)

  const { data: commandes } = await admin
    .from('commandes')
    .select('created_at, adresse')
    .gte('created_at', debut.toISOString())

  const buckets: Record<string, { Maroc: number; Senegal: number }> = {}
  for (let i = 0; i < 7; i++) {
    const d = new Date(debut)
    d.setDate(debut.getDate() + i)
    const key = d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
    buckets[key] = { Maroc: 0, Senegal: 0 }
  }
  for (const c of commandes ?? []) {
    const key = new Date(c.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
    const pays = (c.adresse as any)?.pays
    if (buckets[key]) {
      if (pays === 'MA') buckets[key].Maroc++
      else if (pays === 'SN') buckets[key].Senegal++
    }
  }
  return Object.entries(buckets).map(([jour, v]) => ({ jour, ...v }))
}

// ✅ RÉEL — top produits depuis commandes.items (JSONB)
export async function getTopProduits() {
  const admin = createAdminClient()
  const { data: commandes } = await admin.from('commandes').select('items')
  const compte: Record<string, number> = {}
  for (const c of commandes ?? []) {
    const items = (c as any).items ?? []
    for (const it of items) {
      const nom = it.nom ?? it.product_name ?? 'Produit'
      compte[nom] = (compte[nom] || 0) + (it.quantite ?? it.quantity ?? 1)
    }
  }
  return Object.entries(compte)
    .map(([nom, qty]) => ({ nom, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 3)
}

// ✅ RÉEL — alertes opérationnelles
export async function getAlertes() {
  const admin = createAdminClient()
  const { data: commandes } = await admin.from('commandes').select('statut_commande, statut_paiement')
  const aPreparer = (commandes ?? []).filter(c => c.statut_commande === 'en_attente' || c.statut_commande === 'confirmée').length

  const { data: variantes } = await admin.from('variantes_produit').select('stock')
  const stockFaible = (variantes ?? []).filter(v => Number(v.stock) < 5).length

  return { paiementsAVerifier: (commandes ?? []).filter(c => c.statut_paiement === 'a_verifier' || c.statut_paiement === 'en_attente').length, aPreparer, stockFaible }
}