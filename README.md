# Task Tracker

A personal self-accountability task tracker built for daily use — especially suited for ADHD/depression management. Tracks recurring tasks across multiple frequencies, shows daily progress, and generates date-range completion reports.

---

## Stack

| Layer | Technology |
|---|---|
| Backend | Java 21 · Spring Boot 3.2 · Spring Security · Spring Data JPA |
| Frontend | Vanilla TypeScript · Vite 5 |
| Database (dev) | H2 in-memory |
| Database (prod) | PostgreSQL 16 |
| Auth | BCrypt passwords · server-side session cookies |
| Containerisation | Docker · Docker Compose · Nginx |

---

## Features

- **Multi-user** — users see only their own tasks; full session isolation
- **Four task frequencies** — Daily, Hourly, Weekly (day-of-week captured at creation), Monthly (day-of-month captured at creation)
- **Auto-generated daily instances** — opening any date auto-creates the day's task list
- **Daily view** — date navigation, per-status filter, status dropdowns, bulk Save Day
- **Completion report** — date-range summary: done count, undone count, completion %, task name chips
- **Soft delete** — deleting a task removes future pending instances but preserves all history

---

## Project Structure

```
personal-task-tracker-self_accountability/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/tasktracker/
│       │   ├── TaskTrackerApplication.java
│       │   ├── config/
│       │   │   └── SecurityConfig.java        # BCrypt, session auth, CORS
│       │   ├── model/
│       │   │   ├── User.java
│       │   │   ├── Task.java                  # Frequency: DAILY HOURLY WEEKLY MONTHLY
│       │   │   └── TaskInstance.java           # Status: PENDING IN_PROGRESS DONE NA
│       │   ├── repository/
│       │   │   ├── UserRepository.java
│       │   │   ├── TaskRepository.java
│       │   │   └── TaskInstanceRepository.java
│       │   ├── dto/
│       │   │   ├── TaskDto.java
│       │   │   ├── TaskInstanceDto.java
│       │   │   ├── DailyReportDto.java
│       │   │   ├── StatusUpdateDto.java
│       │   │   └── BulkSaveDto.java
│       │   ├── service/
│       │   │   ├── UserService.java
│       │   │   ├── TaskService.java           # Frequency logic, soft-delete
│       │   │   └── ReportService.java
│       │   └── controller/
│       │       ├── AuthController.java        # /api/auth/*
│       │       ├── TaskController.java        # /api/tasks/*
│       │       ├── DailyController.java       # /api/daily/*
│       │       └── ReportController.java      # /api/reports/*
│       └── resources/
│           ├── application.yml                # Shared (port 8080, logging)
│           ├── application-dev.yml            # H2, ddl-auto: create-drop, sql logs
│           └── application-prod.yml           # PostgreSQL via env vars
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf                             # /api proxy + SPA fallback
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts                         # dev proxy /api → :8080
│   └── src/
│       ├── main.ts                            # Entry, routing, auth guard, logout
│       ├── router.ts                          # Hash-based SPA router
│       ├── api.ts                             # Typed fetch wrapper + all API calls
│       ├── auth.ts                            # Login/Register page logic
│       ├── style.css                          # Dark high-contrast theme
│       └── pages/
│           ├── tasks.ts                       # Add · list · delete tasks
│           ├── daily.ts                       # Date nav · filter · bulk save
│           └── report.ts                      # Date-range summary table
├── docker-compose.yml                         # Dev: H2, no external DB
├── docker-compose.prod.yml                    # Prod: PostgreSQL + Nginx
└── README.md
```

---

## Local Development

### Prerequisites

| Tool | Minimum version |
|---|---|
| Java JDK | 21 |
| Maven | 3.9 |
| Node.js | 20 |
| npm | 10 |

### 1 — Start the backend

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

The server starts on **http://localhost:8080** with an H2 in-memory database.
Schema is created fresh on every start (`ddl-auto: create-drop`). SQL statements are printed to the console.

**H2 browser console** — useful for inspecting data during development:

```
URL:      http://localhost:8080/h2-console
JDBC URL: jdbc:h2:mem:tasktracker
Username: sa
Password: (leave blank)
```

### 2 — Start the frontend

Open a second terminal:

```bash
cd frontend
npm install       # first time only
npm run dev
```

The app is served at **http://localhost:5173**.
All `/api/*` requests are proxied automatically to `localhost:8080` by the Vite dev server — no CORS issues, no manual config needed.

### Typical dev workflow

1. Open http://localhost:5173
2. Register → auto-logged-in → lands on Daily view
3. Go to **Tasks** → add tasks with different frequencies
4. Go to **Daily** → navigate dates → update statuses → Save Day
5. Go to **Report** → pick a date range → view completion summary
6. Inspect raw data at http://localhost:8080/h2-console if needed

---

## Production Deployment

### Prerequisites

- Docker Engine 24+
- Docker Compose v2

### 1 — Create an environment file

Create a `.env` file in the project root (same directory as `docker-compose.prod.yml`):

```env
DB_USER=tasktracker
DB_PASS=choose_a_strong_password_here
```

> `.env` is listed in `.gitignore` — it will not be committed.

### 2 — Build and start

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

This starts three containers:

| Container | Role | Exposed port |
|---|---|---|
| `postgres` | PostgreSQL 16 database | internal only |
| `backend` | Spring Boot API | internal only |
| `frontend` | Nginx serving static build + API proxy | **80** |

The app is available at **http://localhost** (or your server's IP/domain).

### 3 — Check health

```bash
# View running containers
docker-compose -f docker-compose.prod.yml ps

# Tail backend logs
docker-compose -f docker-compose.prod.yml logs -f backend

# Tail all logs
docker-compose -f docker-compose.prod.yml logs -f
```

### 4 — Stop and remove

```bash
# Stop containers (data volume preserved)
docker-compose -f docker-compose.prod.yml down

# Stop and also delete the database volume (destructive — all data lost)
docker-compose -f docker-compose.prod.yml down -v
```

### Production notes

- Database schema is managed with `ddl-auto: update` — safe to restart without data loss
- Data persists in a named Docker volume `postgres_data` across container restarts
- Backend only starts after PostgreSQL passes its healthcheck (`pg_isready`)
- Nginx forwards `/api/` requests to the backend container and serves `index.html` for all other paths (SPA fallback)

---

## Dev Docker (H2 — no external database)

To build and run the full stack in Docker locally without PostgreSQL:

```bash
docker-compose up --build
```

| Service | URL |
|---|---|
| Frontend (Nginx) | http://localhost |
| Backend (direct) | http://localhost:8080 |

> Data is held in H2 memory and is lost when the backend container restarts.

---

## Data Model

```
users
  id          BIGINT PK
  username    VARCHAR unique, 3–50 chars
  password    VARCHAR BCrypt hash
  created_at  TIMESTAMP

tasks
  id          BIGINT PK
  user_id     BIGINT FK → users
  name        VARCHAR
  frequency   ENUM(DAILY, HOURLY, WEEKLY, MONTHLY)
  active      BOOLEAN  (soft-delete flag)
  week_day    INT      (ISO 1=Mon … 7=Sun — set at task creation for WEEKLY)
  month_day   INT      (1–31 — set at task creation for MONTHLY)
  created_at  TIMESTAMP

task_instances
  id          BIGINT PK
  task_id     BIGINT FK → tasks
  user_id     BIGINT FK → users
  date        DATE
  status      ENUM(PENDING, IN_PROGRESS, DONE, NA)
  updated_at  TIMESTAMP
  UNIQUE (task_id, date)
```

**Frequency logic** — a task appears on a date when:

| Frequency | Condition |
|---|---|
| `DAILY` | always |
| `HOURLY` | always |
| `WEEKLY` | `date.dayOfWeek == task.week_day` |
| `MONTHLY` | `date.dayOfMonth == task.month_day` |

Instances are auto-created (status `PENDING`) the first time `GET /api/daily/{date}` is called for a date that has no existing instance for a matching active task.

---

## API Reference

All endpoints are prefixed with `/api`. Authentication uses session cookies — include `credentials: 'include'` in fetch calls. Unauthenticated requests to protected endpoints return HTTP 401.

### Auth — `/api/auth`

| Method | Path | Body | Response | Notes |
|---|---|---|---|---|
| `POST` | `/register` | `{ username, password }` | `{ id, username }` | min 3/6 chars; auto-logs in |
| `POST` | `/login` | `{ username, password }` | `{ id, username }` | sets session cookie |
| `POST` | `/logout` | — | `{ message }` | invalidates session |
| `GET` | `/me` | — | `{ id, username }` | 401 if not logged in |

### Tasks — `/api/tasks`

| Method | Path | Body | Response | Notes |
|---|---|---|---|---|
| `GET` | `/` | — | `Task[]` | active tasks only |
| `POST` | `/` | `{ name, frequency }` | `Task` | 201 Created |
| `DELETE` | `/{id}` | — | `{ message }` | soft-delete; clears future non-DONE instances |

`frequency` values: `DAILY` `HOURLY` `WEEKLY` `MONTHLY`

### Daily — `/api/daily`

| Method | Path | Body | Response | Notes |
|---|---|---|---|---|
| `GET` | `/{date}` | — | `TaskInstance[]` | date format: `yyyy-MM-dd`; auto-creates instances |
| `PUT` | `/instances/{id}` | `{ status }` | `TaskInstance` | updates a single instance |
| `POST` | `/{date}/save` | `[{ instanceId, status }]` | `{ message, count }` | bulk update |

`status` values: `PENDING` `IN_PROGRESS` `DONE` `NA`

### Reports — `/api/reports`

| Method | Path | Params | Response |
|---|---|---|---|
| `GET` | `/` | `from=yyyy-MM-dd&to=yyyy-MM-dd` | `DailyReport[]` |

`DailyReport` shape:
```json
{
  "date": "2026-02-23",
  "totalDone": 3,
  "totalUndone": 1,
  "doneNames": ["Morning Exercise", "Read", "Meditate"],
  "undoneNames": ["Weekly Review"]
}
```

---

## Manual Test Checklist

Run through these steps after any significant change to verify end-to-end behaviour.

1. **Register** → enter username + password → confirm redirect to Daily view
2. **Add tasks** → go to Tasks → add "Morning Exercise" (Daily) and "Weekly Review" (Weekly)
3. **Daily — today** → go to Daily → confirm both tasks appear → set Morning Exercise to **Done** → click Save Day → confirm "Saved 1 change"
4. **Daily — yesterday** → change date back one day → confirm both tasks appear as Pending
5. **Report** → go to Report → set range to include today → click Load Report → confirm today's row shows 1 done, 1 undone
6. **Delete task** → go to Tasks → delete "Weekly Review" → confirm it no longer appears in future dates
7. **User isolation** → open a private/incognito tab → register a second user → confirm that user's task list is empty

---

## Troubleshooting

**Backend fails to start — port 8080 in use**
```bash
# Find and kill the process using port 8080
lsof -ti:8080 | xargs kill -9    # macOS/Linux
netstat -ano | findstr :8080      # Windows (then taskkill /PID <pid> /F)
```

**Frontend dev proxy not reaching backend**
Ensure the backend is running first (`mvn spring-boot:run`) before starting Vite. The proxy target is hardcoded to `http://localhost:8080` in `vite.config.ts`.

**H2 console shows no tables**
The schema is created after the first request hits the app context. Make one API call (e.g., `POST /api/auth/register`) and then refresh the H2 console.

**Docker prod: containers start but app is unavailable**
Check that the backend finished starting before Nginx begins serving:
```bash
docker-compose -f docker-compose.prod.yml logs backend | tail -20
```
Look for `Started TaskTrackerApplication`. The postgres healthcheck should prevent premature startup, but cold image pulls can take a moment.

**`DB_PASS is required` error on prod startup**
The `.env` file must exist in the same directory you run `docker-compose` from, and must contain `DB_PASS=...`. Double-check with `cat .env`.
