# OU SASE Backend

FastAPI API for accounts, member profiles, sponsors, events, site content, and public file uploads. Managed with [uv](https://docs.astral.sh/uv/).

## Run with Docker

From the repo root (this starts Postgres and the API, and applies Alembic migrations on boot):

```bash
cp .env.example .env
docker compose up --build
```

`GET /health` returns `{"status":"ok"}`. `GET /metrics` is the Prometheus scrape endpoint.

The API binds to `0.0.0.0:$PORT` (port 8000 in Compose). Uploaded files are not stored on the container disk.

## Run on the host

```bash
cp .env.example .env
# Point DATABASE_URL at a Postgres you already have, or:
# docker compose up db
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Copy `backend/.env.example` to `backend/.env` if you run uvicorn outside Compose. Compose reads the root `.env`.

## Environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLAlchemy URL. Compose uses `postgresql+psycopg://sase:sase@db:5432/sase`. |
| `JWT_SECRET` | HMAC secret for access tokens. Change it outside local dev. |
| `JWT_EXPIRE_MINUTES` | Token lifetime. Default is 7 days. |
| `CORS_ORIGINS` | Comma-separated browser origins. Default `http://localhost:3000`. |
| `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` / `BOOTSTRAP_ADMIN_NAME` | Optional first admin, created once if the email is new. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Cloudflare R2 credentials. |
| `R2_PUBLIC_BASE_URL` | Public base URL for stored objects, no trailing slash. |
| `R2_ENDPOINT_URL` | Optional S3 endpoint. Defaults to the account's `r2.cloudflarestorage.com` host. |

The R2 bucket, or the custom domain in `R2_PUBLIC_BASE_URL`, must allow public `GET`. The API uploads with boto3 and stores that public URL. Resume and photo links are not signed.

## Test and lint

```bash
uv run pytest
uv run ruff check .
```

Tests use in-memory SQLite. They do not need Postgres or R2.
