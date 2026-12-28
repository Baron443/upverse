# Activer la connexion par téléphone (Supabase Auth)

Le parcours OTP téléphone est intégré aux deux frontends : saisie du numéro international, envoi du SMS, vérification du code à 6 chiffres, puis finalisation du profil/pseudo si nécessaire.

## Activation obligatoire côté Supabase

1. Ouvrir le projet UlimVerse dans Supabase Studio.
2. Aller dans **Authentication → Sign In / Providers** et activer **Phone**.
3. Configurer un fournisseur SMS pris en charge (Twilio, MessageBird, Vonage ou TextLocal) avec ses identifiants. L'activation seule ne délivre pas de SMS sans fournisseur.
4. Vérifier les modèles SMS, le pays de destination Congo (+242), les restrictions et le budget d'envoi.
5. Régler les limites de fréquence et activer CAPTCHA avant la mise en production pour limiter l'abus et les coûts.
6. Tester avec les numéros de test Supabase et codes fixes, puis réaliser un test réel contrôlé.

Documentation officielle : https://supabase.com/docs/guides/auth/phone-login

## Vérification

- Format téléphone côté UI : E.164, par exemple `+24206XXXXXXX` (remplacer les X par le vrai numéro).
- Code attendu : 6 chiffres.
- `signInWithOtp({ phone, options: { shouldCreateUser } })` puis `verifyOtp({ phone, token, type: 'sms' })`.
- Le trigger `on_auth_user_created` du projet appelle `handle_new_user()` et crée le profil et le rôle membre. Le pseudo reste à compléter dans l'écran de profil.

**Important :** le code applicatif et la contrainte SQL sont déployables depuis GitHub, mais le réglage Phone Auth et les secrets du fournisseur SMS sont des paramètres Auth privés dans Supabase Studio. Je ne peux pas les activer ni renseigner des identifiants SMS avec les outils de gestion de schéma disponibles ici. Le parcours restera en attente du fournisseur tant que ce réglage n'est pas fait.
