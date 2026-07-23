# Personal Feed

A production-ready full-stack foundation for a personalized article feed with JWT authentication, CRUD articles, profiles, and user preferences.

## Stack

- Frontend: React 19, Vite, React Router, Axios, modern CSS
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs

## Prerequisites

- Node.js 20+
- MongoDB running locally or a MongoDB Atlas connection string

## Backend Setup

Using Command Prompt:

```bat
cd backend
npm.cmd install
copy .env.example .env
npm.cmd run dev
```

Update `backend/.env` if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/personal-feed
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and expects the backend at `http://localhost:5000`.

## API

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Articles

- `GET /api/articles`
- `GET /api/articles/:id`
- `POST /api/articles`
- `PUT /api/articles/:id`
- `DELETE /api/articles/:id`

### User

- `GET /api/users/profile`
- `PUT /api/users/profile`
- `GET /api/users/preferences`
- `PUT /api/users/preferences`

## Notes

- Article write endpoints are protected and assign ownership to the authenticated user.
- Preferences are created lazily the first time they are requested or updated.
- No AI, recommendation engines, external APIs, or generated content are included.
