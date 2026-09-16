# Personal Feed Interview Questionnaire

Use these answers as speaking points. Keep the explanation conversational and adapt the level of detail to the interviewer.

## Project Overview

### 1. What is Personal Feed?

Personal Feed is a full-stack article discovery and publishing platform. Users can register, log in, browse articles, create and manage their own articles, save or like articles, manage their profile and interests, and view personalized dashboard sections.

### 2. What problem does it solve?

It brings article discovery and personal content management into one application. A user can read content, express preferences through interests, save or like useful articles, and return to those articles later instead of managing that information separately.

### 3. What technologies did you use?

- Frontend: React 19, Vite, React Router, Axios, and Lucide icons.
- Backend: Node.js, Express, and JavaScript modules.
- Database: MongoDB with Mongoose.
- Authentication: JWT and bcryptjs.
- Styling: Responsive CSS.

### 4. How is the project structured?

The frontend and backend are separate applications. The React frontend contains pages, reusable components, contexts, hooks, and an Axios API client. The backend follows a route-controller-service-model structure. Routes define endpoints, controllers handle HTTP concerns, services contain business logic, and Mongoose models define the database schema.

## Frontend Questions

### 5. How does the frontend communicate with the backend?

The frontend uses a shared Axios instance in `src/services/api.js`. Its base URL comes from `VITE_API_URL`, with `http://localhost:5000/api` as the local default. A request interceptor reads the JWT from local storage and adds it as a Bearer token. A response interceptor removes an invalid token after a 401 response.

### 6. How is authentication managed in React?

`AuthContext` exposes the current user, loading state, login, registration, logout, and a method to refresh the user from the API. On startup, it checks for a stored token and calls `/auth/me`. `ProtectedRoute` prevents unauthenticated users from opening dashboard, profile, and preference pages.

### 7. What pages and user flows are available?

Public users can open the home page, article details, login, and registration pages. Authenticated users can access the dashboard, create or edit articles, view bookmarks and liked articles, update preferences, and update their profile. React Router handles these page transitions and nested dashboard routes.

### 8. How do likes and bookmarks work in the UI?

The UI sends a toggle request for the selected article. The backend updates the corresponding user array and article counter, and the frontend refreshes the user state so active icons and counts remain consistent. The same data is used to populate the liked and bookmarked dashboard views.

## Backend and Database Questions

### 9. How does a typical article request flow through the backend?

A request enters Express, passes through authentication or optional-auth middleware, and is matched by an article route. The controller validates the request and calls an article service. The service builds the MongoDB query or update through Mongoose, and the controller returns a JSON response. Central error middleware handles unknown routes and failures.

### 10. How does JWT authentication work?

During registration or login, the server verifies the credentials, signs a JWT containing the user ID, and returns it to the client. Protected requests send the token in the `Authorization: Bearer <token>` header. The `protect` middleware verifies the signature and looks up the user before allowing the request to continue.

### 11. How are passwords protected?

Passwords are hashed with bcryptjs before they are stored. The password field is configured with `select: false`, so it is not returned by normal queries. During login it is explicitly selected, compared with the submitted password, and never included in the returned user object.

### 12. How do you prevent users from editing someone else’s articles?

The update and delete services query by both the article ID and the authenticated user’s ID: `{ _id: articleId, owner: userId }`. This means a valid login alone is not enough; the user must also own the article.

### 13. What data is stored for a user?

The user document stores the name, normalized email, hashed password, avatar, interests, and references to saved, liked, and read articles. Preferences are stored separately so they can evolve independently from core account data.

### 14. What data is stored for an article?

An article stores its title, summary, content, category, author, source information, image, tags, publication date, reading time, language, feature/trending flags, view/like/bookmark counters, and optional owner reference. There are indexes for source URLs, publication dates, trending content, and text search.

### 15. How are public and user-created articles treated differently?

Public articles can be refreshed from the configured public news source and are subject to the configured retention period. User-created articles have an owner and are retained as user content. Both types use the same Article model, which keeps the reading experience consistent.

## Personalization Questions

### 16. How does the recommendation logic work?

The recommendation service calculates a ranking score for each article. It combines recency, views, likes, bookmarks, trending status, overlap with user interests and favorite topics, preferred categories, categories from read history, and whether the user has already liked or saved the article. Already-read articles receive a penalty. The results are sorted by score and then publication date.

### 17. Is this machine-learning recommendation?

No. It is a deterministic, content-based ranking system rather than a trained machine-learning model. That makes it easy to understand and test, and it avoids needing a separate model-serving system. A future version could use collaborative filtering or a learned ranking model after collecting enough interaction data.

### 18. How do search and filtering work?

The article service supports category filtering, case-insensitive author filtering, and MongoDB text search across fields such as title, summary, description, content, category, and tags. The text index is defined on the Article schema.

## Design and Quality Questions

### 19. What security measures are included?

The project hashes passwords, uses signed and expiring JWTs, protects private routes, validates MongoDB object IDs, restricts article updates and deletes to owners, limits JSON request size, and configures CORS for the frontend origin. Secrets and database configuration are read from environment variables.

### 20. What would you improve next?

I would add automated backend and frontend tests, request-schema validation, pagination, rate limiting, stronger security headers, refresh-token or httpOnly-cookie authentication, and better observability. I would also improve recommendation evaluation with measurable engagement metrics and add comments or richer reactions.

### 21. What was a challenging part of the project?

Keeping authentication state consistent across the frontend and backend was an important challenge. The solution was to centralize the token handling in Axios and the user lifecycle in `AuthContext`, while keeping authorization decisions on the backend rather than trusting the client.

### 22. How would you explain an important tradeoff?

Storing liked, saved, and read article IDs directly on the user document makes the common dashboard queries simple and fast for a small or medium application. At very large scale, those arrays could grow too much, so I would move interactions into a separate collection with compound indexes and possibly aggregate counters asynchronously.

### 23. How would you deploy it?

I would deploy the React build to a static hosting service or CDN and deploy the Express API to a Node-compatible service. MongoDB Atlas would provide the database. Production environment variables would define the database URI, JWT secret, client origin, API URL, and news retention settings. I would also add CI checks for syntax, build, tests, and environment configuration.

## Short Project Introduction

> Personal Feed is a full-stack React and Node.js article platform. It uses JWT authentication, Express services, and MongoDB to support article publishing, personalized discovery, likes, bookmarks, preferences, and protected user workflows. The recommendation layer is a transparent content-based ranking system built from interests, categories, engagement, recency, and reading history.

## Points to Avoid Overclaiming

- The recommendation system is rule-based, not machine learning.
- The project does not currently include comments, image uploads, or external AI services.
- Authentication uses a client-stored JWT; production hardening could move tokens to secure httpOnly cookies.
- Automated test coverage and pagination are future improvements rather than completed features.