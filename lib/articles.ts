import { getSupabaseServerClient } from "./supabase-server";
import type { Article, ArticleInput, Category } from "./types";

const IMAGE_BUCKET = "article-images";

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export async function listCategories(): Promise<Category[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return [];
  }
  const { data, error } = await supabase.from("categories").select("*").order("name", { ascending: true });
  if (error) {
    throw new Error(error.message);
  }
  return data ?? [];
}

export async function createCategoryIfMissing(name: string): Promise<string> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.");
  }
  const cleaned = name.trim();
  if (!cleaned) {
    throw new Error("Category name is required.");
  }
  const slug = slugify(cleaned);
  const { data, error } = await supabase
    .from("categories")
    .upsert({ name: cleaned, slug }, { onConflict: "slug" })
    .select("id")
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Failed to create category.");
  }
  return data.id as string;
}

export async function uploadArticleImage(file: File): Promise<string> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.");
  }

  const fileExt = file.name.includes(".") ? file.name.split(".").pop() : "bin";
  const filePath = `${crypto.randomUUID()}.${fileExt}`;
  const fileBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(filePath, fileBuffer, { contentType: file.type || "application/octet-stream", upsert: false });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function deleteImageByUrl(url: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return;
  }
  const marker = `/${IMAGE_BUCKET}/`;
  const markerIndex = url.indexOf(marker);
  if (markerIndex === -1) {
    return;
  }
  const filePath = url.slice(markerIndex + marker.length);
  if (!filePath) {
    return;
  }
  await supabase.storage.from(IMAGE_BUCKET).remove([filePath]);
}

export async function listArticles(): Promise<Article[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return [];
  }
  const { data, error } = await supabase
    .from("articles")
    .select("*, category:categories(id,name,slug)")
    .order("updated_at", { ascending: false });
  if (error) {
    throw new Error(error.message);
  }
  return data ?? [];
}

export async function getArticleById(id: string): Promise<Article | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return null;
  }
  const { data, error } = await supabase
    .from("articles")
    .select("*, category:categories(id,name,slug)")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function createArticle(input: ArticleInput): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.");
  }
  const payload = {
    ...input,
    summary: input.summary || null,
    featured_image_url: input.featured_image_url || null,
    category_id: input.category_id || null,
    author_id: input.author_id || null,
    author_name: input.author_name || null,
    published_at: input.status === "published" ? input.published_at ?? new Date().toISOString() : null
  };
  const { error } = await supabase.from("articles").insert(payload);
  if (error) {
    throw new Error(error.message);
  }
}

export async function updateArticle(id: string, input: ArticleInput): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.");
  }
  const payload = {
    ...input,
    summary: input.summary || null,
    featured_image_url: input.featured_image_url || null,
    category_id: input.category_id || null,
    author_id: input.author_id || null,
    author_name: input.author_name || null,
    published_at: input.status === "published" ? input.published_at ?? new Date().toISOString() : null
  };
  const { error } = await supabase.from("articles").update(payload).eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteArticle(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.");
  }
  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
}
