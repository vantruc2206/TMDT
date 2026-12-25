import { fetchApi, API_BASE } from "./apiClient";

export interface Article {
  id: number;
  title: string;
  slug: string;
  village: string;
  summary: string;
  content: string;
  image_url?: string | null;
  author_name: string;
  views: number;
  is_featured: boolean;
  status: "draft" | "published";
  created_at: string;
  updated_at: string;
}

export interface ArticlePayload {
  title: string;
  slug?: string;
  village: string;
  summary: string;
  content: string;
  image_url?: string | null;
  author_name: string;
  is_featured: boolean;
  status: "draft" | "published";
}

export async function getArticles(): Promise<Article[]> {
  try {
    const res = await fetchApi<Article[]>("/articles?status=all&limit=100");
    return Array.isArray(res) ? res : [];
  } catch (err) {
    console.warn("Error fetching articles:", err);
    return [];
  }
}

export async function getArticleById(id: number): Promise<Article | null> {
  try {
    return await fetchApi<Article>(`/articles/${id}?increment_view=false`);
  } catch (err) {
    console.warn("Error fetching article detail:", err);
    return null;
  }
}

export async function createArticle(data: ArticlePayload): Promise<Article | null> {
  try {
    return await fetchApi<Article>("/articles", {
      method: "POST",
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn("Error creating article:", err);
    return null;
  }
}

export async function updateArticle(id: number, data: Partial<ArticlePayload>): Promise<Article | null> {
  try {
    return await fetchApi<Article>(`/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn("Error updating article:", err);
    return null;
  }
}

export async function deleteArticle(id: number): Promise<boolean> {
  try {
    await fetchApi(`/articles/${id}`, { method: "DELETE" });
    return true;
  } catch (err) {
    console.warn("Error deleting article:", err);
    return false;
  }
}

export async function uploadArticleImage(file: File): Promise<string | null> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const res = await fetch(`${API_BASE}/catalog/media/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      return data.image_url || null;
    }
  } catch (err) {
    console.warn("Error uploading article image:", err);
  }
  return null;
}
