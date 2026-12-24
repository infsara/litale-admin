import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

const ROLES_AUTORISES = ['SUPER_ADMIN', 'GESTIONNAIRE']

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const admin = createAdminClient()
    const { data: profile } = await admin
      .from('admin_profiles')
      .select('role, actif, nom')
      .eq('id', user.id)
      .single()

    if (!profile || !profile.actif)
      return NextResponse.json({ error: 'Profil invalide' }, { status: 403 })
    if (!ROLES_AUTORISES.includes(profile.role))
      return NextResponse.json({ error: 'Rôle insuffisant' }, { status: 403 })

    const { commandeId, action, motif } = await request.json()
    if (!commandeId || !['confirme', 'rejete', 'expediee'].includes(action))
      return NextResponse.json({ error: 'commandeId + action requis' }, { status: 400 })

    const { data: commande, error } = await admin
      .from('commandes')
      .select('*')
      .eq('numero', commandeId)
      .single()
    if (error || !commande)
      return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })

    if (action !== 'expediee' && (commande.statut_paiement === 'confirme' || commande.statut_paiement === 'rejete'))
      return NextResponse.json({ error: 'Paiement déjà traité' }, { status: 400 })

    const update: any = {}
    if (action === 'confirme') {
      update.statut_paiement = 'confirme'
      update.statut_commande = 'confirmee'
      update.statut_livraison = 'a_preparer'
      update.paiement_valide_le = new Date().toISOString()
      update.paiement_valide_par = profile.nom || user.email || 'admin'
    } else if (action === 'rejete') {
      update.statut_paiement = 'rejete'
      update.statut_commande = 'annulee'
      update.statut_livraison = 'annulee'
      update.motif_annulation = motif || 'Paiement rejeté'
      update.annulee_le = new Date().toISOString()
      update.annulee_par = profile.nom || user.email || 'admin'
    } else if (action === 'expediee') {
      update.statut_livraison = 'expediee'
    }

    // Définir l'admin courant pour le trigger historique
   // Définir l'admin courant pour le trigger historique
// Contexte + mutation dans la MÊME transaction (le trigger voit l'admin)
const { error: updateError } = await admin.rpc('fn_update_commande', {
  p_numero: commandeId,
  p_admin:  profile.nom || user.email || 'admin',
  p_data:   update,
})

if (updateError) {
  console.error('[UPDATE FAIL]', updateError.message)
  return NextResponse.json({ error: updateError.message }, { status: 500 })
}

    if (action === 'rejete') {
      for (const ligne of commande.lignes ?? []) {
        if (ligne.variante_id && ligne.quantite) {
          await admin.rpc('increment_stock', {
            p_variante_id: ligne.variante_id,
            p_quantite: ligne.quantite,
          })
        }
      }
    }

    console.log('[ADMIN COMMANDE]', { commandeId, action, par: profile.nom })

    return NextResponse.json({ success: true, commandeId, action })
  } catch (err) {
    console.error('[ERREUR] Route admin/commandes:', err instanceof Error ? err.message : 'Inconnue')
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}