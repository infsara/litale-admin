'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, LayoutDashboard, ShoppingCart, CreditCard, Package,
  Layers, Truck, Users, BarChart3, Settings, Shield } from 'lucide-react'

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

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Fermer le drawer au changement de page
  useEffect(() => { setOpen(false) }, [pathname])

  // Bloquer le scroll du body quand le drawer est ouvert
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : 'auto'
    return () => { document.body.style.overflow = 'auto' }
  }, [open])

  // Fermer avec Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      {/* Bouton burger — visible UNIQUEMENT sur mobile */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-40 p-2.5 bg-indigo-950 text-white rounded-lg shadow-lg"
        aria-label="Ouvrir le menu"
      >
        <Menu size={22} />
      </button>

      {/* Overlay sombre */}
      {open && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-50"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer latéral */}
      <aside
        className={`md:hidden fixed top-0 left-0 h-full w-72 bg-indigo-950 text-white z-50 transform transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-indigo-800">
          <div>
            <h1 className="text-lg font-bold">LITALE Fashion</h1>
            <p className="text-indigo-300 text-xs">Back-office</p>
          </div>
          <button onClick={() => setOpen(false)} className="p-2 hover:bg-indigo-900 rounded-lg" aria-label="Fermer">
            <X size={20} />
          </button>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100%-80px)]">
          {menuItems.map(item => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-indigo-900'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </aside>
    </>
  )
}