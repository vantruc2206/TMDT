import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Eye, MapPin, User, ArrowRight } from 'lucide-react';
import { Article, ArticleDetail, api } from '../services/api';
import { BambooLoader } from '../components/BambooLoader';

interface ArticleDetailPageProps {
  slug: string;
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({
  slug,
  onBack,
  onSelectArticle,
}) => {
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .getArticleDetail(slug)
      .then((data) => {
        if (!cancelled) setArticle(data);
      })
      .catch((err: any) => {
        if (!cancelled) setError(err?.message || 'Không thể tải bài viết.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const formatDate = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#FAF8F4] flex items-center justify-center px-4 py-16">
        <BambooLoader size="lg" label="Đang mở bài viết làng nghề..." />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-[60vh] bg-[#FAF8F4] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2D7C5] p-8 text-center space-y-4">
          <h1 className="font-serif-heading text-xl font-bold text-[#2A1D13]">
            {error || 'Không tìm thấy bài viết'}
          </h1>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang chủ</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] text-[#2A1D13] min-h-screen pb-24 md:pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
        {/* Top Back & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E2D7C5] text-xs font-semibold text-[#524236] hover:text-[#2C5E2E] hover:border-[#2C5E2E]/40 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#6B5B4E]">
            <span>Câu chuyện làng nghề</span>
            <span>/</span>
            <span className="text-[#2C5E2E] font-semibold">{article.village}</span>
          </div>
        </div>

        {/* Newspaper Article Container */}
        <article className="bg-white rounded-2xl border border-[#E2D7C5] overflow-hidden">
          <div className="p-4 sm:p-10 lg:p-14 space-y-8 overflow-x-hidden">
            {/* Meta Header */}
            <div className="max-w-[74ch] mx-auto space-y-5">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#2C5E2E]/10 text-[#2C5E2E] text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>{article.village}</span>
              </div>

              <h1 className="font-serif-heading text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#2A1D13] leading-[1.18] tracking-[-0.02em] [text-wrap:balance]">
                {article.title}
              </h1>

              {/* Sapo / Lead Summary */}
              <p className="text-base sm:text-lg font-medium text-[#524236] leading-relaxed [text-wrap:pretty]">
                {article.summary}
              </p>

              {/* Author / Date / Views Bar */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-4 border-t border-[#E2D7C5] text-xs sm:text-[13px] text-[#6B5B4E] tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#2A1D13]">
                  <User className="w-3.5 h-3.5 text-[#2C5E2E]" />
                  {article.author_name}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#7A4E2A]" />
                  {formatDate(article.created_at)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#7A4E2A]" />
                  {article.views.toLocaleString('vi-VN')} lượt đọc
                </span>
              </div>
            </div>

            {/* Full-Width Cover Photo */}
            {article.image_url && (
              <figure className="space-y-2.5">
                <div className="rounded-2xl overflow-hidden bg-[#F2ECE1] aspect-[16/9]">
                  <img
                    src={article.image_url}
                    alt={article.title}
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs sm:text-[13px] text-[#6B5B4E] text-center italic">
                  {article.village} · Tư liệu Nếp Tre
                </figcaption>
              </figure>
            )}

            {/* Spacious Magazine Article Body */}
            <div
              className="max-w-[74ch] mx-auto article-prose text-base sm:text-[17px] text-[#2A1D13] leading-[1.85]"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </div>
        </article>

        {/* Related Stories */}
        {article.related && article.related.length > 0 && (
          <section className="space-y-5">
            <h2 className="font-serif-heading text-xl sm:text-2xl font-semibold text-[#2A1D13]">
              Câu chuyện làng nghề khác
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {article.related.map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => onSelectArticle(rel)}
                  className="group text-left bg-white rounded-2xl border border-[#E2D7C5] overflow-hidden hover-lift cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] w-full bg-[#F2ECE1] overflow-hidden">
                    <img
                      src={rel.image_url || '/images/neptre/hero_lang_nghe.jpg'}
                      alt={rel.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2C5E2E]">
                        <MapPin className="w-3 h-3" />
                        {rel.village}
                      </span>
                      <h3 className="font-serif-heading text-base font-bold text-[#2A1D13] group-hover:text-[#2C5E2E] transition-colors line-clamp-2 leading-snug">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A4E2A] group-hover:text-[#2C5E2E]">
                      Đọc bài viết <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
