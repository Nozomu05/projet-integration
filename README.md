# webapp-cicd – Todo API

REST API Node.js/Express déployée automatiquement sur une VM Azure via GitHub Actions.

---

## Fonctionnement du pipeline

```
git push (main)
      │
      ▼
┌─────────────────────┐   ┌─────────────────────┐
│  Job 1 – Unit Tests │   │  Job 2 – E2E Tests  │
│  (Jest + Supertest) │   │  (Playwright)       │
└─────────┬───────────┘   └──────────┬──────────┘
          │                          │
          └──────────┬───────────────┘
                     ▼ (uniquement si les deux passent)
          ┌──────────────────────────────┐
          │  Job 3 – Build & Push Docker │
          │  (Docker Hub, tag = SHA)     │
          └──────────────┬───────────────┘
                         ▼
          ┌──────────────────────────────┐
          │  Job 4 – Deploy Azure VM SSH │
          │  pull → stop → rm → run     │
          │  + healthcheck final        │
          └──────────────────────────────┘
```

### Déclenchement

Le workflow se déclenche automatiquement sur chaque `git push` sur la branche **`main`**. Aucune action manuelle n'est nécessaire.

---

## Endpoints de l'API

| Méthode | Route             | Description                  |
|---------|-------------------|------------------------------|
| GET     | `/`               | Page d'accueil / bienvenue   |
| GET     | `/health`         | Healthcheck (status: ok)     |
| GET     | `/api/todos`      | Liste tous les todos         |
| GET     | `/api/todos/:id`  | Récupère un todo             |
| POST    | `/api/todos`      | Crée un todo `{ title }`     |
| PATCH   | `/api/todos/:id`  | Modifie un todo              |
| DELETE  | `/api/todos/:id`  | Supprime un todo             |

---

## Démarrage local

```bash
npm install
npm start
# → http://localhost:3000/health
```

### Avec Docker

```bash
docker build -t webapp-cicd .
docker run -d --name myapp -p 3000:3000 webapp-cicd
# → http://localhost:3000/health
```

### Avec Docker Compose

```bash
docker compose up -d
```

---

## Tests

```bash
# Tests unitaires
npm test

# Tests E2E (l'app doit tourner)
npm start &
npm run test:e2e
```

---

## Déploiement idempotent

Le Job 4 exécute systématiquement :

```bash
docker stop myapp || true   # stoppe si déjà en cours
docker rm   myapp || true   # supprime si existant
docker run  --name myapp …  # recrée proprement
```

Relancer le workflow ou re-pousser le même commit ne crée jamais plusieurs conteneurs et ne casse pas le service.

---

## GitHub Secrets requis

| Secret               | Description                                         |
|----------------------|-----------------------------------------------------|
| `DOCKERHUB_USERNAME` | Nom d'utilisateur Docker Hub                        |
| `DOCKERHUB_TOKEN`    | Token d'accès Docker Hub (pas le mot de passe)      |
| `SSH_HOST`           | IP publique de la VM Azure : `20.199.91.72`         |
| `SSH_USER`           | Utilisateur SSH de la VM : `azureuser`              |
| `SSH_PRIVATE_KEY`    | Contenu du fichier `.pem` (clé privée complète)     |

---

## Application accessible sur la VM Azure

![Application déployée sur la VM Azure](docs/azure-vm-screenshot.png)

---

## Choix techniques

| Technologie          | Raison                                                                  |
|----------------------|-------------------------------------------------------------------------|
| Node.js / Express    | Léger, rapide à mettre en place, ecosystème test riche                  |
| Jest + Supertest     | Tests unitaires sans démarrer le serveur, assertions HTTP directes      |
| Playwright           | Tests E2E API headless, natif CI, pas de dépendance browser GUI         |
| Docker alpine        | Image minimale (~170 MB), HEALTHCHECK intégré                           |
| appleboy/ssh-action  | Action GitHub SSH officielle, sans complexité supplémentaire            |
| Tag = `github.sha`   | Traçabilité : chaque image est liée au commit exact déployé             |
| `docker image prune` | Nettoyage automatique des anciennes images sur la VM                    |
