import re
import unicodedata
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_

from app.core.database import get_db
from app.modules.marketing.models import Article

router = APIRouter(prefix="/articles", tags=["Articles / Craft Village Stories"])


def slugify_vi(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return text or f"bai-viet-{int(datetime.utcnow().timestamp())}"


class ArticleCreate(BaseModel):
    title: str
    slug: Optional[str] = None
    village: str = "Thái Mỹ · Củ Chi"
    summary: str
    content: str
    image_url: Optional[str] = None
    author_name: str = "Ban biên tập Nếp Tre"
    is_featured: bool = False
    status: str = "published"


class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    village: Optional[str] = None
    summary: Optional[str] = None
    content: Optional[str] = None
    image_url: Optional[str] = None
    author_name: Optional[str] = None
    is_featured: Optional[bool] = None
    status: Optional[str] = None


class ArticleOut(BaseModel):
    id: int
    title: str
    slug: str
    village: str
    summary: str
    content: str
    image_url: Optional[str] = None
    author_name: str
    views: int
    is_featured: bool
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ArticleDetailOut(ArticleOut):
    related: List[ArticleOut] = []


@router.get("", response_model=List[ArticleOut])
def list_articles(
    status_filter: str = Query("published", alias="status"),
    village: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(30, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = db.query(Article)
    if status_filter and status_filter != "all":
        q = q.filter(Article.status == status_filter)
    if village and village != "Tất cả":
        q = q.filter(Article.village == village)
    if search:
        kw = f"%{search.strip()}%"
        q = q.filter(
            or_(
                Article.title.ilike(kw),
                Article.summary.ilike(kw),
                Article.village.ilike(kw),
            )
        )
    return q.order_by(desc(Article.is_featured), desc(Article.created_at)).limit(limit).all()


@router.get("/{slug_or_id}", response_model=ArticleDetailOut)
def get_article(slug_or_id: str, increment_view: bool = True, db: Session = Depends(get_db)):
    article = None
    if slug_or_id.isdigit():
        article = db.query(Article).filter(Article.id == int(slug_or_id)).first()
    if not article:
        article = db.query(Article).filter(Article.slug == slug_or_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài viết")

    if increment_view:
        article.views = (article.views or 0) + 1
        db.commit()
        db.refresh(article)

    related = (
        db.query(Article)
        .filter(Article.id != article.id, Article.status == "published")
        .order_by(desc(Article.created_at))
        .limit(3)
        .all()
    )

    data = ArticleOut.model_validate(article).model_dump()
    data["related"] = [ArticleOut.model_validate(r).model_dump() for r in related]
    return data


@router.post("", response_model=ArticleOut, status_code=status.HTTP_201_CREATED)
def create_article(payload: ArticleCreate, db: Session = Depends(get_db)):
    if not payload.title.strip():
        raise HTTPException(status_code=400, detail="Tiêu đề bài viết không được để trống")

    base_slug = slugify_vi(payload.slug.strip() if payload.slug else payload.title.strip())
    final_slug = base_slug
    counter = 1
    while db.query(Article).filter(Article.slug == final_slug).first():
        final_slug = f"{base_slug}-{counter}"
        counter += 1

    if payload.is_featured:
        db.query(Article).update({Article.is_featured: False})

    art = Article(
        title=payload.title.strip(),
        slug=final_slug,
        village=(payload.village or "Thái Mỹ · Củ Chi").strip(),
        summary=payload.summary.strip(),
        content=payload.content.strip(),
        image_url=payload.image_url,
        author_name=(payload.author_name or "Ban biên tập Nếp Tre").strip(),
        is_featured=payload.is_featured,
        status=payload.status if payload.status in ("draft", "published") else "published",
    )
    db.add(art)
    db.commit()
    db.refresh(art)
    return art


@router.put("/{article_id}", response_model=ArticleOut)
def update_article(article_id: int, payload: ArticleUpdate, db: Session = Depends(get_db)):
    art = db.query(Article).filter(Article.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài viết")

    if payload.title is not None:
        art.title = payload.title.strip()
    if payload.slug is not None and payload.slug.strip():
        new_slug = slugify_vi(payload.slug.strip())
        conflict = db.query(Article).filter(Article.slug == new_slug, Article.id != article_id).first()
        if conflict:
            new_slug = f"{new_slug}-{article_id}"
        art.slug = new_slug
    if payload.village is not None:
        art.village = payload.village.strip()
    if payload.summary is not None:
        art.summary = payload.summary.strip()
    if payload.content is not None:
        art.content = payload.content.strip()
    if payload.image_url is not None:
        art.image_url = payload.image_url
    if payload.author_name is not None:
        art.author_name = payload.author_name.strip()
    if payload.status is not None and payload.status in ("draft", "published"):
        art.status = payload.status
    if payload.is_featured is not None:
        if payload.is_featured:
            db.query(Article).filter(Article.id != article_id).update({Article.is_featured: False})
        art.is_featured = payload.is_featured

    db.commit()
    db.refresh(art)
    return art


@router.delete("/{article_id}")
def delete_article(article_id: int, db: Session = Depends(get_db)):
    art = db.query(Article).filter(Article.id == article_id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài viết")
    db.delete(art)
    db.commit()
    return {"message": "Đã xóa bài viết thành công"}
