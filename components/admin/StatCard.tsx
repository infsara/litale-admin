import { LucideIcon } from 'lucide-react'

type Props = {
  titre: string
  valeur: string
  sous?: string
  delta?: string
  icone: LucideIcon
  couleur: 'rose' | 'emerald' | 'amber' | 'violet'
}

const styles = {
  rose: 'bg-rose-50 border-rose-100',
  emerald: 'bg-emerald-50 border-emerald-100',
  amber: 'bg-amber-50 border-amber-100',
  violet: 'bg-violet-50 border-violet-100',
}
const iconColor = {
  rose: 'text-rose-500',
  emerald: 'text-emerald-500',
  amber: 'text-amber-500',
  violet: 'text-violet-500',
}

export default function StatCard({ titre, valeur, sous, delta, icone: Icon, couleur }: Props) {
  return (
    <div className={`rounded-2xl border p-5 ${styles[couleur]}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">{titre}</span>
        <Icon size={22} className={iconColor[couleur]} />
      </div>
      <p className="mt-2 text-3xl font-bold text-gray-900">{valeur}</p>
      {sous && <p className="text-xs text-gray-500 mt-1">{sous}</p>}
      {delta && <p className="text-xs font-semibold text-emerald-600 mt-1">↗ {delta}</p>}
    </div>
  )
}