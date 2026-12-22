from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.activity import record
from app.database import get_db
from app.deps import STAFF_ROLES, get_optional_user, require_staff
from app.models import Sponsor, User, utcnow
from app.schemas import SponsorIn, SponsorOut

router = APIRouter(tags=["sponsors"])


def _apply(row: Sponsor, data: SponsorIn) -> None:
    row.name = data.name
    row.tier = data.tier.value
    row.logo_url = data.logo_url
    row.website_url = data.website_url
    row.blurb = data.blurb
    row.since = data.since
    row.active = data.active
    row.sort_order = data.sort_order
    row.updated_at = utcnow()


def _get_or_404(db: Session, sponsor_id: str) -> Sponsor:
    row = db.get(Sponsor, sponsor_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sponsor not found")
    return row


@router.get("/sponsors", response_model=list[SponsorOut])
def list_sponsors(
    include_inactive: bool = False,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
) -> list[Sponsor]:
    if include_inactive and (user is None or user.role not in STAFF_ROLES):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED if user is None else status.HTTP_403_FORBIDDEN,
            detail="Not authenticated" if user is None else "Executive board or admin access is required",
        )
    query = select(Sponsor).order_by(Sponsor.sort_order, Sponsor.name)
    if not include_inactive:
        query = query.where(Sponsor.active.is_(True))
    return list(db.scalars(query).all())


@router.post("/sponsors", response_model=SponsorOut, status_code=status.HTTP_201_CREATED)
def create_sponsor(
    data: SponsorIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> Sponsor:
    row = Sponsor()
    _apply(row, data)
    db.add(row)
    db.flush()
    record(db, user, "sponsor.create", "sponsor", row.id, {"name": row.name})
    db.commit()
    db.refresh(row)
    return row


@router.patch("/sponsors/{sponsor_id}", response_model=SponsorOut)
def update_sponsor(
    sponsor_id: str,
    data: SponsorIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> Sponsor:
    row = _get_or_404(db, sponsor_id)
    _apply(row, data)
    record(db, user, "sponsor.update", "sponsor", row.id, {"name": row.name, "active": row.active})
    db.commit()
    db.refresh(row)
    return row


@router.delete("/sponsors/{sponsor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sponsor(
    sponsor_id: str,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> None:
    row = _get_or_404(db, sponsor_id)
    record(db, user, "sponsor.delete", "sponsor", row.id, {"name": row.name})
    db.delete(row)
    db.commit()
