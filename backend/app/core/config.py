import os
from dotenv import load_dotenv

# Tự động load biến môi trường từ file .env
load_dotenv()

class Settings:
    PROJECT_NAME: str = "Nếp Tre API"
    VERSION: str = "1.0.0"
    
    # URL kết nối Database Supabase PostgreSQL & Storage
    DATABASE_URL: str = os.getenv("POSTGREE_DATABASE_URL")
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_SECRET_KEY: str = os.getenv("SUPABASE_SECRET_KEY", "")
    SUPABASE_STORAGE_BUCKET: str = os.getenv("SUPABASE_STORAGE_BUCKET", "product-media")
    
    # Secret Key cho JWT Token
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-change-this-in-production-123456789")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 1 ngày cho dev

    # Danh sách origin CORS được phép (ngăn cách bằng dấu phẩy trong .env)
    ALLOWED_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv(
            "ALLOWED_ORIGINS",
            "https://tmdt-steel.vercel.app,http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174"
        ).split(",")
        if o.strip()
    ]

    # Cấu hình Thanh Toán Thật (VietQR / SePay / VNPay)
    VIETQR_BANK_ID: str = os.getenv("VIETQR_BANK_ID", "ICB")
    VIETQR_ACCOUNT_NO: str = os.getenv("VIETQR_ACCOUNT_NO", "109889138262")
    VIETQR_ACCOUNT_NAME: str = os.getenv("VIETQR_ACCOUNT_NAME", "KIEN VAN TRUC")
    SEPAY_API_KEY: str = os.getenv("SEPAY_API_KEY", "")
    SEPAY_API_TOKEN: str = os.getenv("SEPAY_API_TOKEN", "")
    PAYMENT_IPN_SECRET: str = os.getenv("PAYMENT_IPN_SECRET", "")
    VNPAY_TMN_CODE: str = os.getenv("VNPAY_TMN_CODE", "")
    VNPAY_HASH_SECRET: str = os.getenv("VNPAY_HASH_SECRET", "")
    VNPAY_URL: str = os.getenv("VNPAY_URL", "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html")
    VNPAY_RETURN_URL: str = os.getenv("VNPAY_RETURN_URL", "http://localhost:5173")

settings = Settings()
