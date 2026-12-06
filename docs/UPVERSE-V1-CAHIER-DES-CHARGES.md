# UPVERSE V1 — Cahier des charges fonctionnel

Version : 1.0  
Statut : cadrage validé  
Nom : UPVERSE  
Signature : ENTERTAIN · LEARN · EVOLVE  
Public : Curious  
Ligne éditoriale : Balanced  
Langues : International  
Architecture : Évolutive  
Direction artistique : Hybride, sombre, moderne, accents violet/rose/orange.

## 1. Vision et positionnement

UPVERSE est une plateforme numérique de découverte, de divertissement et d'apprentissage. Elle permet à chacun d'explorer des contenus, de tester ses connaissances, de relever des défis et, à terme, de participer à une communauté.

Promesse : apprendre sans pression, se divertir avec curiosité et évoluer à son rythme.

Le public « Curious » est transversal : étudiants, passionnés de culture, amateurs de technologie, joueurs, autodidactes et personnes qui aiment découvrir de nouveaux sujets.

## 2. Principes éditoriaux

La ligne « Balanced » impose un équilibre entre :
- Divertissement et culture populaire ;
- Science, technologie et découvertes ;
- Apprentissage pratique ;
- Motivation et développement personnel ;
- Culture, arts, lifestyle et sujets de société.

La Snipling Mentality est une rubrique éditoriale identifiable, pas l'unique identité de la plateforme. Les contenus doivent être accessibles, fiables, clairement structurés et adaptés au public international.

## 3. Périmètre fonctionnel V1

### 3.1 Accueil et navigation
- Présenter la proposition de valeur et les six espaces principaux.
- Mettre en avant nouveautés, contenus sélectionnés et recommandations.
- Accès direct à Explorer, Quiz, Challenges, Learning, Favoris et Community.
- Interface responsive mobile, tablette et ordinateur.
- Navigation clavier, contrastes lisibles et respect de prefers-reduced-motion.

### 3.2 Discovery
- Recherche par titre, description, catégorie et mots-clés.
- Filtres par type de contenu, thème et niveau.
- Découverte aléatoire.
- Sections « récent », « à découvrir » et « sélection ».
- Chaque contenu possède un identifiant stable, un titre, une description, une catégorie, une langue, un type et un statut de publication.

Critères d'acceptation : une recherche renvoie uniquement les contenus correspondants ; un filtre peut être combiné à la recherche ; la découverte aléatoire ouvre un contenu valide.

### 3.3 Quiz
- Quiz à choix unique ou multiple selon le quiz.
- Présentation progressive des questions.
- Validation des réponses et explications pédagogiques.
- Score, récapitulatif et possibilité de recommencer.
- Métadonnées : thème, langue, difficulté, durée estimée et auteur.
- Prévoir une structure permettant l'ajout de quiz sans modifier le moteur.

Critères d'acceptation : chaque question possède une réponse vérifiée ; le score est calculé correctement ; les explications sont visibles après réponse ou à la fin selon le mode.

### 3.4 Favorites
- Ajouter ou retirer un contenu des favoris.
- Afficher une page ou un espace « Mes favoris ».
- Filtrer les favoris par type.
- Prévoir les collections personnalisées dans l'évolution V1.
- En mode sans compte, conserver les données sur l'appareil avec stockage local.
- Après authentification, migrer/synchroniser les favoris avec le compte.

Critères d'acceptation : un favori reste présent après actualisation sur le même navigateur ; l'utilisateur peut le retirer ; les favoris locaux ne sont pas présentés comme synchronisés entre appareils.

### 3.5 Challenges
- Défis individuels au lancement.
- Défis avec objectif, durée, consigne et statut.
- Suivi de progression et validation de complétion.
- Défis quotidiens/hebdomadaires configurables.
- Récompenses symboliques ; aucune mécanique pay-to-win.
- Défis collectifs et classements après mise en place des comptes.

Critères d'acceptation : un utilisateur peut démarrer, suivre et terminer un défi ; l'état est conservé localement en mode invité.

### 3.6 Learning
- Catalogue de parcours et de mini-leçons.
- Parcours découpés en modules et leçons.
- Objectifs pédagogiques explicites.
- Progression enregistrée localement en mode invité.
- Exercices/quiz associés aux leçons.
- Niveaux débutant, intermédiaire et avancé.
- Indication de langue et de durée estimée.

Critères d'acceptation : l'utilisateur peut ouvrir une leçon, la marquer terminée et retrouver sa progression sur le même navigateur.

### 3.7 Community
Fonctions visées :
- Inscription, connexion et profil ;
- Publications et discussions ;
- Commentaires, réactions et abonnements ;
- Signalement, blocage et modération ;
- Règles communautaires et protection anti-spam.

Dépendances obligatoires : backend, base de données, authentification sécurisée, stockage des médias, contrôle d'accès, modération et journalisation. Les interactions publiques ne doivent pas être simulées comme réelles dans une version statique.

Critères d'acceptation avant ouverture publique : contrôle d'accès côté serveur, validation des entrées, limitation de débit, signalement fonctionnel, outils de modération et politique de confidentialité.

## 4. Internationalisation

- Français comme langue initiale de référence.
- Architecture prête pour l'anglais et l'ajout progressif d'autres langues.
- Sélecteur de langue visible.
- Tous les textes d'interface externalisés dans des fichiers de traduction.
- Langue enregistrée dans les préférences locales puis dans le compte.
- Chaque contenu éditorial porte une langue explicite.
- Ne pas traduire automatiquement les contenus sans signaler la langue originale et la qualité de traduction.

## 5. Rôles et permissions (phase backend)

- Visiteur : consulter les contenus publics et utiliser les fonctions locales.
- Membre : gérer son profil, ses favoris synchronisés et ses contributions.
- Contributeur : proposer des contenus selon les permissions accordées.
- Modérateur : traiter signalements et contenus problématiques.
- Administrateur : gérer utilisateurs, contenus, catégories, langues et paramètres.

Le contrôle des permissions doit être exécuté côté serveur, jamais uniquement dans le navigateur.

## 6. Exigences non fonctionnelles

- Mobile-first et responsive.
- Chargement rapide, images optimisées et JavaScript limité.
- HTML sémantique, navigation clavier, libellés accessibles.
- SEO : titres, descriptions, URL propres, sitemap.xml, robots.txt, données structurées pertinentes.
- Sécurité : validation des entrées, dépendances maintenues, HTTPS, secrets hors du dépôt.
- Confidentialité : collecte minimale, consentement approprié, politique de confidentialité et durée de conservation documentée.
- Fiabilité : gestion des erreurs, états vides et retours d'action compréhensibles.
- Internationalisation : dates, nombres et textes localisables.

## 7. Architecture cible

### Étape A — Prototype statique
GitHub Pages, HTML/CSS/JavaScript. Contenus éditoriaux et quiz de démonstration ; favoris, progression et défis enregistrés localement. Aucune authentification ou interaction communautaire multi-utilisateur.

### Étape B — Application connectée
Frontend modulaire, API serveur, base de données, authentification, stockage média, modération et outils d'administration. Choix technologiques à confirmer après définition des contraintes de coût, hébergement, maintenance et sécurité.

## 8. Modèle de données logique

- Content(id, type, slug, title, description, body, category_id, language, difficulty, status, published_at)
- Quiz(id, content_id, settings)
- QuizQuestion(id, quiz_id, prompt, type, explanation, order)
- QuizOption(id, question_id, label, is_correct)
- Challenge(id, title, description, start_at, end_at, target, status)
- LearningPath(id, title, description, language, level)
- Lesson(id, path_id, title, body, order)
- User(id, email, display_name, locale, created_at) — backend
- Favorite(user_id, content_id, created_at) — backend
- Progress(user_id, item_id, status, updated_at) — backend
- Post(id, author_id, body, created_at, status) — backend
- Comment(id, post_id, author_id, body, created_at, status) — backend
- Report(id, reporter_id, target_type, target_id, reason, status) — backend

## 9. Mesure de réussite

Événements à mesurer avec respect de la vie privée :
- Consultation d'un contenu ;
- Recherche et clic sur un résultat ;
- Démarrage et fin d'un quiz ;
- Ajout/retrait d'un favori ;
- Démarrage/achèvement d'un défi ;
- Début/fin d'une leçon ;
- Retour des visiteurs.

Indicateurs : taux de complétion des quiz, taux de retour, contenus consultés par session, taux de complétion des parcours, usage de la recherche et rétention. Fixer des objectifs chiffrés après une première période de mesure, pas arbitrairement avant le lancement.

## 10. Hors périmètre du prototype statique

- Comptes et authentification sécurisée ;
- Commentaires/publications réellement partagés ;
- Classement mondial ;
- Synchronisation multi-appareils ;
- Newsletter réellement envoyée ;
- Paiement et monétisation ;
- Application mobile native.

## 11. Conditions de validation V1

La V1 est considérée prête lorsque :
1. Les six espaces sont clairement identifiables dans la navigation.
2. Discovery, recherche et filtres fonctionnent.
3. Les quiz donnent un résultat fiable et expliqué.
4. Favoris et progression locale persistent après actualisation.
5. Les défis ont un début, un suivi et une fin.
6. Les parcours Learning sont structurés et suivables.
7. Community indique honnêtement ce qui est disponible et ce qui nécessite un compte/serveur.
8. L'interface est testée sur ordinateur et smartphone.
9. Les pages essentielles sont indexables et les métadonnées sont présentes.
10. Aucun bouton ne promet une action non implémentée.
