'use client'
import Link from 'next/link'

import { Edit, Trash2, Package, Loader2, Power } from 'lucide-react'
type Produit = {
  id: string
  nom: string
  slug: string
  categorie: string
  prix_ma: number
  prix_sn: number
  photos?: string[]
  est_disponible: boolean
  stock_total: number
  nb_variantes: number
}

type Props = {
  produit: Produit
  busy?: boolean
  onToggle: (id: string, valeur: boolean) => void
  onDelete: (id: string) => void
}

export default function ProductRow({ produit: p, busy, onToggle, onDelete }: Props) {
  const image = p.photos?.[0] ?? null
  const stockFaible = p.stock_total < 10
  const stockRupture = p.stock_total === 0

 const Actions = (
  <>
    <Link href={`/dashboard/produits/${p.id}`}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition">
      <Edit size={14} /> Modifier
    </Link>
    <button disabled={busy} onClick={() => onToggle(p.id, !p.est_disponible)}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition disabled:opacity-50">
      <Power size={14} />
      {p.est_disponible ? 'Désactiver' : 'Activer'}
    </button>
    <button disabled={busy} onClick={() => onDelete(p.id)}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition disabled:opacity-50">
      <Trash2 size={14} /> Supprimer
    </button>
  </>
)

  const Stock = (
    <p className={`font-bold text-sm ${stockRupture ? 'text-red-600' : stockFaible ? 'text-amber-600' : 'text-emerald-600'}`}>
      {p.stock_total} unités
    </p>
  )

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
      {/* Desktop */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-4 items-center">
        <div className="col-span-1">
          {image ? <img src={image} alt={p.nom} className="w-12 h-12 object-cover rounded-lg" />
            : <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center"><Package size={20} className="text-gray-400" /></div>}
        </div>
        <div className="col-span-3">
          <p className="font-semibold text-gray-900 text-sm">{p.nom}</p>
          <p className="text-xs text-gray-500 font-mono">{p.slug}</p>
        </div>
        <div className="col-span-1"><span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">{p.categorie}</span></div>
        <div className="col-span-2 text-sm">
          <p className="font-semibold text-gray-900">{p.prix_ma} DH</p>
          <p className="text-xs text-gray-500">{p.prix_sn.toLocaleString('fr-FR')} FCFA</p>
        </div>
        <div className="col-span-2">{Stock}<p className="text-xs text-gray-500">{p.nb_variantes} variantes</p></div>
        <div className="col-span-1">
          <span className={`text-xs px-2 py-1 rounded-full ${p.est_disponible ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}`}>
            {p.est_disponible ? 'Disponible' : 'Indisponible'}
          </span>
        </div>
        <div className="col-span-2 flex gap-2 justify-end">{Actions}</div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden flex items-start gap-3">
        {image ? <img src={image} alt={p.nom} className="w-16 h-16 object-cover rounded-lg" />
          : <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center"><Package size={24} className="text-gray-400" /></div>}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-gray-900">{p.nom}</p>
              <p className="text-xs text-gray-500 font-mono">{p.slug}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${p.est_disponible ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}`}>
              {p.est_disponible ? 'Disponible' : 'Indisponible'}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div><p className="text-sm font-bold text-gray-900">{p.prix_ma} DH</p><p className="text-xs text-gray-500">{p.prix_sn.toLocaleString('fr-FR')} FCFA</p></div>
            <div className="text-right">{Stock}<p className="text-xs text-gray-500">{p.nb_variantes} variantes · {p.categorie}</p></div>
          </div>
          <div className="mt-3 flex gap-2">{Actions}</div>
        </div>
      </div>
    </div>
  )
}