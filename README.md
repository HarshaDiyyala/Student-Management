# Student Management System (React + Node.js + Express + MongoDB)

Beginner-friendly full-stack project. Frontend: React/Vite. Backend: Express REST API. Database: MongoDB Atlas (or local MongoDB).

## 1. Requirements
- Node.js 18 or newer
- VS Code
- Git and GitHub account
- MongoDB Atlas account (free tier is enough)

## 2. Run locally

Open two terminals in VS Code.

### Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and update `MONGODB_URI` with your MongoDB Atlas connection string.
```bash
npm run dev
```
Backend runs at http://localhost:5000

### Frontend
In another terminal:
```bash
cd frontend
npm install
```
Create `frontend/.env` using `.env.example` (default is fine for local use).
```bash
npm run dev
```
Open the URL shown by Vite (usually http://localhost:5173).

## 3. MongoDB Atlas setup
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Create a database user and password.
3. In Network Access, allow your development IP. For a beginner deployment exercise, `0.0.0.0/0` allows access from anywhere; use a strong database password and tighten this later.
4. Copy the Node.js connection string and replace `<password>` with your database user's password.
5. Put it in `backend/.env` as `MONGODB_URI=...`.
6. Never upload `.env` files or database passwords to GitHub.

## 4. Deploy backend to Render
1. Push this whole project folder to a GitHub repository.
2. In Render, choose **New + -> Web Service**, connect the repository.
3. Set **Root Directory** to `backend`.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add Environment Variable:
   - `MONGODB_URI` = your Atlas connection string
   - `CLIENT_ORIGIN` = your Vercel frontend URL (add after deploying frontend; you can temporarily leave it unset)
   - `NODE_ENV` = `production`
7. Deploy. Copy the Render service URL, e.g. `https://your-api.onrender.com`.

## 5. Deploy frontend to Vercel
1. In Vercel, import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework preset: Vite.
4. Add Environment Variable:
   - `VITE_API_URL` = your Render URL + `/api` (example: `https://your-api.onrender.com/api`)
5. Deploy.
6. Copy the Vercel URL and add it to Render's `CLIENT_ORIGIN` environment variable. Redeploy the backend.

## 6. Important notes
- This demo includes student CRUD (create, read, update, delete) and search.
- This starter does not include user authentication. Do not use real private student data.
- Render free services may sleep when idle; the first request can take a little longer.
- If you change environment variables, redeploy/restart the relevant service.
- For production use, add authentication, validation, rate limiting, backups, and stricter CORS/security settings.

## API endpoints
- `GET /api/health` - health check
- `GET /api/students?search=...` - list/search students
- `POST /api/students` - add student
- `PUT /api/students/:id` - update student
- `DELETE /api/students/:id` - delete student
