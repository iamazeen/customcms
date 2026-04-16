"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createArticle,
  createCategoryIfMissing,
  deleteArticle,
  deleteImageByUrl,
  getArticleById,
  updateArticle,
  uploadArticleImage
} from "@/lib/articles";
import { getCurrentUser, requireAuthorProfile } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import type { ArticleInput, ArticleStatus } from "@/lib/types";

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function toInput(formData: FormData): ArticleInput {
  const title = String(formData.get("title") || "").trim();
  const slugFromInput = String(formData.get("slug") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const summary = String(formData.get("summary") || "").trim();
  const status = String(formData.get("status") || "draft") as ArticleStatus;
  const language = String(formData.get("language") || "dv") as "dv" | "en";
  const isRtl = formData.get("is_rtl") === "on";

  if (!title || !content) {
    throw new Error("Title and content are required.");
  }

  return {
    title,
    slug: slugFromInput || slugify(title),
    summary,
    content,
    status,
    language,
    is_rtl: language === "dv" ? true : isRtl
  };
}

async function resolveFeaturedImage(formData: FormData, existingUrl?: string | null): Promise<string | null> {
  const uploaded = formData.get("featured_image");
  const removeImage = formData.get("remove_featured_image") === "on";

  if (removeImage) {
    if (existingUrl) {
      await deleteImageByUrl(existingUrl);
    }
    return null;
  }

  if (uploaded instanceof File && uploaded.size > 0) {
    if (existingUrl) {
      await deleteImageByUrl(existingUrl);
    }
    return uploadArticleImage(uploaded);
  }

  return existingUrl ?? null;
}

async function resolveCategoryId(formData: FormData): Promise<string | null> {
  const selectedCategoryId = String(formData.get("category_id") || "").trim();
  const newCategoryName = String(formData.get("new_category_name") || "").trim();

  if (newCategoryName) {
    return createCategoryIfMissing(newCategoryName);
  }
  if (selectedCategoryId) {
    return selectedCategoryId;
  }
  return null;
}

export async function createArticleAction(formData: FormData) {
  const { user, fullName } = await requireAuthorProfile();
  const input = toInput(formData);
  input.featured_image_url = await resolveFeaturedImage(formData, null);
  input.category_id = await resolveCategoryId(formData);
  input.author_id = user.id;
  input.author_name = fullName;
  await createArticle(input);
  revalidatePath("/");
  redirect("/");
}

export async function updateArticleAction(id: string, formData: FormData) {
  const { user, fullName } = await requireAuthorProfile();
  const existing = await getArticleById(id);
  if (!existing) {
    throw new Error("Article not found.");
  }
  const input = toInput(formData);
  input.featured_image_url = await resolveFeaturedImage(formData, existing.featured_image_url);
  input.category_id = await resolveCategoryId(formData);
  input.author_id = user.id;
  input.author_name = fullName;
  await updateArticle(id, input);
  revalidatePath("/");
  revalidatePath(`/articles/${id}/edit`);
  redirect("/");
}

export async function deleteArticleAction(id: string) {
  await requireAuthorProfile();
  const existing = await getArticleById(id);
  if (existing?.featured_image_url) {
    await deleteImageByUrl(existing.featured_image_url);
  }
  await deleteArticle(id);
  revalidatePath("/");
}

export async function saveProfileNameAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const fullName = String(formData.get("full_name") || "").trim();
  if (!fullName) {
    throw new Error("Name is required.");
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase environment variables are missing.");
  }

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, full_name: fullName }, { onConflict: "id" });
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/");
  redirect("/");
}

export async function logoutAction() {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}
