import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

const ROLES_AUTORISES = ['SUPER_ADMIN', 'GESTIONNAIRE']
// 🔒 Whitelist : seuls ces champs sont modifiables via PATCH/POST
const CHAMPS_AUTORISES = [
  'nom', 'slug', 'categorie', 'sous_categorie', 'genre', 'prix_ma', 'prix_sn',
  'description', 'photos', 'est_disponible', 'depart_prochain',
]

async function guard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ error: 'Non authentifié' }, { status: 401 }) }
  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('admin_profiles').select('role, actif, nom').eq('id', user.id).single()
  if (!profile || !profile.actif)
    return { error: NextResponse.json({ error: 'Profil invalide' }, { status: 403 }) }
  if (!ROLES_AUTORISES.includes(profile.role))
    return { error: NextResponse.json({ error: 'Rôle insuffisant' }, { status: 403 }) }
  return { admin, profile, user }
}

// 🔒 Validation + assainissement des champs (anti-NaN, anti-DoS, anti-type)
function sanitize(body: any): Record<string, any> {
  const out: Record<string, any> = {}

  if (body.nom != null) {
    const nom = String(body.nom).trim()
    if (nom.length < 2 || nom.length > 120)
      throw new Error('nom invalide (2-120 caractères)')
    out.nom = nom
  }
  if (body.categorie != null) {
    const cat = String(body.categorie).trim()
    if (cat.length < 2 || cat.length > 60)
      throw new Error('categorie invalide (2-60 caractères)')
    out.categorie = cat
  }

  if (body.sous_categorie != null) {
    const sc = body.sous_categorie === null ? null : String(body.sous_categorie).trim().toLowerCase()
    if (sc !== null && (sc.length < 2 || sc.length > 60))
      throw new Error('sous_categorie invalide (2-60 caractères)')
    out.sous_categorie = sc
  }
    if (body.genre != null) {
    const genre = String(body.genre).trim().toLowerCase()
    if (!['femme', 'homme', 'unisexe'].includes(genre))
      throw new Error('genre invalide (femme/homme/unisexe)')
    out.genre = genre
  }
  if (body.prix_ma != null) {
    const p = Number(body.prix_ma)
    if (!Number.isFinite(p) || p <= 0 || p > 10_000_000)
      throw new Error('prix_ma invalide (nombre > 0)')
    out.prix_ma = p
  }
  if (body.prix_sn != null) {
    const p = Number(body.prix_sn)
    if (!Number.isFinite(p) || p <= 0 || p > 100_000_000)
      throw new Error('prix_sn invalide (nombre > 0)')
    out.prix_sn = p
  }
  if (body.description != null) {
    out.description = String(body.description).slice(0, 2000) // 🔒 anti-DoS
  }
    if (body.photos != null) {
    if (!Array.isArray(body.photos))
      throw new Error('photos doit être un tableau')
    out.photos = body.photos
      .filter((x: any) =>
        typeof x === 'string' &&
        x.length > 10 &&                    // 🔒 URL trop courte = invalide
        x.length < 500 &&                   // 🔒 anti DoS
        !x.includes('..') &&                // 🔒 anti path-traversal
        (x.startsWith('http') || x.startsWith('/')) // ✅ http OU relatif
      )
      .slice(0, 10)
  }
  if (body.est_disponible != null) {
    out.est_disponible = Boolean(body.est_disponible)
  }
  if (body.depart_prochain != null) {
    out.depart_prochain = body.depart_prochain
  }

  // 🔒 Filtrer par whitelist (bloque id, supprime_le, created_at, etc.)
  return Object.fromEntries(
    Object.entries(out).filter(([k]) => CHAMPS_AUTORISES.includes(k))
  )
}

// Génère un slug unique (normalisé + suffixe si collision)
async function slugUnique(admin: any, nom: string, slugSaisi?: string): Promise<string> {
  const normalize = (s: string) => s
    .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  let slug = slugSaisi ? normalize(slugSaisi) : normalize(nom)
  if (!slug) slug = `produit-${Date.now()}`
  const { data: existing } = await admin
    .from('produits').select('slug').eq('slug', slug).maybeSingle()
  if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`
  return slug
}

// CREATE
export async function POST(request: NextRequest) {
  const g = await guard()
  if (g.error) return g.error
  try {
            const body = await request.json()
    const clean = sanitize(body)

    if (!clean.nom || !clean.categorie || clean.prix_ma == null || clean.prix_sn == null)
      return NextResponse.json({ error: 'nom, categorie, prix_ma, prix_sn requis' }, { status: 400 })

    clean.slug = await slugUnique(g.admin, clean.nom, body.slug)

    const { data, error } = await g.admin.from('produits').insert(clean).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, produit: data })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur serveur'
    // Erreurs de validation = 400 (client), autres = 500 (serveur)
    const status = msg.includes('invalide') || msg.includes('doit être') ? 400 : 500
    console.error('[PRODUIT POST]', msg)
    return NextResponse.json({ error: msg }, { status })
  }
}

// UPDATE — 🔒 whitelist obligatoire (bloque supprime_le, id, etc.)
export async function PATCH(request: NextRequest) {
  const g = await guard()
  if (g.error) return g.error
  try {
    const body = await request.json()
    const { id } = body
    if (!id) return NextResponse.json({ error: 'id requis' }, { status: 400 })

    const clean = sanitize(body)
    if (Object.keys(clean).length === 0)
      return NextResponse.json({ error: 'aucun champ modifiable fourni' }, { status: 400 })

    // Si on change le slug → normaliser + unicité (hors soi-même)
    if (body.slug) {
      clean.slug = await slugUnique(g.admin, clean.nom || body.nom || '', body.slug)
      const { data: existing } = await g.admin
        .from('produits').select('id').eq('slug', clean.slug).neq('id', id).maybeSingle()
      if (existing) clean.slug = `${clean.slug}-${Date.now().toString().slice(-4)}`
    }

    const { data, error } = await g.admin.from('produits').update(clean).eq('id', id).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, produit: data })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur serveur'
    const status = msg.includes('invalide') || msg.includes('doit être') ? 400 : 500
    console.error('[PRODUIT PATCH]', msg)
    return NextResponse.json({ error: msg }, { status })
  }
}

// SOFT DELETE — 🔒 SUPER_ADMIN seul (cohérent avec commandes)
export async function DELETE(request: NextRequest) {
  const g = await guard()
  if (g.error) return g.error
  try {
    if (g.profile.role !== 'SUPER_ADMIN')
      return NextResponse.json({ error: 'Suppression réservée au SUPER_ADMIN' }, { status: 403 })

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id requis' }, { status: 400 })

    const { error } = await g.admin.from('produits').update({
      supprime_le: new Date().toISOString(),
      supprime_par: g.profile!.nom || g.user!.email || 'admin',
    }).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PRODUIT DELETE]', err instanceof Error ? err.message : 'Inconnue')
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}