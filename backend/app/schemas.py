from datetime import datetime
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from pydantic.alias_generators import to_camel

from app.models import Classification, Role, Seeking, SponsorTier

MAX_YEAR_AHEAD = 10
MIN_YEAR = 1990

STAT_TONES = {"blue", "mint", "lavender"}
TIMELINE_TONES = {"blue", "peach", "mint"}
UPLOAD_FOLDERS = {"members", "resumes", "events", "sponsors"}
IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
PDF_TYPES = {"application/pdf"}


class APIModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
        extra="forbid",
    )


def _http_url(value: str) -> str:
    parsed = urlparse(value.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise ValueError("must be an absolute http(s) URL")
    return value.strip()


def _optional_http_url(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    if not stripped:
        return None
    return _http_url(stripped)


def _blank_to_none(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


class SignupIn(APIModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    display_name: str | None = Field(default=None, max_length=200)


class LoginIn(APIModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class UserOut(APIModel):
    id: str
    email: str
    display_name: str | None = None
    role: Role
    active: bool
    created_at: datetime
    updated_at: datetime


class TokenOut(APIModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserUpdate(APIModel):
    role: Role | None = None
    active: bool | None = None

    @field_validator("role", "active")
    @classmethod
    def at_least_one_later(cls, value):
        return value


class MemberIn(APIModel):
    first_name: str = Field(min_length=1, max_length=80)
    last_name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    major: str = Field(min_length=1, max_length=160)
    grad_year: int
    classification: Classification
    photo_url: str
    resume_url: str
    linkedin_url: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None
    visible_to_recruiters: bool = False
    seeking: list[Seeking] = Field(default_factory=list)

    @field_validator("first_name", "last_name", "major")
    @classmethod
    def strip_text(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("must not be blank")
        return stripped

    @field_validator("grad_year")
    @classmethod
    def plausible_year(cls, value: int) -> int:
        latest = datetime.now().year + MAX_YEAR_AHEAD
        if value < MIN_YEAR or value > latest:
            raise ValueError(f"must be between {MIN_YEAR} and {latest}")
        return value

    @field_validator("photo_url", "resume_url")
    @classmethod
    def required_url(cls, value: str) -> str:
        return _http_url(value)

    @field_validator("linkedin_url", "github_url", "portfolio_url")
    @classmethod
    def optional_url(cls, value: str | None) -> str | None:
        return _optional_http_url(value)


class MemberOut(MemberIn):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime


class SponsorIn(APIModel):
    name: str = Field(min_length=1, max_length=200)
    tier: SponsorTier
    logo_url: str | None = None
    website_url: str | None = None
    blurb: str | None = None
    since: int | None = None
    active: bool = True
    sort_order: int = Field(default=0, alias="order")

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("must not be blank")
        return stripped

    @field_validator("logo_url", "website_url")
    @classmethod
    def optional_url(cls, value: str | None) -> str | None:
        return _optional_http_url(value)

    @field_validator("blurb")
    @classmethod
    def blank_blurb(cls, value: str | None) -> str | None:
        return _blank_to_none(value)

    @field_validator("since")
    @classmethod
    def plausible_since(cls, value: int | None) -> int | None:
        if value is None:
            return None
        if value < MIN_YEAR or value > datetime.now().year:
            raise ValueError("must be a past or current year")
        return value


class SponsorOut(SponsorIn):
    id: str
    created_at: datetime
    updated_at: datetime


class EventIn(APIModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = ""
    location: str = ""
    starts_at: datetime | None = None
    ends_at: datetime | None = None

    @field_validator("title", "location")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("description")
    @classmethod
    def strip_description(cls, value: str) -> str:
        return value.strip()


class EventOut(EventIn):
    id: str
    created_at: datetime
    updated_at: datetime


class EventPhotoIn(APIModel):
    photo_url: str
    alt: str = Field(min_length=1)
    caption: str | None = None
    event_name: str | None = None
    event_id: str | None = None
    taken_on: str | None = Field(default=None, alias="date")
    rotation: float = 0
    scale: float = 1
    featured: bool = False
    sort_order: float = Field(default=0, alias="order")

    @field_validator("photo_url")
    @classmethod
    def photo(cls, value: str) -> str:
        return _http_url(value)

    @field_validator("alt")
    @classmethod
    def strip_alt(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("must not be blank")
        return stripped

    @field_validator("caption", "event_name", "event_id", "taken_on")
    @classmethod
    def blanks(cls, value: str | None) -> str | None:
        return _blank_to_none(value)


class EventPhotoOut(EventPhotoIn):
    id: str
    created_at: datetime
    updated_at: datetime


class ExecIn(APIModel):
    email: EmailStr
    display_name: str = Field(min_length=1, max_length=200)
    position: str = Field(min_length=1, max_length=120)
    photo_url: str | None = None
    active: bool = True
    sort_order: int = 0
    user_id: str | None = None

    @field_validator("display_name", "position")
    @classmethod
    def strip_text(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("must not be blank")
        return stripped

    @field_validator("photo_url")
    @classmethod
    def optional_photo(cls, value: str | None) -> str | None:
        return _optional_http_url(value)

    @field_validator("user_id")
    @classmethod
    def blank_user(cls, value: str | None) -> str | None:
        return _blank_to_none(value)


class ExecOut(ExecIn):
    id: str
    created_at: datetime
    updated_at: datetime


class StatIn(APIModel):
    target: int = Field(ge=0)
    suffix: str = ""
    label: str = Field(min_length=1, max_length=80)
    caption: str = ""
    tone: str

    @field_validator("tone")
    @classmethod
    def known_tone(cls, value: str) -> str:
        if value not in STAT_TONES:
            raise ValueError(f"must be one of {sorted(STAT_TONES)}")
        return value


class TimelineIn(APIModel):
    id: str | None = None
    tag: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1)
    tone: str
    sort_order: int = 0

    @field_validator("tone")
    @classmethod
    def known_tone(cls, value: str) -> str:
        if value not in TIMELINE_TONES:
            raise ValueError(f"must be one of {sorted(TIMELINE_TONES)}")
        return value

    @field_validator("id")
    @classmethod
    def blank_id(cls, value: str | None) -> str | None:
        return _blank_to_none(value)


class TimelineOut(TimelineIn):
    id: str
    created_at: datetime
    updated_at: datetime


class SocialOut(APIModel):
    label: str
    href: str


class SiteOut(APIModel):
    contact_email: str
    join_form_url: str
    instagram_url: str = ""
    linkedin_url: str = ""
    discord_url: str = ""
    socials: list[SocialOut]
    stats: list[StatIn]
    timeline: list[TimelineOut]


class SiteIn(APIModel):
    contact_email: EmailStr
    join_form_url: str = ""
    instagram_url: str = ""
    linkedin_url: str = ""
    discord_url: str = ""
    stats: list[StatIn]
    timeline: list[TimelineIn]

    @field_validator("join_form_url", "instagram_url", "linkedin_url", "discord_url")
    @classmethod
    def optional_url(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            return ""
        return _http_url(stripped)


class ActivityOut(APIModel):
    id: str
    actor_id: str | None = None
    actor_email: str | None = None
    action: str
    entity_type: str
    entity_id: str | None = None
    detail: dict | None = None
    created_at: datetime


class UploadOut(APIModel):
    public_url: str
    key: str
