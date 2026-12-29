from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.activity import record
from app.database import get_db
from app.deps import require_staff
from app.models import Event, EventPhoto, User, utcnow
from app.schemas import EventIn, EventOut, EventPhotoIn, EventPhotoOut

router = APIRouter(tags=["events"])


def _apply_event(row: Event, data: EventIn) -> None:
    row.title = data.title
    row.description = data.description
    row.location = data.location
    row.starts_at = data.starts_at
    row.ends_at = data.ends_at
    row.updated_at = utcnow()


def _apply_photo(row: EventPhoto, data: EventPhotoIn, db: Session) -> None:
    if data.event_id is not None and db.get(Event, data.event_id) is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="That event does not exist")
    row.event_id = data.event_id
    row.photo_url = data.photo_url
    row.alt = data.alt
    row.caption = data.caption
    row.event_name = data.event_name
    row.taken_on = data.taken_on
    row.rotation = data.rotation
    row.scale = data.scale
    row.featured = data.featured
    row.sort_order = data.sort_order
    row.updated_at = utcnow()


@router.get("/events", response_model=list[EventOut])
def list_events(db: Session = Depends(get_db)) -> list[Event]:
    return list(db.scalars(select(Event).order_by(Event.starts_at.desc(), Event.created_at.desc())).all())


@router.post("/events", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(
    data: EventIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> Event:
    row = Event()
    _apply_event(row, data)
    db.add(row)
    db.flush()
    record(db, user, "event.create", "event", row.id, {"title": row.title})
    db.commit()
    db.refresh(row)
    return row


@router.patch("/events/{event_id}", response_model=EventOut)
def update_event(
    event_id: str,
    data: EventIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> Event:
    row = db.get(Event, event_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    _apply_event(row, data)
    record(db, user, "event.update", "event", row.id, {"title": row.title})
    db.commit()
    db.refresh(row)
    return row


@router.delete("/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: str,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(Event, event_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    record(db, user, "event.delete", "event", row.id, {"title": row.title})
    db.delete(row)
    db.commit()


@router.get("/event-photos", response_model=list[EventPhotoOut])
def list_photos(db: Session = Depends(get_db)) -> list[EventPhoto]:
    return list(db.scalars(select(EventPhoto).order_by(EventPhoto.sort_order, EventPhoto.created_at)).all())


@router.post("/event-photos", response_model=EventPhotoOut, status_code=status.HTTP_201_CREATED)
def create_photo(
    data: EventPhotoIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> EventPhoto:
    row = EventPhoto()
    _apply_photo(row, data, db)
    db.add(row)
    db.flush()
    record(db, user, "event_photo.create", "event_photo", row.id, {"alt": row.alt})
    db.commit()
    db.refresh(row)
    return row


@router.patch("/event-photos/{photo_id}", response_model=EventPhotoOut)
def update_photo(
    photo_id: str,
    data: EventPhotoIn,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> EventPhoto:
    row = db.get(EventPhoto, photo_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event photo not found")
    _apply_photo(row, data, db)
    record(db, user, "event_photo.update", "event_photo", row.id, {"alt": row.alt})
    db.commit()
    db.refresh(row)
    return row


@router.delete("/event-photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_photo(
    photo_id: str,
    user: User = Depends(require_staff),
    db: Session = Depends(get_db),
) -> None:
    row = db.get(EventPhoto, photo_id)
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event photo not found")
    record(db, user, "event_photo.delete", "event_photo", row.id, {"alt": row.alt})
    db.delete(row)
    db.commit()
