# OU SASE

Society of Asian Scientists and Engineers at the University of Oklahoma.

The site is a Next.js frontend and a FastAPI backend. Accounts, member profiles, sponsors, events, and editable site copy live in PostgreSQL. Photos and resumes are public files on Cloudflare R2. Authentication is email and password with JWTs.

## Local setup

Requirements: Docker, Node 22, and [uv](https://docs.astral.sh/uv/).

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env.local
docker compose up --build
```

The API listens on http://localhost:8000 (`/health` and `/metrics`). In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The first admin is created from `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in `.env` when that email does not exist yet. Change those values before sharing a machine.

Without R2 credentials, file upload returns 503 and the forms still accept a pasted public https URL.

## Roles

| Role | What they can do |
| --- | --- |
| `admin` | Everything an exec can do, plus change roles and deactivate accounts. |
| `exec` | Manage members, sponsors, events, photos, site content, and the board catalog. Cannot change roles. |
| `member` | Register, then create and update their own profile. |

Signup always creates a `member`. Resume and photo URLs are public so recruiters can open them without an account. A profile appears on `/recruitment` only when that member marks it visible.

## Apps

- [`backend/README.md`](backend/README.md) — API, migrations, tests
- [`frontend/README.md`](frontend/README.md) — Next.js app
- [`HANDOFF.md`](HANDOFF.md) — what changed from Firebase and Cloudinary, and how the next board takes over

The SASEHacks page is unchanged.
