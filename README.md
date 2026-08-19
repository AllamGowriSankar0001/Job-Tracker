# Job Application Tracker + Cold Email Platform

MERN app for tracking job applications, interviews, follow-ups, and sending Gmail cold emails with encrypted App Passwords.

This project lives in `job-tracker`. It reuses the same MongoDB Atlas cluster as the Daily Learning Tracker (`tracker`) but a **separate database name** (`jobtracker`) so user schemas do not collide.

## Features

- Register, login, logout, profile, and password change
- Manual job applications (including saved/interested roles before applying)
- Status pipeline with history (saved → applied → screening → interview → offer → accepted, plus rejected / withdrawn / no response)
- Interview rounds per application
- Follow-up dates (today, upcoming, overdue)
- Dashboard statistics and pipeline overview
- Reusable cold-email templates with `{{variables}}`
- Cold-email composer, send history, and optional link to an application
- Gmail SMTP via App Password (AES-256-GCM encryption at rest)
- Per-user data isolation and JWT auth on every resource API
- Rate limiting for cold-email sending

## Local setup

```bash
cd job-tracker
copy .env.example .env
copy server\.env.example server\.env
npm install
```

Run **two terminals**:

Backend:

```bash
cd server
npm run dev
```

Frontend (project root):

```bash
npm run dev
```

Fill `server/.env` with MongoDB, JWT, and encryption values. Keep root `.env` as frontend-only.

- Frontend: http://localhost:5173
- API: http://localhost:5000 (the React app calls this URL from `API_URL` / `VITE_API_URL`)

## Environment variables

Use **two files**. Never put backend secrets in the frontend file.

### Frontend (`.env` at repo root)

| Variable | Purpose |
|----------|---------|
| `API_URL` | Backend origin the browser calls directly, e.g. `http://localhost:5000`. Required. |

Example production:

```env
API_URL=https://your-api.example.com
```

### Backend (`server/.env`)

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Signs auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_ORIGIN` | Allowed frontend origin(s), comma-separated |
| `PORT` | API port (default `5000`) |
| `EMAIL_CREDENTIAL_ENCRYPTION_KEY` | 32-byte key as **64 hex characters** for AES-256-GCM |
| `COLD_EMAIL_RATE_LIMIT` | Max sent cold emails per window (default `20`) |
| `COLD_EMAIL_RATE_WINDOW_MINUTES` | Rate-limit window (default `60`) |
| `MAX_EMAIL_BODY_LENGTH` | Max email body characters (default `10000`) |

Generate an encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never put `EMAIL_CREDENTIAL_ENCRYPTION_KEY`, `JWT_SECRET`, or `MONGODB_URI` in frontend env vars. Vite only reads the root `.env`.

## Deploy

Do **not** use `npm run dev` on Render or Vercel. That is local only.

### Backend (Render)

1. New **Web Service** → this GitHub repo.
2. Commands:

| Field | Value |
|-------|--------|
| Build command | `npm install` |
| Start command | `npm run start:server` |

3. Environment variables (same as `server/.env`):

- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN=7d`
- `CLIENT_ORIGIN` = your Vercel URL, e.g. `https://job-tracker.vercel.app`
- `EMAIL_CREDENTIAL_ENCRYPTION_KEY`
- `COLD_EMAIL_RATE_LIMIT=20`
- `COLD_EMAIL_RATE_WINDOW_MINUTES=60`

Render sets `PORT` itself. After deploy, copy the Render URL, e.g. `https://job-tracker-api.onrender.com`.

### Frontend (Vercel)

1. Import the same repo.
2. Commands (usually auto-detected):

| Field | Value |
|-------|--------|
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

3. Environment variable (the only frontend secret-safe var):

```env
VITE_API_URL=https://your-service.onrender.com
```

No trailing slash. Redeploy the frontend after you set this.

Order: deploy **Render first**, then set `VITE_API_URL` on Vercel, then deploy the frontend. Update Render `CLIENT_ORIGIN` to the Vercel URL.

## Gmail App Password setup

Do **not** use your normal Gmail password.

1. Enable 2-Step Verification on the Google account.
2. Create a [Gmail App Password](https://myaccount.google.com/apppasswords).
3. In the app, open **Email Settings** and enter the Gmail address and App Password.
4. The server verifies SMTP, then encrypts the App Password with AES-256-GCM before storing it in MongoDB.
5. The App Password is never returned by the API and is never stored in `localStorage`.

## Security

- Passwords hashed with bcrypt
- JWT Bearer auth; every query is scoped by `userId`
- Gmail App Passwords stored only as `encryptedAppPassword` (`select: false`)
- SMTP errors sanitized so credentials are not leaked
- CORS restricted to `CLIENT_ORIGIN`
- Cold-email rate limit is configurable

## Scripts

| Command | Purpose |
|---------|---------|
| `cd server` then `npm run dev` | Backend only |
| `npm run dev` (repo root) | Frontend only |
| `npm run dev:all` | API + React together |
| `npm test` | Backend tests (in-memory MongoDB; SMTP mocked) |
| `npm run build` | Production client build (Vercel) |
| `npm run start:server` | Production API (Render) |

## API documentation

All protected routes require `Authorization: Bearer <token>`.

Success: `{ "success": true, "data": ... }`  
Error: `{ "success": false, "message": "..." }`

### Auth

| Method | Path | Notes |
|--------|------|--------|
| POST | `/api/auth/register` | `{ name, email, password }` |
| POST | `/api/auth/login` | `{ email, password }` |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/profile` | `{ name, profile }` |
| PUT | `/api/auth/password` | `{ currentPassword, newPassword }` |

### Applications

| Method | Path |
|--------|------|
| GET | `/api/applications` | Query: `status`, `company`, `source`, `location`, `tags`, `q`, `from`, `to`, `page`, `limit` |
| GET | `/api/applications/stats` |
| GET | `/api/applications/follow-ups` |
| GET | `/api/applications/follow-ups/today` |
| GET | `/api/applications/follow-ups/upcoming` |
| GET | `/api/applications/follow-ups/overdue` |
| GET | `/api/applications/:id` |
| POST | `/api/applications` |
| PUT | `/api/applications/:id` |
| DELETE | `/api/applications/:id` |
| PATCH | `/api/applications/:id/status` | `{ status, note }` |
| GET | `/api/applications/:id/interviews` |
| POST | `/api/applications/:id/interviews` |

### Interviews

| Method | Path |
|--------|------|
| GET | `/api/interviews` | Upcoming/open rounds |
| GET | `/api/interviews/:id` |
| PUT | `/api/interviews/:id` |
| DELETE | `/api/interviews/:id` |

### Email settings

| Method | Path |
|--------|------|
| GET | `/api/email/settings` | Never includes the App Password |
| POST | `/api/email/settings` | `{ emailAddress, appPassword }` |
| POST | `/api/email/settings/test` | Optional body credentials, or stored config |
| DELETE | `/api/email/settings` |

### Cold emails

| Method | Path |
|--------|------|
| GET | `/api/cold-emails` |
| POST | `/api/cold-emails` |
| POST | `/api/cold-emails/preview` | Template variable replacement |
| POST | `/api/cold-emails/test` | Sends a test to the configured Gmail address |
| GET | `/api/cold-emails/:id` |
| PUT | `/api/cold-emails/:id` |
| DELETE | `/api/cold-emails/:id` |
| POST | `/api/cold-emails/:id/send` |

### Templates

| Method | Path |
|--------|------|
| GET | `/api/cold-email-templates` |
| POST | `/api/cold-email-templates` |
| GET | `/api/cold-email-templates/:id` |
| PUT | `/api/cold-email-templates/:id` |
| DELETE | `/api/cold-email-templates/:id` |

## MongoDB models

- `User` (profile + encrypted email settings)
- `Application`
- `Interview`
- `ColdEmail`
- `ColdEmailTemplate`
