'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, ShoppingCart, CreditCard, Package,
  Layers, Truck, Users, BarChart3, Settings, Shield
} from 'lucide-react'

const menuItems = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/dashboard/commandes', label: 'Commandes', icon: ShoppingCart },
  { href: '/dashboard/paiements', label: 'Paiements', icon: CreditCard },
  { href: '/dashboard/produits', label: 'Produits', icon: Package },
  { href: '/dashboard/stock', label: 'Stock & Variantes', icon: Layers },
  { href: '/dashboard/expeditions', label: 'Expéditions', icon: Truck },
  { href: '/dashboard/clients', label: 'Clients', icon: Users },
  { href: '/dashboard/statistiques', label: 'Statistiques', icon: BarChart3 },
  { href: '/dashboard/parametres', label: 'Paramètres', icon: Settings },
  { href: '/dashboard/securite', label: 'Sécurité & Audit', icon: Shield },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-indigo-950 text-white min-h-screen p-4 hidden md:block">
      <div className="mb-8">
        <h1 className="text-xl font-bold">LITALE Fashion</h1>
        <p className="text-indigo-300 text-sm">Back-office</p>
      </div>

      <nav className="space-y-1">
        {menuItems.map(item => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-indigo-200 hover:bg-indigo-900'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="mt-8 p-4 bg-indigo-900 rounded-lg">
        <p className="text-sm font-semibold mb-2">Mode opérationnel</p>
        <div className="space-y-1 text-sm">
          <p className="flex items-center gap-2">🇲🇦 Maroc (Stock principal)</p>
          <p className="flex items-center gap-2">🇸🇳 Sénégal (Distribution)</p>
        </div>
      </div>
    </aside>
  )
}