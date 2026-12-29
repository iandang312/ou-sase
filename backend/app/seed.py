from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Role, SiteSettings, TimelineItem, User, utcnow
from app.security import hash_password

# These match the copy that used to live in the frontend components, so a fresh
# database renders the same home page, footer, and contact links.
DEFAULT_STATS = [
    {
        "target": 100,
        "suffix": "+",
        "label": "active members",
        "caption": "Students who show up to GBMs and events",
        "tone": "blue",
    },
    {
        "target": 12,
        "suffix": "+",
        "label": "events per year",
        "caption": "Workshops, socials, and service days combined",
        "tone": "mint",
    },
    {
        "target": 5,
        "suffix": "+",
        "label": "partner companies",
        "caption": "Recruiters who come back semester after semester",
        "tone": "lavender",
    },
]

DEFAULT_TIMELINE = [
    {
        "tag": "Welcome",
        "title": "Involvement fair & welcome social",
        "body": "New members find SASE early in the semester — tabling, an info session, and a first social to meet the chapter.",
        "tone": "peach",
    },
    {
        "tag": "Community",
        "title": "General body meetings",
        "body": "Regular GBMs mix chapter updates, speakers, and food — the steady heartbeat between the bigger events.",
        "tone": "peach",
    },
    {
        "tag": "Careers",
        "title": "Recruiting season",
        "body": "Resume workshops and mock interviews line up with employer info sessions, so members walk in prepared.",
        "tone": "blue",
    },
    {
        "tag": "Culture",
        "title": "Cultural celebrations",
        "body": "Lunar New Year and other celebrations, open to the whole OU community, not just the chapter.",
        "tone": "peach",
    },
    {
        "tag": "Careers",
        "title": "National convention",
        "body": "Chapter members travel to SASE's national convention to recruit, learn, and represent OU.",
        "tone": "blue",
    },
    {
        "tag": "Service",
        "title": "Outreach & volunteer days",
        "body": "STEM outreach for younger students and volunteer days that put the chapter's time where its values are.",
        "tone": "mint",
    },
]


def seed_site(db: Session) -> None:
    settings_row = db.get(SiteSettings, "default")
    if settings_row is None:
        db.add(
            SiteSettings(
                id="default",
                contact_email="sase@ou.edu",
                join_form_url="",
                instagram_url="https://www.instagram.com/",
                linkedin_url="https://www.linkedin.com/",
                discord_url="https://discord.com/",
                stats=DEFAULT_STATS,
                updated_at=utcnow(),
            )
        )
    count = db.scalar(select(func.count()).select_from(TimelineItem)) or 0
    if count == 0:
        for index, item in enumerate(DEFAULT_TIMELINE):
            db.add(TimelineItem(sort_order=index, **item))
    db.commit()


def bootstrap_admin(db: Session) -> None:
    from app.config import settings

    email = settings.bootstrap_admin_email.strip().lower()
    password = settings.bootstrap_admin_password
    if not email or not password:
        return
    existing = db.scalar(select(User).where(User.email == email))
    if existing is not None:
        return
    db.add(
        User(
            email=email,
            password_hash=hash_password(password),
            display_name=settings.bootstrap_admin_name.strip() or "Site Admin",
            role=Role.admin,
            active=True,
        )
    )
    db.commit()
