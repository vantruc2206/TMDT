import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import {
  ArrowLeft, Upload, Loader2, Save, Send, Eye, FilePenLine, MapPin, User, Star
} from "lucide-react";
import { useTheme } from "../Layout";
import { RichTextEditor } from "./RichTextEditor";
import {
  getArticleById, createArticle, updateArticle, uploadArticleImage,
  type ArticlePayload
} from "../../../lib/services/articleService";

const VILLAGE_PRESETS = [
  "Thái Mỹ · Củ Chi",
  "Hòa Thành · Tây Ninh",
  "Thủ Dầu Một · Bình Dương",
  "Làng nghề Việt Nam",
];

export function ArticleEditorPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { dark } = useTheme();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [editorTab, setEditorTab] = useState<"write" | "preview">("write");
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ArticlePayload>({
    title: "",
    village: "Thái Mỹ · Củ Chi",
    summary: "",
    content: "",
    image_url: "",
    author_name: "Ban biên tập Nếp Tre",
    is_featured: false,
    status: "published",
  });

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    getArticleById(Number(id)).then((art) => {
      if (cancelled) return;
      if (!art) {
        toast.error("Không tìm thấy bài viết.");
        navigate("/articles", { replace: true });
        return;
      }
      setForm({
        title: art.title,
        village: art.village,
        summary: art.summary,
        content: art.content,
        image_url: art.image_url || "",
        author_name: art.author_name,
        is_featured: art.is_featured,
        status: art.status,
      });
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    const url = await uploadArticleImage(file);
    if (url) {
      setForm((prev) => ({ ...prev, image_url: url }));
      toast.success("Đã tải ảnh bìa bài viết!");
    } else {
      toast.error("Tải ảnh bìa thất bại!");
    }
    setUploadingCover(false);
  }

  async function handleSave(overrideStatus?: "draft" | "published") {
    if (!form.title.trim()) {
      toast.error("Vui lòng nhập tiêu đề bài viết.");
      return;
    }
    if (!form.summary.trim()) {
      toast.error("Vui lòng nhập tóm tắt (sapo) bài viết.");
      return;
    }
    if (!form.content.trim()) {
      toast.error("Vui lòng nhập nội dung bài viết.");
      return;
    }

    const payload: ArticlePayload = {
      ...form,
      status: overrideStatus ?? form.status,
    };

    setSaving(true);
    if (isEditing && id) {
      const updated = await updateArticle(Number(id), payload);
      if (updated) {
        toast.success(payload.status === "draft" ? "Đã lưu bản nháp!" : "Đã cập nhật bài viết!");
        navigate("/articles");
      } else {
        toast.error("Cập nhật bài viết thất bại!");
      }
    } else {
      const created = await createArticle(payload);
      if (created) {
        toast.success(payload.status === "draft" ? "Đã lưu bản nháp mới!" : "Đã xuất bản bài viết mới!");
        navigate("/articles");
      } else {
        toast.error("Tạo bài viết thất bại!");
      }
    }
    setSaving(false);
  }

  const textPrimary = dark ? "text-white" : "text-gray-900";
  const textSec = dark ? "text-gray-400" : "text-gray-500";
  const cardBg = dark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200";
  const inputBg = dark
    ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-emerald-500"
    : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-emerald-600 focus:bg-white";

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2.5 text-sm text-gray-500">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
        <span>Đang tải nội dung bài viết...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Sticky Top Action Bar */}
      <div
        className={`sticky top-0 z-20 -mx-2 px-4 py-3.5 rounded-2xl border shadow-sm flex flex-wrap items-center justify-between gap-3 backdrop-blur-md ${
          dark ? "bg-gray-900/95 border-gray-800" : "bg-white/95 border-gray-200"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/articles")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              dark
                ? "border-gray-700 text-gray-300 hover:bg-gray-800"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>
          <h1 className={`font-bold text-base sm:text-lg truncate ${textPrimary}`}>
            {isEditing ? "Chỉnh sửa bài viết" : "Viết bài mới"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Write / Preview Toggle */}
          <div
            className={`inline-flex rounded-xl p-0.5 border ${
              dark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-gray-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setEditorTab("write")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                editorTab === "write"
                  ? dark
                    ? "bg-gray-900 text-emerald-400 shadow-xs"
                    : "bg-white text-emerald-700 shadow-xs"
                  : textSec
              }`}
            >
              <FilePenLine className="w-3.5 h-3.5" />
              <span>Soạn thảo</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorTab("preview")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                editorTab === "preview"
                  ? dark
                    ? "bg-gray-900 text-emerald-400 shadow-xs"
                    : "bg-white text-emerald-700 shadow-xs"
                  : textSec
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Xem trước</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSave("draft")}
            disabled={saving}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
              dark
                ? "border-gray-700 text-gray-200 hover:bg-gray-800"
                : "border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu nháp</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave(isEditing ? undefined : "published")}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{isEditing ? "Lưu thay đổi" : "Xuất bản"}</span>
          </button>
        </div>
      </div>

      {/* Spacious 2-Column Full-Page Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Writing Column */}
        <div className="xl:col-span-9 space-y-5">
          {editorTab === "write" ? (
            <div className={`rounded-2xl border p-5 sm:p-7 space-y-5 ${cardBg}`}>
              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${textSec}`}>
                  Tiêu đề bài viết *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="VD: Hành trình giữ lửa nghề đan lát trăm năm ở Thái Mỹ..."
                  className={`w-full px-4 py-3 rounded-xl border text-xl sm:text-2xl font-bold outline-none transition-colors ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${textSec}`}>
                  Sapo / Tóm tắt ngắn *
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                  placeholder="Đoạn mở đầu ngắn gọn thu hút người đọc (hiển thị trên trang chủ và ngay dưới tiêu đề bài báo)..."
                  className={`w-full px-4 py-3 rounded-xl border text-sm sm:text-base leading-relaxed outline-none resize-y transition-colors ${inputBg}`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={`block text-xs font-semibold uppercase tracking-wider ${textSec}`}>
                  Nội dung bài viết *
                </label>
                <RichTextEditor
                  value={form.content}
                  onChange={(html) => setForm((f) => ({ ...f, content: html }))}
                  dark={dark}
                />
              </div>
            </div>
          ) : (
            /* Full-Width Magazine Preview */
            <article className="rounded-2xl border border-[#E2D7C5] bg-white overflow-hidden shadow-sm">
              <style>{`
                .admin-article-preview p { margin-bottom: 1.3rem; }
                .admin-article-preview h2 { font-size: 1.65rem; font-weight: 700; margin: 2.1rem 0 0.85rem; line-height: 1.3; color: #2A1D13; }
                .admin-article-preview h3 { font-size: 1.3rem; font-weight: 700; margin: 1.8rem 0 0.75rem; line-height: 1.35; color: #2A1D13; }
                .admin-article-preview ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1.2rem; }
                .admin-article-preview ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 1.2rem; }
                .admin-article-preview li { margin-bottom: 0.45rem; }
                .admin-article-preview blockquote {
                  margin: 1.5rem 0;
                  padding: 1.25rem 1.5rem;
                  border-radius: 0.75rem;
                  background: #FAF8F4;
                  border: 1px solid #E2D7C5;
                  font-style: italic;
                  color: #2C5E2E;
                  font-size: 1.125rem;
                }
                .admin-article-preview img { border-radius: 0.875rem; max-width: 100%; height: auto; margin: 1.75rem auto; display: block; }
                .admin-article-preview a { color: #2C5E2E; text-decoration: underline; font-weight: 600; }
              `}</style>
              <div className="p-6 sm:p-12 space-y-6 bg-[#FAF8F4]/30">
                <div className="max-w-[74ch] mx-auto space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2C5E2E]/10 text-[#2C5E2E] text-xs font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{form.village || "Làng nghề Việt Nam"}</span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-bold text-[#2A1D13] leading-[1.2]" style={{ fontFamily: "Georgia, serif" }}>
                    {form.title || "Tiêu đề bài viết"}
                  </h1>
                  <p className="text-base sm:text-lg font-medium text-[#524236] leading-relaxed">
                    {form.summary || "Tóm tắt ngắn (sapo) của bài viết sẽ hiển thị tại đây."}
                  </p>
                  <div className="pt-3 border-t border-[#E2D7C5] text-xs text-[#6B5B4E] flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#2A1D13]">
                      <User className="w-3.5 h-3.5 text-[#2C5E2E]" />
                      {form.author_name || "Ban biên tập Nếp Tre"}
                    </span>
                    <span>Xem trước giao diện đọc báo</span>
                  </div>
                </div>

                {form.image_url && (
                  <div className="rounded-2xl overflow-hidden bg-[#F2ECE1] aspect-[16/9]">
                    <img src={form.image_url} alt={form.title} className="w-full h-full object-cover" />
                  </div>
                )}

                <div
                  className="admin-article-preview max-w-[74ch] mx-auto text-base sm:text-[17px] text-[#2A1D13] leading-[1.85]"
                  dangerouslySetInnerHTML={{
                    __html: form.content || "<p><em>Chưa có nội dung bài viết...</em></p>",
                  }}
                />
              </div>
            </article>
          )}
        </div>

        {/* Sticky Right Settings Sidebar */}
        <aside className="xl:col-span-3 space-y-5 xl:sticky xl:top-20">
          {/* Cover Image Card */}
          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <h2 className={`text-sm font-bold ${textPrimary}`}>Ảnh bìa bài viết</h2>
            <div
              className={`relative rounded-xl border-2 border-dashed overflow-hidden aspect-[16/10] flex flex-col items-center justify-center ${
                dark ? "border-gray-700 bg-gray-800/50" : "border-gray-300 bg-gray-50"
              }`}
            >
              {form.image_url ? (
                <>
                  <img src={form.image_url} alt="Ảnh bìa" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={uploadingCover}
                    className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-lg bg-black/75 text-white text-xs font-semibold hover:bg-black transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {uploadingCover ? "Đang tải..." : "Đổi ảnh"}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  disabled={uploadingCover}
                  className="flex flex-col items-center gap-2 text-xs text-gray-500 hover:text-emerald-600 cursor-pointer p-4"
                >
                  {uploadingCover ? (
                    <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                  ) : (
                    <Upload className="w-6 h-6" />
                  )}
                  <span className="font-medium">
                    {uploadingCover ? "Đang tải lên..." : "Chọn ảnh bìa (16:10)"}
                  </span>
                </button>
              )}
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverUpload}
                onClick={(e) => {
                  (e.target as HTMLInputElement).value = "";
                }}
              />
            </div>
            {form.image_url && (
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, image_url: "" }))}
                className="text-xs text-red-500 hover:underline cursor-pointer"
              >
                Gỡ ảnh bìa
              </button>
            )}
          </div>

          {/* Publishing Metadata Card */}
          <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
            <h2 className={`text-sm font-bold ${textPrimary}`}>Thông tin xuất bản</h2>

            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${textSec}`}>
                Làng nghề / Chuyên mục
              </label>
              <input
                list="editor-village-presets"
                value={form.village}
                onChange={(e) => setForm((f) => ({ ...f, village: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${inputBg}`}
              />
              <datalist id="editor-village-presets">
                {VILLAGE_PRESETS.map((v) => (
                  <option key={v} value={v} />
                ))}
              </datalist>
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${textSec}`}>
                Tác giả
              </label>
              <input
                type="text"
                value={form.author_name}
                onChange={(e) => setForm((f) => ({ ...f, author_name: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${inputBg}`}
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold mb-1.5 ${textSec}`}>
                Trạng thái
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as "draft" | "published" }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-colors ${inputBg}`}
              >
                <option value="published">Đã xuất bản</option>
                <option value="draft">Bản nháp</option>
              </select>
            </div>

            <label
              className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-colors ${
                form.is_featured
                  ? dark
                    ? "border-amber-500/50 bg-amber-500/10"
                    : "border-amber-300 bg-amber-50"
                  : dark
                    ? "border-gray-700 hover:bg-gray-800/60"
                    : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                className="rounded accent-amber-500 w-4 h-4"
              />
              <Star className={`w-4 h-4 shrink-0 ${form.is_featured ? "fill-amber-500 text-amber-500" : "text-gray-400"}`} />
              <span className={`text-xs font-semibold ${textPrimary}`}>Ghim làm bài tiêu điểm</span>
            </label>
          </div>
        </aside>
      </div>
    </div>
  );
}
