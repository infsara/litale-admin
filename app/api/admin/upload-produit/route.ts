import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const admin = createAdminClient()
    const { data: profile } = await admin
      .from('admin_profiles')
      .select('role, actif')
      .eq('id', user.id)
      .single()

    if (!profile || !profile.actif)
      return NextResponse.json({ error: 'Profil invalide' }, { status: 403 })

    const formData = await request.formData()
    const file = formData.get('file') as File
    if (!file) return NextResponse.json({ error: 'Fichier requis' }, { status: 400 })

    // Nom unique : timestamp + nom original
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-').toLowerCase()}`
    const filePath = `produits/${fileName}`

    const { data, error } = await admin.storage
      .from('produits')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.error('[UPLOAD FAIL]', error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // URL publique (bucket public)
    const { data: { publicUrl } } = admin.storage
      .from('produits')
      .getPublicUrl(filePath)

    return NextResponse.json({ success: true, url: publicUrl })
  } catch (err) {
    console.error('[ERREUR] Upload produit:', err instanceof Error ? err.message : 'Inconnue')
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}