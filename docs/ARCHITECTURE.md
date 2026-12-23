\# LITALE Fashion — Architecture Technique



\## 🏗️ Vue d'ensemble



\*\*Stack :\*\* Next.js 16 (Turbopack) + Supabase (PostgreSQL/Storage/Auth) + Vercel Edge



\*\*Architecture :\*\* 2 apps séparées

\- `rahmashop/` → Front public (rahmashop.vercel.app)

\- `litale-admin/` → Back-office admin (localhost:3001 en dev)



\*\*Base de données partagée :\*\* Supabase `krwmffxmmgmqtdmnbwjq`

\- Front → client `anon` (RLS actif)

\- Admin → client `service\_role` (RLS bypassé, serveur uniquement)



\---



\## 🔐 Sécurité



\### Authentification

\- \*\*Supabase Auth\*\* (pas de table `admin\_users` custom)

\- MFA activé pour les admins

\- Middleware protège toutes les routes admin



\### Rôles (table `admin\_profiles`)

| Rôle | Permissions |

|---|---|

| `SUPER\_ADMIN` | Tout accès |

| `GESTIONNAIRE` | Commandes, paiements, expéditions |

| `RESPONSABLE\_STOCK` | Produits, stock, expéditions |

| `COMPTABLE` | Lecture seule (commandes, paiements, stats) |



\### Clés Supabase

\- `NEXT\_PUBLIC\_SUPABASE\_URL` + `NEXT\_PUBLIC\_SUPABASE\_ANON\_KEY` → publiques

\- `SUPABASE\_SERVICE\_ROLE\_KEY` → \*\*serveur uniquement\*\*, jamais dans le navigateur

\- `.env.local` dans `.gitignore` ✅



\### Audit sécurité (3 checks avant chaque push)

```bash

type .gitignore | findstr .env

findstr /s /i "SUPABASE\_SERVICE\_ROLE\_KEY" \*.ts \*.tsx

findstr /s /i "createAdminClient" \*.ts \*.tsx

🗄️ Schéma de données
Tables principales
produits + variantes_produit (taille × couleur × stock)
commandes (3 statuts indépendants : commande/paiement/livraison)
commande_historique (traçabilité des changements)
expeditions + expedition_commandes + evenements_expedition
videos (YouTube ou Storage)
admin_profiles (liée à auth.users)
Cycles de vie indépendants
Commande : en_attente → confirmée → préparée → terminée
Paiement : en_attente → à_vérifier → confirmé
Livraison : non_préparée → prête → expédiée → livrée
🚀 Optimisations front (P0)
ISR (revalidate = 60) sur toutes les pages
next/image avec unoptimized en dev (latence PC→Washington)
Vercel Analytics activé
📋 Roadmap
Phase
Contenu
Statut
P0
Migration DB (7 tables + 3 statuts)
✅
P1
Setup admin (auth, middleware, layout, rôles)
✅
P2
Dashboard KPI (4 cartes + graphs)
⬜
P3
Gestion commandes
⬜
P4
Gestion produits + variantes
⬜
P5
Paiements (validation captures)
⬜
P6
Expéditions (lots groupés)
⬜
P7
Vidéos
⬜
P8
Clients + Stats + Paramètres
⬜
🧠 Leçons apprises
RLS récursive (bug critique)
Symptôme : SELECT * FROM admin_profiles dans SQL Editor → ligne visible. Mais requireAuth() → 0 ligne → redirection login.
Cause : Policy FOR SELECT USING (EXISTS (SELECT 1 FROM admin_profiles WHERE id = auth.uid())) → boucle infinie (la table se lit elle-même avec RLS actif).
Fix : requireAuth() lit admin_profiles via service_role (bypass RLS), pas via le client anon.
Next.js 16 + cacheComponents
Symptôme : export const dynamic = 'force-dynamic' → erreur "not compatible with cacheComponents".
Fix : next.config.ts → cacheComponents: false pour l'admin (pages dynamiques).
Middleware déprécié
Warning : "The middleware file convention is deprecated. Please use proxy instead."
Action : À migrer plus tard avec npx @next/codemod@canary middleware-to-proxy .

📦 Commandes utiles
# Dev front
cd rahmashop && npm run dev

# Dev admin
cd litale-admin && npm run dev -- --port 3001

# Audit sécurité
type .gitignore | findstr .env
findstr /s /i "SUPABASE_SERVICE_ROLE_KEY" *.ts *.tsx
findstr /s /i "createAdminClient" *.ts *.tsx

# Deploy
vercel --prod


Leçon CTO — La documentation = ton assurance vie
DÉTENTION : Un projet sans documentation = un projet mort dans 6 mois. Toi-même tu oublieras pourquoi tu as choisi service_role au lieu d'une table custom. ARCHITECTURE.md capture les décisions, pas juste le code. C'est ce qui distingue un projet pro d'un projet jetable.
PRÉVENTION : Règle adoptée → chaque session = 1 commit + 1 mise à jour doc. Le commit sauvegarde le code, la doc sauvegarde le contexte. Les deux sont indissociables.

