from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.activity import record
from app.database import get_db
from app.deps import require_staff
from app.models import ExecBoardMember, User, utcnow
from app.schemas import ExecIn, ExecOut

router = APIRouter(tags=["execs"])


def _apply(row: ExecBoardMember, data: ExecIn, db: Session) -> None:
    if data.user_id is not None and db.get(User, data.user_id) is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="That user does not exist")
    row.user_id = data.user_id
    row.email = str(data.email).lower()
    row.display_name = data.display_name
    row.position = data.position
    row.photo_url = data.photo_url
    row.active = data.active
    row.sort_order = data.sort_order
    row.updated_at = utcnow()


@router.get("/execs", response_model=list[ExecOut])
def list_execs(
    db: Session = Depends(get_db),
    _: User = Depends(require_staff),
) -> list[ExecBoardMember]:
    return list(
        db.scalars(
            select(ExecBoardMember).order_by(
                ExecBoardMember.active.desc(),
                ExecBoardMember.sort_order,
                ExecBoardMember.display_name,
            )
        ).all()
    )


@router.post("/execs", response_model=ExecOut, status_code=status.HTTP_201_CREATED)
def create_exec(
    data: ExecIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> ExecBoardMember:
    row = ExecBoardMember()
    _apply(row, data, db)
    db.add(row)
    db.flush()
    record(
        db,
        user,
        "exec.create",
        "exec",
        row.id,
        {"email": row.email, "position": row.position, "active": row.active},
    )
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="That user is already linked to an exec board entry",
        ) from exc
    db.refresh(row)
    return row


@router.patch("/execs/{exec_id}", response_model=ExecOut)
def update_exec(
    exec_id: str,
    data: ExecIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> ExecBoardMember:
    row = db.get(ExecBoardMember, exec_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exec board entry not found")
    _apply(row, data, db)
    record(
        db,
        user,
        "exec.update",
        "exec",
        row.id,
        {"email": row.email, "position": row.position, "active": row.active},
    )
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="That user is already linked to an exec board entry",
        ) from exc
    db.refresh(row)
    return row


@router.delete("/execs/{exec_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exec(
    exec_id: str,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(ExecBoardMember, exec_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exec board entry not found")
    record(db, user, "exec.delete", "exec", row.id, {"email": row.email, "position": row.position})
    db.delete(row)
    db.commit()
