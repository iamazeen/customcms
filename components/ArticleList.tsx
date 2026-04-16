import Image from "next/image";
import Link from "next/link";
import { deleteArticleAction } from "@/app/actions";
import type { Article } from "@/lib/types";

type Props = {
  articles: Article[];
};

function formatPublishedAt(value: string, language: "dv" | "en") {
  const date = new Date(value);
  const locale = language === "dv" ? "dv-MV" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function ArticleList({ articles }: Props) {
  if (articles.length === 0) {
    return (
      <div className="card">
        <p style={{ margin: 0 }}>No articles yet. Create your first story.</p>
      </div>
    );
  }

  return (
    <div className="grid">
      {articles.map((article) => (
        <article key={article.id} className="card">
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
            <div style={{ flex: 1 }}>
              {article.featured_image_url ? (
                <Image
                  src={article.featured_image_url}
                  alt={article.title}
                  width={340}
                  height={200}
                  style={{
                    width: "100%",
                    maxWidth: "340px",
                    height: "auto",
                    borderRadius: "10px",
                    border: "1px solid #dde3ef",
                    marginBottom: "0.75rem",
                    objectFit: "cover"
                  }}
                />
              ) : null}
              <h3 className={article.is_rtl ? "rtl" : ""} style={{ margin: "0 0 0.25rem" }}>
                {article.title}
              </h3>
              <p className="meta" style={{ margin: "0 0 0.5rem" }}>
                /{article.slug} - {article.status} - {article.language.toUpperCase()}
              </p>
              <p className="meta" style={{ margin: "0 0 0.5rem" }}>
                Category: {article.category?.name ?? "Uncategorized"}
              </p>
              <p className="meta" style={{ margin: "0 0 0.5rem" }}>
                Author: {article.author_name ?? "Unknown"}
              </p>
              <p className="meta" style={{ margin: "0 0 0.5rem" }}>
                {article.published_at
                  ? `Published: ${formatPublishedAt(article.published_at, article.language)}`
                  : "Not published yet"}
              </p>
              <p className={article.is_rtl ? "rtl" : ""} style={{ margin: 0 }}>
                {article.summary || "No summary provided."}
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "start" }}>
              <Link className="button secondary" href={`/articles/${article.id}/edit`}>
                Edit
              </Link>
              <form action={deleteArticleAction.bind(null, article.id)}>
                <button type="submit" className="button danger">
                  Delete
                </button>
              </form>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
