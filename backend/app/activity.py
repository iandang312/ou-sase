from sqlalchemy.orm import Session

from app.deps import STAFF_ROLES
from app.models import ActivityLog, User


def record(
    db: Session,
    actor: User | None,
    action: str,
    entity_type: str,
    entity_id: str | None = None,
    detail: dict | None = None,
) -> None:
    """Append an activity row for an admin or exec change. Member actions are skipped."""
    if actor is None or actor.role not in STAFF_ROLES:
        return
    db.add(
        ActivityLog(
            actor_id=actor.id,
            actor_email=actor.email,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            detail=detail,
        )
    )
