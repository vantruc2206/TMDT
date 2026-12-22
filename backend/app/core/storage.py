"""Helper functions for uploading and deleting product media on Supabase Storage."""

from typing import Optional
import time
import httpx
from fastapi import HTTPException
from app.core.config import settings

MAX_MEDIA_BYTES = 10 * 1024 * 1024  # 10 MB


def _get_base_url() -> str:
    return settings.SUPABASE_URL.strip().rstrip("/")


def _get_bucket() -> str:
    return (settings.SUPABASE_STORAGE_BUCKET or "product-media").strip()


def _get_auth_headers() -> dict:
    key = settings.SUPABASE_SECRET_KEY.strip()
    return {
        "Authorization": f"Bearer {key}",
        "apikey": key,
    }


def is_supabase_storage_enabled() -> bool:
    """Return True when both SUPABASE_URL and SUPABASE_SECRET_KEY are configured."""
    return bool(_get_base_url() and settings.SUPABASE_SECRET_KEY.strip())


def build_public_url(object_path: str) -> str:
    """Build the public CDN URL for an object in the configured Supabase Storage bucket."""
    clean_path = object_path.lstrip("/")
    return f"{_get_base_url()}/storage/v1/object/public/{_get_bucket()}/{clean_path}"


def extract_object_path(public_url: str) -> Optional[str]:
    """Extract the bucket-relative object path from a Supabase public URL, or return None."""
    if not public_url:
        return None
    prefix = f"{_get_base_url()}/storage/v1/object/public/{_get_bucket()}/"
    if _get_base_url() and public_url.startswith(prefix):
        return public_url[len(prefix):]
    return None


def upload_to_supabase_storage(content: bytes, object_path: str, content_type: str) -> str:
    """Upload raw bytes to Supabase Storage and return the public URL."""
    if len(content) > MAX_MEDIA_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"Kích thước tệp vượt quá giới hạn cho phép ({MAX_MEDIA_BYTES // (1024 * 1024)} MB).",
        )

    clean_path = object_path.lstrip("/")
    upload_url = f"{_get_base_url()}/storage/v1/object/{_get_bucket()}/{clean_path}"
    headers = {
        **_get_auth_headers(),
        "Content-Type": content_type or "application/octet-stream",
        "x-upsert": "true",
    }

    timeout = httpx.Timeout(120.0, connect=15.0)
    response = None
    last_exc: Optional[Exception] = None
    for attempt in range(3):
        try:
            response = httpx.post(upload_url, content=content, headers=headers, timeout=timeout)
            break
        except httpx.HTTPError as exc:
            last_exc = exc
            if attempt < 2:
                time.sleep(1.5)
    if response is None:
        raise HTTPException(status_code=502, detail=f"Lỗi kết nối Supabase Storage: {last_exc}") from last_exc

    if response.status_code not in (200, 201):
        raise HTTPException(
            status_code=502,
            detail=f"Supabase Storage từ chối tệp ({response.status_code}): {response.text}",
        )

    return build_public_url(clean_path)


def delete_from_supabase_storage(public_url: str) -> bool:
    """Delete an object from Supabase Storage using its public URL. Returns True if deleted."""
    if not is_supabase_storage_enabled():
        return False

    object_path = extract_object_path(public_url)
    if not object_path:
        return False

    delete_url = f"{_get_base_url()}/storage/v1/object/{_get_bucket()}/{object_path}"
    try:
        response = httpx.delete(delete_url, headers=_get_auth_headers(), timeout=15.0)
        return response.status_code in (200, 204)
    except httpx.HTTPError:
        return False
