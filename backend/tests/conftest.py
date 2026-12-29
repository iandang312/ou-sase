import os

# Force an isolated in-memory database before the app (and its engine) import.
os.environ["DATABASE_URL"] = "sqlite://"
os.environ["JWT_SECRET"] = "test-secret-key-at-least-32-bytes"
os.environ["BOOTSTRAP_ADMIN_EMAIL"] = ""
os.environ["BOOTSTRAP_ADMIN_PASSWORD"] = ""

import pytest
from fastapi.testclient import TestClient

from app.database import Base, SessionLocal, engine
from app.main import app
from app.models import Role, User
from app.security import create_access_token, hash_password


@pytest.fixture
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as test_client:
        yield test_client
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db(client):
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def make_user(
    db,
    email: str,
    role: Role = Role.member,
    password: str = "password123",
    *,
    active: bool = True,
) -> User:
    user = User(
        email=email.lower(),
        password_hash=hash_password(password),
        display_name=email.split("@")[0],
        role=role,
        active=active,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def auth_header(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


def member_payload(**overrides) -> dict:
    body = {
        "firstName": "Mai",
        "lastName": "Nguyen",
        "email": "mai@ou.edu",
        "major": "Computer Science",
        "gradYear": 2027,
        "classification": "Junior",
        "photoUrl": "https://media.example/members/mai.jpg",
        "resumeUrl": "https://media.example/resumes/mai.pdf",
        "linkedinUrl": "https://linkedin.com/in/mai",
        "visibleToRecruiters": True,
        "seeking": ["Internship", "Full-time"],
    }
    body.update(overrides)
    return body
