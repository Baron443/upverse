# UPVERSE — Next.js rebuild

Reconstruction propre de l'interface UPVERSE depuis la branche `main`.

## Stack
- Next.js 16 App Router
- React 19
- TypeScript strict
- Supabase Auth + PostgreSQL + Storage via `@supabase/ssr`

## Local setup
1. Installer Node.js 22 ou supérieur.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner l'URL Supabase et la clé publique (anon ou publishable).
4. Exécuter `npm install`.
5. Exécuter `npm run dev`.

## Checks
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Ne jamais placer la service-role key dans une variable `NEXT_PUBLIC_*` ou dans le navigateur.

## Routes
- `/` : page d'accueil publique
- `/explore` : univers éditoriaux
- `/topic/[slug]` : contenus publiés d'un univers
- `/auth` : Google, Facebook, OTP e-mail et OTP SMS
- `/app` : espace membre protégé
- `/profile` : profil privé
- `/admin` : tableau de bord réservé au personnel
- `/privacy`, `/terms`, `/data-deletion` : pages légales publiques

Apple Login est volontairement absent. Le site GitHub Pages actuel reste intact jusqu'à validation et déploiement séparé de cette migration.