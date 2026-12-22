# Handoff

This chapter site no longer uses Firebase or Cloudinary. Accounts, content, and the activity log are in PostgreSQL. Photos and resumes are public objects on Cloudflare R2. The Next.js app calls the FastAPI API with a bearer token stored in the browser.

## What moved

| Before | Now |
| --- | --- |
| Firebase Auth (Google and email) | Email and password. `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`. |
| Firestore `members`, `sponsors`, `eventPhotos`, `execs` | Postgres tables with `created_at` and `updated_at`. |
| `execInvites`, and exec role as the login check | Dropped. Login role is `users.role`: `admin`, `exec`, or `member`. |
| Exec board as the only way to add a member | Members register and edit `/portal` themselves. |
| Member `bio` and `skills` | Removed. Photo URL and resume URL are required. |
| Cloudinary signed uploads | `POST /uploads` stores the file on R2 and returns a public URL. |
| Hard-coded stats, timeline, `sase@ou.edu`, social links, join button | `site_settings` and `timeline_items`, edited at `/admin/site`. |
| `firestore.rules` | API dependencies. Staff routes require `admin` or `exec`. Role changes require `admin`. |

The SASEHacks page was not changed.

## Roles

- **admin** — web dev and president/triad. Full management, including promoting or deactivating users. The last active admin cannot be removed.
- **exec** — executive board. Can manage content, events, the board catalog (including marking someone inactive), and member profiles. Cannot change another user's role.
- **member** — own account and own profile only.

The board catalog (`execs`, `active` true or false) is a record of who served. It does not grant login rights. Deactivating a catalog row keeps the person in history. Deactivating their **user** is what removes access, and only an admin can do that.

`activity_logs` records staff changes for the next board. Read them at `/admin/activity`.

## First admin

Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` before the first boot. The API creates that admin if the email is not already a user. Sign in, then change other people's roles from `/admin/execs`. Remove or rotate the bootstrap password after that account exists. Do not leave `JWT_SECRET=dev-only-change-me` on a shared or public host.

## R2

Create a bucket that the public can read (or put a public custom domain in front of it). Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, and `R2_PUBLIC_BASE_URL`. Uploads are server-side. The URL saved on a profile is a normal https link, so a recruiter does not need an account to open a resume.

Until those variables are set, upload returns 503. Paste a public https URL into the same field to keep working locally.

## Local commands

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env.local
docker compose up --build
cd frontend && npm install && npm run dev
```

Backend checks: `cd backend && uv run pytest && uv run ruff check .`

Frontend checks: `cd frontend && npm run lint && npm run test && npm run build`

## Deploy notes

The API process must listen on `0.0.0.0:$PORT`. The filesystem is ephemeral, so do not store uploads on disk — R2 is the store. Run `alembic upgrade head` before serving (the Docker entrypoint already does). Set `CORS_ORIGINS` to the real site origin and `NEXT_PUBLIC_API_URL` to the public API origin.
