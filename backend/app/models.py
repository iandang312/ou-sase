import enum
import uuid
from datetime import UTC, datetime

from sqlalchemy import JSON, Boolean, DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(UTC)


def new_id() -> str:
    return str(uuid.uuid4())


class Role(enum.StrEnum):
    admin = "admin"
    exec = "exec"
    member = "member"


class Classification(enum.StrEnum):
    freshman = "Freshman"
    sophomore = "Sophomore"
    junior = "Junior"
    senior = "Senior"
    graduate = "Graduate"
    alumni = "Alumni"


class Seeking(enum.StrEnum):
    internship = "Internship"
    co_op = "Co-op"
    full_time = "Full-time"
    research = "Research"


class SponsorTier(enum.StrEnum):
    platinum = "Platinum"
    gold = "Gold"
    silver = "Silver"
    partner = "Partner"


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow
    )


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    display_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    role: Mapped[Role] = mapped_column(Enum(Role, native_enum=False, length=16), default=Role.member)
    active: Mapped[bool] = mapped_column(Boolean, default=True)

    profile: Mapped["MemberProfile | None"] = relationship(back_populates="user")


class MemberProfile(Base, TimestampMixin):
    """Recruiter-facing profile. Owned by the member account that created it.

    `bio` and `skills` are intentionally absent — profiles stay minimal.
    Photo and resume are required at the API boundary and stored as public URLs.
    """

    __tablename__ = "member_profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True)
    first_name: Mapped[str] = mapped_column(String(80))
    last_name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(255))
    major: Mapped[str] = mapped_column(String(160))
    grad_year: Mapped[int] = mapped_column(Integer)
    classification: Mapped[str] = mapped_column(String(32))
    photo_url: Mapped[str] = mapped_column(Text)
    resume_url: Mapped[str] = mapped_column(Text)
    linkedin_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    github_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    portfolio_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    visible_to_recruiters: Mapped[bool] = mapped_column(Boolean, default=False)
    seeking: Mapped[list] = mapped_column(JSON, default=list)

    user: Mapped[User] = relationship(back_populates="profile")


class ExecBoardMember(Base, TimestampMixin):
    """Catalog of executive-board service, including people who are no longer active.

    This is not the authorization source. Login rights come from `users.role`.
    `active` stays false for past execs so the chapter can keep the history.
    """

    __tablename__ = "execs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    user_id: Mapped[str | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), unique=True, nullable=True
    )
    email: Mapped[str] = mapped_column(String(255))
    display_name: Mapped[str] = mapped_column(String(200))
    position: Mapped[str] = mapped_column(String(120))
    photo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class Sponsor(Base, TimestampMixin):
    __tablename__ = "sponsors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    name: Mapped[str] = mapped_column(String(200))
    tier: Mapped[str] = mapped_column(String(32))
    logo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    website_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    blurb: Mapped[str | None] = mapped_column(Text, nullable=True)
    since: Mapped[int | None] = mapped_column(Integer, nullable=True)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class Event(Base, TimestampMixin):
    __tablename__ = "events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="")
    location: Mapped[str] = mapped_column(String(200), default="")
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    photos: Mapped[list["EventPhoto"]] = relationship(back_populates="event")


class EventPhoto(Base, TimestampMixin):
    __tablename__ = "event_photos"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    event_id: Mapped[str | None] = mapped_column(
        ForeignKey("events.id", ondelete="SET NULL"), nullable=True
    )
    photo_url: Mapped[str] = mapped_column(Text)
    alt: Mapped[str] = mapped_column(Text)
    caption: Mapped[str | None] = mapped_column(Text, nullable=True)
    event_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    taken_on: Mapped[str | None] = mapped_column(String(32), nullable=True)
    rotation: Mapped[float] = mapped_column(Float, default=0)
    scale: Mapped[float] = mapped_column(Float, default=1)
    featured: Mapped[bool] = mapped_column(Boolean, default=False)
    sort_order: Mapped[float] = mapped_column(Float, default=0)

    event: Mapped[Event | None] = relationship(back_populates="photos")


class SiteSettings(Base):
    """Singleton row (id = 'default') for chapter-wide copy that used to be hardcoded."""

    __tablename__ = "site_settings"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default="default")
    contact_email: Mapped[str] = mapped_column(String(255))
    join_form_url: Mapped[str] = mapped_column(Text, default="")
    instagram_url: Mapped[str] = mapped_column(Text, default="")
    linkedin_url: Mapped[str] = mapped_column(Text, default="")
    discord_url: Mapped[str] = mapped_column(Text, default="")
    stats: Mapped[list] = mapped_column(JSON, default=list)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow
    )


class TimelineItem(Base, TimestampMixin):
    __tablename__ = "timeline_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    tag: Mapped[str] = mapped_column(String(80))
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    tone: Mapped[str] = mapped_column(String(32))
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_id)
    actor_id: Mapped[str | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    actor_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    action: Mapped[str] = mapped_column(String(80))
    entity_type: Mapped[str] = mapped_column(String(80))
    entity_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    detail: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
