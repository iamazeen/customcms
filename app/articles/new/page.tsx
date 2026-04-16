import Link from "next/link";
import { redirect } from "next/navigation";
import { createArticleAction } from "@/app/actions";
import { ArticleForm } from "@/components/ArticleForm";
import { listCategories } from "@/lib/articles";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";

export default async function NewArticlePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const profile = await getProfileByUserId(user.id);
  if (!profile?.full_name) {
    redirect("/onboarding");
  }

  const categories = await listCategories();

  return (
    <div className="grid">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Create Article</h2>
        <Link href="/" className="button secondary">
          Back
        </Link>
      </div>
      <ArticleForm categories={categories} onSubmit={createArticleAction} submitLabel="Create" />
    </div>
  );
}
