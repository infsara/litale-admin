'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, XCircle, Truck, Loader2, Camera } from 'lucide-react'

type Adresse = {
  pays?: string
  ville?: string
  nom_complet?: string
  telephone?: string
}

type Ligne = {
  quantite?: number
  variante_id?: string
}

type Props = {
  commande: {
    numero: string
    total: number
    devise: string
    statut_commande: string
    statut_paiement: string
    statut_livraison: string
    moyen_paiement: string
    mode_livraison: string
    capture_path: string | null
    capture_url: string | null   // URL signée (1h) injectée côté serveur
    created_at: string
    adresse: Adresse
    lignes: Ligne[]
  }
}

const DRAPEAU: Record<string, string> = { MA: '🇲🇦', SN: '🇸🇳', FR: '🇫🇷' }

function badgeStatut(s: string) {
  const map: Record<string, string> = {
    en_attente: 'bg-amber-100 text-amber-700',
    nouvelle: 'bg-gray-100 text-gray-700',
    confirmee: 'bg-emerald-100 text-emerald-700',
    annulee: 'bg-red-100 text-red-700',
    a_verifier: 'bg-amber-100 text-amber-700',
    confirme: 'bg-emerald-100 text-emerald-700',
    rejete: 'bg-red-100 text-red-700',
    non_preparee: 'bg-gray-100 text-gray-700',
    a_preparer: 'bg-blue-100 text-blue-700',
    expediee: 'bg-violet-100 text-violet-700',
    livree: 'bg-emerald-100 text-emerald-700',
  }
  return map[s] || 'bg-gray-100 text-gray-700'
}

export default function OrderCard({ commande: c }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [rejetMode, setRejetMode] = useState(false)
  const [motif, setMotif] = useState('')

  const aVerifier = c.statut_paiement === 'en_attente' || c.statut_paiement === 'a_verifier'
  const nbArticles = (c.lignes ?? []).reduce((s, l) => s + (l.quantite ?? 1), 0)
  const date = new Date(c.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })

  const agir = async (action: 'confirme' | 'rejete' | 'expediee') => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commandeId: c.numero,
          action,
          motif: action === 'rejete' ? motif : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(`Erreur : ${data.error || "Échec de l'action"}`)
        return
      }
      setRejetMode(false)
      setMotif('')
      router.refresh()
    } catch {
      alert('Erreur réseau')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-semibold text-gray-900">{c.numero}</p>
          <p className="text-xs text-gray-500 mt-0.5">
            {DRAPEAU[c.adresse?.pays ?? ''] || '🏳️'} {c.adresse?.ville || '—'} · {date}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-900">
            {Number(c.total).toLocaleString('fr-FR')} {c.devise}
          </p>
          <p className="text-xs text-gray-500">{nbArticles} article{nbArticles > 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="mt-3 text-sm text-gray-700">
        <p className="font-medium">{c.adresse?.nom_complet || '—'}</p>
        <p className="text-gray-500">{c.adresse?.telephone || '—'}</p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className={`text-xs px-2 py-1 rounded-full ${badgeStatut(c.statut_paiement)}`}>
          Paiement : {c.statut_paiement}
        </span>
        <span className={`text-xs px-2 py-1 rounded-full ${badgeStatut(c.statut_livraison)}`}>
          Livraison : {c.statut_livraison}
        </span>
        <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">
          {c.moyen_paiement}
        </span>
      </div>

      {/* Preuve de paiement — URL signée (bucket privé), nouvel onglet sécurisé */}
      {c.capture_url && (
        <a
          href={c.capture_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Voir la preuve de paiement"
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 hover:underline"
        >
          <Camera size={14} />
          Voir la preuve de paiement
        </a>
      )}

      {aVerifier && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          {rejetMode ? (
            <div className="space-y-2">
              <input
                value={motif}
                onChange={e => setMotif(e.target.value)}
                placeholder="Motif du rejet…"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => agir('rejete')}
                  disabled={loading || !motif.trim()}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 rounded-lg transition disabled:opacity-50"
                >
                  {loading ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Confirmer le rejet'}
                </button>
                <button
                  onClick={() => { setRejetMode(false); setMotif('') }}
                  disabled={loading}
                  className="px-3 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => agir('confirme')}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
              >
                <CheckCircle size={16} /> Confirmer
              </button>
              <button
                onClick={() => setRejetMode(true)}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-1.5 bg-white border border-red-300 text-red-600 hover:bg-red-50 text-sm font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
              >
                <XCircle size={16} /> Rejeter
              </button>
            </div>
          )}
        </div>
      )}

      {c.statut_livraison === 'a_preparer' && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <button
            onClick={() => agir('expediee')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            <Truck size={16} /> Marquer expédiée
          </button>
        </div>
      )}
    </div>
  )
}