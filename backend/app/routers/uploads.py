from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status

from app.deps import get_current_user
from app.models import Role, User
from app.schemas import IMAGE_TYPES, PDF_TYPES, UPLOAD_FOLDERS, UploadOut
from app.storage import build_key, r2_configured, upload_bytes

router = APIRouter(tags=["uploads"])

MAX_BYTES = 8 * 1024 * 1024
MEMBER_FOLDERS = {"members", "resumes"}


@router.post("/uploads", response_model=UploadOut, status_code=status.HTTP_201_CREATED)
async def upload_file(
    folder: str = Form(...),
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
) -> UploadOut:
    """Store a photo or resume on Cloudflare R2 and return its public URL.

    The URL is a normal HTTPS address. Resume and photo reads are not signed
    and do not require a token, so recruiters can open them directly.
    """
    if folder not in UPLOAD_FOLDERS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Folder must be one of: members, resumes, events, sponsors",
        )
    if user.role == Role.member and folder not in MEMBER_FOLDERS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Members can only upload a profile photo or resume",
        )

    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if folder == "resumes":
        if content_type not in PDF_TYPES:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Resumes must be a PDF")
    elif content_type not in IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Photos must be a JPEG, PNG, WEBP, or GIF",
        )

    body = await file.read()
    if not body:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The file is empty")
    if len(body) > MAX_BYTES:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="File is larger than 8 MB")
    if not r2_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Cloudflare R2 is not configured on the server",
        )

    key = build_key(folder, file.filename or "upload")
    public = upload_bytes(key, body, content_type)
    return UploadOut(public_url=public, key=key)
