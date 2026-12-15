from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.auth.models import User
from app.modules.auth.router import get_current_user
from app.modules.marketing.models import (
    Voucher, OrderVoucher, Review, ReviewImage, ReviewReply, DiscountType, ReviewStatus
)
from app.modules.marketing.schemas import (
    VoucherCreate, VoucherResponse, VoucherApplyRequest, VoucherApplyResponse,
    ReviewCreate, ReviewResponse, ReviewReplyCreate, ReviewReplyResponse
)

router = APIRouter(prefix="/marketing", tags=["Marketing (Vouchers) & Product Reviews"])

# --- VOUCHER ENDPOINTS ---

def _to_naive_utc(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt

def _compute_schedule_status(v: Voucher, now: Optional[datetime] = None) -> str:
    now = now or datetime.utcnow()
    if not v.is_active:
        return "paused"
    starts = _to_naive_utc(v.starts_at)
    expires = _to_naive_utc(v.expires_at)
    if starts and starts > now:
        return "scheduled"
    if expires and expires < now:
        return "expired"
    if v.usage_limit and v.used_count >= v.usage_limit:
        return "expired"
    return "active"

def _serialize_voucher(v: Voucher, now: Optional[datetime] = None) -> VoucherResponse:
    return VoucherResponse(
        id=v.id,
        name=v.name,
        code=v.code,
        discount_type=v.discount_type,
        discount_value=float(v.discount_value),
        max_discount_amount=float(v.max_discount_amount) if v.max_discount_amount is not None else None,
        min_order_amount=float(v.min_order_amount),
        usage_limit=v.usage_limit,
        used_count=v.used_count,
        starts_at=v.starts_at,
        expires_at=v.expires_at,
        is_active=v.is_active,
        schedule_status=_compute_schedule_status(v, now),
        created_at=v.created_at,
    )

@router.get("/vouchers", response_model=List[VoucherResponse])
def list_vouchers(
    include_all: bool = Query(False, description="Admin: lấy tất cả chiến dịch (kể cả đã đặt lịch, tạm dừng, hết hạn)"),
    db: Session = Depends(get_db)
):
    """Lấy danh sách mã giảm giá / sự kiện khuyến mãi (tự động lọc theo lịch starts_at - expires_at)"""
    now = datetime.utcnow()
    vouchers = db.query(Voucher).order_by(Voucher.created_at.desc()).all()
    if include_all:
        return [_serialize_voucher(v, now) for v in vouchers]
    return [_serialize_voucher(v, now) for v in vouchers if _compute_schedule_status(v, now) == "active"]

@router.post("/vouchers", response_model=VoucherResponse, status_code=status.HTTP_201_CREATED)
def create_voucher(voucher_in: VoucherCreate, db: Session = Depends(get_db)):
    """Tạo & đặt lịch tự động sự kiện khuyến mãi / mã giảm giá mới"""
    code_upper = voucher_in.code.strip().upper()
    existing_code = db.query(Voucher).filter(Voucher.code == code_upper).first()
    if existing_code:
        raise HTTPException(status_code=400, detail="Mã giảm giá này đã tồn tại")

    starts = _to_naive_utc(voucher_in.starts_at)
    expires = _to_naive_utc(voucher_in.expires_at)
    if starts and expires and expires <= starts:
        raise HTTPException(status_code=400, detail="Thời gian kết thúc phải sau thời gian bắt đầu")
    
    new_voucher = Voucher(
        name=voucher_in.name or f"Khuyến mãi {code_upper}",
        code=code_upper,
        discount_type=voucher_in.discount_type,
        discount_value=voucher_in.discount_value,
        max_discount_amount=voucher_in.max_discount_amount,
        min_order_amount=voucher_in.min_order_amount,
        usage_limit=voucher_in.usage_limit,
        starts_at=voucher_in.starts_at,
        expires_at=voucher_in.expires_at,
        is_active=voucher_in.is_active
    )
    db.add(new_voucher)
    db.commit()
    db.refresh(new_voucher)
    return _serialize_voucher(new_voucher)

@router.patch("/vouchers/{voucher_id}/toggle", response_model=VoucherResponse)
def toggle_voucher(voucher_id: int, db: Session = Depends(get_db)):
    """Tạm dừng hoặc kích hoạt lại sự kiện khuyến mãi"""
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã khuyến mãi")
    voucher.is_active = not voucher.is_active
    db.commit()
    db.refresh(voucher)
    return _serialize_voucher(voucher)

@router.post("/vouchers/apply", response_model=VoucherApplyResponse)
def apply_voucher(apply_in: VoucherApplyRequest, db: Session = Depends(get_db)):
    """Kiểm tra lịch chạy (starts_at/expires_at) và tính số tiền được giảm khi áp dụng Voucher"""
    code_clean = apply_in.code.strip().upper()
    voucher = db.query(Voucher).filter(Voucher.code == code_clean, Voucher.is_active == True).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Mã giảm giá không tồn tại hoặc đang tạm dừng")

    now = datetime.utcnow()
    starts = _to_naive_utc(voucher.starts_at)
    expires = _to_naive_utc(voucher.expires_at)

    if starts and starts > now:
        raise HTTPException(status_code=400, detail=f"Chương trình khuyến mãi '{voucher.name or voucher.code}' chưa đến thời gian bắt đầu")

    if expires and expires < now:
        raise HTTPException(status_code=400, detail="Mã giảm giá đã quá hạn sử dụng")

    if voucher.usage_limit and voucher.used_count >= voucher.usage_limit:
        raise HTTPException(status_code=400, detail="Mã giảm giá đã hết số lượt sử dụng")

    if apply_in.order_amount < float(voucher.min_order_amount):
        raise HTTPException(status_code=400, detail=f"Đơn hàng phải tối thiểu {int(voucher.min_order_amount):,} VNĐ để áp dụng mã này")

    if voucher.discount_type == DiscountType.percent:
        discount = apply_in.order_amount * (float(voucher.discount_value) / 100.0)
        if voucher.max_discount_amount is not None:
            discount = min(discount, float(voucher.max_discount_amount))
    else:
        discount = float(voucher.discount_value)

    discount_applied = min(discount, apply_in.order_amount)
    final_amount = apply_in.order_amount - discount_applied

    return VoucherApplyResponse(
        voucher_id=voucher.id,
        code=voucher.code,
        discount_applied=discount_applied,
        final_order_amount=final_amount
    )

# --- REVIEW ENDPOINTS ---

@router.post("/reviews", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Gửi đánh giá sản phẩm (yêu cầu người dùng đã đăng nhập)"""
    existing_review = db.query(Review).filter(
        Review.order_id == review_in.order_id,
        Review.product_id == review_in.product_id
    ).first()
    if existing_review:
        raise HTTPException(status_code=400, detail="Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi")

    new_review = Review(
        product_id=review_in.product_id,
        user_id=current_user.id,
        order_id=review_in.order_id,
        rating=review_in.rating,
        comment=review_in.comment,
        status=ReviewStatus.approved  # Tự động phê duyệt mẫu
    )
    db.add(new_review)
    db.flush()

    for url in review_in.image_urls:
        img = ReviewImage(review_id=new_review.id, image_url=url)
        db.add(img)

    db.commit()
    db.refresh(new_review)
    return new_review

@router.get("/products/{product_id}/reviews", response_model=List[ReviewResponse])
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    """Lấy danh sách tất cả các đánh giá đã phê duyệt của một sản phẩm"""
    return db.query(Review).filter(
        Review.product_id == product_id,
        Review.status == ReviewStatus.approved
    ).all()

@router.post("/reviews/{review_id}/reply", response_model=ReviewReplyResponse, status_code=status.HTTP_201_CREATED)
def reply_to_review(
    review_id: int,
    reply_in: ReviewReplyCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Phản hồi đánh giá của khách hàng (Shop/Admin)"""
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Không tìm thấy đánh giá")

    new_reply = ReviewReply(
        review_id=review.id,
        replied_by=current_user.id,
        content=reply_in.content
    )
    db.add(new_reply)
    db.commit()
    db.refresh(new_reply)
    return new_reply
