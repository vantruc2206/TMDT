from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.rate_limit import rate_limit
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token, decode_token
from app.modules.auth.models import User, Address, RefreshToken, UserRole
from app.modules.auth.schemas import (
    UserRegister, UserLogin, TokenResponse, RefreshTokenRequest,
    UserResponse, AddressCreate, AddressResponse, SocialLoginRequest, UserUpdate,
    RecoveryKeyResponse, ResetPasswordRequest
)

router = APIRouter(prefix="/auth", tags=["Authentication & User Management"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Dependency lấy thông tin User hiện tại từ JWT Access Token"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token không hợp lệ hoặc đã hết hạn",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise credentials_exception
    
    user_id: str = payload.get("sub")
    if not user_id:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == int(user_id)).first()
    if not user or not user.is_active:
        raise credentials_exception
    return user


def require_roles(*allowed_roles: UserRole):
    """Dependency kiểm tra vai trò RBAC chặt chẽ ở tầng Backend API."""
    allowed_set = set(allowed_roles)
    def checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_set:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Bạn không có quyền thực hiện thao tác này"
            )
        return current_user
    return checker

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    """Đăng ký tài khoản mới"""
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email này đã được sử dụng trong hệ thống"
        )
    
    if user_in.phone:
        existing_phone = db.query(User).filter(User.phone == user_in.phone).first()
        if existing_phone:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Số điện thoại này đã được sử dụng"
            )

    new_user = User(
        email=user_in.email,
        password_hash=hash_password(user_in.password),
        full_name=user_in.full_name,
        phone=user_in.phone,
        role=UserRole.customer
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/login", response_model=TokenResponse, dependencies=[Depends(rate_limit("auth_login", 10, 60))])
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Đăng nhập bằng Email & Mật khẩu để nhận JWT Access Token & Refresh Token"""
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email hoặc mật khẩu không chính xác"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tài khoản đã bị vô hiệu hóa"
        )

    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)

    # Lưu Refresh Token vào Database
    db_refresh_token = RefreshToken(
        user_id=user.id,
        token=refresh_token,
        expires_at=datetime.utcnow() + timedelta(days=7)
    )
    db.add(db_refresh_token)
    db.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=TokenResponse)
def refresh_token(token_req: RefreshTokenRequest, db: Session = Depends(get_db)):
    """Cấp Access Token mới từ Refresh Token hợp lệ"""
    payload = decode_token(token_req.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Refresh Token không hợp lệ")

    user_id = payload.get("sub")
    db_token = db.query(RefreshToken).filter(
        RefreshToken.token == token_req.refresh_token,
        RefreshToken.revoked == False
    ).first()

    if not db_token:
        raise HTTPException(status_code=401, detail="Refresh Token đã bị thu hồi hoặc không tồn tại")

    new_access_token = create_access_token(subject=user_id)
    return {
        "access_token": new_access_token,
        "refresh_token": token_req.refresh_token,
        "token_type": "bearer"
    }

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Lấy thông tin tài khoản đang đăng nhập"""
    return current_user

@router.put("/me", response_model=UserResponse)
def update_me(
    user_in: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cập nhật thông tin tài khoản (họ tên, số điện thoại)"""
    if user_in.full_name is not None:
        current_user.full_name = user_in.full_name
    if user_in.phone is not None:
        current_user.phone = user_in.phone
    if user_in.avatar_url is not None:
        current_user.avatar_url = user_in.avatar_url
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/social-login", response_model=TokenResponse)
def social_login(social_in: SocialLoginRequest, db: Session = Depends(get_db)):
    """Upsert user từ Google / Facebook OAuth vào iam.users, trả về JWT token"""
    # Tìm user theo email
    user = db.query(User).filter(User.email == social_in.email).first()

    if not user:
        # Tạo mới - dùng password_hash ngẫu nhiên (user không có password vì dùng OAuth)
        import secrets
        random_pass = f"OAuthPass_{secrets.token_hex(16)}"
        user = User(
            email=social_in.email,
            full_name=social_in.full_name,
            password_hash=hash_password(random_pass),
            avatar_url=social_in.avatar_url,
            role=UserRole.customer,
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        # Cập nhật thông tin nếu có thay đổi
        if social_in.avatar_url and not user.avatar_url:
            user.avatar_url = social_in.avatar_url
        if social_in.full_name and user.full_name != social_in.full_name:
            user.full_name = social_in.full_name
        db.commit()

    access_token = create_access_token(subject=user.id)
    refresh_token_val = create_refresh_token(subject=user.id)

    db_refresh = RefreshToken(
        user_id=user.id,
        token=refresh_token_val,
        expires_at=datetime.utcnow() + timedelta(days=7)
    )
    db.add(db_refresh)
    db.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token_val,
        "token_type": "bearer"
    }

@router.post("/addresses", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
def create_address(
    address_in: AddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Thêm địa chỉ giao hàng mới vào sổ địa chỉ của User (hỗ trợ nhiều địa chỉ)"""
    existing_count = db.query(Address).filter(Address.user_id == current_user.id).count()
    should_be_default = bool(address_in.is_default) or existing_count == 0

    if should_be_default:
        db.query(Address).filter(Address.user_id == current_user.id).update({"is_default": False})

    new_address = Address(
        user_id=current_user.id,
        receiver_name=address_in.receiver_name,
        phone=address_in.phone,
        province=address_in.province,
        district=address_in.district,
        ward=address_in.ward,
        detail=address_in.detail,
        is_default=should_be_default,
    )
    db.add(new_address)
    db.commit()
    db.refresh(new_address)
    return new_address


@router.put("/addresses/{address_id}/default", response_model=AddressResponse)
def set_default_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Đặt một địa chỉ làm mặc định"""
    addr = db.query(Address).filter(Address.id == address_id, Address.user_id == current_user.id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Không tìm thấy địa chỉ")
    db.query(Address).filter(Address.user_id == current_user.id).update({"is_default": False})
    addr.is_default = True
    db.commit()
    db.refresh(addr)
    return addr


@router.delete("/addresses/{address_id}")
def delete_address(
    address_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Xóa địa chỉ khỏi sổ địa chỉ"""
    addr = db.query(Address).filter(Address.id == address_id, Address.user_id == current_user.id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Không tìm thấy địa chỉ")
    was_default = addr.is_default
    db.delete(addr)
    db.commit()
    if was_default:
        first_left = db.query(Address).filter(Address.user_id == current_user.id).first()
        if first_left:
            first_left.is_default = True
            db.commit()
    return {"status": "deleted", "id": address_id}


@router.get("/addresses", response_model=list[AddressResponse])
def list_addresses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lấy danh sách địa chỉ giao hàng của User hiện tại"""
    return (
        db.query(Address)
        .filter(Address.user_id == current_user.id)
        .order_by(Address.is_default.desc(), Address.id.desc())
        .all()
    )

@router.get("/users", response_model=list[UserResponse])
def list_users(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lấy danh sách tài khoản người dùng/khách hàng (Chỉ dành cho nhân viên nội bộ/Admin)"""
    if current_user.role == UserRole.customer:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Không có quyền truy cập danh sách người dùng"
        )
    return db.query(User).order_by(User.created_at.desc()).all()


@router.post("/recovery-key", response_model=RecoveryKeyResponse)
def generate_recovery_key(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Tạo/làm mới Khóa khôi phục (Recovery Key) cho tài khoản hiện tại để giữ lịch sử khi quên mật khẩu"""
    import secrets
    part1 = secrets.token_hex(2).upper()
    part2 = secrets.token_hex(2).upper()
    raw_key = f"REC-{part1}-{part2}"
    current_user.recovery_code_hash = hash_password(raw_key)
    db.commit()
    return {
        "recovery_key": raw_key,
        "message": "Hãy lưu lại khóa khôi phục này ở nơi an toàn để đặt lại mật khẩu khi cần mà không mất lịch sử đơn hàng."
    }


@router.post("/forgot-password", dependencies=[Depends(rate_limit("auth_forgot", 5, 60))])
def forgot_password(req: dict, db: Session = Depends(get_db)):
    """Gửi mã OTP khôi phục mật khẩu qua Gmail hoặc SĐT khi người dùng bấm Quên mật khẩu"""
    import os
    import secrets
    import smtplib
    from email.message import EmailMessage

    identifier = (req.get("email") or req.get("identifier") or "").strip()
    channel = (req.get("channel") or "email").strip().lower()
    if not identifier:
        raise HTTPException(status_code=400, detail="Vui lòng nhập Email hoặc Số điện thoại")

    user = db.query(User).filter((User.email == identifier) | (User.phone == identifier)).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản tương ứng")

    import time
    otp = f"{secrets.randbelow(900000) + 100000}"
    expires_at = int(time.time()) + 180  # Hiệu lực 3 phút
    user.recovery_code_hash = f"{expires_at}|{hash_password(otp)}"
    db.commit()

    smtp_user = os.getenv("SMTP_USER", "")
    smtp_pass = os.getenv("SMTP_PASSWORD", "")
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))

    if channel == "email" and smtp_user and smtp_pass and user.email:
        try:
            msg = EmailMessage()
            msg["Subject"] = "[Nếp Tre] Mã xác nhận đặt lại mật khẩu"
            msg["From"] = smtp_user
            msg["To"] = user.email
            msg.set_content(
                f"Xin chào {user.full_name or user.email},\n\n"
                f"Mã xác nhận đặt lại mật khẩu Nếp Tre của bạn là: {otp}\n\n"
                f"Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email."
            )
            with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.send_message(msg)
            return {
                "status": "sent",
                "email": user.email,
                "message": f"Đã gửi mã xác nhận về Gmail {user.email}. Vui lòng kiểm tra hộp thư!",
            }
        except Exception as e:
            print("SMTP error:", e)

    return {
        "status": "dev_fallback",
        "email": user.email,
        "dev_otp": otp,
        "message": (
            f"Hệ thống chưa cấu hình SMTP/SMS thật (cần SMTP_USER & SMTP_PASSWORD trong backend/.env). "
            f"Mã xác nhận tạm để bạn kiểm thử: {otp}"
        ),
    }


@router.post("/verify-otp", dependencies=[Depends(rate_limit("auth_verify_otp", 5, 300))])
def verify_otp(req: dict, db: Session = Depends(get_db)):
    """Xác thực mã OTP (hiệu lực 3 phút, dùng 1 lần) trước khi cho nhập mật khẩu mới"""
    import time

    identifier = (req.get("email") or req.get("identifier") or "").strip()
    otp_code = (req.get("otp") or "").strip().upper()
    if not identifier or not otp_code:
        raise HTTPException(status_code=400, detail="Vui lòng nhập đầy đủ thông tin và mã OTP")

    user = db.query(User).filter((User.email == identifier) | (User.phone == identifier)).first()
    if not user or not user.recovery_code_hash or "|" not in user.recovery_code_hash:
        raise HTTPException(status_code=400, detail="Mã OTP không hợp lệ hoặc đã hết hạn")

    exp_str, hashed = user.recovery_code_hash.split("|", 1)
    if int(time.time()) > int(exp_str):
        user.recovery_code_hash = None
        db.commit()
        raise HTTPException(status_code=400, detail="Mã OTP đã hết hạn (3 phút). Vui lòng gửi lại mã mới.")

    if not verify_password(otp_code, hashed):
        raise HTTPException(status_code=400, detail="Mã OTP không chính xác")

    # Đánh dấu OTP đã dùng và cấp reset_token ngắn hạn (5 phút)
    user.recovery_code_hash = None
    db.commit()
    reset_token = create_access_token(subject=f"reset:{user.id}", expires_delta=timedelta(minutes=5))
    return {
        "status": "verified",
        "reset_token": reset_token,
        "message": "Xác nhận OTP thành công! Vui lòng nhập mật khẩu mới.",
    }


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Đặt lại / Đổi mật khẩu — bắt buộc đã xác thực OTP"""
    import time

    identifier = (req.email or "").strip()
    user = db.query(User).filter((User.email == identifier) | (User.phone == identifier)).first()
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy tài khoản tương ứng")

    token_or_otp = (req.recovery_key or "").strip()
    verified = False

    # Kiểm tra reset_token (từ bước verify-otp)
    if token_or_otp:
        payload = decode_token(token_or_otp)
        if payload and payload.get("sub") == f"reset:{user.id}":
            verified = True

    # Fallback kiểm tra trực tiếp OTP nếu còn hạn
    if not verified and user.recovery_code_hash and "|" in user.recovery_code_hash:
        exp_str, hashed = user.recovery_code_hash.split("|", 1)
        if int(time.time()) <= int(exp_str) and verify_password(token_or_otp.upper(), hashed):
            verified = True

    if not verified:
        raise HTTPException(
            status_code=400,
            detail="Mã OTP hoặc phiên xác thực đã hết hạn. Vui lòng xác nhận lại OTP."
        )

    user.password_hash = hash_password(req.new_password)
    user.recovery_code_hash = None
    db.query(RefreshToken).filter(RefreshToken.user_id == user.id).update({"revoked": True})
    db.commit()
    return {"status": "success", "message": "Đổi mật khẩu thành công!"}
