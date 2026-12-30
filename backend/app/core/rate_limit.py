import time
import threading
from collections import defaultdict, deque
from fastapi import HTTPException, Request, status

_buckets: dict[str, deque[float]] = defaultdict(deque)
_lock = threading.Lock()


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(name: str, max_requests: int, window_seconds: int):
    """
    Dependency giới hạn tần suất request theo IP (sliding window trong bộ nhớ).
    Trả HTTP 429 Too Many Requests khi vượt ngưỡng.
    """
    def checker(request: Request):
        key = f"{name}:{_client_ip(request)}"
        now = time.monotonic()
        cutoff = now - window_seconds
        with _lock:
            dq = _buckets[key]
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= max_requests:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Bạn thao tác quá nhanh. Vui lòng thử lại sau {window_seconds} giây.",
                )
            dq.append(now)
    return checker


def reset_rate_limits():
    """Hỗ trợ xóa bộ đếm trong kiểm thử tự động."""
    with _lock:
        _buckets.clear()
