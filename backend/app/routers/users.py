from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.activity import record
from app.database import get_db
from app.deps import require_admin, require_staff
from app.models import Role, User, utcnow
from app.schemas import UserOut, UserUpdate

router = APIRouter(tags=["users"])


def _active_admins(db: Session) -> int:
    return (
        db.scalar(
            select(func.count()).select_from(User).where(User.role == Role.admin, User.active.is_(True))
        )
        or 0
    )


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_staff)) -> list[User]:
    return list(db.scalars(select(User).order_by(User.email)).all())


@router.patch("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: str,
    data: UserUpdate,
    actor: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> User:
    if data.role is None and data.active is None:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Nothing to update")
    row = db.get(User, user_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    next_role = data.role or row.role
    next_active = row.active if data.active is None else data.active
    removes_admin = row.role == Role.admin and row.active and (next_role != Role.admin or not next_active)
    if removes_admin and _active_admins(db) <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot remove the last active admin",
        )

    previous = {"role": row.role.value, "active": row.active}
    if data.role is not None:
        row.role = data.role
    if data.active is not None:
        row.active = data.active
    row.updated_at = utcnow()
    record(
        db,
        actor,
        "user.access_update",
        "user",
        row.id,
        {"email": row.email, "from": previous, "to": {"role": row.role.value, "active": row.active}},
    )
    db.commit()
    db.refresh(row)
    return row
