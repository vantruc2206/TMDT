import os
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.config import settings
from app.core.database import get_db, engine
from app.modules.auth.router import router as auth_router
from app.modules.catalog.router import router as catalog_router
from app.modules.inventory.router import router as inventory_router
from app.modules.sales.router import router as sales_router
from app.modules.omnichannel.router import router as omnichannel_router
from app.modules.marketing.router import router as marketing_router
from app.modules.marketing.articles_router import router as articles_router
from app.modules.hr_system.router import router as hr_system_router
from app.modules.chat.router import router as chat_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Cấu hình CORS theo danh sách origin cho phép (có thể ghi đè qua biến môi trường ALLOWED_ORIGINS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Cấu hình thư mục Static đệm phục vụ tải lên hình ảnh & video sản phẩm
uploads_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "static", "uploads")
os.makedirs(uploads_dir, exist_ok=True)
app.mount("/static/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Đăng ký toàn bộ các Module Routers bao phủ 9 Schemas CSDL
app.include_router(auth_router, prefix="/api/v1")
app.include_router(catalog_router, prefix="/api/v1")
app.include_router(inventory_router, prefix="/api/v1")
app.include_router(sales_router, prefix="/api/v1")
app.include_router(omnichannel_router, prefix="/api/v1")
app.include_router(marketing_router, prefix="/api/v1")
app.include_router(articles_router, prefix="/api/v1")
app.include_router(hr_system_router, prefix="/api/v1")
app.include_router(chat_router, prefix="/api/v1")

@app.on_event("startup")
def ensure_marketing_voucher_tables():
    """Đảm bảo cột visibility và các bảng user_vouchers / notifications tồn tại trên CSDL"""
    try:
        with engine.begin() as conn:
            conn.execute(text("""
                ALTER TABLE marketing.vouchers
                ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) NOT NULL DEFAULT 'public';
            """))
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS marketing.user_vouchers (
                    id BIGSERIAL PRIMARY KEY,
                    user_id BIGINT NOT NULL REFERENCES iam.users(id) ON DELETE CASCADE,
                    voucher_id BIGINT NOT NULL REFERENCES marketing.vouchers(id) ON DELETE CASCADE,
                    is_used BOOLEAN NOT NULL DEFAULT FALSE,
                    used_at TIMESTAMPTZ,
                    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    CONSTRAINT uq_user_voucher UNIQUE (user_id, voucher_id)
                );
            """))
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS marketing.notifications (
                    id BIGSERIAL PRIMARY KEY,
                    user_id BIGINT REFERENCES iam.users(id) ON DELETE CASCADE,
                    title VARCHAR(255) NOT NULL,
                    message TEXT NOT NULL,
                    notif_type VARCHAR(50) NOT NULL DEFAULT 'voucher',
                    voucher_id BIGINT REFERENCES marketing.vouchers(id) ON DELETE SET NULL,
                    is_read BOOLEAN NOT NULL DEFAULT FALSE,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
            """))
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS marketing.articles (
                    id BIGSERIAL PRIMARY KEY,
                    title VARCHAR(255) NOT NULL,
                    slug VARCHAR(280) UNIQUE NOT NULL,
                    village VARCHAR(120) NOT NULL DEFAULT 'Thái Mỹ · Củ Chi',
                    summary TEXT NOT NULL,
                    content TEXT NOT NULL,
                    image_url VARCHAR(500),
                    author_name VARCHAR(120) NOT NULL DEFAULT 'Ban biên tập Nếp Tre',
                    views INTEGER NOT NULL DEFAULT 0,
                    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
                    status VARCHAR(20) NOT NULL DEFAULT 'published',
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                );
            """))
            art_count = conn.execute(text("SELECT COUNT(*) FROM marketing.articles")).scalar()
            if art_count == 0:
                conn.execute(text("""
                    INSERT INTO marketing.articles (title, slug, village, summary, content, image_url, author_name, views, is_featured, status)
                    VALUES
                    (
                        'Từ bụi tre làng Thái Mỹ đến chiếc khay trà an toàn trên bàn ăn Việt',
                        'tu-bui-tre-lang-thai-my-den-chiec-khay-tra-an-toan',
                        'Thái Mỹ · Củ Chi',
                        'Hơn một thế kỷ giữ lửa nghề đan lát ở Củ Chi, những người thợ Thái Mỹ vẫn kiên trì chuốt từng sợi nan đều tay và xử lý nhiệt tự nhiên thay vì dùng hóa chất tẩy trắng.',
                        '<p>Nằm ở vùng đất thép Củ Chi, làng nghề đan lát Thái Mỹ từ lâu đã nổi tiếng với những chiếc rổ, rá, khay trà và lồng bàn có sợi nan mịn, chắc và bền màu theo năm tháng.</p><h3>1. Chọn tre đủ tuổi, thu hoạch đúng mùa khô</h3><p>Nghệ nhân Thái Mỹ chỉ chọn những cây tre tầm vông và tre mỡ đạt từ 3 năm tuổi trở lên, chặt vào mùa nắng để thân tre ít đường và tinh bột — yếu tố giúp sản phẩm hạn chế tối đa mối mọt tự nhiên.</p><h3>2. Xử lý nhiệt thay cho hóa chất tẩy trắng</h3><p>Thay vì ngâm lưu huỳnh hay chất tẩy để tre trắng bóng tức thì, tre tại xưởng đối tác của Nếp Tre được luộc, phơi nắng tự nhiên và hun nhiệt nhẹ. Nhờ vậy mỗi chiếc khay giữ được sắc vàng rơm ấm áp và an toàn khi tiếp xúc trực tiếp với thực phẩm.</p><blockquote>Mỗi sợi nan chuốt đều tay không chỉ tạo nên độ bền cho sản phẩm mà còn giữ trọn nếp sống mộc mạc của người Việt.</blockquote><p>Khi chọn một sản phẩm từ Thái Mỹ, bạn đang trực tiếp góp phần duy trì thu nhập ổn định cho các hộ nghệ nhân lớn tuổi và truyền nghề cho thế hệ trẻ tại địa phương.</p>',
                        '/images/neptre/hero_lang_nghe.jpg',
                        'Ban biên tập Nếp Tre',
                        128,
                        TRUE,
                        'published'
                    ),
                    (
                        'Ánh sáng mộc mạc từ những chiếc đèn mây tre Hòa Thành',
                        'anh-sang-moc-mac-tu-den-may-tre-hoa-thanh',
                        'Hòa Thành · Tây Ninh',
                        'Không gian quán cà phê và homestay ngày càng ưa chuộng đèn mây tre thủ công nhờ khả năng tán sáng ấm áp và tạo hiệu ứng bóng nan đầy nghệ thuật.',
                        '<p>Tại Hòa Thành (Tây Ninh), kỹ thuật uốn khung và đan tạo hình chao đèn đòi hỏi sự dẻo dai của đôi tay lẫn con mắt thẩm mỹ tinh tế. Mỗi chiếc đèn mất từ 1 đến 3 ngày hoàn thiện tùy độ phức tạp của họa tiết.</p><h3>Vì sao quán cà phê &amp; homestay chọn đèn mây tre?</h3><p>Khi bật đèn ánh sáng vàng 2700K–3000K, ánh sáng xuyên qua các kẽ nan đan tạo nên những mảng bóng mềm mại lên tường và trần nhà, mang lại cảm giác thư giãn mà chao đèn công nghiệp khó thay thế được.</p><p>Nếp Tre hỗ trợ đóng gói 3 lớp chống móp méo và xuất hóa đơn VAT đầy đủ cho các đơn đặt hàng số lượng lớn từ quán cà phê, nhà hàng và khu nghỉ dưỡng.</p>',
                        '/images/neptre/cat_decor.jpg',
                        'Minh Khôi · Nếp Tre',
                        86,
                        FALSE,
                        'published'
                    ),
                    (
                        'Quà tặng xanh Thủ Dầu Một: Khi hộp quà tre thay lời tri ân bền vững',
                        'qua-tang-xanh-thu-dau-mot-hop-qua-tre-tri-an',
                        'Thủ Dầu Một · Bình Dương',
                        'Xu hướng quà tặng doanh nghiệp thân thiện môi trường đang mở ra sức sống mới cho các xưởng gia công hộp quà và văn phòng phẩm từ tre tại Bình Dương.',
                        '<p>Thay cho những hộp quà giấy bọc nylon dùng một lần, nhiều doanh nghiệp hiện nay ưu tiên các set hộp quà tre, khay bút và phụ kiện bàn làm việc thủ công từ các xưởng đối tác tại Thủ Dầu Một (Bình Dương).</p><h3>Cá nhân hóa tinh tế &amp; giá trị cộng đồng</h3><p>Mỗi sản phẩm đều có thể khắc laser tên thương hiệu gọn gàng, đi kèm chứng từ nguồn gốc làng nghề rõ ràng. Đặc biệt, 2% giá trị mỗi đơn hàng giao thành công được Nếp Tre trích trực tiếp vào Quỹ Đồng Hành gửi tới Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh.</p>',
                        '/images/neptre/cat_qua_tang.jpg',
                        'Ban biên tập Nếp Tre',
                        64,
                        FALSE,
                        'published'
                    )
                """))
    except Exception as e:
        print(f"[startup] marketing schema ensure warning: {e}")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": f"Chào mừng bạn đến với {settings.PROJECT_NAME}",
        "docs": "/docs",
        "uploads_url": "/static/uploads/"
    }

@app.get("/healthcheck")
def healthcheck(db: Session = Depends(get_db)):
    """API Kiểm tra kết nối CSDL Supabase PostgreSQL"""
    try:
        result = db.execute(text("SELECT version();")).fetchone()
        return {
            "status": "healthy",
            "database": "connected",
            "postgres_version": result[0] if result else "unknown"
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Lỗi kết nối CSDL: {str(e)}"
        )
