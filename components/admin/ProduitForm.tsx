'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

// 🗂️ Mapping des sous-catégories par catégorie parent
const SOUS_CATEGORIES: Record<string, string[]> = {
  vetement: ['chemise', 'ensemble', 'manteau', 'pul', 'robe', 'pantalon', 'jupe', 't-shirt', 'short', 'veste', 'pull'],
  chaussure: ['bottine', 'basket', 'sandale', 'escarpin', 'mule', 'mocassin', 'bottes', 'derby'],
  sac: ['main', 'bandouliere', 'dos', 'pochette', 'cabas', 'besace'],
  accessoire: ['poncho', 'bijoux', 'montre', 'ceinture', 'lunettes', 'foulard', 'chapeau', 'echarpe'],
  beaute: ['parfum', 'soins', 'maquillage', 'cheveux'],
}

type Produit = {
  id?: string
  nom: string
  slug: string
  categorie: string
  sous_categorie?: string
  genre?: 'femme' | 'homme' | 'unisexe'
  prix_ma: number
  prix_sn: number
  description?: string
  photos?: string[]
  est_disponible: boolean
}

export default function ProduitForm({ produit }: { produit?: Produit }) {
  const router = useRouter()
  const edition = !!produit?.id
  const [loading, setLoading] = useState(false)
  
  const [f, setF] = useState({
    nom: produit?.nom ?? '',
    slug: produit?.slug ?? '',
    categorie: produit?.categorie ?? '',
    sous_categorie: produit?.sous_categorie ?? '',
    genre: produit?.genre ?? 'femme',
    prix_ma: produit?.prix_ma ?? 0,
    prix_sn: produit?.prix_sn ?? 0,
    description: produit?.description ?? '',
    photos: produit?.photos?.[0] ?? '',
    est_disponible: produit?.est_disponible ?? true,
  })

  const slugify = (s: string) => s
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

  const submit = async () => {
    if (!f.nom || !f.categorie || !f.prix_ma || !f.prix_sn) {
      alert('Nom, catégorie, prix MA et prix SN sont requis')
      return
    }
    setLoading(true)
    try {
      const body = {
        nom: f.nom,
        slug: f.slug || slugify(f.nom),
        categorie: f.categorie,
        sous_categorie: f.sous_categorie || null,
        genre: f.genre,
        prix_ma: Number(f.prix_ma),
        prix_sn: Number(f.prix_sn),
        description: f.description || null,
        photos: f.photos ? [f.photos] : [],
        est_disponible: f.est_disponible,
      }
      const res = await fetch('/api/admin/produits', {
        method: edition ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(edition ? { id: produit!.id, ...body } : body),
      })
      const data = await res.json()
      if (!res.ok) { alert(`Erreur : ${data.error}`); return }

      router.push('/dashboard/produits')
      router.refresh()
    } catch {
      alert('Erreur réseau')
    } finally {
      setLoading(false)
    }
  }

  const inp = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
  const lbl = 'block text-xs font-medium text-gray-600 mb-1'

  // Options de sous-catégories dynamiques
  const optionsSousCat = f.categorie ? (SOUS_CATEGORIES[f.categorie] || []) : []

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm max-w-2xl">
      <h2 className="text-lg font-bold text-gray-900 mb-4">{edition ? 'Modifier le produit' : 'Nouveau produit'}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Nom */}
        <div className="sm:col-span-2">
          <label className={lbl}>Nom *</label>
          <input className={inp} value={f.nom} onChange={e => setF({ ...f, nom: e.target.value })} />
        </div>

        {/* Slug */}
        <div>
          <label className={lbl}>Slug (auto si vide)</label>
          <input className={inp} value={f.slug} onChange={e => setF({ ...f, slug: e.target.value })} />
        </div>

        {/* Genre */}
        <div>
          <label className={lbl}>Genre *</label>
          <select className={inp} value={f.genre} onChange={e => setF({ ...f, genre: e.target.value as any })}>
            <option value="femme">Femme</option>
            <option value="homme">Homme</option>
            <option value="unisexe">Unisexe</option>
          </select>
        </div>

        {/* Catégorie (Parent) */}
        <div>
          <label className={lbl}>Catégorie (Parent) *</label>
          <select 
            className={inp} 
            value={f.categorie} 
            onChange={e => setF({ ...f, categorie: e.target.value, sous_categorie: '' })} // Reset sous-catégorie si parent change
          >
            <option value="">-- Choisir --</option>
            <option value="vetement">Vêtement</option>
            <option value="chaussure">Chaussure</option>
            <option value="sac">Sac</option>
            <option value="accessoire">Accessoire</option>
            <option value="beaute">Beauté</option>
          </select>
        </div>

        {/* Sous-catégorie (Enfant) */}
        <div>
          <label className={lbl}>Sous-catégorie</label>
          <select 
            className={inp} 
            value={f.sous_categorie} 
            onChange={e => setF({ ...f, sous_categorie: e.target.value })}
            disabled={!f.categorie}
          >
            <option value="">-- Choisir --</option>
            {optionsSousCat.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>

        {/* Prix */}
        <div>
          <label className={lbl}>Prix Maroc (DH) *</label>
          <input type="number" className={inp} value={f.prix_ma} onChange={e => setF({ ...f, prix_ma: Number(e.target.value) })} />
        </div>
        <div>
          <label className={lbl}>Prix Sénégal (FCFA) *</label>
          <input type="number" className={inp} value={f.prix_sn} onChange={e => setF({ ...f, prix_sn: Number(e.target.value) })} />
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <label className={lbl}>Description</label>
          <textarea rows={3} className={inp} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
        </div>

        {/* Photo */}
        <div className="sm:col-span-2">
          <label className={lbl}>Photo du produit</label>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const formData = new FormData()
              formData.append('file', file)
              const res = await fetch('/api/admin/upload-produit', { method: 'POST', body: formData })
              const data = await res.json()
              if (!res.ok) { alert(`Erreur upload : ${data.error}`); return }
              setF({ ...f, photos: data.url })
            }}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
          {f.photos && (
            <div className="mt-2">
              <img src={f.photos} alt="Aperçu" className="w-32 h-32 object-cover rounded-lg border border-gray-200" />
              <p className="text-xs text-gray-500 mt-1">Image uploadée ✅</p>
            </div>
          )}
        </div>

        {/* Disponibilité */}
        <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
          <input type="checkbox" checked={f.est_disponible} onChange={e => setF({ ...f, est_disponible: e.target.checked })} />
          Disponible à la vente
        </label>
      </div>

      {/* Boutons */}
      <div className="flex gap-2 mt-6">
        <button onClick={submit} disabled={loading}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-lg transition disabled:opacity-50">
          {loading ? <Loader2 size={16} className="animate-spin mx-auto" /> : (edition ? 'Enregistrer' : 'Créer')}
        </button>
        <button onClick={() => router.push('/dashboard/produits')} disabled={loading}
          className="px-4 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition">Annuler</button>
      </div>
    </div>
  )
}