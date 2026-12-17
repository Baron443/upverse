# UPVERSE — Migration Next.js et refonte de l'authentification

Version : 1.0  
Branche : `migration/nextjs-auth-profile`  
Base conservée : Supabase UPVERSE existant

## Objectif

Migrer progressivement l'application UPVERSE de fichiers HTML/CSS/JavaScript natifs vers Next.js App Router, sans supprimer les comptes ni recréer le projet Supabase.

Le site historique reste intact sur la branche `main) tant que la nouvelle application n'a pas passé les tests et que son hébergement n'est pas prêt.

## Ce qui est déjà présent dans cette branche

- Next.js App Router, TypeScript et React.
- Clients Supabase navigateur/serveur avec `@supabase/ssr`.
- Proxy Next.js 16 pour rafraîchir les sessions cookie et vérifier les claims.
- Routes Next.js : accueil, authentification, callback OAuth, finalisation de profil, espace membre, Explorer, thèmes, vision et profil.
- Reprise des illustrations SVG de catégories dans `public/assets/themes`.
- Styles UPVERSE transférés dans `app/globals.css`.
- Sitemap dynamique, robots.txt et pages légales publiques (confidentialité, conditions, suppression des données).
- Configuration Netlify pour le déploiement Next.js.
- CI de compilation sur Pull Request.

## Authentification prévue

### E-mail
Connexion et création de compte par code OTP. Supabase Auth doit être configuré pour envoyer le code numérique dans son modèle d'e-mail. Le modèle doit afficher `{{ .Token }}` et non uniquement `{{ .ConfirmationURL }}`. Les tests réels sont bloqués tant que le modèle, SMTP et les limites d'envoi ne sont pas validés.

### Téléphone
OTP SMS par Supabase Auth. Un fournisseur SMS compatible (par exemple Twilio ou Vonage) et un numéro expéditeur doivent être configurés. Les coûts SMS et la délivrabilité au Congo doivent être testés avant d'activer ce canal en production.

### Google et Facebook (Apple reporté)
OAuth valide directement l'identité auprès du fournisseur. Les métadonnées disponibles (nom, photo, adresse e-mail) sont récupérées et utilisées pour préremplir le profil, sans écraser un profil déjà personnalisé.

Limites importantes :
- Google transmet normalement nom et photo si les scopes `openid`, `userinfo.email` et `userinfo.profile` sont configurés.
- Facebook ne transmet que les champs autorisés par l'application Meta et le consentement.
- Apple n'est pas proposé dans l'interface de connexion ni d'inscription pour cette version. Son intégration est reportée à une phase ultérieure.
- Le fournisseur OAuth vérifie déjà que la personne contrôle le compte social. Envoyer un OTP supplémentaire au même e-mail ne constitue pas un second facteur indépendant. Pour un vrai MFA après OAuth, utiliser un facteur distinct, tel qu'une application TOTP ou un numéro de téléphone vérifié. Supabase Auth prend en charge TOTP et Phone MFA ; l'e-mail n'est pas un facteur MFA natif.

### Pseudo
- Le pseudo est saisi à la première connexion.
- La contrainte et l'index unique insensibles à la casse existent déjà dans PostgreSQL.
- La fonction `username_available` existe déjà.
- Un trigger existant rend le pseudo immuable après attribution.
- Aucune migration de pseudo n'est requise.

### Photo de profil
- Le bucket Supabase `avatars` existe déjà, public, limite 2 Mo, JPEG/PNG/WebP.
- L'interface propose caméra et galerie.
- Les fichiers sont stockés sous un chemin propre à l'UUID utilisateur.
- Les policies Storage existantes limitent les écritures au propriétaire.

## Variables d'environnement

Créer `.env.local` en local, puis configurer les mêmes variables dans Netlify :

```env
NEXT_PUBLIC_SUPABASE_URL=https://dzcuxhvlhnoejvwuoeos.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

La clé publishable peut être publique et doit être protégée par RLS. Ne jamais exposer de clé Supabase secret/service_role, de mot de passe OAuth ou de clé API OpenAI dans le frontend.

## Configuration Supabase Auth à valider

Dans Authentication :
1. Vérifier Confirm email et le modèle e-mail OTP contenant `{{ .Token }}`.
2. Configurer un SMTP de production pour délivrer les codes de façon fiable et avec une identité de domaine reconnue.
3. Configurer Google et Facebook dans les fournisseurs OAuth, avec les identifiants et secrets officiels. Apple reste désactivé jusqu'à décision de réintégration.
4. Configurer le fournisseur SMS et tester les numéros congolais au format E.164.
5. Mettre à jour Site URL et Redirect URLs après choix du domaine final :
   - `http://localhost:3000/auth/callback`
   - URL Netlify de production + `/auth/callback`
   - domaine personnalisé + `/auth/callback`
6. Ne pas désactiver la validation des e-mails ni les protections anti-abus pour contourner les limites.

## Hébergement et domaine

Netlify Free est candidat de lancement : il prend en charge Next.js App Router/SSR et autorise les projets commerciaux dans les limites de 300 crédits mensuels. Le plan gratuit possède une limite dure ; il faut surveiller les crédits. Un domaine personnalisé n'est pas gratuit : l'achat et le renouvellement sont séparés de l'hébergement.

Vercel Hobby est gratuit mais réservé à l'usage personnel/non commercial ; il n'est donc pas retenu comme hébergeur de production pour un UPVERSE destiné à devenir un produit commercial.

Le domaine doit être acheté et vérifié avant de configurer l'URL de production. Préférer `.com` si `upverse.com` est disponible ; le TLD `.cg` est nettement plus cher chez le registrar consulté.

## SEO

- Conserver la vérification Google Search Console existante dans les métadonnées.
- Vérifier aussi la nouvelle propriété de domaine après achat du domaine.
- Sitemap : `/sitemap.xml`.
- Robots : `/robots.txt`.
- Pages publiques indexables : accueil, Explorer, thèmes et vision.
- Pages privées ou d'authentification : `noindex` et exclues du sitemap.
- Déclarer le sitemap dans Google Search Console après déploiement.
- L'indexation et l'affichage sur le mot-clé « UPVERSE » ne sont jamais garantis ni immédiats.

## Déploiement sans interruption

1. Développer et tester sur cette branche.
2. Vérifier la CI et les flux d'authentification.
3. Déployer un aperçu Netlify privé.
4. Configurer les URL OAuth, e-mail, SMTP et SMS de l'environnement d'aperçu.
5. Effectuer les tests de bout en bout avec des comptes de test.
6. Fusionner seulement après validation.
7. Connecter le domaine personnalisé et mettre à jour Supabase Auth.
8. Basculer le trafic vers Netlify.
9. Conserver le site GitHub Pages comme retour arrière pendant la période de stabilisation.
10. Désactiver GitHub Pages seulement après validation du nouveau site.

## Points non finalisés

- Le fournisseur Google doit être vérifié dans Supabase.
- Les pages publiques `/privacy`, `/terms` et `/data-deletion` sont intégrées à la migration.
- Facebook nécessite sa propre application Meta et ses identifiants.
- Apple est reporté : aucun bouton Apple n'est affiché dans l'inscription ou la reconnexion.
- Le fournisseur SMS et SMTP doivent être configurés.
- Les tests réels de connexion et le build CI doivent passer.
- Les pages de contenu doivent être comparées visuellement au site actuel avant la bascule.
- La disponibilité du domaine `upverse.com` n'a pas été vérifiée.
