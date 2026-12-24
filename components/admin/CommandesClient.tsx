'use client'
import { useState, useMemo } from 'react'
import { Search, X } from 'lucide-react'
import OrderCard from './OrderCard'

type Commande = {
  numero: string
  total: number
  devise: string
  statut_commande: string
  statut_paiement: string
  statut_livraison: string
  moyen_paiement: string
  mode_livraison: string
  capture_path: string | null
  capture_url: string | null
  created_at: string
  adresse: any
  lignes: any[]
}

type Props = { commandes: Commande[] }

export default function CommandesClient({ commandes }: Props) {
  const [q, setQ] = useState('')
  const [pays, setPays] = useState<string>('')
  const [paiement, setPaiement] = useState<string>('')

  const filtres = useMemo(() => {
    const query = q.trim().toLowerCase()
    return commandes.filter(c => {
      // Recherche texte : numéro, nom, téléphone
      if (query) {
        const hay = [
          c.numero,
          c.adresse?.nom_complet,
          c.adresse?.telephone,
        ].filter(Boolean).join(' ').toLowerCase()
        if (!hay.includes(query)) return false
      }
      // Filtre pays
      if (pays && c.adresse?.pays !== pays) return false
      // Filtre statut paiement
      if (paiement && c.statut_paiement !== paiement) return false
      return true
    })
  }, [commandes, q, pays, paiement])

  const aVerifier = commandes.filter(c =>
    c.statut_paiement === 'en_attente' || c.statut_paiement === 'a_verifier'
  ).length

  const reset = () => { setQ(''); setPays(''); setPaiement('') }
  const actif = q || pays || paiement

  return (
    <div className="space-y-4">
      {/* En-tête + compteur */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Commandes</h1>
          <p className="text-sm text-gray-500">
            {filtres.length} affichée{filtres.length > 1 ? 's' : ''} / {commandes.length} total
            {aVerifier > 0 && (
              <span className="ml-2 text-amber-600 font-semibold">
                · {aVerifier} à vérifier
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Barre de recherche */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Rechercher : numéro, client, téléphone…"
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-10 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        {q && (
          <button
            onClick={() => setQ('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Effacer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filtres en chips (scrollables sur mobile) */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {/* Pays */}
        <Chip active={pays === ''} onClick={() => setPays('')} label="Tous pays" />
        <Chip active={pays === 'MA'} onClick={() => setPays('MA')} label="🇲🇦 Maroc" />
        <Chip active={pays === 'SN'} onClick={() => setPays('SN')} label="🇸🇳 Sénégal" />

        <div className="w-px bg-gray-200 mx-1 shrink-0" />

        {/* Statut paiement */}
        <Chip active={paiement === ''} onClick={() => setPaiement('')} label="Tous statuts" />
        <Chip active={paiement === 'en_attente'} onClick={() => setPaiement('en_attente')} label="En attente" tone="amber" />
        <Chip active={paiement === 'a_verifier'} onClick={() => setPaiement('a_verifier')} label="À vérifier" tone="amber" />
        <Chip active={paiement === 'confirme'} onClick={() => setPaiement('confirme')} label="Confirmé" tone="emerald" />
        <Chip active={paiement === 'rejete'} onClick={() => setPaiement('rejete')} label="Rejeté" tone="red" />
      </div>

      {/* Reset */}
      {actif && (
        <button
          onClick={reset}
          className="text-sm text-indigo-600 hover:underline inline-flex items-center gap-1"
        >
          <X size={14} /> Réinitialiser les filtres
        </button>
      )}

      {/* Liste */}
      {filtres.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
          <p className="text-gray-400">Aucune commande ne correspond.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtres.map(c => (
            <OrderCard key={c.numero} commande={c} />
          ))}
        </div>
      )}
    </div>
  )
}

function Chip({
  active, onClick, label, tone,
}: { active: boolean; onClick: () => void; label: string; tone?: string }) {
  const toneMap: Record<string, string> = {
    amber: active ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700 hover:bg-amber-100',
    emerald: active ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    red: active ? 'bg-red-500 text-white' : 'bg-red-50 text-red-700 hover:bg-red-100',
  }
  const cls = tone && active
    ? toneMap[tone]
    : tone
      ? toneMap[tone]
      : active
        ? 'bg-indigo-600 text-white'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'

  return (
    <button
      onClick={onClick}
      className={`shrink-0 text-sm font-medium px-3 py-1.5 rounded-full transition ${cls}`}
    >
      {label}
    </button>
  )
}