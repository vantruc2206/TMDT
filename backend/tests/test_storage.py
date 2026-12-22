import unittest
import uuid
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from app.core import storage
from app.core.config import settings
from app.core.database import Base, SessionLocal, engine, get_db
from app.main import app


class TestSupabaseStorage(unittest.TestCase):
    def setUp(self):
        Base.metadata.create_all(bind=engine)
        self.db = SessionLocal()

        def _override_get_db():
            try:
                yield self.db
            finally:
                pass

        app.dependency_overrides[get_db] = _override_get_db
        self.client = TestClient(app)

    def tearDown(self):
        app.dependency_overrides.clear()
        self.db.rollback()
        self.db.close()

    def test_storage_url_helpers(self):
        with patch.object(settings, "SUPABASE_URL", "https://demo.supabase.co/"), \
             patch.object(settings, "SUPABASE_SECRET_KEY", "sb_secret_test"), \
             patch.object(settings, "SUPABASE_STORAGE_BUCKET", "product-media"):
            self.assertTrue(storage.is_supabase_storage_enabled())
            public_url = storage.build_public_url("products/test.jpg")
            self.assertEqual(
                public_url,
                "https://demo.supabase.co/storage/v1/object/public/product-media/products/test.jpg",
            )
            self.assertEqual(storage.extract_object_path(public_url), "products/test.jpg")
            self.assertIsNone(storage.extract_object_path("https://other.site/a.jpg"))

    def test_upload_and_delete_supabase_storage(self):
        with patch.object(settings, "SUPABASE_URL", "https://demo.supabase.co"), \
             patch.object(settings, "SUPABASE_SECRET_KEY", "sb_secret_test"), \
             patch.object(settings, "SUPABASE_STORAGE_BUCKET", "product-media"):
            mock_post_resp = MagicMock(status_code=200, text="{}")
            with patch("app.core.storage.httpx.post", return_value=mock_post_resp) as mock_post:
                url = storage.upload_to_supabase_storage(b"fake-img", "products/a.jpg", "image/jpeg")
                self.assertEqual(
                    url,
                    "https://demo.supabase.co/storage/v1/object/public/product-media/products/a.jpg",
                )
                self.assertEqual(mock_post.call_count, 1)
                self.assertEqual(
                    mock_post.call_args.args[0],
                    "https://demo.supabase.co/storage/v1/object/product-media/products/a.jpg",
                )

            mock_del_resp = MagicMock(status_code=200)
            with patch("app.core.storage.httpx.delete", return_value=mock_del_resp) as mock_del:
                self.assertTrue(storage.delete_from_supabase_storage(url))
                self.assertEqual(mock_del.call_count, 1)
                self.assertEqual(
                    mock_del.call_args.args[0],
                    "https://demo.supabase.co/storage/v1/object/product-media/products/a.jpg",
                )

    def test_catalog_upload_and_delete_with_supabase_mock(self):
        with patch.object(settings, "SUPABASE_URL", "https://demo.supabase.co"), \
             patch.object(settings, "SUPABASE_SECRET_KEY", "sb_secret_test"), \
             patch.object(settings, "SUPABASE_STORAGE_BUCKET", "product-media"):
            slug = f"cat-storage-{uuid.uuid4().hex[:6]}"
            cat_res = self.client.post("/api/v1/catalog/categories", json={"name": f"Cat {slug}", "slug": slug})
            self.assertEqual(cat_res.status_code, 201)
            cat_id = cat_res.json()["id"]

            prod_res = self.client.post(
                "/api/v1/catalog/products",
                json={
                    "category_id": cat_id,
                    "name": "Sản phẩm test storage",
                    "slug": f"prod-{slug}",
                    "base_price": 150000.0,
                    "variants": [{"sku": f"SKU-{uuid.uuid4().hex[:6]}", "attributes": {}, "price": 150000.0}],
                },
            )
            self.assertEqual(prod_res.status_code, 201)
            prod_id = prod_res.json()["id"]

            mock_post_resp = MagicMock(status_code=200, text="{}")
            with patch("app.core.storage.httpx.post", return_value=mock_post_resp):
                upload_res = self.client.post(
                    f"/api/v1/catalog/products/{prod_id}/images/upload?is_primary=true",
                    files={"file": ("test.jpg", b"fake-jpeg-bytes", "image/jpeg")},
                )
            self.assertEqual(upload_res.status_code, 201)
            img_data = upload_res.json()
            self.assertTrue(
                img_data["image_url"].startswith(
                    "https://demo.supabase.co/storage/v1/object/public/product-media/products/"
                )
            )

            mock_del_resp = MagicMock(status_code=200)
            with patch("app.core.storage.httpx.delete", return_value=mock_del_resp) as mock_del:
                del_res = self.client.delete(f"/api/v1/catalog/products/{prod_id}/images/{img_data['id']}")
            self.assertEqual(del_res.status_code, 200)
            self.assertEqual(mock_del.call_count, 1)


if __name__ == "__main__":
    unittest.main()
