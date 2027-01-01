# Prompts Log (Sprint 14)

Prompts used to build the TaskMatrix Walking Skeleton (Authentication & Protected Routes).

1. **Database & User Schema**
   "Create a Mongoose User model (`name`, `email`, `password`, `role`) with a pre-save hook using `bcryptjs` (`genSalt(10)` + `hash`) so plain-text passwords are never stored in MongoDB."

2. **JWT Auth Endpoints & Middleware**
   "Implement `/api/auth/register` and `/api/auth/login` Next.js route handlers that sign a JWT with `jsonwebtoken`, plus a `verifyAuthHeader` guard to protect `/api/tasks` routes."

3. **Client Auth Flow & Route Protection**
   "Build `/register`, `/login`, and `/dashboard` pages. Persist the returned JWT in `localStorage`, attach it as `Authorization: Bearer <token>` on `/api/tasks` calls, and redirect unauthenticated or 401 responses back to `/login`."
