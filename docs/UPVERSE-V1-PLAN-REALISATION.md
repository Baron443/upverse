# UPVERSE V1 — Plan de réalisation

## Décision de livraison
Ne pas remplacer directement le site public en production. Développer sur une branche dédiée, vérifier le rendu, puis fusionner après validation.

Branche de travail : spec/upverse-v1  
Branche de production : main

## Version prototype enrichie
1. Conserver l'identité visuelle et le contenu éditorial existants.
2. Ajouter une navigation claire vers les six modules.
3. Ajouter un premier quiz fonctionnel avec correction et score.
4. Ajouter une découverte aléatoire multi-types.
5. Ajouter une page Favoris et persistance locale.
6. Ajouter un défi individuel avec suivi local.
7. Ajouter un parcours Learning avec leçons et progression locale.
8. Ajouter une vitrine Community avec explication transparente : espace communautaire en préparation, pas de faux commentaires ni de faux comptes.
9. Ajouter un sélecteur de langue et préparer l'externalisation des textes.
10. Ajouter pages légales et SEO technique avant publication.

## Découpage technique
- UI : composants réutilisables (navigation, cartes, boutons, modales, états vides).
- Données : fichiers séparés pour articles, quiz, défis et parcours.
- Services locaux : favoris, progression, préférences.
- Internationalisation : dictionnaires par locale.
- Backend ultérieur : API, base de données, authentification, modération.

## Priorités de réalisation
P0 : navigation, responsive, recherche, discovery, quiz, favoris persistants.
P1 : challenges, learning, sélecteur de langue, états de progression.
P2 : community connectée, profils, commentaires, publications, modération.
P3 : recommandations personnalisées, créateurs, notifications, monétisation éventuelle.

## Risques à traiter
- Les données locales sont propres au navigateur et ne se synchronisent pas.
- Un site statique ne peut pas garantir une authentification ou des permissions sécurisées.
- Une communauté publique sans modération est un risque opérationnel.
- Le multilingue exige une vraie gestion des traductions, pas uniquement un bouton décoratif.
- Les contenus doivent être relus, sourcés si nécessaire et publiés avec leurs métadonnées.

## Stratégie de déploiement
1. Développer et tester sur la branche dédiée.
2. Contrôler le fonctionnement clavier, mobile, performances et erreurs.
3. Ouvrir une Pull Request vers main.
4. Vérifier la prévisualisation et le diff.
5. Fusionner après validation explicite.
6. Contrôler le site GitHub Pages après déploiement.
