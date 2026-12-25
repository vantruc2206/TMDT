import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  Plus, Search, Edit3, Trash2, Eye, Newspaper, Star, Loader2,
  FileText, CheckCircle2, Clock
} from "lucide-react";
import { useTheme } from "../Layout";
import { getArticles, deleteArticle, type Article } from "../../../lib/services/articleService";

export function Articles() {
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);

  useEffect(() => {
    loadArticles();
  }, []);

  async function loadArticles() {
    setLoading(true);
    const data = await getArticles();
    setArticles(data);
    setLoading(false);
  }

  function openNew() {
    navigate("/articles/new");
  }

  function openEdit(art: Article) {
    navigate(`/articles/${art.id}/edit`);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const ok = await deleteArticle(deleteTarget.id);
    if (ok) {
      setArticles((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      toast.success("Đã xóa bài viết.");
    } else {
      toast.error("Xóa bài viết thất bại!");
    }
    setDeleteTarget(null);
  }

  const filtered = articles.filter((a) => {
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    const kw = search.trim().toLowerCase();
    const matchSearch =
      !kw ||
      a.title.toLowerCase().includes(kw) ||
      a.village.toLowerCase().includes(kw) ||
      a.summary.toLowerCase().includes(kw);
    return matchStatus && matchSearch;
  });

  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const totalViews = articles.reduce((sum, a) => sum + (a.views || 0), 0);

  const textPrimary = dark ? "text-white" : "text-gray-900";
  const textSec = dark ? "text-gray-400" : "text-gray-500";
  const cardBg = dark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200";
  const inputBg = dark
    ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500"
    : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold tracking-tight flex items-center gap-2.5 ${textPrimary}`}>
            <Newspaper className="w-6 h-6 text-emerald-600" />
            <span>Bài viết · Câu chuyện làng nghề</span>
          </h1>
          <p className={`text-sm mt-1 ${textSec}`}>
            Soạn thảo và xuất bản bài báo, phóng sự làng nghề hiển thị trực tiếp trên trang chủ Nếp Tre.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Viết bài mới</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Tổng bài viết", value: articles.length, icon: FileText, color: "text-blue-600 bg-blue-50" },
          { label: "Đã xuất bản", value: publishedCount, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
          { label: "Bản nháp", value: draftCount, icon: Clock, color: "text-amber-600 bg-amber-50" },
          { label: "Tổng lượt đọc", value: totalViews.toLocaleString("vi-VN"), icon: Eye, color: "text-purple-600 bg-purple-50" },
        ].map((stat) => (
          <div key={stat.label} className={`rounded-2xl border p-4 flex items-center justify-between ${cardBg}`}>
            <div>
              <p className={`text-xs font-medium ${textSec}`}>{stat.label}</p>
              <p className={`text-2xl font-bold mt-1 ${textPrimary}`}>{stat.value}</p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className={`rounded-2xl border p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between ${cardBg}`}>
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, làng nghề, sapo..."
            className={`w-full pl-9 pr-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
          />
        </div>
        <div className="flex items-center gap-2">
          {(
            [
              { id: "all", label: "Tất cả" },
              { id: "published", label: "Đã xuất bản" },
              { id: "draft", label: "Bản nháp" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-emerald-600 text-white"
                  : dark
                    ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Articles List */}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
            <span>Đang tải danh sách bài viết...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Newspaper className="w-10 h-10 text-gray-300 mx-auto" />
            <p className={`font-semibold ${textPrimary}`}>Chưa có bài viết nào</p>
            <p className={`text-xs ${textSec}`}>Bấm "Viết bài mới" để đăng câu chuyện làng nghề đầu tiên.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {filtered.map((art) => (
              <div
                key={art.id}
                className={`p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between transition-colors ${
                  dark ? "hover:bg-gray-800/60" : "hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="w-20 h-16 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                    {art.image_url ? (
                      <img src={art.image_url} alt={art.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Newspaper className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {art.is_featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Tiêu điểm
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          art.status === "published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {art.status === "published" ? "Đã xuất bản" : "Bản nháp"}
                      </span>
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {art.village}
                      </span>
                    </div>
                    <h3 className={`font-semibold text-sm sm:text-base line-clamp-1 ${textPrimary}`}>
                      {art.title}
                    </h3>
                    <p className={`text-xs line-clamp-1 ${textSec}`}>{art.summary}</p>
                    <div className={`flex flex-wrap items-center gap-3 text-[11px] pt-0.5 ${textSec}`}>
                      <span>Tác giả: {art.author_name}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {art.views.toLocaleString("vi-VN")} lượt đọc
                      </span>
                      <span>•</span>
                      <span>{new Date(art.created_at).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => openEdit(art)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      dark
                        ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                        : "border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Sửa</span>
                  </button>
                  <button
                    onClick={() => setDeleteTarget(art)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className={`max-w-sm w-full rounded-2xl border p-5 space-y-4 shadow-xl ${cardBg}`}>
            <h3 className={`font-bold text-base ${textPrimary}`}>Xóa bài viết này?</h3>
            <p className={`text-xs leading-relaxed ${textSec}`}>
              Bài viết <strong>&ldquo;{deleteTarget.title}&rdquo;</strong> sẽ bị xóa vĩnh viễn khỏi cơ sở dữ liệu.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className={`px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                  dark ? "border-gray-700 text-gray-300" : "border-gray-200 text-gray-600"
                }`}
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
              >
                Xóa bài viết
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
