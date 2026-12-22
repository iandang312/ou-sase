import re
import uuid

import boto3
from botocore.client import Config

from app.config import settings

_SAFE_NAME = re.compile(r"[^A-Za-z0-9._-]+")


def r2_configured() -> bool:
    return bool(
        settings.r2_access_key_id
        and settings.r2_secret_access_key
        and settings.r2_bucket
        and settings.r2_public_base_url
        and (settings.r2_endpoint_url or settings.r2_account_id)
    )


def _endpoint() -> str:
    if settings.r2_endpoint_url:
        return settings.r2_endpoint_url
    return f"https://{settings.r2_account_id}.r2.cloudflarestorage.com"


def _client():
    return boto3.client(
        "s3",
        endpoint_url=_endpoint(),
        aws_access_key_id=settings.r2_access_key_id,
        aws_secret_access_key=settings.r2_secret_access_key,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )


def build_key(folder: str, filename: str) -> str:
    cleaned = _SAFE_NAME.sub("-", filename.strip()) or "file"
    cleaned = cleaned.strip(".-")[:80] or "file"
    return f"{folder}/{uuid.uuid4().hex}-{cleaned}"


def public_url(key: str) -> str:
    base = settings.r2_public_base_url.rstrip("/")
    return f"{base}/{key}"


def upload_bytes(key: str, body: bytes, content_type: str) -> str:
    """Store an object and return its public URL. Reads are not signed."""
    _client().put_object(
        Bucket=settings.r2_bucket,
        Key=key,
        Body=body,
        ContentType=content_type,
    )
    return public_url(key)
