from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

# Import models so create_all sees every table.
from app import models  # noqa: F401
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers import activity, auth, events, execs, members, site, sponsors, uploads, users
from app.seed import bootstrap_admin, seed_site


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_site(db)
        bootstrap_admin(db)
    finally:
        db.close()
    yield


app = FastAPI(title="OU SASE API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(members.router)
app.include_router(sponsors.router)
app.include_router(events.router)
app.include_router(execs.router)
app.include_router(users.router)
app.include_router(site.router)
app.include_router(uploads.router)
app.include_router(activity.router)

Instrumentator().instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
