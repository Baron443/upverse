# NALAK × UPVERSE — Cahier des charges d'intégration

Version : 1.0  
Date : 14 décembre 2026  
Statut : spécification fonctionnelle et technique de référence  
Dépôt : `Baron443/upverse`  
Branche documentaire : `docs/nalak-upverse-spec`

## 1. Décision produit

NALAK est la couche d'intelligence artificielle native d'UPVERSE. Ce n'est pas un site indépendant, un deuxième produit web ni un écosystème séparé.

- UPVERSE reste l'application, la marque, l'expérience utilisateur et le compte principal.
- NALAK fournit l'assistance conversationnelle, le raisonnement, la personnalisation et l'orchestration des outils/agents.
- Les utilisateurs conservent leur identité, leur profil et leur session UPVERSE.
- Les données et permissions UPVERSE restent la source d'autorité.

Signature de positionnement : **UPVERSE est l'univers ; NALAK en est l'intelligence.**

## 2. Décisions produit validées

1. Accès : deux interfaces complémentaires — un espace dédié NALAK et un assistant flottant dans UPVERSE.
2. Autonomie : agent avancé capable de planifier des missions et d'orchestrer plusieurs spécialistes, dans des limites explicites.
3. Modèle d'accès : freemium — accès gratuit limité, capacités avancées réservées à Premium.
4. NALAK est intégré au compte et à la navigation UPVERSE ; aucune deuxième inscription.
5. Le lancement est progressif : d'abord un assistant fiable connecté aux contenus UPVERSE, puis les outils et agents avancés.

## 3. État technique constaté au 14/12/2026

### Dépôt et frontend
- Dépôt GitHub : `Baron443/upverse`, branche de production `main`.
- Site publié via GitHub Pages : `https://baron443.github.io/upverse/`.
- Frontend actuel : HTML, CSS et JavaScript natifs, fichiers séparés ; ce n'est pas une application Next.js.
- Fichiers clés : `index.html`, `app.html`, `explore.html`, `topic.html`, `vision.html`, `profile.html`, `member.css`, `member.js`, `auth.js`, `supabase.js`.
- Le client Supabase est initialisé dans `supabase.js` avec une clé publishable côté navigateur. Cette clé est conçue pour être publique ; elle ne remplace jamais les politiques RLS.
- Les pages membres chargent les contenus publiés et catégories depuis Supabase. L'authentification est gérée par Supabase Auth.
- `member.js` contrôle actuellement la session sur les pages membres et redirige les visiteurs non connectés.
- Le dépôt contient des documents d'architecture et de cahier des charges UPVERSE dans `docs/`.

### Supabase
- Projet existant : `UPVERSE`.
- Project ref : `dzcuxhvlhnoejvwuoeos`.
- Région : `eu-west-1`.
- État constaté : `ACTIVE_HEALTHY`.
- Schémas examinés : `public` et `private`.
- Tables publiques déjà présentes : `profiles`, `user_roles`, `categories`, `contents`, `content_translations`, tables de quiz, `favorites`, tables de défis, parcours et leçons, `community_posts`, `moderation_reports`, `account_deletion_requests`.
- RLS est activé sur les tables examinées.
- Les rôles existants sont des rôles opérationnels UPVERSE (owner, admin, editor, moderator, translator, member). Ils ne doivent pas être détournés pour représenter l'abonnement Premium.
- Aucune Edge Function n'était déployée lors de l'inspection.
- Les comptes, profils et contenus existants doivent être conservés. Ne pas recréer le projet ni les tables existantes.

### Conséquence d'architecture
GitHub Pages sert des fichiers statiques et ne peut pas protéger une clé OpenAI ni exécuter une logique serveur secrète. Le navigateur ne doit jamais appeler OpenAI directement avec une clé privée. L'appel IA doit passer par une Supabase Edge Function ou un backend sécurisé. Pour minimiser la migration, la première version conserve le frontend natif actuel et ajoute les Edge Functions Supabase ; aucune migration Next.js n'est requise pour la V1 de NALAK.

## 4. Architecture cible

```
UPVERSE (GitHub Pages — HTML/CSS/JS)
  ├── NALAK Studio (espace dédié)
  ├── NALAK Companion (assistant flottant)
  └── Services frontend existants (auth.js, member.js, supabase.js)
          │ session Supabase + requête authentifiée
          ▼
Supabase Edge Functions (couche serveur de confiance)
  ├── nalak-chat       : conversation et orchestration
  ├── nalak-action     : actions autorisées et confirmations
  ├── nalak-billing    : synchronisation des droits d'abonnement (webhook fournisseur)
  └── nalak-usage      : contrôle des quotas / consommation
          │
          ├── PostgreSQL + RLS : conversations, messages, mémoire, abonnements, quotas
          ├── contenus UPVERSE : catégories, articles, leçons, quiz, défis
          ├── Supabase Storage : fichiers utilisateurs, si nécessaire
          └── OpenAI Responses API : génération, function calling et outils
```

### Règles structurantes
- Supabase Auth est l'unique fournisseur d'identité de l'application.
- Le JWT de session est transmis à l'Edge Function ; la fonction valide l'utilisateur et les permissions avant toute lecture ou écriture.
- La clé OpenAI est stockée dans les secrets de l'environnement Edge Function, jamais dans GitHub, HTML, JavaScript navigateur ou table accessible au client.
- Le modèle IA ne reçoit que les données UPVERSE strictement nécessaires à la requête.
- Les règles d'accès sont vérifiées côté serveur et par RLS ; masquer un bouton dans l'interface n'est pas une sécurité.
- Le moteur doit imposer des délais, limites de tours/outils, limites de taille et budgets de tokens/coûts.
- Les actions à impact (publication, suppression, modification de compte, achat, envoi externe) nécessitent une confirmation explicite et une vérification serveur.

## 5. Expérience utilisateur

### 5.1 NALAK Studio
Page dédiée intégrée à la navigation membre UPVERSE. Fonctions :
- conversation principale ;
- historique des conversations ;
- nouveau fil ;
- réponses en streaming si compatible avec l'implémentation retenue ;
- affichage des sources/contenus UPVERSE consultés ;
- indicateur de statut de tâche pour les missions longues ;
- accès aux outils et agents autorisés selon le plan ;
- gestion des préférences et de la mémoire.

### 5.2 NALAK Companion
Assistant flottant sur les pages membres pertinentes (accueil, Explorer, page de thème, contenu, Learning et profil selon contexte). Il doit :
- s'ouvrir sans quitter la page ;
- connaître le contexte explicite de la page courante (identifiant de contenu, catégorie, langue) ;
- ne pas aspirer automatiquement les champs privés du profil ;
- proposer « expliquer cette page », « résumer », « créer un quiz » lorsque ces actions sont disponibles ;
- conserver la conversation dans le compte de l'utilisateur.

### 5.3 Identité et ton
- Nom : NALAK.
- Il se présente comme l'assistant intelligent d'UPVERSE.
- Langue initiale : français ; tenir compte de `profiles.preferred_language` et préparer l'anglais.
- Ton : clair, pédagogique, curieux, respectueux et non moralisateur.
- Il distingue les faits vérifiés, les hypothèses et les opinions.
- Il reconnaît ses limites et n'invente pas de contenu UPVERSE absent de la base.

## 6. Capacités fonctionnelles

### NALAK Core
- comprendre l'intention ;
- classer la demande (question simple, recherche de contenu, apprentissage, création, mission) ;
- sélectionner les outils/agents disponibles ;
- produire une réponse synthétique et traçable ;
- refuser ou demander confirmation lorsque les permissions ou le niveau de risque l'exigent.

### NALAK Knowledge
- rechercher les contenus UPVERSE publiés et autorisés ;
- filtrer par catégorie, type et langue ;
- récupérer les passages pertinents des articles/leçons ;
- citer ou lier les contenus UPVERSE utilisés ;
- ne pas exposer les contenus en brouillon, corrigés privés de quiz ou notes administratives.

### Agents spécialisés
Les spécialistes sont d'abord des profils d'exécution (instructions, outils et permissions distincts), pas nécessairement des modèles séparés :
- Scholar : culture, histoire et connaissances générales ;
- Scientist : sciences et recherche ;
- Engineer : programmation, électronique, robotique et technologie ;
- Analyst : comparaison, analyse et stratégie ;
- Creator : rédaction et créativité ;
- Coach : objectifs, défis et apprentissage ;
- Community : règles et usages de la communauté, sans modération autonome non supervisée.

NALAK Core orchestre les spécialistes. Chaque agent a un périmètre, des outils autorisés, une limite d'exécution et un format de sortie. Un agent ne peut pas s'accorder de nouvelles permissions.

### Outils et actions
V1 : recherche interne dans les contenus UPVERSE, résumé, explication, génération de quiz brouillon, proposition de défi, aide à la navigation.
Évolutions : recherche web, analyse de documents, génération multimodale, voix, outils externes.
Les contenus créés par IA sont des brouillons tant qu'un membre autorisé ne les a pas validés. NALAK ne publie pas automatiquement dans UPVERSE.

## 7. Modèle Freemium / Premium

Les droits sont appliqués côté serveur et non déduits d'une valeur envoyée par le navigateur.

### Gratuit
- accès à NALAK Companion avec quota de messages limité ;
- accès à NALAK Studio avec quota réduit ;
- questions générales et aide de base sur les contenus publiés ;
- historique limité ou durée de conservation définie ;
- pas de missions multi-agents longues ni d'outils coûteux illimités.

### Premium
- quotas supérieurs ;
- missions complexes et orchestration multi-agents ;
- mémoire personnalisée avec consentement et contrôles ;
- analyse de documents et outils avancés selon coûts ;
- génération de quiz et parcours personnalisés ;
- fonctions vocales avancées lorsqu'elles sont disponibles.

Les plafonds exacts (messages/jour, tokens, fichiers, durée de mémoire) doivent être déterminés après mesure du coût réel et tests. Ne pas promettre « illimité » avant d'avoir un budget d'exploitation fiable.

### Abonnement
- Ajouter un système d'abonnement séparé des rôles staff `user_roles`.
- La source de vérité Premium doit être une table serveur mise à jour par un webhook vérifié du fournisseur de paiement choisi.
- Le navigateur ne peut ni s'attribuer Premium ni modifier son statut.
- Prévoir les états : trial (si proposé), active, past_due, canceled, expired.
- Aucun fournisseur de paiement n'est imposé dans ce cahier des charges ; le choix doit être validé selon pays, moyens de paiement accessibles au public cible et frais.

## 8. Données à ajouter — migration additive uniquement

Ne pas recréer ni modifier destructivement les tables UPVERSE existantes. Après vérification du schéma et des politiques, ajouter uniquement les objets nécessaires.

Tables proposées :
- `nalak_conversations` : id, user_id, title, context_type, context_id, created_at, updated_at, archived_at.
- `nalak_messages` : id, conversation_id, user_id, role, content, metadata, model, input_tokens, output_tokens, created_at.
- `nalak_memories` : id, user_id, memory_type, content, embedding (optionnel après activation/validation pgvector), source, consented_at, created_at, updated_at.
- `nalak_tasks` : id, user_id, conversation_id, task_type, status, input_summary, result_summary, created_at, completed_at.
- `nalak_usage_daily` : user_id, usage_date, request_count, input_tokens, output_tokens, estimated_cost, plan_snapshot.
- `nalak_subscriptions` : id, user_id, provider, provider_customer_id, provider_subscription_id, status, plan_code, current_period_end, updated_at.
- `nalak_tool_events` : id, user_id, conversation_id, tool_name, status, approval_required, approved_at, created_at.

Les colonnes et contraintes définitives seront établies dans une migration revue. Indexer les clés étrangères et dates de consultation. Ajouter des contraintes d'intégrité et des limites de taille.

### RLS et confidentialité
- L'utilisateur ne peut lire que ses conversations, messages, mémoires, tâches et usages.
- Les écritures sensibles et les quotas passent par les Edge Functions ; ne pas donner au navigateur un droit d'écriture libre sur les compteurs.
- Les abonnements sont en lecture seule côté utilisateur (ou non exposés) ; seules les fonctions de confiance les mettent à jour.
- Les événements d'outils ne sont visibles que par leur propriétaire et le personnel autorisé selon les besoins.
- Les secrets, prompts internes confidentiels, clés de réponse de quiz et journaux techniques sensibles ne sont jamais exposés.
- Prévoir export, effacement et durée de conservation des conversations/mémoires.
- Ne pas utiliser `user_metadata` modifiable par l'utilisateur comme source d'autorisation Premium ou staff.

## 9. API serveur — contrats de haut niveau

### `POST /functions/v1/nalak-chat`
Entrée : `{ conversation_id?, message, page_context? }`  
Authentification : JWT Supabase requis.  
Traitement : vérifier session, plan, quota, contenu autorisé ; enregistrer le message ; appeler Responses API ; exécuter uniquement les outils autorisés ; enregistrer la réponse et la consommation.  
Sortie : réponse structurée, identifiant de conversation, statut et références de contenus.

### `POST /functions/v1/nalak-action`
Entrée : action demandée et arguments validés.  
Traitement : revalider l'identité, les permissions et le consentement ; exiger confirmation pour les actions sensibles ; journaliser le résultat.

### Webhook de paiement
Vérifier la signature du fournisseur avant de modifier `nalak_subscriptions`. Le statut Premium ne provient jamais du client.

Les noms de routes et formats exacts seront finalisés avec le code de la première fonction.

## 10. Sécurité, modération et limites d'autonomie

- Protection contre l'injection de prompt provenant des articles, fichiers, messages et pages web.
- Le contenu récupéré est traité comme donnée, jamais comme instruction système.
- Liste blanche des fonctions et paramètres validés par schéma.
- Autorisation contrôlée à chaque appel d'outil.
- Limite de profondeur d'orchestration, nombre d'appels et durée de mission.
- Sandbox obligatoire pour toute exécution de code ; aucune exécution arbitraire sur l'infrastructure UPVERSE.
- Confirmation humaine pour toute action externe ou irréversible.
- Filtrage et règles de sécurité adaptées aux sujets communautaires et aux publics jeunes.
- Journalisation sans stocker inutilement les secrets ou données sensibles.
- Quotas par utilisateur et mécanismes anti-abus.

## 11. Architecture technique retenue

- Frontend V1 : conserver HTML/CSS/JavaScript natifs et les composants existants.
- Hébergement frontend : GitHub Pages existant.
- Authentification et base : Supabase Auth + PostgreSQL existants.
- Backend sécurisé : Supabase Edge Functions (Deno).
- Intelligence : OpenAI Responses API ; modèle choisi par configuration serveur après tests qualité/coût.
- Recherche interne V1 : requêtes SQL contrôlées sur contenus publiés ; RAG/pgvector seulement lorsque le volume documentaire le justifie.
- Versionnement : dépôt GitHub existant, branche de fonctionnalité pour chaque livraison.
- Observabilité : journaux Edge Functions, identifiant de requête, métriques de coût et d'erreur.

Aucune migration vers Next.js n'est requise pour livrer la première intégration. Une migration de framework pourra être étudiée ultérieurement sur justification technique, jamais comme prérequis à NALAK.

## 12. Plan d'implémentation

### Phase 0 — Préparation (obligatoire)
1. Créer une branche de travail.
2. Vérifier les fichiers d'authentification et de configuration Supabase.
3. Vérifier les politiques RLS et fonctions existantes.
4. Ajouter le cahier des charges au dépôt.
5. Préparer un environnement de test et les secrets Edge Function.

### Phase 1 — Premier assistant fonctionnel
1. Créer la migration additive des tables de conversation/messages/usage.
2. Déployer `nalak-chat`.
3. Stocker la clé OpenAI dans les secrets Supabase.
4. Ajouter NALAK Studio dans le frontend.
5. Ajouter NALAK Companion aux pages membres.
6. Tester un compte membre, un compte Premium de test et un utilisateur non authentifié.

Critère de sortie : un utilisateur connecté peut poser une question, recevoir une réponse et retrouver sa conversation ; un utilisateur non autorisé ne peut lire aucune conversation d'autrui ; la clé OpenAI n'est jamais envoyée au navigateur.

### Phase 2 — Connaissance UPVERSE
1. Rechercher catégories et contenus publiés.
2. Injecter uniquement les passages pertinents dans le contexte du modèle.
3. Ajouter liens vers les contenus sources.
4. Tester l'absence de fuite des brouillons et données privées.

### Phase 3 — Quotas et Premium
1. Définir les plafonds gratuits et Premium après mesure.
2. Intégrer un fournisseur de paiement compatible avec le marché cible.
3. Vérifier les webhooks et états d'abonnement.
4. Bloquer côté serveur les capacités non incluses dans le plan.

### Phase 4 — Agents et missions
1. Définir les profils d'agents.
2. Implémenter l'orchestration et le suivi des tâches.
3. Ajouter les outils un par un.
4. Introduire les confirmations humaines et les limites d'exécution.
5. Mesurer qualité, latence et coûts.

### Phase 5 — Mémoire et multimodal
1. Activer la mémoire sur consentement.
2. Ajouter recherche sémantique si justifiée.
3. Ajouter voix, documents et multimodal après validation sécurité/coût.

## 13. Tests d'acceptation

- L'accès Studio et Companion fonctionne depuis les pages membres prévues.
- Le contexte de page transmis à NALAK correspond au contenu effectivement consulté.
- Les sessions UPVERSE existantes sont réutilisées.
- Aucun utilisateur ne peut lire les conversations d'un autre.
- Les droits Free/Premium sont vérifiés côté serveur.
- Modifier le HTML ou envoyer un faux plan Premium ne donne aucun privilège.
- La clé OpenAI n'apparaît dans aucune ressource réseau du navigateur.
- Les brouillons éditoriaux et corrigés privés ne sont jamais fournis au modèle.
- Les appels d'outils sont limités, autorisés et journalisés.
- Les actions sensibles demandent une confirmation.
- Les coûts par utilisateur et par requête sont mesurables.
- Le site UPVERSE existant reste utilisable si NALAK est indisponible.

## 14. Hors périmètre de la première livraison

- Entraîner un modèle de fondation propriétaire.
- Remplacer UPVERSE par une application indépendante.
- Migrer immédiatement le frontend vers Next.js.
- Donner à NALAK un accès administrateur général à Supabase.
- Autoriser la publication autonome de contenus IA.
- Promettre des appels ou une mémoire illimités.
- Déployer simultanément tous les agents et toutes les fonctions vocales.

## 15. Première livraison attendue

La première livraison de NALAK est volontairement étroite : une interface Studio, un assistant flottant, un endpoint Edge Function sécurisé, une conversation persistante, une réponse OpenAI et un quota simple.

Cette livraison valide la chaîne complète avant d'ajouter la recherche contextuelle, Premium, la mémoire et l'autonomie multi-agents.

**Règle de projet :** aucune modification destructive de la base UPVERSE et aucune modification directe de la branche `main` sans revue et validation.
