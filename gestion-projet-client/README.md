# Frontend Client - Gestion de Projet

C'est le code de la partie client (frontend) de notre application de gestion de projet. C'est une SPA (Single Page Application) construite en **React** avec **TypeScript** et **Vite**.

## Fonctionnalités principales

* **Tableau Kanban** : Une vue par colonnes (À faire, En cours, Terminé) pour visualiser l'état des tâches.
* **Déplacements rapides** : Des boutons fléchés (gauche et droite) sur les tâches pour les changer de colonne en un clic.
* **Filtres de recherche** : Une barre de recherche dynamique pour filtrer les tâches par nom, description ou personne assignée.
* **Collaboration** : Possibilité d'ajouter des collaborateurs à son projet via leur adresse email.
* **Assignation** : Un menu déroulant pour assigner une tâche uniquement à quelqu'un qui participe déjà au projet.
* **Authentification** : Gestion de la session avec stockage local du token JWT. Boutons de connexion rapide en un clic pour tester facilement avec les comptes de démonstration.
* **Design sur mesure** : Style sombre moderne fait en CSS pur (sans Tailwind ni Bootstrap) avec effets de transparence (glassmorphism) et transitions fluides.

## Prérequis

* Node.js (version 16 ou supérieure recommandée)
* `npm` (généralement installé avec Node)

## Installation et lancement

1. **Aller dans le dossier client** :
   ```bash
   cd gestion-projet-client
   ```

2. **Installer les dépendances npm** :
   ```bash
   npm install
   ```

3. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```
   L'application sera disponible sur `http://localhost:5173`.
   
   *Remarque : Assurez-vous que le serveur API (backend) tourne bien sur le port 8000 (`http://localhost:8000`) au préalable.*

## Structure du code front

* [src/api/client.ts](file:///Users/eliiimk/Documents/gestion-projet/gestion-projet-client/src/api/client.ts) : Regroupe tous les appels HTTP vers le backend. C'est ici que le token JWT est automatiquement injecté et que les erreurs d'API sont formatées en français.
* `src/components/` : Contient les composants d'UI réutilisables (tableau Kanban, modale de saisie, Navbar, cartes de projet et de tâche).
* `src/pages/` : Les pages principales (Login, Register, Dashboard, Détails d'un projet).
* `src/index.css` : Feuille de style globale (variables de couleurs, polices de caractères, animations et layout responsive).
