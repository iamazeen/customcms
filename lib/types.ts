export type ArticleStatus = "draft" | "published";

export type Category = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: string;
  featured_image_url: string | null;
  category_id: string | null;
  category?: Pick<Category, "id" | "name" | "slug"> | null;
  author_id: string | null;
  author_name: string | null;
  status: ArticleStatus;
  language: "dv" | "en";
  is_rtl: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ArticleInput = {
  title: string;
  slug: string;
  summary?: string;
  content: string;
  featured_image_url?: string | null;
  category_id?: string | null;
  author_id?: string | null;
  author_name?: string | null;
  status: ArticleStatus;
  language: "dv" | "en";
  is_rtl: boolean;
  published_at?: string | null;
};
