# API Backend - Gestion de Projet

C'est la partie backend de notre application de gestion de projet. Elle est développée en Python avec **FastAPI** et utilise **SQLite** pour stocker les données.

## Ce que fait le serveur

* **Gestion des utilisateurs** : Inscription et connexion sécurisées par hachage **bcrypt** et jetons **JWT**.
* **Projets** : CRUD complet des projets (Titre, Description, Propriétaire).
* **Collaboration** : Possibilité d'ajouter des participants à un projet via leur adresse email.
* **Tâches** : Gestion des tâches d'un projet (CRUD), filtrage par statut et assignation sécurisée (on ne peut assigner une tâche qu'à un membre du projet).
* **Doc interactive** : Swagger UI généré automatiquement.

## Prérequis

* Python 3.9 ou plus récent.
* `pip` (gestionnaire de paquets de Python).

## Installation et lancement

1. **Aller dans le dossier server** :
   ```bash
   cd gestion-projet-server
   ```

2. **Créer et activer l'environnement virtuel** :
   * Sur macOS / Linux :
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
   * Sur Windows :
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```

3. **Installer les dépendances** :
   ```bash
   pip install -r requirements.txt
   ```

4. **Initialiser la base de données SQLite** :
   Pour éviter de partir d'une base vide, un script ([app/init_db.py](file:///Users/eliiimk/Documents/gestion-projet/gestion-projet-server/app/init_db.py)) permet de créer les tables et d'injecter des données de démo (utilisateurs, projets, tâches) :
   ```bash
   python app/init_db.py
   ```
   **Comptes de test générés :**
   * Propriétaire du projet (Eli Moktar) : `eli@example.com` / `password123`
   * Participant / Mentor : `mentor@example.com` / `password123`
   * Participant / Étudiante : `student@example.com` / `password123`

5. **Lancer le serveur de dev** :
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   Le serveur sera lancé sur `http://localhost:8000`.

## Principaux endpoints (préfixés par `/api`)

* **Authentification** :
  * `POST /api/auth/register` : Créer un compte
  * `POST /api/auth/login` : Se connecter (renvoie le token JWT)
  * `GET /api/auth/me` : Récupérer les infos de l'utilisateur connecté
* **Projets** :
  * `POST /api/projects` : Créer un projet
  * `GET /api/projects` : Lister mes projets (créés ou en collaboration)
  * `GET /api/projects/{project_id}` : Infos d'un projet
  * `PUT /api/projects/{project_id}` : Modifier (propriétaire uniquement)
  * `DELETE /api/projects/{project_id}` : Supprimer (propriétaire uniquement)
* **Participants** :
  * `POST /api/projects/{project_id}/participants` : Inviter un participant par email
  * `GET /api/projects/{project_id}/participants` : Voir les participants d'un projet
* **Tâches** :
  * `POST /api/projects/{project_id}/tasks` : Ajouter une tâche
  * `GET /api/projects/{project_id}/tasks` : Voir les tâches du projet (filtrable par `?status=`)
  * `GET /api/tasks/{task_id}` : Détails d'une tâche
  * `PUT /api/tasks/{task_id}` : Modifier (statut, titre, assignation, etc.)
  * `DELETE /api/tasks/{task_id}` : Supprimer une tâche

## Tester l'API avec Swagger

FastAPI génère une interface Swagger interactive. Une fois le serveur lancé, elle est accessible sur :
`http://localhost:8000/docs`

Pour tester les routes nécessitant d'être connecté, cliquez sur le bouton **Authorize** en haut à droite et connectez-vous avec l'un des comptes de test (par exemple `eli@example.com` avec le mot de passe `password123`). Le token JWT sera automatiquement inclus dans vos requêtes.
