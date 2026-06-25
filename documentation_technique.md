# Documentation Technique — Application de Gestion de Projet

**Auteur** : Candidat Mentor Informatique & Cybersécurité  
**Date** : Juin 2026  

---

## 1. Choix techniques et justifications

L'application est découpée de manière classique : un frontend en React et un backend en FastAPI, qui communiquent via une API REST.

### Backend : FastAPI (Python) & SQLite
* **FastAPI** : J'ai choisi ce framework pour le backend. C'est rapide à coder, performant et ça gère la validation des données nativement grâce à Pydantic. De plus, la documentation Swagger générée automatiquement sur `/docs` est super pratique pour tester directement les routes de l'API.
* **SQLite** : C'est parfait pour un projet de test. La base de données tient dans un simple fichier local ([gestion_projet.db](file:///Users/eliiimk/Documents/gestion-projet/gestion-projet-server/gestion_projet.db)). Cela évite au correcteur d'avoir à installer ou configurer un serveur PostgreSQL/MySQL pour lancer l'application, tout en gardant une vraie base relationnelle avec des clés étrangères.
* **SQLAlchemy** : Cet ORM permet de manipuler la base de données de manière propre en Python sans écrire de requêtes SQL brutes. Cela protège aussi naturellement l'application contre les injections SQL.
* **bcrypt & PyJWT** : Pour la sécurité, les mots de passe sont hachés avec bcrypt avant d'être stockés en base. L'authentification utilise des jetons JWT (via PyJWT) signés par le serveur et transmis dans les en-têtes HTTP pour identifier l'utilisateur de façon sécurisée sans avoir à stocker de session côté serveur.

### Frontend : React, TypeScript, Vite & CSS Pur
* **React** : Idéal pour construire une interface dynamique et modulaire avec des composants réutilisables.
* **TypeScript** : Apporte un typage statique fort pour sécuriser les échanges de données avec l'API et éviter les erreurs bêtes au runtime.
* **Vite** : Outil de build moderne, ultra rapide pour le développement local (HMR) et pour la compilation.
* **CSS Pur (Vanilla CSS)** : Pour éviter les designs standardisés par les frameworks comme Tailwind ou Bootstrap, j'ai créé une charte graphique entièrement personnalisée en CSS natif. Cela permet de jouer avec les variables CSS, le floutage d'arrière-plan (glassmorphism), le responsive Flexbox/Grid et des animations sur mesure pour donner un rendu de qualité.

---

## 2. Architecture globale

Le projet suit un schéma client-serveur standard :

```mermaid
graph TD
    Client[Client React + TypeScript\nPort 5173] -- "Requêtes HTTP REST (JSON + Header JWT)" --> Server[Serveur FastAPI\nPort 8000]
    Server -- "SQLAlchemy ORM" --> DB[(Base de données SQLite\ngestion_projet.db)]
```

### Flux d'authentification et d'autorisation
1. **Connexion** : L'utilisateur envoie son email et son mot de passe en JSON. Le serveur vérifie les identifiants et génère un jeton JWT. Le client stocke ce jeton dans le `localStorage` pour les requêtes suivantes.
2. **Requêtes sécurisées** : Pour chaque appel aux endpoints protégés, le client ajoute le jeton dans l'en-tête `Authorization: Bearer <TOKEN>`. Le backend décode le jeton, identifie l'utilisateur et vérifie ses droits sur le projet ou la tâche cible avant d'effectuer l'opération en base de données.

---

## 3. Modélisation et Base de Données

Voici la structure des tables et leurs relations :

```mermaid
erDiagram
    USERS {
        int id PK
        string email UK
        string password_hash
        string name
    }
    PROJECTS {
        int id PK
        string title
        string description
        int owner_id FK
    }
    TASKS {
        int id PK
        string title
        string description
        string status
        int project_id FK
        int assigned_user_id FK
    }
    PROJECT_PARTICIPANTS {
        int project_id FK, PK
        int user_id FK, PK
    }

    USERS ||--o{ PROJECTS : "crée et possède"
    USERS ||--o{ TASKS : "est assigné à"
    PROJECTS ||--o{ TASKS : "contient"
    PROJECTS ||--o{ PROJECT_PARTICIPANTS : "associe"
    USERS ||--o{ PROJECT_PARTICIPANTS : "participe à"
```

### Règles d'intégrité de la base
* Une tâche est obligatoirement rattachée à un projet (`project_id` non nul) et est supprimée en cascade si le projet est supprimé.
* **Vérification métier** : On ne peut assigner une tâche qu'à un utilisateur qui fait partie des participants du projet. Cette vérification est faite côté serveur lors des modifications ou créations de tâches.
* La suppression d'un projet par son propriétaire supprime automatiquement toutes ses tâches et retire les participants de la table d'association (Cascade).
* Si un utilisateur est supprimé de l'application, ses projets possédés sont supprimés. Pour les projets tiers auxquels il participait, sa participation est annulée. S'il avait des tâches assignées, elles repassent en "non assigné" (`assigned_user_id` mis à `NULL`).

---

## 4. Structure du Code

Le projet est séparé en deux dossiers distincts pour plus de clarté.

### Backend (`gestion-projet-server`)
```text
gestion-projet-server/
├── app/
│   ├── routers/
│   │   ├── auth.py         # Endpoints de login et register
│   │   ├── projects.py     # Endpoints projets et gestion des participants
│   │   └── tasks.py        # Endpoints des tâches (CRUD)
│   ├── auth.py             # Logique de token JWT et bcrypt
│   ├── database.py         # Connexion à SQLite avec SQLAlchemy
│   ├── init_db.py          # Script pour insérer des données de test
│   ├── main.py             # Point d'entrée FastAPI et CORS
│   ├── models.py           # Modèles SQLAlchemy
│   └── schemas.py          # Schémas de validation Pydantic (DTO)
├── requirements.txt        # Dépendances Python
└── README.md               # Instructions de lancement backend
```

### Client (`gestion-projet-client`)
```text
gestion-projet-client/
├── src/
│   ├── api/
│   │   └── client.ts       # Client API fetch centralisé (JWT et erreurs)
│   ├── components/
│   │   ├── KanbanBoard.tsx # Tableau Kanban interactif
│   │   ├── Modal.tsx       # Modale d'ajout/modification animée
│   │   ├── Navbar.tsx      # Barre de navigation haute
│   │   ├── ProjectCard.tsx # Carte projet (distinction propriétaire/collaborateur)
│   │   └── TaskCard.tsx    # Carte tâche avec boutons de déplacement rapide
│   ├── pages/
│   │   ├── DashboardPage.tsx      # Accueil avec liste des projets et création
│   │   ├── LoginPage.tsx          # Page de connexion + boutons de démo
│   │   ├── ProjectDetailsPage.tsx # Détails du projet (Kanban et participants)
│   │   └── RegisterPage.tsx       # Page d'inscription
│   ├── App.tsx             # Routeur et gestion d'état de session
│   ├── index.css           # Thème sombre, variables CSS et styles généraux
│   └── main.tsx            # Point d'entrée React
├── package.json            # Dépendances front
└── README.md               # Instructions de lancement client
```

---

## 5. Choix d'implémentation et Sécurité

1. **Authentification sans état (JWT)** : Les jetons ont une durée de vie de 2 heures. Aucune session n'est stockée en base ou en mémoire côté serveur.
2. **Clés étrangères avec SQLite** : Par défaut, SQLite n'active pas le support des clés étrangères. J'ai configuré SQLAlchemy pour exécuter `PRAGMA foreign_keys=ON` à chaque ouverture de connexion afin de garantir la cohérence des relations.
3. **Double niveau de validation** : Le front valide les champs obligatoires et la correspondance des mots de passe à la saisie pour une bonne UX. Le serveur revérifie tout de manière stricte (format d'email valide via Pydantic, unicité en base de données, droits d'accès) pour la sécurité.
4. **Gestion propre des erreurs** : Le client intercepte les réponses HTTP en erreur et affiche des messages en français adaptés (ex : "Cet email est déjà pris", "Vous devez être propriétaire du projet pour faire cela").
5. **Mode Démo** : Pour simplifier la vie du correcteur, des boutons de connexion rapide sont intégrés sur l'écran de login pour se connecter instantanément avec les comptes pré-remplis en base. Pas besoin de créer plusieurs comptes manuellement pour tester le fonctionnement collaboratif.

---

## 6. Limites actuelles et pistes d'amélioration

Certains choix de simplification ont été faits pour le projet :
* **Stockage du token** : Le JWT est mis dans le `localStorage` pour des raisons de simplicité. Dans une vraie application de production, il vaudrait mieux utiliser un cookie sécurisé `HttpOnly` avec le flag `SameSite` afin d'éviter les attaques XSS.
* **Boutons de déplacement rapides** : Pour éviter d'importer une bibliothèque externe lourde de Drag & Drop (comme `react-beautiful-dnd`) qui aurait pu poser des problèmes de compatibilité ou de build, j'ai mis des boutons de déplacement de colonne (gauche et droite) simples et fiables sur chaque tâche. C'est robuste et ça marche sur tous les navigateurs, même si le glisser-déposer reste plus intuitif à l'usage.
* **SQLite en production** : SQLite n'est pas conçu pour de nombreux accès concurrents en écriture. Si le projet devait passer à l'échelle, il faudrait migrer sur PostgreSQL. Grâce à SQLAlchemy, cela se ferait en changeant uniquement la chaîne de connexion dans [database.py](file:///Users/eliiimk/Documents/gestion-projet/gestion-projet-server/app/database.py).
