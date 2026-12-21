# AppTrack

A job application tracker for college students and recent grads. Keep every application, its status, follow-up reminders, and your job search stats in one place.

**Live app:** (https://apptrack-frontend-1031071907598.us-central1.run.app/)
**Backend API:** (https://apptrack-backend-1031071907598.us-central1.run.app)

## Features

| Feature | Sprint | Status |
|---|---|---|
| Add a job application (company, title, date, link, notes) | 1 (MVP) | ✅ Done |
| See all applications in one list, newest first | 1 (MVP) | ✅ Done |
| Edit or delete an application (with delete confirmation) | 1 (MVP) | ✅ Done |
| Set status: Applied, Interview, Offer, Rejected (color-coded) | 1 (MVP) | ✅ Done |
| Filter by status and sort by date | 1 (MVP) | ✅ Done |
| Automated tests + CI/CD pipeline that deploys to Cloud Run | 2 (CI/CD) | ✅ Done |
| Follow-up reminders with a "Needs follow-up" list and "Mark done" | 3 (Features) | ✅ Done |
| Stats page: totals, response rate, interview rate, chart by status | 3 (Features) | ✅ Done |
| AI-drafted follow-up emails and interview prep questions | Future | 🔜 Backlog |
| Cloud SQL database for the deployed app | Future | 🔜 Backlog |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), served by nginx in Docker |
| Backend | Node.js + Express REST API |
| Database | PostgreSQL (in-memory fallback when no database is set) |
| Testing | Jest + Supertest (backend), Vitest (frontend) |
| Containers | Docker + docker-compose |
| CI/CD | GitHub Actions |
| Deployment | Google Cloud Run |

## Project Structure

```
apptrack/
├── backend/
│   ├── src/
│   │   ├── app.js            # Express routes
│   │   ├── validate.js       # Input validation
│   │   ├── stats.js          # Stats calculations
│   │   └── store/            # PostgreSQL and in-memory storage
│   ├── test/                 # Jest + Supertest API tests
│   ├── server.js
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js            # Calls the backend
│   │   ├── utils.js          # Validation, filter, sort and reminder helpers
│   │   ├── components/       # ApplicationForm, ApplicationList, FollowUps, StatsPage
│   │   └── test/             # Vitest tests
│   ├── nginx/                # nginx config template
│   └── Dockerfile
├── .github/workflows/ci-cd.yml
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

## Testing

```bash
cd backend && npm test     # 18 API tests (Jest + Supertest)
cd frontend && npm test    # 9 tests (Vitest)
```

The backend tests cover every API endpoint: creating, listing, updating and deleting applications, validation errors, status changes, filtering, sorting, follow-up reminders, and stats. The frontend tests cover form validation, filtering and sorting, the follow-up reminder logic, and date formatting.

## CI/CD Pipeline

The workflow in `.github/workflows/ci-cd.yml` runs automatically:

| When | What happens |
|---|---|
| A pull request is opened to `main` | Backend tests, frontend tests, and a frontend build run. The PR shows green checks or red X's before merging. |
| Code is pushed or merged to `main` | The same tests run. **Only if both test jobs pass**, the deploy job builds and deploys the backend and frontend to Google Cloud Run. |

If any test fails, the deploy job is skipped, so broken code never reaches the live app.

The deploy job signs in to Google Cloud with a service account. It needs two GitHub repository secrets:

| Secret | Value |
|---|---|
| `GCP_SA_KEY` | JSON key for a service account that can deploy to Cloud Run |
| `GCP_PROJECT_ID` | The Google Cloud project ID |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/applications` | List applications. Optional: `?status=Interview`, `?sort=oldest` |
| GET | `/api/applications/:id` | Get one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application (status, follow-up date, etc.) |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/stats` | Totals by status, response rate, interview rate, offers |

## Deployment

Deployment is automatic through the CI/CD pipeline. To deploy by hand from Google Cloud Shell:

```bash
gcloud run deploy apptrack-backend --source ./backend --region us-central1 --allow-unauthenticated
gcloud run deploy apptrack-frontend --source ./frontend --region us-central1 --allow-unauthenticated \
  --set-env-vars API_URL=https://YOUR-BACKEND-URL.run.app
```

**Known limitation:** the deployed backend has no database connected yet, so it uses in-memory storage and data resets when the service restarts. Locally, docker-compose uses a real PostgreSQL database. Connecting Cloud SQL is next on the backlog.

## Git Workflow

- `main` holds working code only.
- Every feature was built on its own branch and merged into `main` through a pull request, for example `feature/backend-api`, `feature/frontend-ui`, `feature/docker`, `feature/ci-pipeline`, `feature/cd-pipeline`, `feature/follow-up-reminders`, `feature/stats-page`.
- GitHub Actions runs all tests on every pull request before it is merged.

## AI Tool Usage

AI tools were used throughout development, and I reviewed and tested all AI-generated code before committing it.

| Tool | What I used it for |
|---|---|
| Claude (Anthropic) | Planning the MVP and later sprints from my Jira stories |
| Claude | Generating the first version of the Express API, PostgreSQL storage, and React components |
| Claude | Writing the automated tests (18 backend, 9 frontend) |
| Claude | Writing the Dockerfiles, nginx config, docker-compose setup, and the GitHub Actions CI/CD workflow |
| Claude | Building the Sprint 3 features: follow-up reminders and the stats page |
| Claude | Debugging: found a bug where the date field defaulted to tomorrow in the evening because it used UTC instead of local time, and fixed pale chart colors and wrapping dates during polish |
| Claude | Explaining errors during setup, such as a GitHub network error and Cloud Run deployment steps |

**What I learned:** AI is great for getting a working first version quickly, but I still had to understand the code, run the tests, and fix things when they didn't work in my own environment.

## Project Planning

- **Jira:** (add your Jira link)
- **Confluence:** (add your Confluence link)
