'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Search } from 'lucide-react'
import ProductRow from './ProductRow'

type Produit = {
  id: string; nom: string; slug: string; categorie: string
  prix_ma: number; prix_sn: number; photos?: string[]
  est_disponible: boolean; stock_total: number; nb_variantes: number
}

export default function ProduitsClient({ produits }: { produits: Produit[] }) {
  const router = useRouter()
  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState('Toutes')
  const [disponibilite, setDisponibilite] = useState('Tous')
  const [busyId, setBusyId] = useState<string | null>(null)

  const categories = ['Toutes', ...Array.from(new Set(produits.map(p => p.categorie)))]

  const toggle = async (id: string, valeur: boolean) => {
    setBusyId(id)
    const res = await fetch('/api/admin/produits', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, est_disponible: valeur }),
    })
    setBusyId(null)
    if (!res.ok) { alert((await res.json()).error); return }
    router.refresh()
  }

  const del = async (id: string) => {
    if (!confirm('Supprimer ce produit ? (réversible, masqué du catalogue)')) return
    setBusyId(id)
    const res = await fetch(`/api/admin/produits?id=${id}`, { method: 'DELETE' })
    setBusyId(null)
    if (!res.ok) { alert((await res.json()).error); return }
    router.refresh()
  }

  const filtres = produits.filter(p => {
    const r = recherche === '' || p.nom.toLowerCase().includes(recherche.toLowerCase()) || p.slug.toLowerCase().includes(recherche.toLowerCase())
    const c = categorie === 'Toutes' || p.categorie === categorie
    const d = disponibilite === 'Tous' || (disponibilite === 'Disponible' && p.est_disponible) || (disponibilite === 'Indisponible' && !p.est_disponible)
    return r && c && d
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catalogue</h1>
          <p className="text-sm text-gray-500 mt-1">{produits.length} produits · {produits.reduce((s, p) => s + p.stock_total, 0)} unités en stock</p>
        </div>
        <Link href="/dashboard/produits/nouveau" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition">+ Nouveau produit</Link>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Rechercher : nom, slug..." value={recherche} onChange={e => setRecherche(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
          </div>
          <select value={categorie} onChange={e => setCategorie(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500">
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={disponibilite} onChange={e => setDisponibilite(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500">
            <option>Tous</option><option>Disponible</option><option>Indisponible</option>
          </select>
        </div>
      </div>

      {filtres.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-8 text-center"><p className="text-gray-500">Aucun produit ne correspond aux filtres</p></div>
      ) : (
        <div className="space-y-3">
          {filtres.map(p => <ProductRow key={p.id} produit={p} busy={busyId === p.id} onToggle={toggle} onDelete={del} />)}
        </div>
      )}
    </div>
  )
}