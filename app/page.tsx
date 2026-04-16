import Link from "next/link";
import { redirect } from "next/navigation";
import { listArticles } from "@/lib/articles";
import { ArticleList } from "@/components/ArticleList";
import { hasSupabaseEnv } from "@/lib/supabase";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const profile = await getProfileByUserId(user.id);
  if (!profile?.full_name) {
    redirect("/onboarding");
  }

  const articles = await listArticles();
  const configured = hasSupabaseEnv();

  return (
    <div className="grid">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0 }}>Stories</h2>
          <p className="meta" style={{ margin: "0.4rem 0 0" }}>
            Manage Dhivehi and English news articles from one place.
          </p>
        </div>
        <Link href="/articles/new" className="button">
          New Article
        </Link>
      </div>

      <ArticleList articles={articles} />
      {!configured ? (
        <div className="card" style={{ borderColor: "#f0c17b", background: "#fffaf2" }}>
          <p style={{ margin: 0 }}>
            Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` to enable persistence.
          </p>
        </div>
      ) : null}
    </div>
  );
}
