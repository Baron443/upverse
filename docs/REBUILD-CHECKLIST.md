# UPVERSE — Reconstruction propre

## Base de départ
- Dépôt : Baron443/upverse
- Branche de départ : main
- Branche neuve : migration/nextjs-clean-rebuild
- Ancienne PR #13 fermée sans fusion.
- Le site GitHub Pages historique n'est pas modifié par cette branche.

## Architecture
- Next.js 16.1 / React 19.2 / TypeScript strict.
- Supabase SSR via @supabase/ssr.
- Google + Facebook OAuth.
- OTP e-mail et SMS.
- Profil : pseudo unique obligatoire, nom affiché et avatar facultatifs.
- Bucket existant : avatars, public, 2 Mo, JPEG/PNG/WebP.
- Les pseudos sont définitifs après création : ne pas proposer de modification.
- Admin protégé par la fonction Supabase is_staff().
- Pages publiques : accueil, Explorer, vision, thèmes et pages légales.
- Pages privées : /app, /profile, /admin.
- Lecture vocale native via SpeechSynthesis.

## Schéma Supabase existant (ne pas recréer)
Tables publiques déjà présentes : profiles, user_roles, categories, contents, content_translations, quizzes, quiz_translations, quiz_questions, quiz_question_translations, quiz_options, quiz_option_translations, quiz_attempts, favorites, challenges, challenge_translations, user_challenges, learning_paths, learning_path_translations, lessons, lesson_translations, lesson_progress, community_posts, moderation_reports, account_deletion_requests.
Fonctions existantes : handle_new_user(), has_role(), is_staff(), username_available(candidate text).
Ne pas relancer les anciennes migrations SQL ni supprimer les objets existants.
RLS activé sur les tables contrôlées. Bucket avatars existant.

## Configuration locale
Copier .env.example vers .env.local :
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- NEXT_PUBLIC_SITE_URL

Aucune clé service_role dans le navigateur, le dépôt, les variables NEXT_PUBLIC ou les logs.

## À configurer avant déploiement
1. Supabase Auth > URL Configuration : URL de production et redirect URLs.
2. Supabase Auth > Providers : Google et Facebook ; e-mail OTP ; fournisseur SMS et budget SMS.
3. Google Cloud / Meta : redirect URI Supabase exact.
4. Hébergeur : variables d'environnement de production.
5. Tests de bout en bout : inscription, connexion, callback OAuth, pseudo, upload avatar, profil, RLS, demande de suppression.
6. Pages légales : relecture juridique avant ouverture au public.
7. Déploiement distinct de GitHub Pages ; ne pas fusionner avant que CI et tests manuels soient verts.

## Contrat de suppression
La table account_deletion_requests enregistre les demandes. Elle ne supprime pas elle-même auth.users ni les fichiers Storage. Une procédure serveur/admin dédiée et une confirmation de suppression doivent être mises en place avant de promettre une suppression automatique.
