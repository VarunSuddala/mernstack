# TalentBridge

Phase 1 MVP for the campus placement readiness platform.

## Structure

- `server/`: Express, MongoDB, JWT auth, refresh token flow, RBAC, batches, training, assessments, leaderboard, TPO analytics
- `client/`: React + Vite app with role-aware navigation and Phase 1 module pages

## Backend status

Implemented:

- MongoDB connection bootstrap
- `User`, `StudentProfile`, `Batch`, `TrainingProgress`, `Assessment`, `Question`, `Result`, and `Leaderboard` models
- Auth endpoints: register, login, refresh, logout, forgot password, reset password
- Profile CRUD and resume upload
- Batch management for TPO/admin
- Training topic tracking for trainers
- Assessment creation and attempts
- Leaderboard aggregation routes
- TPO dashboard analytics routes
- Access-token auth middleware and RBAC checks
- Request monitoring with request IDs and structured logs
- Rate limiting for auth, API traffic, and uploads
- Validation middleware on high-risk write routes
- Gmail SMTP email delivery for password reset
- Health route: `GET /api/v1/health`

## Frontend status

Implemented:

- Public landing page
- Redux auth store and token refresh flow
- Login and register flows
- Student profile editor and resume upload
- Role-aware navigation
- Dashboard, batches, training, assessments, leaderboard, and TPO analytics pages

## Run locally

1. In `server/`, copy `.env.example` to `.env` and set secrets.
   - Set `EMAIL_USER=suddalavarun12@gmail.com`
   - Set `EMAIL_PASSWORD` to your Gmail app password in local `.env`
   - Keep `ENABLE_EMAIL_DELIVERY=true` if you want password-reset emails sent
2. In `client/`, copy `.env.example` to `.env` if you need custom API URLs.
3. Install dependencies in both apps:
   - `npm install` inside `server/`
   - `npm install` inside `client/`
4. Start the backend: `npm run dev`
5. Start the frontend: `npm run dev`

### Backend `.env` example

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/talentbridge
CLIENT_URL=http://localhost:5173
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_RESET_SECRET=your_reset_secret
EMAIL_USER=suddalavarun12@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
EMAIL_FROM=suddalavarun12@gmail.com
ENABLE_EMAIL_DELIVERY=true
NODE_ENV=development
```

### Frontend `.env` example

```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SERVER_URL=http://localhost:5000
```

### Commands

Backend:

```bash
cd /home/varun/varun/talentbridge/server
npm install
npm run dev
```

Frontend:

```bash
cd /home/varun/varun/talentbridge/client
npm install
npm run dev
```

### Local services

- MongoDB must be running locally on `mongodb://127.0.0.1:27017`
- Frontend runs at `http://localhost:5173`
- Backend health check is available at `http://localhost:5000/api/v1/health`

### Role setup note

- Public registration currently allows only `student` and `recruiter`
- `admin`, `tpo`, and `trainer` users should be created manually in MongoDB or through a future admin/invite flow

## Monitoring and Email Notes

- Every request now gets an `X-Request-Id` header and a structured server log entry.
- Auth and reset endpoints are rate-limited to slow brute-force and abuse.
- Gmail should be used with an App Password, not your normal Gmail password.

## Recommended next build slice

Follow your planned sequence:

1. Add invite/admin management flows for `tpo` and `trainer` users
2. Replace local resume storage with Cloudinary or S3
3. Add tests, seed data, and deployment config
