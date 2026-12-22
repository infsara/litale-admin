import { requireAuth } from '@/lib/auth'
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const { profile } = await requireAuth()
  
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Bienvenue {profile.nom} 👋</h1>
      <p className="text-gray-600">Rôle : {profile.role}</p>
    </div>
  )
}