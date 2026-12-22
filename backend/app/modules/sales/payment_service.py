import hashlib
import hmac
import json
import re
import urllib.parse
import urllib.request
from typing import Dict, Any, Optional
from app.core.config import settings


class VietQRService:
    """
    Dịch vụ sinh mã QR chuyển khoản ngân hàng chuẩn NAPAS 247 qua VietQR.io API.
    Miễn phí, chuẩn xác 100%, tự động điền Số tiền, STK và Nội dung chuyển khoản.
    """
    @staticmethod
    def generate_qr(
        amount: float,
        order_id: int,
        bank_id: Optional[str] = None,
        account_no: Optional[str] = None,
        account_name: Optional[str] = None
    ) -> Dict[str, Any]:
        bank_id = bank_id or settings.VIETQR_BANK_ID
        account_no = account_no or settings.VIETQR_ACCOUNT_NO
        account_name = account_name or settings.VIETQR_ACCOUNT_NAME
        memo = f"SEVQR DH{order_id}" if settings.SEPAY_API_TOKEN or settings.SEPAY_API_KEY else f"DH{order_id}"
        encoded_memo = urllib.parse.quote(memo)
        encoded_name = urllib.parse.quote(account_name)
        amount_int = int(amount)

        # URL hình ảnh VietQR chỉ hiển thị mã QR (qr_only template)
        qr_url = f"https://img.vietqr.io/image/{bank_id}-{account_no}-qr_only.png?amount={amount_int}&addInfo={encoded_memo}&accountName={encoded_name}"
        
        return {
            "provider": "vietqr",
            "bank_id": bank_id,
            "account_no": account_no,
            "account_name": account_name,
            "amount": amount_int,
            "memo": memo,
            "qr_code_url": qr_url,
            "payment_url": qr_url,
            "instructions": f"Quét mã QR bằng ứng dụng ngân hàng (MB, Vietcombank, Techcombank...). Nội dung chuyển khoản: {memo}"
        }

class MoMoService:
    """
    Dịch vụ tích hợp Cổng thanh toán Ví MoMo (MoMo Payment Gateway).
    """
    @staticmethod
    def generate_payment(amount: float, order_id: int, transaction_id: str) -> Dict[str, Any]:
        amount_int = int(amount)
        # Sử dụng API Quick QR cho MoMo
        momo_qr_url = f"https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=2|99|0988888888|MOMO|HE%20THONG%20BAN%20HANG|0|0|{amount_int}|DH{order_id}|transfer_myqr"
        
        return {
            "provider": "momo",
            "amount": amount_int,
            "transaction_id": transaction_id,
            "qr_code_url": momo_qr_url,
            "payment_url": f"https://test-payment.momo.vn/pay/DH{order_id}",
            "instructions": f"Quét mã QR bằng ứng dụng Ví MoMo để chuyển khoản {amount_int:,} VNĐ. Lời nhắn: DH{order_id}"
        }

class VNPayService:
    """
    Dịch vụ tích hợp Cổng thanh toán VNPay Sandbox & Production.
    """
    @staticmethod
    def generate_payment_url(
        amount: float,
        order_id: int,
        transaction_id: str,
        tmn_code: Optional[str] = None,
        secret_key: Optional[str] = None,
        vnp_url: Optional[str] = None
    ) -> Dict[str, Any]:
        tmn_code = tmn_code or settings.VNPAY_TMN_CODE
        secret_key = secret_key or settings.VNPAY_HASH_SECRET
        vnp_url = vnp_url or settings.VNPAY_URL
        if not tmn_code or not secret_key:
            return {
                "provider": "vnpay",
                "amount": int(amount),
                "transaction_id": transaction_id,
                "payment_url": None,
                "qr_code_url": None,
                "instructions": "Cổng VNPay chưa được cấu hình VNPAY_TMN_CODE và VNPAY_HASH_SECRET trong backend/.env."
            }

        amount_int = int(amount * 100) # VNPay yêu cầu nhân 100
        order_info = f"Thanh toan don hang #{order_id}"
        
        params = {
            "vnp_Version": "2.1.0",
            "vnp_Command": "pay",
            "vnp_TmnCode": tmn_code,
            "vnp_Amount": str(amount_int),
            "vnp_CurrCode": "VND",
            "vnp_TxnRef": transaction_id,
            "vnp_OrderInfo": order_info,
            "vnp_OrderType": "other",
            "vnp_Locale": "vn",
            "vnp_ReturnUrl": f"{settings.VNPAY_RETURN_URL}/orders/{order_id}/success"
        }
        
        sorted_params = sorted(params.items())
        query_string = urllib.parse.urlencode(sorted_params)
        
        # Sinh chữ ký HMAC-SHA512
        hash_value = hmac.new(
            secret_key.encode('utf-8'),
            query_string.encode('utf-8'),
            hashlib.sha512
        ).hexdigest()
        
        payment_url = f"{vnp_url}?{query_string}&vnp_SecureHash={hash_value}"
        qr_url = f"https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={urllib.parse.quote(payment_url)}"
        
        return {
            "provider": "vnpay",
            "amount": int(amount),
            "transaction_id": transaction_id,
            "payment_url": payment_url,
            "qr_code_url": qr_url,
            "instructions": "Chuyển hướng đến Cổng thanh toán VNPay (ATM / QR / Visa / MasterCard)"
        }

    @staticmethod
    def verify_ipn_signature(params: Dict[str, str], secret_key: Optional[str] = None) -> bool:
        secret = secret_key or settings.VNPAY_HASH_SECRET
        if not secret:
            return False
        received_hash = params.get("vnp_SecureHash", "")
        filtered = sorted(
            (k, v) for k, v in params.items()
            if k not in ("vnp_SecureHash", "vnp_SecureHashType") and v != ""
        )
        query_string = urllib.parse.urlencode(filtered)
        expected_hash = hmac.new(
            secret.encode("utf-8"),
            query_string.encode("utf-8"),
            hashlib.sha512
        ).hexdigest()
        return hmac.compare_digest(received_hash.lower(), expected_hash.lower())

class CODService:
    """
    Dịch vụ Thanh toán khi nhận hàng (Cash On Delivery).
    """
    @staticmethod
    def generate_payment(amount: float, order_id: int) -> Dict[str, Any]:
        return {
            "provider": "cod",
            "amount": int(amount),
            "payment_url": None,
            "qr_code_url": None,
            "instructions": "Thanh toán bằng tiền mặt trực tiếp cho nhân viên giao hàng (COD) khi nhận hàng."
        }


class SepaySyncService:
    """
    Chủ động đối soát giao dịch ngân hàng từ SePay User API (hoạt động cả trên localhost lẫn production).
    """
    @staticmethod
    def find_matching_transaction(order_id: int, expected_amount: float) -> Optional[Dict[str, Any]]:
        token = settings.SEPAY_API_TOKEN
        if not token:
            return None
        url = "https://my.sepay.vn/userapi/transactions/list?limit=20"
        req = urllib.request.Request(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
            },
            method="GET",
        )
        try:
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception:
            return None

        transactions = data.get("transactions") or []
        pattern = re.compile(rf"(?<![A-Z0-9])DH{order_id}(?!\d)", re.IGNORECASE)
        for tx in transactions:
            amount_in = float(tx.get("amount_in") or 0)
            content = str(tx.get("transaction_content") or "")
            if amount_in >= float(expected_amount) and pattern.search(content):
                return tx
        return None
