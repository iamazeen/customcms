"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Article, Category } from "@/lib/types";

type Props = {
  article?: Article;
  categories: Category[];
  onSubmit: (formData: FormData) => Promise<void>;
  submitLabel: string;
};

export function ArticleForm({ article, categories, onSubmit, submitLabel }: Props) {
  const [language, setLanguage] = useState<"dv" | "en">(article?.language ?? "dv");
  const [manualRtl, setManualRtl] = useState<boolean>(article?.is_rtl ?? true);

  const isRtl = useMemo(() => {
    if (language === "dv") {
      return true;
    }
    return manualRtl;
  }, [language, manualRtl]);

  return (
    <form action={onSubmit} className="card grid">
      <div>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" className={`input ${isRtl ? "rtl" : ""}`} defaultValue={article?.title} required />
      </div>

      <div>
        <label htmlFor="slug">Slug</label>
        <input id="slug" name="slug" className="input" defaultValue={article?.slug} placeholder="auto-generated if empty" />
      </div>

      <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
        <div>
          <label htmlFor="category_id">Category</label>
          <select id="category_id" name="category_id" className="select" defaultValue={article?.category_id ?? ""}>
            <option value="">Uncategorized</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="new_category_name">Or create new category</label>
          <input id="new_category_name" name="new_category_name" className="input" placeholder="e.g. Politics, Sports" />
        </div>
      </div>

      <div>
        <label htmlFor="summary">Summary</label>
        <textarea id="summary" name="summary" className={`textarea ${isRtl ? "rtl" : ""}`} defaultValue={article?.summary ?? ""} />
      </div>

      <div>
        <label htmlFor="content">Body</label>
        <textarea
          id="content"
          name="content"
          className={`textarea ${isRtl ? "rtl" : ""}`}
          dir={isRtl ? "rtl" : "ltr"}
          lang={language === "dv" ? "dv" : "en"}
          defaultValue={article?.content}
          required
        />
      </div>

      <div className="grid" style={{ gap: "0.4rem" }}>
        <label htmlFor="featured_image">Featured image</label>
        <input id="featured_image" name="featured_image" className="input" type="file" accept="image/*" />
        {article?.featured_image_url ? (
          <>
            <Image
              src={article.featured_image_url}
              alt={article.title}
              width={280}
              height={180}
              style={{
                width: "100%",
                maxWidth: "280px",
                height: "auto",
                borderRadius: "10px",
                border: "1px solid #cad2e1",
                objectFit: "cover"
              }}
            />
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input type="checkbox" name="remove_featured_image" />
              Remove current image
            </label>
          </>
        ) : null}
      </div>

      <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))" }}>
        <div>
          <label htmlFor="language">Language</label>
          <select
            id="language"
            name="language"
            className="select"
            value={language}
            onChange={(event) => setLanguage(event.target.value as "dv" | "en")}
          >
            <option value="dv">Dhivehi</option>
            <option value="en">English</option>
          </select>
        </div>

        <div>
          <label htmlFor="status">Status</label>
          <select id="status" name="status" className="select" defaultValue={article?.status ?? "draft"}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <input
          type="checkbox"
          name="is_rtl"
          checked={isRtl}
          onChange={(event) => setManualRtl(event.target.checked)}
          disabled={language === "dv"}
        />
        Force RTL layout
      </label>

      <button className="button" type="submit">
        {submitLabel}
      </button>
    </form>
  );
}
