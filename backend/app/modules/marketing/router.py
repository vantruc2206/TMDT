from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.auth.models import User, UserRole
from app.modules.auth.router import get_current_user, require_roles
from app.modules.marketing.models import (
    Voucher, OrderVoucher, UserVoucher, Notification,
    Review, ReviewImage, ReviewReply, DiscountType, ReviewStatus
)
from app.modules.marketing.schemas import (
    VoucherCreate, VoucherUpdate, VoucherResponse, VoucherApplyRequest, VoucherApplyResponse,
    VoucherSendNotificationRequest, SavedVoucherResponse, NotificationResponse,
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
        visibility=getattr(v, "visibility", None) or "public",
        is_active=v.is_active,
        schedule_status=_compute_schedule_status(v, now),
        created_at=v.created_at,
    )

@router.get("/vouchers", response_model=List[VoucherResponse])
def list_vouchers(
    include_all: bool = Query(False, description="Admin: lấy tất cả chiến dịch (kể cả đã đặt lịch, tạm dừng, hết hạn)"),
    db: Session = Depends(get_db)
):
    """Lấy danh sách mã giảm giá / sự kiện khuyến mãi (mặc định chỉ trả về mã công khai đang chạy cho khách hàng)"""
    now = datetime.utcnow()
    vouchers = db.query(Voucher).order_by(Voucher.created_at.desc()).all()
    if include_all:
        return [_serialize_voucher(v, now) for v in vouchers]
    return [
        _serialize_voucher(v, now)
        for v in vouchers
        if _compute_schedule_status(v, now) == "active" and (getattr(v, "visibility", "public") or "public") == "public"
    ]

@router.post("/vouchers", response_model=VoucherResponse, status_code=status.HTTP_201_CREATED)
def create_voucher(
    voucher_in: VoucherCreate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.product_manager)),
    db: Session = Depends(get_db)
):
    """Tạo & đặt lịch tự động sự kiện khuyến mãi / mã giảm giá mới"""
    code_upper = voucher_in.code.strip().upper()
    existing_code = db.query(Voucher).filter(Voucher.code == code_upper).first()
    if existing_code:
        raise HTTPException(status_code=400, detail="Mã giảm giá này đã tồn tại")

    starts = _to_naive_utc(voucher_in.starts_at)
    expires = _to_naive_utc(voucher_in.expires_at)
    if starts and expires and expires <= starts:
        raise HTTPException(status_code=400, detail="Thời gian kết thúc phải sau thời gian bắt đầu")

    vis = "private" if str(voucher_in.visibility).lower() == "private" else "public"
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
        visibility=vis,
        is_active=voucher_in.is_active
    )
    db.add(new_voucher)
    db.commit()
    db.refresh(new_voucher)
    return _serialize_voucher(new_voucher)

@router.post("/vouchers/{voucher_id}/send-notification")
def send_voucher_notification(
    voucher_id: int,
    req: VoucherSendNotificationRequest,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.product_manager)),
    db: Session = Depends(get_db)
):
    """Admin gửi thông báo tặng mã giảm giá (riêng tư / giới hạn) cho khách hàng trên web"""
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã giảm giá")

    discount_desc = (
        f"giảm {int(voucher.discount_value)}%"
        if voucher.discount_type == DiscountType.percent
        else f"giảm {int(voucher.discount_value):,}đ"
    )
    title = (req.title or "").strip() or f"Bạn nhận được mã ưu đãi {voucher.code}"
    message = (req.message or "").strip() or (
        f"Nếp Tre gửi tặng bạn mã {voucher.code} ({discount_desc}"
        + (f", đơn tối thiểu {int(voucher.min_order_amount):,}đ" if float(voucher.min_order_amount or 0) > 0 else "")
        + "). Bấm Lưu mã để sử dụng khi thanh toán!"
    )

    created_count = 0
    if req.send_to_all or not req.user_ids:
        notif = Notification(
            user_id=None,
            title=title,
            message=message,
            notif_type="voucher",
            voucher_id=voucher.id,
        )
        db.add(notif)
        created_count = 1
    else:
        for uid in set(req.user_ids):
            db.add(Notification(
                user_id=uid,
                title=title,
                message=message,
                notif_type="voucher",
                voucher_id=voucher.id,
            ))
            created_count += 1

    db.commit()
    return {"status": "success", "notifications_created": created_count}

@router.get("/vouchers/saved", response_model=List[SavedVoucherResponse])
def list_saved_vouchers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lấy danh sách mã giảm giá đã lưu trong ví của khách hàng"""
    now = datetime.utcnow()
    rows = (
        db.query(UserVoucher)
        .filter(UserVoucher.user_id == current_user.id)
        .order_by(UserVoucher.saved_at.desc())
        .all()
    )
    res: List[SavedVoucherResponse] = []
    for uv in rows:
        if not uv.voucher:
            continue
        res.append(SavedVoucherResponse(
            id=uv.id,
            voucher_id=uv.voucher_id,
            is_used=uv.is_used,
            saved_at=uv.saved_at,
            voucher=_serialize_voucher(uv.voucher, now),
        ))
    return res

@router.post("/vouchers/{voucher_id}/save", response_model=SavedVoucherResponse)
def save_voucher_to_wallet(
    voucher_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Khách hàng lưu mã giảm giá (từ thông báo) vào ví cá nhân"""
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id, Voucher.is_active == True).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Mã giảm giá không tồn tại hoặc đã ngừng áp dụng")

    now = datetime.utcnow()
    status_str = _compute_schedule_status(voucher, now)
    if status_str == "expired":
        raise HTTPException(status_code=400, detail="Mã giảm giá đã hết hạn hoặc hết lượt sử dụng")

    existing = db.query(UserVoucher).filter(
        UserVoucher.user_id == current_user.id,
        UserVoucher.voucher_id == voucher_id
    ).first()
    if existing:
        return SavedVoucherResponse(
            id=existing.id,
            voucher_id=existing.voucher_id,
            is_used=existing.is_used,
            saved_at=existing.saved_at,
            voucher=_serialize_voucher(voucher, now),
        )

    uv = UserVoucher(user_id=current_user.id, voucher_id=voucher_id)
    db.add(uv)
    db.commit()
    db.refresh(uv)
    return SavedVoucherResponse(
        id=uv.id,
        voucher_id=uv.voucher_id,
        is_used=uv.is_used,
        saved_at=uv.saved_at,
        voucher=_serialize_voucher(voucher, now),
    )

@router.get("/notifications", response_model=List[NotificationResponse])
def list_my_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lấy danh sách thông báo trên web của khách hàng hiện tại (bao gồm thông báo chung & mã ưu đãi riêng)"""
    now = datetime.utcnow()
    notifs = (
        db.query(Notification)
        .filter(or_(Notification.user_id == current_user.id, Notification.user_id.is_(None)))
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )
    saved_ids = {
        uv.voucher_id
        for uv in db.query(UserVoucher).filter(UserVoucher.user_id == current_user.id).all()
    }
    return [
        NotificationResponse(
            id=n.id,
            user_id=n.user_id,
            title=n.title,
            message=n.message,
            notif_type=n.notif_type,
            voucher_id=n.voucher_id,
            is_read=n.is_read,
            created_at=n.created_at,
            voucher=_serialize_voucher(n.voucher, now) if n.voucher else None,
            is_saved=(n.voucher_id in saved_ids) if n.voucher_id else False,
        )
        for n in notifs
    ]

@router.patch("/notifications/{notif_id}/read")
def mark_notification_read(
    notif_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Đánh dấu 1 thông báo đã đọc"""
    n = db.query(Notification).filter(
        Notification.id == notif_id,
        or_(Notification.user_id == current_user.id, Notification.user_id.is_(None))
    ).first()
    if n:
        n.is_read = True
        db.commit()
    return {"status": "success"}

@router.patch("/notifications/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Đánh dấu tất cả thông báo của khách hàng là đã đọc"""
    db.query(Notification).filter(
        or_(Notification.user_id == current_user.id, Notification.user_id.is_(None)),
        Notification.is_read == False
    ).update({Notification.is_read: True}, synchronize_session=False)
    db.commit()
    return {"status": "success"}

@router.patch("/vouchers/{voucher_id}/toggle", response_model=VoucherResponse)
def toggle_voucher(
    voucher_id: int,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.product_manager)),
    db: Session = Depends(get_db)
):
    """Tạm dừng hoặc kích hoạt lại sự kiện khuyến mãi"""
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã khuyến mãi")
    voucher.is_active = not voucher.is_active
    db.commit()
    db.refresh(voucher)
    return _serialize_voucher(voucher)

@router.put("/vouchers/{voucher_id}", response_model=VoucherResponse)
def update_voucher(
    voucher_id: int,
    voucher_in: VoucherUpdate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.product_manager)),
    db: Session = Depends(get_db)
):
    """Cập nhật thông tin / điều kiện / thời gian mã giảm giá"""
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã khuyến mãi")

    data = voucher_in.model_dump(exclude_unset=True)
    if "code" in data and data["code"]:
        code_upper = data["code"].strip().upper()
        dup = db.query(Voucher).filter(Voucher.code == code_upper, Voucher.id != voucher_id).first()
        if dup:
            raise HTTPException(status_code=400, detail="Mã giảm giá này đã tồn tại")
        voucher.code = code_upper

    if "name" in data:
        voucher.name = data["name"]
    if "discount_type" in data and data["discount_type"] is not None:
        voucher.discount_type = data["discount_type"]
    if "discount_value" in data and data["discount_value"] is not None:
        voucher.discount_value = data["discount_value"]
    if "max_discount_amount" in data:
        voucher.max_discount_amount = data["max_discount_amount"]
    if "min_order_amount" in data and data["min_order_amount"] is not None:
        voucher.min_order_amount = data["min_order_amount"]
    if "usage_limit" in data:
        voucher.usage_limit = data["usage_limit"]
    if "starts_at" in data:
        voucher.starts_at = data["starts_at"]
    if "expires_at" in data:
        voucher.expires_at = data["expires_at"]
    if "visibility" in data and data["visibility"] is not None:
        voucher.visibility = "private" if str(data["visibility"]).lower() == "private" else "public"
    if "is_active" in data and data["is_active"] is not None:
        voucher.is_active = data["is_active"]

    starts = _to_naive_utc(voucher.starts_at)
    expires = _to_naive_utc(voucher.expires_at)
    if starts and expires and expires <= starts:
        raise HTTPException(status_code=400, detail="Thời gian kết thúc phải sau thời gian bắt đầu")

    db.commit()
    db.refresh(voucher)
    return _serialize_voucher(voucher)

@router.delete("/vouchers/{voucher_id}")
def delete_voucher(
    voucher_id: int,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.product_manager)),
    db: Session = Depends(get_db)
):
    """Xóa mã giảm giá (nếu chưa phát sinh đơn hàng áp dụng mã)"""
    voucher = db.query(Voucher).filter(Voucher.id == voucher_id).first()
    if not voucher:
        raise HTTPException(status_code=404, detail="Không tìm thấy mã khuyến mãi")

    used_in_order = db.query(OrderVoucher).filter(OrderVoucher.voucher_id == voucher_id).first()
    if used_in_order:
        raise HTTPException(
            status_code=400,
            detail="Mã này đã được áp dụng trong đơn hàng nên không thể xóa, bạn hãy dùng nút Tạm dừng."
        )

    db.delete(voucher)
    db.commit()
    return {"status": "success", "deleted_id": voucher_id}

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
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.product_manager)),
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
