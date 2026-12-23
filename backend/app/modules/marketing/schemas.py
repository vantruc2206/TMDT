from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.modules.marketing.models import DiscountType, ReviewStatus

# --- VOUCHER SCHEMAS ---
class VoucherCreate(BaseModel):
    name: Optional[str] = None
    code: str = Field(..., min_length=3, max_length=50, example="SUMMER2026")
    discount_type: DiscountType
    discount_value: float = Field(..., gt=0)
    max_discount_amount: Optional[float] = None
    min_order_amount: float = 0.00
    usage_limit: Optional[int] = None
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    visibility: str = "public"  # "public" | "private"
    is_active: bool = True

class VoucherUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = Field(None, min_length=3, max_length=50)
    discount_type: Optional[DiscountType] = None
    discount_value: Optional[float] = Field(None, gt=0)
    max_discount_amount: Optional[float] = None
    min_order_amount: Optional[float] = None
    usage_limit: Optional[int] = None
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    visibility: Optional[str] = None
    is_active: Optional[bool] = None

class VoucherResponse(BaseModel):
    id: int
    name: Optional[str] = None
    code: str
    discount_type: DiscountType
    discount_value: float
    max_discount_amount: Optional[float] = None
    min_order_amount: float
    usage_limit: Optional[int] = None
    used_count: int
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    visibility: str = "public"
    is_active: bool
    schedule_status: str = "active"
    created_at: datetime

    class Config:
        from_attributes = True

class VoucherSendNotificationRequest(BaseModel):
    user_ids: Optional[List[int]] = None
    send_to_all: bool = False
    title: Optional[str] = None
    message: Optional[str] = None

class SavedVoucherResponse(BaseModel):
    id: int
    voucher_id: int
    is_used: bool
    saved_at: datetime
    voucher: VoucherResponse

class NotificationResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    title: str
    message: str
    notif_type: str
    voucher_id: Optional[int] = None
    is_read: bool
    created_at: datetime
    voucher: Optional[VoucherResponse] = None
    is_saved: bool = False

class VoucherApplyRequest(BaseModel):
    code: str
    order_amount: float

class VoucherApplyResponse(BaseModel):
    voucher_id: int
    code: str
    discount_applied: float
    final_order_amount: float

# --- REVIEW SCHEMAS ---
class ReviewImageResponse(BaseModel):
    id: int
    image_url: str

    class Config:
        from_attributes = True

class ReviewReplyCreate(BaseModel):
    content: str = Field(..., min_length=2)

class ReviewReplyResponse(BaseModel):
    id: int
    replied_by: int
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

class ReviewCreate(BaseModel):
    product_id: int
    order_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None
    image_urls: List[str] = []

class ReviewResponse(BaseModel):
    id: int
    product_id: int
    user_id: int
    order_id: int
    rating: int
    comment: Optional[str] = None
    status: ReviewStatus
    created_at: datetime
    images: List[ReviewImageResponse] = []
    replies: List[ReviewReplyResponse] = []

    class Config:
        from_attributes = True
