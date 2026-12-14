# AppTrack

A job application tracker for college students and recent grads. Keep every application, its status, and your notes in one place.

## Project Status: MVP (Sprint 1) ✅

| Story | Feature | Status |
|---|---|---|
| 1 | Add a job application (company, title, date, link, notes) | ✅ Done |
| 2 | See all applications in one list, newest first | ✅ Done |
| 3 | Edit or delete an application (with delete confirmation) | ✅ Done |
| 4 | Set status: Applied, Interview, Offer, Rejected (color-coded) | ✅ Done |
| 5 | Filter by status and sort by date | ✅ Done |
| 6–10 | Reminders, stats page, AI features, full deployment | 🔜 Sprint 2 |

**Live app:** https://apptrack-frontend-1031071907598.us-central1.run.app
**Backend API:** https://apptrack-backend-1031071907598.us-central1.run.app

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), served by nginx in Docker |
| Backend | Node.js + Express REST API |
| Database | PostgreSQL (in-memory fallback when no database is set) |
| Containers | Docker + docker-compose |
| CI | GitHub Actions (runs backend + frontend tests on every push and pull request) |
| Deployment | Google Cloud Run |

## Project Structure

```
apptrack/
├── backend/
│   ├── src/
│   │   ├── app.js            # Express routes
│   │   ├── validate.js       # Input validation
│   │   └── store/            # PostgreSQL and in-memory storage
│   ├── test/                 # Jest + Supertest API tests
│   ├── server.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js            # Calls the backend
│   │   ├── utils.js          # Validation, filter and sort helpers
│   │   ├── components/       # ApplicationForm, ApplicationList
│   │   └── test/             # Vitest tests
│   ├── nginx/                # nginx config template
│   └── Dockerfile
├── .github/workflows/ci.yml
└── docker-compose.yml
```

## Setup Instructions

### Option 1: Run everything with Docker (recommended)

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) running.

```bash
git clone https://github.com/JustinAkwuba421/apptrack.git
cd apptrack
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend health check: http://localhost:5001/api/health

This starts three containers: PostgreSQL, the backend API, and the frontend. Stop them with `Ctrl + C`, then `docker compose down`.

### Option 2: Run without Docker

You need Node.js 20 or newer. Run the backend and frontend in two terminals:

```bash
# Terminal 1: backend (uses in-memory storage when DATABASE_URL is not set)
cd backend
npm install
npm run dev
```

```bash
# Terminal 2: frontend
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

### Running tests

```bash
cd backend && npm test     # 12 API tests (Jest + Supertest)
cd frontend && npm test    # 7 helper tests (Vitest)
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/applications` | List applications. Optional: `?status=Interview`, `?sort=oldest` |
| GET | `/api/applications/:id` | Get one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application (including status) |
| DELETE | `/api/applications/:id` | Delete an application |

## Deployment (Google Cloud Run)

Deploy from Google Cloud Shell after cloning the repo:

```bash
# Backend
gcloud run deploy apptrack-backend --source ./backend --region us-central1 --allow-unauthenticated

# Frontend (replace with the backend URL from the step above)
gcloud run deploy apptrack-frontend --source ./frontend --region us-central1 --allow-unauthenticated \
  --set-env-vars API_URL=https://YOUR-BACKEND-URL.run.app
```

**MVP note:** the deployed backend has no database connected yet, so it uses in-memory storage and data resets when the service restarts. Connecting Cloud SQL (PostgreSQL) is planned for Sprint 2 (Story 10).

## Git Workflow

- `main` holds working code only.
- Each feature is built on its own branch (`feature/backend-api`, `feature/frontend-ui`, `feature/docker`, `feature/ci-pipeline`, `docs/update-readme`) and merged into `main` through a pull request.
- The CI workflow runs all tests on every pull request before merging.

## AI Tool Usage

AI tools were used throughout development, and I reviewed and tested all AI-generated code before committing it.

| Tool | What I used it for |
|---|---|
| Claude (Anthropic) | Planning the MVP from my Jira stories, generating the first version of the Express API, PostgreSQL storage, React components, and tests |
| Claude | Writing the Dockerfiles, nginx config, and docker-compose setup, and explaining how each part works |
| Claude | Debugging: found a bug where the date field defaulted to tomorrow in the evening because it used UTC time instead of local time |
| Claude | Setting up the GitHub Actions CI workflow and writing this README |

**What I learned:** AI is great for getting a working first version quickly, but I still had to understand the code, run the tests, and fix things when they didn't work in my own environment.

## Project Planning

- **Jira:** (add your Jira link)
- **Confluence:** (add your Confluence link)
