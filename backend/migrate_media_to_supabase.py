"""One-off script to upload existing local static/uploads files to Supabase Storage
and rewrite localhost/relative /static/uploads/... URLs in the database.

Usage:
    Set SUPABASE_URL, SUPABASE_SECRET_KEY, and SUPABASE_STORAGE_BUCKET in backend/.env,
    then run:
        python migrate_media_to_supabase.py
"""

import mimetypes
import os
import re
from app.core.database import SessionLocal
from app.core.storage import is_supabase_storage_enabled, upload_to_supabase_storage, build_public_url
from app.modules.catalog.models import ProductImage, ProductVariant

LOCAL_UPLOAD_PREFIX_RE = re.compile(r"^(?:https?://(?:localhost|127\.0\.0\.1):8000)?/static/uploads/(.+)$", re.IGNORECASE)


def upload_existing_files() -> dict[str, str]:
    """Upload all files under backend/static/uploads to Supabase Storage."""
    uploads_root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "uploads")
    uploaded_map: dict[str, str] = {}

    if not os.path.isdir(uploads_root):
        print(f"Khong tim thay thu muc {uploads_root}")
        return uploaded_map

    for root, _, files in os.walk(uploads_root):
        for fname in files:
            full_path = os.path.join(root, fname)
            rel_path = os.path.relpath(full_path, uploads_root).replace("\\", "/")
            content_type = mimetypes.guess_type(full_path)[0] or "application/octet-stream"
            with open(full_path, "rb") as f:
                raw_bytes = f.read()
            public_url = upload_to_supabase_storage(raw_bytes, rel_path, content_type)
            uploaded_map[rel_path] = public_url
            print(f"[OK] Uploaded {rel_path} -> {public_url}")

    return uploaded_map


def rewrite_database_urls(uploaded_map: dict[str, str]) -> None:
    """Update product_images and product_variants URLs pointing to /static/uploads/..."""
    db = SessionLocal()
    updated_images = 0
    updated_variants = 0
    try:
        for img in db.query(ProductImage).all():
            if not img.image_url:
                continue
            match = LOCAL_UPLOAD_PREFIX_RE.match(img.image_url.strip())
            if match:
                rel_path = match.group(1).lstrip("/")
                img.image_url = uploaded_map.get(rel_path) or build_public_url(rel_path)
                updated_images += 1

        for var in db.query(ProductVariant).all():
            if not var.image_url:
                continue
            match = LOCAL_UPLOAD_PREFIX_RE.match(var.image_url.strip())
            if match:
                rel_path = match.group(1).lstrip("/")
                var.image_url = uploaded_map.get(rel_path) or build_public_url(rel_path)
                updated_variants += 1

        db.commit()
        print(f"Da cap nhat {updated_images} product_images va {updated_variants} product_variants.")
    finally:
        db.close()


if __name__ == "__main__":
    if not is_supabase_storage_enabled():
        raise SystemExit(
            "Thieu SUPABASE_URL hoac SUPABASE_SECRET_KEY trong backend/.env. "
            "Vui long cau hinh truoc khi chay migrate."
        )
    uploaded = upload_existing_files()
    rewrite_database_urls(uploaded)
