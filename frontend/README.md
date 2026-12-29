# OU SASE Frontend

Next.js App Router site. It reads and writes the FastAPI backend. There is no Firebase or Cloudinary client.

## Setup

Node 22 (see `.nvmrc`).

```bash
cp .env.example .env.local
npm install
npm run dev
```

`NEXT_PUBLIC_API_URL` defaults to `http://localhost:8000` when unset. Start the API with Docker Compose from the repo root first (see the root README).

Open http://localhost:3000.

- `/login` and `/signup` — email and password. New accounts are members.
- `/portal` — a member's own profile. Photo and resume are required and public.
- `/admin` — admin and exec tools. Members are turned away.

Public pages fall back to the seeded homepage copy, and to sample members or sponsors in development, when the API is down. `npm run build` does not need a running API.

## Scripts

```bash
npm run test
npm run lint
npm run build
```

The SASEHacks route is left as it was.
