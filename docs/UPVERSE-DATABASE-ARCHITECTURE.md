# UPVERSE — Architecture de la base de données (proposition v0.1)

## Décision à valider

La recommandation technique est **Supabase + PostgreSQL** :
- PostgreSQL stocke les données relationnelles.
- Supabase Auth gère les comptes et les sessions.
- Row Level Security (RLS) contrôle l'accès aux lignes directement dans la base.
- Supabase Storage pourra héberger les images et médias.

Cette proposition ne crée pas encore de projet Supabase et n'active aucun service payant. Le fichier SQL associé est un brouillon à relire avant exécution.

## Pourquoi ne pas garder uniquement GitHub Pages ?

GitHub Pages sert des fichiers statiques. Il ne fournit pas de base de données applicative, d'authentification utilisateur ni d'API sécurisée. Le site actuel peut rester en ligne pendant la préparation du backend, mais les fonctionnalités partagées (comptes, favoris synchronisés, quiz enregistrés, communauté et administration) nécessitent un service serveur.

## Modèle fonctionnel

| Domaine | Données principales | Finalité |
|---|---|---|
| Identité | profiles, user_roles | Profils et rôles |
| Éditorial | categories, contents, content_translations | Articles et versions linguistiques |
| Quiz | quizzes, quiz_questions, quiz_options, quiz_attempts | Questions, réponses et résultats |
| Favoris | favorites | Contenus enregistrés par membre |
| Défis | challenges, user_challenges | Défis et participation |
| Apprentissage | learning_paths, lessons, lesson_progress | Parcours, leçons et progression |
| Communauté | community_posts, moderation_reports | Publications et signalements |

## Rôles envisagés

- **owner** : propriétaire, gestion complète et attribution des rôles.
- **admin** : gestion opérationnelle.
- **editor** : création et modification des contenus.
- **moderator** : traitement des signalements et modération.
- **translator** : gestion des traductions.
- **member** : fonctionnalités réservées aux membres.

Le principe du moindre privilège s'applique : chaque rôle reçoit uniquement les droits nécessaires.

## Cycle éditorial

`draft → review → approved → published → archived`

Un contenu ne devient public qu'après validation. Les traductions sont liées au contenu source et possèdent leur propre état de publication.

## Sécurité obligatoire avant mise en production

1. Activer RLS sur toutes les tables exposées.
2. Vérifier les autorisations côté serveur et dans PostgreSQL, jamais uniquement dans l'interface.
3. Ne jamais placer la clé `service_role`, un mot de passe ou un secret dans le code frontend ou GitHub.
4. Restreindre la création et l'attribution des rôles privilégiés au propriétaire.
5. Valider les entrées, limiter les abus et journaliser les actions administratives.
6. Prévoir sauvegardes, restauration et procédure de suppression des comptes.
7. Tester les politiques avec des comptes membre, éditeur, modérateur et propriétaire avant ouverture publique.

## Déploiement par étapes

1. Valider le fournisseur et le modèle de données.
2. Créer le projet Supabase et conserver les identifiants privés hors du dépôt.
3. Examiner puis exécuter la migration SQL dans un environnement de test.
4. Insérer les sept lois de la Snipling Mentality comme contenu éditorial versionnable.
5. Connecter le site à une API sécurisée ; conserver une version de secours tant que les tests ne sont pas concluants.
6. Développer l'authentification et le véritable tableau de bord d'administration.
7. Migrer ensuite quiz, défis, parcours, favoris et communauté.

## Limites actuelles

- Aucune base de données n'a encore été créée ou connectée.
- Aucun compte utilisateur ni rôle n'a été créé.
- Le SQL est un point de départ, pas une migration exécutée ni un audit de sécurité.
- Les contenus de démonstration du site ne doivent pas être considérés comme une base éditoriale définitive.
