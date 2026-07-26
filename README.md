# Personal Feed

Personal Feed is a full-stack article platform built for managing and discovering content in a personalized way. It includes user authentication, article CRUD, saved/bookmarked articles, likes, user preferences, and dashboard views.

## Tech Stack

- Frontend: React 19, Vite, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT, bcryptjs
- Styling: Modern CSS with responsive layout

## Core Features

- User registration and login with JWT-based authentication
- Create, read, update, and delete article content
- Save/bookmark articles for later read access
- Like articles and display active visual state for liked items
- View saved and liked articles on the dashboard
- Manage user profile information and preferences
- Article category selection with custom category support
- Protected API routes for authenticated actions

## Repository Structure

- `backend/`
  - `src/app.js` - Express application setup
  - `src/server.js` - Server entry point
  - `src/routes/` - API route definitions
  - `src/controllers/` - Request handlers
  - `src/services/` - Business logic and data access
  - `src/models/` - Mongoose schemas
  - `src/middleware/` - Auth and error handling middleware
  - `src/config/` - Environment and database configuration
- `frontend/`
  - `src/App.jsx` - React router and app shell
  - `src/pages/` - Page components like Home, Dashboard, ArticleView
  - `src/components/` - Reusable UI components
  - `src/context/` - Auth and theme context
  - `src/services/api.js` - Axios client configured for backend requests
  - `src/utils/` - Helper functions

## Getting Started

### Prerequisites

- Node.js 20 or higher
- MongoDB running locally or accessible via Atlas

### Backend Setup

From the repository root:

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

### Frontend Setup

From the repository root:

```bash
cd frontend
npm install
npm run dev
```

The frontend is expected to run at `http://localhost:5173` and communicate with the backend at `http://localhost:5000`.

### Run Both Services

Open two terminals and run each service separately:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

## API Endpoints

### Auth

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate and receive JWT
- `GET /api/auth/me` - Get current user profile (requires auth)

### Articles

- `GET /api/articles` - List all articles
- `GET /api/articles/:id` - Get a single article by ID
- `POST /api/articles` - Create a new article (requires auth)
- `PUT /api/articles/:id` - Update an article (requires auth)
- `DELETE /api/articles/:id` - Delete an article (requires auth)

### User

- `GET /api/users/profile` - Get authenticated user's profile
- `PUT /api/users/profile` - Update profile details
- `GET /api/users/preferences` - Fetch user preferences
- `PUT /api/users/preferences` - Update preferences
- `GET /api/users/articles` - List articles created by the authenticated user
- `GET /api/users/bookmarks` - List saved/bookmarked articles for the authenticated user
- `GET /api/users/likes` - List liked articles for the authenticated user
- `POST /api/users/articles/:id/bookmark` - Toggle bookmark state for an article
- `POST /api/users/articles/:id/like` - Toggle like state for an article

## Frontend Behavior

- Logged-in users can like and bookmark articles from the article card or detail page.
- Active state is reflected visually using button and icon color changes.
- The dashboard supports article creation and editing, with category selection including custom category entry.
- User preferences are stored and surfaced across the frontend.

## Notes

- Bookmarks and likes are persisted per user in the database.
- The backend uses JWT tokens for route protection and user session management.
- The frontend uses Axios to communicate with backend routes and automatically includes authentication headers when signed in.
- No external AI or recommendation services are integrated.

## Contributing

Feel free to extend the platform with features like:

- Search and filtering by category or author
- Pagination for article listings
- Image upload support
- Commenting and article reactions

## License

This project is available for learning and improvement. Update this section with the chosen license if needed.
