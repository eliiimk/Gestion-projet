# CollabPlan - Gestion de Projet

C'est un projet de gestion de tâches collaboratif (façon Kanban). Il y a deux parties distinctes : le backend en **FastAPI** (Python) et le frontend en **React** (TypeScript + Vite). La base de données tourne sur **SQLite** pour simplifier le lancement en local.

Le projet respecte les contraintes demandées (CRUD projets/tâches, authentification JWT, assignations, etc.).

## Structure du projet

- [gestion-projet-server/](file:///Users/eliiimk/Documents/gestion-projet/gestion-projet-server) : API Backend (FastAPI + SQLite).
- [gestion-projet-client/](file:///Users/eliiimk/Documents/gestion-projet/gestion-projet-client) : Application Frontend (React).
- [documentation_technique.md](file:///Users/eliiimk/Documents/gestion-projet/documentation_technique.md) : Choix techniques, schéma BDD et détails d'architecture.

## Lancement rapide

Pour tester l'application en local :

### 1. Lancer le backend
1. Allez dans le dossier server : `cd gestion-projet-server`
2. Créez un environnement virtuel et installez les dépendances :
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
3. Initialisez la base avec les données de test (comptes démo inclus) :
   ```bash
   python app/init_db.py
   ```
4. Démarrez le serveur :
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

Le serveur tourne sur `http://localhost:8000`. La documentation Swagger est disponible sur `http://localhost:8000/docs`.

### 2. Lancer le frontend
1. Ouvrez un autre terminal et allez dans le dossier client : `cd gestion-projet-client`
2. Installez les paquets npm :
   ```bash
   npm install
   ```
3. Lancez l'application en mode dev :
   ```bash
   npm run dev
   ```

L'application est accessible sur `http://localhost:5173`.

### Comptes de démo pré-configurés
Pour éviter d'avoir à créer des comptes à la main, des boutons de connexion rapide sont présents sur la page de login :
- **Propriétaire (Eli Moktar)** : `eli@example.com` / `password123`
- **Participant 1** : `mentor@example.com` / `password123`
- **Participant 2** : `student@example.com` / `password123`
