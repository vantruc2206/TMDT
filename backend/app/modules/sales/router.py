import hmac
from datetime import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Header, Query, BackgroundTasks, Request, Body
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload, selectinload
from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_token
from app.core.outbox import record_outbox_event, process_outbox_event_by_id
from app.modules.auth.models import User, UserRole
from app.modules.auth.router import get_current_user, require_roles
from app.modules.catalog.models import ProductVariant, Product
from app.modules.inventory.models import Inventory, StockMovement, MovementType
from app.modules.marketing.models import Voucher, OrderVoucher, UserVoucher, DiscountType
from app.modules.sales.models import (
    Cart, CartItem, Order, OrderItem, OrderStatusHistory, OrderStatus,
    Payment, PaymentStatus, Shipment, ShipmentStatus
)
from app.modules.sales.schemas import (
    CartItemAdd, CartResponse,
    OrderCreate, OrderStatusUpdate, OrderResponse, OrderDetailResponse,
    PaymentCreate, PaymentIPNCallbackRequest, PaymentRefundRequest, PaymentResponse, SepayWebhookPayload,
    ShipmentCreate, ShipmentResponse
)
from app.modules.sales.payment_service import VietQRService, MoMoService, VNPayService, CODService, SepaySyncService

router = APIRouter(prefix="/sales", tags=["Sales, Orders & Logistics Management"])

CANCELLED_STATUSES = {
    OrderStatus.cancelled_by_user,
    OrderStatus.cancelled_timeout,
    OrderStatus.failed_out_of_stock,
    OrderStatus.payment_failed
}

CONFIRMED_FULFILL_STATUSES = {
    OrderStatus.confirmed,
    OrderStatus.packed,
    OrderStatus.shipping,
    OrderStatus.paid
}

# Whitelist chuyển trạng thái hợp lệ (chặn tuyệt đối chuyển ngược gây trừ/hoàn kho hai lần)
ALLOWED_ORDER_TRANSITIONS = {
    OrderStatus.pending_confirm: {
        OrderStatus.confirmed,
        OrderStatus.paid,
        OrderStatus.packed,
        OrderStatus.shipping,
        OrderStatus.delivered,
        OrderStatus.cancelled_by_user,
        OrderStatus.cancelled_timeout,
        OrderStatus.failed_out_of_stock,
        OrderStatus.payment_failed,
    },
    OrderStatus.confirmed: {
        OrderStatus.paid,
        OrderStatus.packed,
        OrderStatus.shipping,
        OrderStatus.delivered,
        OrderStatus.cancelled_by_user,
    },
    OrderStatus.paid: {
        OrderStatus.confirmed,
        OrderStatus.packed,
        OrderStatus.shipping,
        OrderStatus.delivered,
        OrderStatus.cancelled_by_user,
        OrderStatus.returned,
    },
    OrderStatus.packed: {
        OrderStatus.shipping,
        OrderStatus.delivered,
        OrderStatus.cancelled_by_user,
        OrderStatus.returned,
    },
    OrderStatus.shipping: {
        OrderStatus.delivered,
        OrderStatus.returned,
    },
    OrderStatus.delivered: {
        OrderStatus.returned,
    },
    OrderStatus.cancelled_by_user: set(),
    OrderStatus.cancelled_timeout: set(),
    OrderStatus.failed_out_of_stock: set(),
    OrderStatus.payment_failed: set(),
    OrderStatus.returned: set(),
}

def _enrich_cart_response(cart: Cart, db: Session) -> Dict[str, Any]:
    items_enriched = []
    for item in cart.items:
        variant = db.query(ProductVariant).filter(ProductVariant.sku == item.sku).first()
        prod_name = None
        price = None
        img_url = None
        if variant:
            price = float(variant.price)
            img_url = variant.image_url
            prod = db.query(Product).filter(Product.id == variant.product_id).first()
            if prod:
                prod_name = prod.name
                if not img_url and prod.images:
                    img_url = prod.images[0].image_url
        items_enriched.append({
            "id": item.id,
            "sku": item.sku,
            "quantity": item.quantity,
            "product_name": prod_name or f"Sản phẩm {item.sku}",
            "price": price or 0.0,
            "image_url": img_url or "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80"
        })
    return {
        "id": cart.id,
        "user_id": cart.user_id,
        "items": items_enriched,
        "updated_at": cart.updated_at
    }

# --- CART ENDPOINTS ---

@router.get("/cart", response_model=CartResponse)
def get_cart(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Lấy giỏ hàng của User đang đăng nhập"""
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        cart = Cart(user_id=current_user.id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return _enrich_cart_response(cart, db)

_cart_idempotency_cache: Dict[str, Dict[str, Any]] = {}

@router.post("/cart/items", response_model=CartResponse)
def add_to_cart(
    item_in: CartItemAdd,
    idempotency_key: Optional[str] = Header(None, alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Thêm hoặc cập nhật số lượng sản phẩm trong giỏ hàng (Hỗ trợ Idempotency Key)"""
    key_to_use = item_in.idempotency_key or idempotency_key
    if key_to_use:
        cache_key = f"{current_user.id}:{key_to_use}"
        if cache_key in _cart_idempotency_cache:
            return _cart_idempotency_cache[cache_key]

    # 1. Tìm theo SKU Variant chuẩn
    variant = db.query(ProductVariant).filter(ProductVariant.sku == item_in.sku).first()
    target_sku = item_in.sku

    if not variant:
        # Fallback 1: Tìm theo case-insensitive SKU
        variant = db.query(ProductVariant).filter(ProductVariant.sku.ilike(item_in.sku)).first()
        if variant:
            target_sku = variant.sku
        else:
            # Fallback 2: Tìm Product theo slug hoặc tên sản phẩm để lấy variant đầu tiên
            slug_clean = item_in.sku.lower().replace(" ", "-")
            prod = db.query(Product).filter(or_(Product.slug.ilike(slug_clean), Product.name.ilike(f"%{item_in.sku}%"))).first()
            if prod and prod.variants:
                variant = prod.variants[0]
                target_sku = variant.sku

    if variant and not variant.is_active:
        raise HTTPException(status_code=400, detail=f"Biến thể SKU '{target_sku}' hiện đang tạm khóa, không thể thêm vào giỏ")

    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        cart = Cart(user_id=current_user.id)
        db.add(cart)
        db.flush()

    cart_item = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.sku == target_sku).first()
    desired_qty = (cart_item.quantity + item_in.quantity) if cart_item else item_in.quantity

    # Kiểm tra tồn kho khả dụng khi thêm vào giỏ
    inv_rows = db.query(Inventory).filter(Inventory.sku == target_sku).all()
    if inv_rows:
        available = sum(max(0, (r.quantity or 0) - (r.reserved_quantity or 0)) for r in inv_rows)
        if desired_qty > available:
            raise HTTPException(
                status_code=400,
                detail=f"Sản phẩm SKU '{target_sku}' chỉ còn {available} sản phẩm khả dụng trong kho"
            )

    if cart_item:
        cart_item.quantity = desired_qty
    else:
        cart_item = CartItem(cart_id=cart.id, sku=target_sku, quantity=item_in.quantity)
        db.add(cart_item)

    db.commit()
    db.refresh(cart)
    response_data = _enrich_cart_response(cart, db)

    if key_to_use:
        cache_key = f"{current_user.id}:{key_to_use}"
        _cart_idempotency_cache[cache_key] = response_data
        # Giới hạn kích thước cache đơn giản nếu vượt quá 2000 phần tử
        if len(_cart_idempotency_cache) > 2000:
            _cart_idempotency_cache.clear()

    return response_data

@router.put("/cart/items/{sku}", response_model=CartResponse)
def update_cart_item_quantity(
    sku: str,
    quantity: int = Query(..., ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cập nhật số lượng sản phẩm trong giỏ hàng (+/-), xóa nếu quantity <= 0"""
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        cart = Cart(user_id=current_user.id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
        return _enrich_cart_response(cart, db)

    if quantity > 0:
        inv_rows = db.query(Inventory).filter(Inventory.sku == sku).all()
        if inv_rows:
            available = sum(max(0, (r.quantity or 0) - (r.reserved_quantity or 0)) for r in inv_rows)
            if quantity > available:
                raise HTTPException(
                    status_code=400,
                    detail=f"Sản phẩm SKU '{sku}' chỉ còn {available} sản phẩm khả dụng trong kho"
                )

    cart_item = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.sku == sku).first()
    if cart_item:
        if quantity <= 0:
            db.delete(cart_item)
        else:
            cart_item.quantity = quantity
        db.commit()
        db.refresh(cart)
    return _enrich_cart_response(cart, db)

@router.delete("/cart/items/{sku}", response_model=CartResponse)
def remove_from_cart(
    sku: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Xóa sản phẩm khỏi giỏ hàng"""
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        cart = Cart(user_id=current_user.id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
        return _enrich_cart_response(cart, db)

    db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.sku == sku).delete()
    db.commit()
    db.refresh(cart)
    return _enrich_cart_response(cart, db)

# --- ORDER ENDPOINTS ---

@router.post("/orders", response_model=OrderDetailResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order_in: OrderCreate,
    background_tasks: BackgroundTasks,
    idempotency_key: Optional[str] = Header(None, alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Tạo đơn hàng mới:
    1. Kiểm tra Idempotency Key (chống gửi trùng).
    2. Khóa dòng và Giữ chỗ tồn kho bằng Pessimistic Lock (`with_for_update()`).
    3. Ghi vết `Order`, `OrderItem` và `OrderStatusHistory`.
    4. Ghi `OutboxEvent` và phát sự kiện bất đồng bộ.
    """
    key_to_use = order_in.idempotency_key or idempotency_key
    if key_to_use:
        existing_order = db.query(Order).filter(Order.idempotency_key == key_to_use).first()
        if existing_order:
            return existing_order

    total_amount = 0
    order_items_data = []

    # Sắp xếp SKU theo thứ tự cố định trước khi khóa dòng FOR UPDATE nhằm tránh deadlock
    sorted_items = sorted(order_in.items, key=lambda x: x.sku)
    for item in sorted_items:
        variant = db.query(ProductVariant).filter(ProductVariant.sku == item.sku).first()
        if variant:
            if not variant.is_active:
                raise HTTPException(status_code=400, detail=f"Biến thể SKU '{item.sku}' hiện đang tạm khóa, không thể đặt mua")
            product = db.query(Product).filter(Product.id == variant.product_id).first()
            product_name = product.name if product else (item.product_name or item.sku)
            item_price = float(variant.price)
        else:
            if current_user.role == UserRole.customer:
                raise HTTPException(status_code=404, detail=f"Không tìm thấy sản phẩm SKU '{item.sku}'")
            product_name = item.product_name or f"Sản phẩm {item.sku}"
            item_price = float(item.price) if item.price is not None else 0.0

        # Khóa dòng và Giữ chỗ tồn kho an toàn bằng Pessimistic Lock (SELECT FOR UPDATE)
        inv = db.query(Inventory).filter(Inventory.sku == item.sku).with_for_update().first()
        if inv:
            available = max(0, inv.quantity - inv.reserved_quantity)
            if available < item.quantity:
                raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Sản phẩm SKU '{item.sku}' không đủ tồn kho khả dụng (Còn {available})")
            inv.reserved_quantity += item.quantity
            inv.version += 1

            movement = StockMovement(
                warehouse_id=inv.warehouse_id,
                sku=item.sku,
                movement_type=MovementType.reserve,
                quantity_change=item.quantity,
                reference_id=key_to_use or "ORDER_NEW"
            )
            db.add(movement)

        item_total = item_price * item.quantity
        total_amount += item_total
        order_items_data.append({
            "sku": item.sku,
            "product_name": product_name,
            "quantity": item.quantity,
            "price_at_order": item_price
        })

    # Áp dụng Voucher thật từ Database nếu có (hỗ trợ lịch starts_at - expires_at)
    applied_voucher = None
    discount_applied = 0.0
    if order_in.voucher_code:
        from datetime import timezone as _tz
        def _naive(dt):
            return dt.astimezone(_tz.utc).replace(tzinfo=None) if dt and dt.tzinfo else dt
        code_clean = order_in.voucher_code.strip().upper()
        applied_voucher = db.query(Voucher).filter(
            Voucher.code == code_clean,
            Voucher.is_active == True
        ).with_for_update().first()
        if not applied_voucher:
            raise HTTPException(status_code=404, detail=f"Mã giảm giá '{code_clean}' không tồn tại hoặc đang tạm dừng")
        now_utc = datetime.utcnow()
        v_starts = _naive(applied_voucher.starts_at)
        v_expires = _naive(applied_voucher.expires_at)
        if v_starts and v_starts > now_utc:
            raise HTTPException(status_code=400, detail="Chương trình khuyến mãi chưa đến thời gian bắt đầu")
        if v_expires and v_expires < now_utc:
            raise HTTPException(status_code=400, detail="Mã giảm giá đã quá hạn sử dụng")
        if applied_voucher.usage_limit and applied_voucher.used_count >= applied_voucher.usage_limit:
            raise HTTPException(status_code=400, detail="Mã giảm giá đã hết lượt sử dụng")
        if total_amount < float(applied_voucher.min_order_amount or 0):
            raise HTTPException(status_code=400, detail=f"Đơn hàng phải tối thiểu {int(applied_voucher.min_order_amount):,}đ để dùng mã này")
        if applied_voucher.discount_type == DiscountType.percent:
            discount_applied = total_amount * (float(applied_voucher.discount_value) / 100.0)
            if applied_voucher.max_discount_amount is not None:
                discount_applied = min(discount_applied, float(applied_voucher.max_discount_amount))
        else:
            discount_applied = float(applied_voucher.discount_value)
        discount_applied = min(discount_applied, total_amount)
        applied_voucher.used_count += 1

    shipping_fee = float(order_in.shipping_fee or 0.0)
    final_total = max(0.0, total_amount - discount_applied + shipping_fee)

    new_order = Order(
        user_id=current_user.id,
        source=order_in.source or "web",
        status=OrderStatus.pending_confirm,
        subtotal=total_amount,
        discount_amount=discount_applied,
        shipping_fee=shipping_fee,
        total_amount=final_total,
        idempotency_key=key_to_use,
        shipping_address_id=order_in.shipping_address_id,
        note=order_in.note
    )
    db.add(new_order)
    db.flush()

    if applied_voucher:
        db.add(OrderVoucher(
            order_id=new_order.id,
            voucher_id=applied_voucher.id,
            discount_applied=discount_applied,
        ))
        saved_uv = db.query(UserVoucher).filter(
            UserVoucher.user_id == current_user.id,
            UserVoucher.voucher_id == applied_voucher.id,
        ).first()
        if saved_uv:
            saved_uv.is_used = True
            saved_uv.used_at = datetime.utcnow()

    for oi in order_items_data:
        db_item = OrderItem(
            order_id=new_order.id,
            sku=oi["sku"],
            product_name=oi["product_name"],
            quantity=oi["quantity"],
            price_at_order=oi["price_at_order"]
        )
        db.add(db_item)

    # Xóa giỏ hàng trên Server sau khi tạo đơn thành công
    user_cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if user_cart:
        db.query(CartItem).filter(CartItem.cart_id == user_cart.id).delete()

    history = OrderStatusHistory(
        order_id=new_order.id,
        status=OrderStatus.pending_confirm,
        changed_by=current_user.id,
        note="Đơn hàng được khởi tạo thành công"
    )
    db.add(history)

    # 4. Outbox Pattern: Ghi sự kiện bất đồng bộ
    outbox_event = record_outbox_event(db, "order_created", {
        "order_id": new_order.id,
        "user_id": current_user.id,
        "total_amount": float(final_total),
        "items": order_items_data
    })

    db.commit()
    db.refresh(new_order)

    # Đưa tác vụ xử lý sự kiện bất đồng bộ vào BackgroundTasks với session riêng
    background_tasks.add_task(process_outbox_event_by_id, outbox_event.id)

    return new_order

def _build_order_detail(
    order: Order,
    db: Session,
    payment_method: Optional[str] = None,
    payment_loaded: bool = False,
    sku_meta_map: Optional[Dict[str, Dict[str, Any]]] = None,
) -> OrderDetailResponse:
    from app.modules.sales.schemas import OrderItemResponse, OrderStatusHistoryResponse
    if not payment_loaded:
        payment = db.query(Payment).filter(Payment.order_id == order.id).order_by(Payment.created_at.desc()).first()
        payment_method = payment.provider if payment else None
    meta_map = sku_meta_map or {}
    enriched_items = []
    for item in order.items:
        item_data = OrderItemResponse.model_validate(item)
        meta = meta_map.get(item.sku)
        if meta:
            item_data.product_id = meta.get("product_id")
            item_data.image_url = meta.get("image_url")
        enriched_items.append(item_data)
    return OrderDetailResponse(
        id=order.id,
        user_id=order.user_id,
        source=order.source,
        external_order_id=order.external_order_id,
        status=order.status,
        total_amount=order.total_amount,
        shipping_address_id=order.shipping_address_id,
        note=order.note,
        created_at=order.created_at,
        items=enriched_items,
        status_history=[OrderStatusHistoryResponse.model_validate(h) for h in order.status_history],
        payment_method=payment_method,
    )

def _load_sku_meta_map(skus: List[str], db: Session) -> Dict[str, Dict[str, Any]]:
    if not skus:
        return {}
    variants = (
        db.query(ProductVariant)
        .options(selectinload(ProductVariant.product).selectinload(Product.images))
        .filter(ProductVariant.sku.in_(skus))
        .all()
    )
    meta_map: Dict[str, Dict[str, Any]] = {}
    for v in variants:
        img = v.image_url
        if not img and v.product and v.product.images:
            primary = next((i for i in v.product.images if i.is_primary), None)
            img = primary.image_url if primary else v.product.images[0].image_url
        meta_map[v.sku] = {
            "product_id": v.product_id,
            "image_url": img,
        }
    return meta_map

@router.get("/orders", response_model=List[OrderDetailResponse])
def list_orders(
    status_filter: Optional[OrderStatus] = Query(None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lấy danh sách đơn hàng của User đang đăng nhập (hoặc tất cả nếu là Admin)"""
    query = db.query(Order).options(
        joinedload(Order.items),
        joinedload(Order.status_history)
    )
    if current_user.role == UserRole.customer:
        query = query.filter(Order.user_id == current_user.id)
    if status_filter:
        query = query.filter(Order.status == status_filter)
    orders = query.order_by(Order.created_at.desc()).all()

    order_ids = [o.id for o in orders]
    payment_map: Dict[int, str] = {}
    if order_ids:
        payments = (
            db.query(Payment)
            .filter(Payment.order_id.in_(order_ids))
            .order_by(Payment.created_at.desc())
            .all()
        )
        for p in payments:
            if p.order_id not in payment_map:
                payment_map[p.order_id] = p.provider

    all_skus = list({it.sku for o in orders for it in o.items if it.sku})
    sku_meta_map = _load_sku_meta_map(all_skus, db)

    return [
        _build_order_detail(
            order,
            db,
            payment_method=payment_map.get(order.id),
            payment_loaded=True,
            sku_meta_map=sku_meta_map,
        )
        for order in orders
    ]

@router.get("/orders/{order_id}", response_model=OrderDetailResponse)
def get_order_detail(order_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Xem chi tiết đơn hàng (kèm sản phẩm & lịch sử trạng thái)"""
    order = db.query(Order).options(
        joinedload(Order.items),
        joinedload(Order.status_history)
    ).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
    if current_user.role == UserRole.customer and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Bạn không có quyền xem đơn hàng này")

    return _build_order_detail(order, db)

@router.post("/orders/{order_id}/cancel", response_model=OrderDetailResponse)
def cancel_order(
    order_id: int,
    payload: Optional[Dict[str, Any]] = Body(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Khách hàng tự hủy đơn hàng (Giải phóng giữ chỗ tồn kho)"""
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).with_for_update().first()
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")

    if order.status in CANCELLED_STATUSES or order.status in {OrderStatus.shipping, OrderStatus.delivered, OrderStatus.returned}:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"Không thể hủy đơn hàng đang ở trạng thái {order.status.value}")

    was_deducted = order.status in CONFIRMED_FULFILL_STATUSES
    for item in sorted(order.items, key=lambda x: x.sku):
        inv = db.query(Inventory).filter(Inventory.sku == item.sku).with_for_update().first()
        if not inv:
            continue
        if was_deducted:
            inv.quantity += item.quantity
            movement = StockMovement(
                warehouse_id=inv.warehouse_id,
                sku=item.sku,
                movement_type=MovementType.import_stock,
                quantity_change=item.quantity,
                reference_id=str(order.id)
            )
            db.add(movement)
        elif inv.reserved_quantity >= item.quantity:
            inv.reserved_quantity -= item.quantity
            movement = StockMovement(
                warehouse_id=inv.warehouse_id,
                sku=item.sku,
                movement_type=MovementType.release,
                quantity_change=-item.quantity,
                reference_id=str(order.id)
            )
            db.add(movement)

    reason = str((payload or {}).get("reason") or "").strip()
    cancel_note = f"Khách hàng hủy đơn: {reason}"[:500] if reason else "Khách hàng hủy đơn hàng"

    order.status = OrderStatus.cancelled_by_user
    history = OrderStatusHistory(
        order_id=order.id,
        status=OrderStatus.cancelled_by_user,
        changed_by=current_user.id,
        note=cancel_note,
    )
    db.add(history)
    db.commit()
    db.refresh(order)
    return _build_order_detail(order, db)

@router.patch("/orders/{order_id}/status", response_model=OrderDetailResponse)
def update_order_status(
    order_id: int,
    status_in: OrderStatusUpdate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager)),
    db: Session = Depends(get_db)
):
    """
    Cập nhật trạng thái đơn hàng (Duyệt, Đóng gói, Vận chuyển, Giao thành công, Hủy, Trả hàng).
    Chỉ cho phép admin/order_manager, khóa dòng Order (FOR UPDATE) và kiểm tra whitelist trạng thái.
    """
    order = db.query(Order).filter(Order.id == order_id).with_for_update().first()
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")

    old_status = order.status
    new_status = status_in.status

    if old_status != new_status:
        allowed_next = ALLOWED_ORDER_TRANSITIONS.get(old_status, set())
        if new_status not in allowed_next:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Không thể chuyển trạng thái đơn hàng từ '{old_status.value}' sang '{new_status.value}'"
            )

        sorted_order_items = sorted(order.items, key=lambda x: x.sku)
        if new_status in CANCELLED_STATUSES:
            was_deducted = old_status in CONFIRMED_FULFILL_STATUSES
            for item in sorted_order_items:
                inv = db.query(Inventory).filter(Inventory.sku == item.sku).with_for_update().first()
                if not inv:
                    continue
                if was_deducted:
                    inv.quantity += item.quantity
                    movement = StockMovement(
                        warehouse_id=inv.warehouse_id,
                        sku=item.sku,
                        movement_type=MovementType.import_stock,
                        quantity_change=item.quantity,
                        reference_id=str(order.id)
                    )
                    db.add(movement)
                else:
                    inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                    movement = StockMovement(
                        warehouse_id=inv.warehouse_id,
                        sku=item.sku,
                        movement_type=MovementType.release,
                        quantity_change=-item.quantity,
                        reference_id=str(order.id)
                    )
                    db.add(movement)

        elif (new_status in CONFIRMED_FULFILL_STATUSES or new_status == OrderStatus.delivered) and old_status == OrderStatus.pending_confirm:
            for item in sorted_order_items:
                inv = db.query(Inventory).filter(Inventory.sku == item.sku).with_for_update().first()
                if inv:
                    inv.quantity = max(0, inv.quantity - item.quantity)
                    inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                    movement = StockMovement(
                        warehouse_id=inv.warehouse_id,
                        sku=item.sku,
                        movement_type=MovementType.export_order,
                        quantity_change=-item.quantity,
                        reference_id=str(order.id)
                    )
                    db.add(movement)

        elif new_status == OrderStatus.returned and old_status != OrderStatus.returned:
            for item in sorted_order_items:
                inv = db.query(Inventory).filter(Inventory.sku == item.sku).with_for_update().first()
                if inv:
                    inv.quantity += item.quantity
                    movement = StockMovement(
                        warehouse_id=inv.warehouse_id,
                        sku=item.sku,
                        movement_type=MovementType.import_stock,
                        quantity_change=item.quantity,
                        reference_id=f"RETURN_{order.id}"
                    )
                    db.add(movement)

        order.status = new_status
        history = OrderStatusHistory(
            order_id=order.id,
            status=new_status,
            changed_by=current_user.id,
            note=status_in.note or f"Chuyển trạng thái từ {old_status.value} sang {new_status.value}"
        )
        db.add(history)

    db.commit()
    db.refresh(order)
    return _build_order_detail(order, db)

# --- PAYMENT & SHIPMENT ENDPOINTS ---

@router.get("/orders/{order_id}/payments", response_model=List[PaymentResponse])
def list_order_payments(order_id: int, db: Session = Depends(get_db)):
    """Xem danh sách các giao dịch thanh toán của một đơn hàng"""
    return db.query(Payment).filter(Payment.order_id == order_id).order_by(Payment.created_at.desc()).all()

@router.post("/orders/{order_id}/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def create_payment(
    order_id: int,
    payment_in: PaymentCreate,
    idempotency_key: Optional[str] = Header(None, alias="Idempotency-Key"),
    db: Session = Depends(get_db)
):
    """Khởi tạo giao dịch thanh toán mới cho đơn hàng (COD, VietQR, MoMo, VNPay) với hỗ trợ Idempotency Key"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")

    key_to_use = payment_in.idempotency_key or idempotency_key
    provider = payment_in.provider.lower()

    if key_to_use:
        existing_payment = db.query(Payment).filter(Payment.idempotency_key == key_to_use).first()
        if existing_payment:
            pay_dict = {
                "id": existing_payment.id,
                "order_id": existing_payment.order_id,
                "provider": existing_payment.provider,
                "transaction_id": existing_payment.transaction_id,
                "amount": float(existing_payment.amount),
                "status": existing_payment.status,
                "paid_at": existing_payment.paid_at,
                "created_at": existing_payment.created_at,
                "qr_code_url": None,
                "payment_url": None,
                "instructions": None
            }
            if provider == "vietqr":
                vqr_info = VietQRService.generate_qr(amount=order.total_amount, order_id=order.id)
                pay_dict.update(vqr_info)
            elif provider == "momo":
                momo_info = MoMoService.generate_payment(amount=order.total_amount, order_id=order.id, transaction_id=existing_payment.transaction_id)
                pay_dict.update(momo_info)
            elif provider == "vnpay":
                vnp_info = VNPayService.generate_payment_url(amount=order.total_amount, order_id=order.id, transaction_id=existing_payment.transaction_id)
                pay_dict.update(vnp_info)
            elif provider == "cod":
                cod_info = CODService.generate_payment(amount=order.total_amount, order_id=order.id)
                pay_dict.update(cod_info)
            return pay_dict

    tx_id = payment_in.transaction_id or f"TX_{provider.upper()}_{order_id}_{int(datetime.utcnow().timestamp())}"

    new_payment = Payment(
        order_id=order.id,
        provider=provider,
        transaction_id=tx_id,
        idempotency_key=key_to_use,
        amount=payment_in.amount,
        status=PaymentStatus.pending
    )
    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    # Sinh dữ liệu thanh toán động dựa trên Provider
    pay_dict = {
        "id": new_payment.id,
        "order_id": new_payment.order_id,
        "provider": new_payment.provider,
        "transaction_id": new_payment.transaction_id,
        "amount": float(new_payment.amount),
        "status": new_payment.status,
        "paid_at": new_payment.paid_at,
        "created_at": new_payment.created_at,
        "qr_code_url": None,
        "payment_url": None,
        "instructions": None
    }

    if provider == "vietqr":
        vqr_info = VietQRService.generate_qr(amount=order.total_amount, order_id=order.id)
        pay_dict.update({
            "qr_code_url": vqr_info["qr_code_url"],
            "payment_url": vqr_info["payment_url"],
            "instructions": vqr_info["instructions"],
            "bank_id": vqr_info["bank_id"],
            "account_no": vqr_info["account_no"],
            "account_name": vqr_info["account_name"],
            "memo": vqr_info["memo"],
        })
    elif provider == "momo":
        momo_info = MoMoService.generate_payment(amount=order.total_amount, order_id=order.id, transaction_id=tx_id)
        pay_dict.update({
            "qr_code_url": momo_info["qr_code_url"],
            "payment_url": momo_info["payment_url"],
            "instructions": momo_info["instructions"]
        })
    elif provider == "vnpay":
        vnp_info = VNPayService.generate_payment_url(amount=order.total_amount, order_id=order.id, transaction_id=tx_id)
        pay_dict.update({
            "qr_code_url": vnp_info["qr_code_url"],
            "payment_url": vnp_info["payment_url"],
            "instructions": vnp_info["instructions"]
        })
    elif provider == "cod":
        cod_info = CODService.generate_payment(amount=order.total_amount, order_id=order.id)
        pay_dict.update({
            "instructions": cod_info["instructions"]
        })

    return pay_dict

@router.post("/payments/ipn-callback", response_model=PaymentResponse)
def handle_payment_ipn_callback(
    ipn_in: PaymentIPNCallbackRequest,
    x_ipn_secret: Optional[str] = Header(None, alias="X-IPN-Secret"),
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    """
    Tiếp nhận Webhook / IPN Callback đã xác thực từ cổng thanh toán hoặc nhân viên đối soát.
    Chỉ cho phép khi có X-IPN-Secret hợp lệ hoặc nhân viên quản trị (Admin/Staff) xác nhận.
    """
    authorized = False
    if settings.PAYMENT_IPN_SECRET and x_ipn_secret and hmac.compare_digest(x_ipn_secret, settings.PAYMENT_IPN_SECRET):
        authorized = True
    elif authorization and authorization.startswith("Bearer "):
        payload = decode_token(authorization.split(" ", 1)[1])
        if payload and payload.get("type") == "access" and payload.get("sub"):
            user = db.query(User).filter(User.id == int(payload["sub"]), User.is_active == True).first()
            if user and user.role != UserRole.customer:
                authorized = True

    if not authorized:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Không có quyền xác nhận thanh toán. Giao dịch chỉ được xác nhận tự động qua Webhook ngân hàng/cổng thanh toán hoặc nhân viên kế toán."
        )

    payment = db.query(Payment).filter(Payment.id == ipn_in.payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Không tìm thấy thông tin giao dịch thanh toán")

    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng liên quan")

    payment.status = ipn_in.status
    if ipn_in.transaction_id:
        payment.transaction_id = ipn_in.transaction_id

    if ipn_in.status == PaymentStatus.success:
        payment.paid_at = datetime.utcnow()
        if order.status == OrderStatus.pending_confirm:
            order.status = OrderStatus.paid
            # Khấu trừ kho thực tế (Savepoint an toàn)
            try:
                with db.begin_nested():
                    for item in order.items:
                        inv = db.query(Inventory).filter(Inventory.sku == item.sku).first()
                        if inv:
                            inv.quantity = max(0, inv.quantity - item.quantity)
                            inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                            movement = StockMovement(
                                warehouse_id=inv.warehouse_id,
                                sku=item.sku,
                                movement_type=MovementType.export_order,
                                quantity_change=-item.quantity,
                                reference_id=str(order.id)
                            )
                            db.add(movement)
            except Exception:
                pass

            history = OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.paid,
                note=f"Thanh toán thành công qua cổng {payment.provider}. Mã GD: {payment.transaction_id}"
            )
            db.add(history)

    elif ipn_in.status == PaymentStatus.failed:
        order.status = OrderStatus.payment_failed
        # Giải phóng giữ chỗ kho (Savepoint an toàn)
        try:
            with db.begin_nested():
                for item in order.items:
                    inv = db.query(Inventory).filter(Inventory.sku == item.sku).first()
                    if inv:
                        inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                        movement = StockMovement(
                            warehouse_id=inv.warehouse_id,
                            sku=item.sku,
                            movement_type=MovementType.release,
                            quantity_change=-item.quantity,
                            reference_id=str(order.id)
                        )
                        db.add(movement)
        except Exception:
            pass

        history = OrderStatusHistory(
            order_id=order.id,
            status=OrderStatus.payment_failed,
            note=f"Thanh toán thất bại qua cổng {payment.provider}"
        )
        db.add(history)

    db.commit()
    db.refresh(payment)
    return payment

@router.post("/payments/sepay-webhook")
def handle_sepay_webhook(
    payload: SepayWebhookPayload,
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    """
    Endpoint tiếp nhận thông báo biến động số dư từ SePay.vn.
    Xác thực API Key (nếu cấu hình SEPAY_API_KEY), chỉ nhận giao dịch tiền vào (transferType == 'in'),
    tự động khớp đơn hàng qua mã DH{order_id} và đổi trạng thái sang PAID.
    """
    if settings.SEPAY_API_KEY:
        token = ""
        if authorization:
            parts = authorization.split(" ", 1)
            token = parts[1].strip() if len(parts) == 2 else authorization.strip()
        if not token or not hmac.compare_digest(token, settings.SEPAY_API_KEY):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="SePay API Key không hợp lệ")

    if payload.transferType and payload.transferType.lower() != "in":
        return {"status": "ignored", "reason": "Chỉ xử lý giao dịch tiền vào (transferType='in')"}

    import re
    order_id = None
    match = re.search(r'DH(\d+)', payload.content, re.IGNORECASE)
    if match:
        order_id = int(match.group(1))
    elif payload.code and payload.code.upper().startswith("DH"):
        try:
            order_id = int(payload.code.upper().replace("DH", ""))
        except ValueError:
            pass

    if not order_id:
        return {"status": "ignored", "reason": "Không tìm thấy mã đơn hàng trong nội dung chuyển khoản"}

    order = db.query(Order).filter(Order.id == order_id).with_for_update().first()
    if not order:
        return {"status": "error", "reason": f"Không tìm thấy đơn hàng #{order_id}"}

    if payload.transferAmount < float(order.total_amount):
        return {"status": "ignored", "reason": f"Số tiền chuyển ({payload.transferAmount:,} VNĐ) nhỏ hơn tổng đơn hàng #{order_id} ({float(order.total_amount):,} VNĐ)"}

    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if not payment:
        payment = Payment(
            order_id=order.id,
            provider="vietqr",
            transaction_id=payload.referenceCode or f"SEPAY_{payload.id}",
            amount=payload.transferAmount,
            status=PaymentStatus.success,
            paid_at=datetime.utcnow()
        )
        db.add(payment)
    else:
        payment.status = PaymentStatus.success
        payment.transaction_id = payload.referenceCode or f"SEPAY_{payload.id}"
        payment.paid_at = datetime.utcnow()

    if order.status == OrderStatus.pending_confirm:
        order.status = OrderStatus.paid
        try:
            with db.begin_nested():
                for item in sorted(order.items, key=lambda x: x.sku):
                    inv = db.query(Inventory).filter(Inventory.sku == item.sku).with_for_update().first()
                    if inv:
                        inv.quantity = max(0, inv.quantity - item.quantity)
                        inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                        movement = StockMovement(
                            warehouse_id=inv.warehouse_id,
                            sku=item.sku,
                            movement_type=MovementType.export_order,
                            quantity_change=-item.quantity,
                            reference_id=str(order.id)
                        )
                        db.add(movement)
        except Exception:
            pass

        history = OrderStatusHistory(
            order_id=order.id,
            status=OrderStatus.paid,
            note=f"Thanh toán thành công qua SePay Webhook. Mã GD: {payment.transaction_id}"
        )
        db.add(history)

    db.commit()
    return {"status": "success", "message": f"Đã tự động cập nhật đơn hàng #{order_id} thành PAID!"}


@router.get("/payments/vnpay-ipn")
def handle_vnpay_ipn(request: Request, db: Session = Depends(get_db)):
    """Xác thực chữ ký HMAC-SHA512 từ VNPay IPN thật và cập nhật trạng thái đơn hàng."""
    params = dict(request.query_params)
    if not VNPayService.verify_ipn_signature(params):
        return {"RspCode": "97", "Message": "Invalid Checksum"}

    txn_ref = params.get("vnp_TxnRef")
    rsp_code = params.get("vnp_ResponseCode")
    amount = int(params.get("vnp_Amount", "0")) / 100.0

    payment = db.query(Payment).filter(Payment.transaction_id == txn_ref).first()
    if not payment:
        return {"RspCode": "01", "Message": "Order not Found"}
    if abs(float(payment.amount) - amount) > 1:
        return {"RspCode": "04", "Message": "Invalid Amount"}
    if payment.status == PaymentStatus.success:
        return {"RspCode": "02", "Message": "Order already confirmed"}

    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if rsp_code == "00":
        payment.status = PaymentStatus.success
        payment.paid_at = datetime.utcnow()
        if order and order.status == OrderStatus.pending_confirm:
            order.status = OrderStatus.paid
            for item in order.items:
                inv = db.query(Inventory).filter(Inventory.sku == item.sku).first()
                if inv:
                    inv.quantity = max(0, inv.quantity - item.quantity)
                    inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                    db.add(StockMovement(
                        warehouse_id=inv.warehouse_id,
                        sku=item.sku,
                        movement_type=MovementType.export_order,
                        quantity_change=-item.quantity,
                        reference_id=str(order.id),
                    ))
            db.add(OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.paid,
                note=f"Thanh toán thành công qua VNPay IPN. Mã GD: {txn_ref}",
            ))
    else:
        payment.status = PaymentStatus.failed
        if order and order.status == OrderStatus.pending_confirm:
            order.status = OrderStatus.payment_failed
            for item in order.items:
                inv = db.query(Inventory).filter(Inventory.sku == item.sku).first()
                if inv:
                    inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                    db.add(StockMovement(
                        warehouse_id=inv.warehouse_id,
                        sku=item.sku,
                        movement_type=MovementType.release,
                        quantity_change=-item.quantity,
                        reference_id=str(order.id),
                    ))
            db.add(OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.payment_failed,
                note=f"Thanh toán VNPay thất bại (Code: {rsp_code})",
            ))

    db.commit()
    return {"RspCode": "00", "Message": "Confirm Success"}

@router.get("/payments/{payment_id}", response_model=PaymentResponse)
def get_payment_status(
    payment_id: int,
    db: Session = Depends(get_db)
):
    """Lấy trạng thái giao dịch thanh toán real-time (tự động đối soát SePay API nếu có SEPAY_API_TOKEN)"""
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Không tìm thấy giao dịch thanh toán")

    if payment.status == PaymentStatus.pending and payment.provider == "vietqr" and settings.SEPAY_API_TOKEN:
        order = db.query(Order).filter(Order.id == payment.order_id).first()
        if order:
            tx = SepaySyncService.find_matching_transaction(order.id, float(order.total_amount))
            if tx:
                payment.status = PaymentStatus.success
                payment.paid_at = datetime.utcnow()
                payment.transaction_id = tx.get("reference_number") or f"SEPAY_{tx.get('id', payment.id)}"
                if order.status == OrderStatus.pending_confirm:
                    order.status = OrderStatus.paid
                    for item in order.items:
                        inv = db.query(Inventory).filter(Inventory.sku == item.sku).first()
                        if inv:
                            inv.quantity = max(0, inv.quantity - item.quantity)
                            inv.reserved_quantity = max(0, inv.reserved_quantity - item.quantity)
                            db.add(StockMovement(
                                warehouse_id=inv.warehouse_id,
                                sku=item.sku,
                                movement_type=MovementType.export_order,
                                quantity_change=-item.quantity,
                                reference_id=str(order.id),
                            ))
                    db.add(OrderStatusHistory(
                        order_id=order.id,
                        status=OrderStatus.paid,
                        note=f"Tự động đối soát thành công qua SePay API. Mã GD: {payment.transaction_id}",
                    ))
                db.commit()
                db.refresh(payment)

    return payment

@router.post("/payments/{payment_id}/refund", response_model=PaymentResponse)
def refund_payment(
    payment_id: int,
    refund_in: PaymentRefundRequest,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.accountant, UserRole.order_manager)),
    db: Session = Depends(get_db)
):
    """Hoàn tiền cho giao dịch thanh toán (Cập nhật PaymentStatus = refunded)"""
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(status_code=404, detail="Không tìm thấy giao dịch thanh toán")

    if payment.status != PaymentStatus.success:
        raise HTTPException(status_code=400, detail="Chỉ có thể hoàn tiền cho giao dịch đã thanh toán thành công")

    payment.status = PaymentStatus.refunded
    order = db.query(Order).filter(Order.id == payment.order_id).first()
    if order:
        history = OrderStatusHistory(
            order_id=order.id,
            status=order.status,
            changed_by=current_user.id,
            note=f"Đã hoàn tiền thành công ({refund_in.reason})"
        )
        db.add(history)

    db.commit()
    db.refresh(payment)
    return payment

# --- SHIPMENT ENDPOINTS ---

@router.post("/orders/{order_id}/shipments", response_model=ShipmentResponse, status_code=status.HTTP_201_CREATED)
def create_shipment(
    order_id: int,
    shipment_in: ShipmentCreate,
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.order_manager, UserRole.warehouse_staff)),
    db: Session = Depends(get_db)
):
    """Khởi tạo vận đơn giao hàng"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")

    new_shipment = Shipment(
        order_id=order.id,
        provider=shipment_in.provider,
        tracking_code=shipment_in.tracking_code,
        shipping_fee=shipment_in.shipping_fee,
        status=ShipmentStatus.pending
    )
    db.add(new_shipment)
    db.commit()
    db.refresh(new_shipment)
    return new_shipment


@router.get("/companion-fund")
def get_companion_fund_stats(db: Session = Depends(get_db)):
    """Thống kê minh bạch Quỹ Đồng Hành Nếp Tre (2% giá trị sản phẩm trên các đơn đã giao thành công, không tính phí ship)"""
    from sqlalchemy import text

    delivered_orders = db.query(Order).filter(Order.status == OrderStatus.delivered).all()
    product_revenue_total = sum(
        max(0, float(o.total_amount or 0) - float(o.shipping_fee or 0))
        for o in delivered_orders
    )
    total_extracted_vnd = round(product_revenue_total * 0.02)

    transferred_vnd = 0
    try:
        row = db.execute(
            text("SELECT setting_value FROM system.settings WHERE setting_key = 'companion_fund_transferred_vnd' LIMIT 1")
        ).fetchone()
        if row and row[0]:
            transferred_vnd = int(float(row[0]))
    except Exception:
        transferred_vnd = 0

    return {
        "total_extracted_vnd": total_extracted_vnd,
        "total_transferred_vnd": transferred_vnd,
        "delivered_orders_count": len(delivered_orders),
        "updated_at": datetime.utcnow().isoformat(),
    }


@router.get("/companion-fund/my")
def get_my_companion_fund_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Thống kê tổng số tiền khách hàng hiện tại đã đóng góp vào Quỹ Đồng Hành Nếp Tre (2% giá trị sản phẩm)"""
    valid_statuses = [
        OrderStatus.paid,
        OrderStatus.confirmed,
        OrderStatus.packed,
        OrderStatus.shipping,
        OrderStatus.delivered,
    ]
    user_orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id, Order.status.in_(valid_statuses))
        .all()
    )
    product_revenue = sum(
        max(0.0, float(o.total_amount or 0) - float(o.shipping_fee or 0))
        for o in user_orders
    )
    return {
        "total_contributed_vnd": round(product_revenue * 0.02),
        "orders_count": len(user_orders),
    }


_SHIPPING_CONFIG_PATH = __import__("os").path.join(
    __import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.dirname(__file__)))),
    "shipping_config.json",
)
_DEFAULT_SHIPPING_CONFIG = {
    "default_shipping_fee": 25000,
    "free_ship_threshold": 250000,
}


def _load_shipping_config() -> Dict[str, int]:
    import json, os
    if os.path.exists(_SHIPPING_CONFIG_PATH):
        try:
            with open(_SHIPPING_CONFIG_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
            return {
                "default_shipping_fee": max(0, int(data.get("default_shipping_fee", 25000))),
                "free_ship_threshold": max(0, int(data.get("free_ship_threshold", 250000))),
            }
        except Exception:
            pass
    return dict(_DEFAULT_SHIPPING_CONFIG)


@router.get("/shipping-config")
def get_shipping_config():
    """Lấy cấu hình phí vận chuyển mặc định và ngưỡng miễn phí vận chuyển"""
    return _load_shipping_config()


@router.put("/shipping-config")
def update_shipping_config(
    payload: Dict[str, Any] = Body(...),
    current_user: User = Depends(require_roles(UserRole.admin)),
):
    """Cập nhật cấu hình phí vận chuyển (Chỉ Admin)"""
    import json
    current = _load_shipping_config()
    try:
        default_fee = int(payload.get("default_shipping_fee", current["default_shipping_fee"]))
        threshold = int(payload.get("free_ship_threshold", current["free_ship_threshold"]))
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="Giá trị phí vận chuyển phải là số nguyên hợp lệ")

    if default_fee < 0 or threshold < 0:
        raise HTTPException(status_code=400, detail="Phí vận chuyển và ngưỡng miễn phí phải >= 0")

    updated = {
        "default_shipping_fee": default_fee,
        "free_ship_threshold": threshold,
    }
    with open(_SHIPPING_CONFIG_PATH, "w", encoding="utf-8") as f:
        json.dump(updated, f, ensure_ascii=False, indent=2)
    return updated
