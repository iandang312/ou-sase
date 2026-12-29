from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_staff
from app.models import ActivityLog, User
from app.schemas import ActivityOut

router = APIRouter(tags=["activity"])


@router.get("/activity", response_model=list[ActivityOut])
def list_activity(
    limit: int = 100,
    db: Session = Depends(get_db),
    _: User = Depends(require_staff),
) -> list[ActivityLog]:
    bounded = min(max(limit, 1), 500)
    return list(
        db.scalars(select(ActivityLog).order_by(ActivityLog.created_at.desc()).limit(bounded)).all()
    )
