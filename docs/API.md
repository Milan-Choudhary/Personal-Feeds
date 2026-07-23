# Personal Feed API

Base URL: `http://localhost:5000/api`

Protected endpoints require:

```http
Authorization: Bearer <token>
```

## Authentication

### Register

`POST /auth/register`

```json
{
  "name": "Jane Reader",
  "email": "jane@example.com",
  "password": "password123"
}
```

### Login

`POST /auth/login`

```json
{
  "email": "jane@example.com",
  "password": "password123"
}
```

### Current User

`GET /auth/me`

## Articles

`GET /articles` supports optional query parameters:

- `category`
- `author`
- `search`

Article mutation endpoints are protected.

## Users

Profile and preference routes are protected.

