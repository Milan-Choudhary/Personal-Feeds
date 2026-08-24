# Personal Feed Backend

Express API for authentication, articles, profile management, and preferences.

## Run With CMD

From the project root:

```bat
cd backend
npm.cmd install
copy .env.example .env
npm.cmd run dev
```

The API runs on:

```text
http://localhost:5000/api
```

## Check Backend Syntax

```bat
npm.cmd run check
```

## Environment

Edit `.env` after copying `.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/personal-feed
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
PUBLIC_NEWS_RETENTION_DAYS=5
```

Fetched public articles are refreshed periodically and removed after the configured retention period. Publisher-created articles are retained because they belong to a user.

## Endpoints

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
- `GET /api/users/articles`

Protected endpoints require:

```text
Authorization: Bearer YOUR_TOKEN
```
