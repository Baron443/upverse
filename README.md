# UlimVerse

**Entertain · Learn · Evolve**

Plateforme de découverte, de divertissement, de culture et d’apprentissage avec espace membre, préférences, suivi d’activité et recommandations personnalisées.

## Développement

- Node.js 22+
- `npm install`
- `npm run dev`

## Vérifications

- `npm run typecheck`
- `npm run lint`
- `npm run build`

Configuration locale requise : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` et `NEXT_PUBLIC_SITE_URL`.

## Déploiement

La version Next.js nécessite un hébergement compatible avec le rendu serveur (SSR). GitHub Pages ne peut publier que la version HTML/CSS/JS statique du dépôt ; il ne fait pas tourner le serveur Next.js ni ses routes API. Configure `NEXT_PUBLIC_SITE_URL` avec l’URL publique réelle sur l’hébergement Next.js pour les métadonnées SEO.
