# TaskMatrix — Walking Skeleton (Sprint 14)

Minimum Viable Product (MVP) for the TaskMatrix Capstone focusing on authentication, password hashing, JWT session handling, and protected dashboard routing.

## Features
- User registration (`POST /api/auth/register`) with `bcryptjs` salting and hashing before saving to MongoDB
- User login (`POST /api/auth/login`) issuing signed JSON Web Tokens (`jsonwebtoken`)
- JWT authorization guard verifying `Authorization: Bearer <token>` on `/api/tasks`
- Client route protection (`/login`, `/register`, `/dashboard`) storing tokens in `localStorage` and redirecting unauthenticated/expired sessions to `/login`

## Local Setup

```bash
npm install
cp .env.example .env
```

Set `MONGODB_URI` and `JWT_SECRET` in `.env`, then run:

```bash
npm run dev
```

## Deployment (Vercel)
Import this repository into Vercel and add `MONGODB_URI` and `JWT_SECRET` in **Settings -> Environment Variables**.
