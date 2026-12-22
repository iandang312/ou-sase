from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.activity import record
from app.database import get_db
from app.deps import require_staff
from app.models import SiteSettings, TimelineItem, User, new_id, utcnow
from app.schemas import SiteIn, SiteOut, SocialOut
from app.seed import seed_site

router = APIRouter(tags=["site"])


def build_site(db: Session) -> SiteOut:
    row = db.get(SiteSettings, "default")
    if row is None:
        seed_site(db)
        row = db.get(SiteSettings, "default")
    assert row is not None
    items = list(
        db.scalars(select(TimelineItem).order_by(TimelineItem.sort_order, TimelineItem.title)).all()
    )
    socials = [
        SocialOut(label=label, href=href)
        for label, href in (
            ("Instagram", row.instagram_url),
            ("LinkedIn", row.linkedin_url),
            ("Discord", row.discord_url),
        )
        if href
    ]
    return SiteOut(
        contact_email=row.contact_email,
        join_form_url=row.join_form_url or "",
        instagram_url=row.instagram_url or "",
        linkedin_url=row.linkedin_url or "",
        discord_url=row.discord_url or "",
        socials=socials,
        stats=row.stats or [],
        timeline=items,
    )


@router.get("/site", response_model=SiteOut)
def get_site(db: Session = Depends(get_db)) -> SiteOut:
    return build_site(db)


@router.put("/site", response_model=SiteOut)
def update_site(
    data: SiteIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> SiteOut:
    row = db.get(SiteSettings, "default")
    if row is None:
        row = SiteSettings(id="default")
        db.add(row)
    row.contact_email = str(data.contact_email).lower()
    row.join_form_url = data.join_form_url
    row.instagram_url = data.instagram_url
    row.linkedin_url = data.linkedin_url
    row.discord_url = data.discord_url
    row.stats = [stat.model_dump() for stat in data.stats]
    row.updated_at = utcnow()

    existing = {item.id: item for item in db.scalars(select(TimelineItem)).all()}
    seen: set[str] = set()
    for index, item in enumerate(data.timeline):
        if item.id and item.id in existing:
            stored = existing[item.id]
        else:
            stored = TimelineItem(id=new_id())
            db.add(stored)
        stored.tag = item.tag.strip()
        stored.title = item.title.strip()
        stored.body = item.body.strip()
        stored.tone = item.tone
        stored.sort_order = index
        stored.updated_at = utcnow()
        seen.add(stored.id)
    for item_id, stored in existing.items():
        if item_id not in seen:
            db.delete(stored)

    record(db, user, "site.update", "site_settings", "default", {"contactEmail": row.contact_email})
    db.commit()
    return build_site(db)
