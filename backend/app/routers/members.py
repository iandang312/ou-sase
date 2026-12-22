from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.activity import record
from app.database import get_db
from app.deps import STAFF_ROLES, get_current_user, require_staff
from app.models import MemberProfile, User, new_id, utcnow
from app.schemas import MemberIn, MemberOut

router = APIRouter(tags=["members"])


def _apply(row: MemberProfile, data: MemberIn) -> None:
    row.first_name = data.first_name
    row.last_name = data.last_name
    row.email = str(data.email).lower()
    row.major = data.major
    row.grad_year = data.grad_year
    row.classification = data.classification.value
    row.photo_url = data.photo_url
    row.resume_url = data.resume_url
    row.linkedin_url = data.linkedin_url
    row.github_url = data.github_url
    row.portfolio_url = data.portfolio_url
    row.visible_to_recruiters = data.visible_to_recruiters
    row.seeking = [item.value for item in data.seeking]
    row.updated_at = utcnow()


def _commit(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Could not save that profile") from exc


def _get_or_404(db: Session, member_id: str) -> MemberProfile:
    row = db.get(MemberProfile, member_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return row


@router.get("/members/public", response_model=list[MemberOut])
def list_public(db: Session = Depends(get_db)) -> list[MemberProfile]:
    return list(
        db.scalars(
            select(MemberProfile)
            .where(MemberProfile.visible_to_recruiters.is_(True))
            .order_by(MemberProfile.grad_year, MemberProfile.last_name)
        ).all()
    )


@router.get("/members/me", response_model=MemberOut)
def get_mine(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> MemberProfile:
    row = db.scalar(select(MemberProfile).where(MemberProfile.user_id == user.id))
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return row


@router.put("/members/me", response_model=MemberOut)
def upsert_mine(
    data: MemberIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MemberProfile:
    row = db.scalar(select(MemberProfile).where(MemberProfile.user_id == user.id))
    created = row is None
    if row is None:
        row = MemberProfile(id=new_id(), user_id=user.id)
        db.add(row)
    _apply(row, data)
    record(
        db,
        user,
        "member.create" if created else "member.update",
        "member_profile",
        row.id,
        {"visibleToRecruiters": row.visible_to_recruiters},
    )
    _commit(db)
    db.refresh(row)
    return row


@router.get("/members", response_model=list[MemberOut])
def list_all(db: Session = Depends(get_db), _: User = Depends(require_staff)) -> list[MemberProfile]:
    return list(db.scalars(select(MemberProfile).order_by(MemberProfile.last_name, MemberProfile.first_name)).all())


@router.patch("/members/{member_id}", response_model=MemberOut)
def update_member(
    member_id: str,
    data: MemberIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MemberProfile:
    row = _get_or_404(db, member_id)
    if row.user_id != user.id and user.role not in STAFF_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit your own profile")
    _apply(row, data)
    record(db, user, "member.update", "member_profile", row.id, {"visibleToRecruiters": row.visible_to_recruiters})
    _commit(db)
    db.refresh(row)
    return row


@router.delete("/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_member(
    member_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    row = _get_or_404(db, member_id)
    if row.user_id != user.id and user.role not in STAFF_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only delete your own profile")
    record(db, user, "member.delete", "member_profile", row.id, {"email": row.email})
    db.delete(row)
    db.commit()
