import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getArticleById, listCategories } from "@/lib/articles";
import { updateArticleAction } from "@/app/actions";
import { ArticleForm } from "@/components/ArticleForm";
import { getCurrentUser, getProfileByUserId } from "@/lib/auth";

type Props = {
  params: {
    id: string;
  };
};

export default async function EditArticlePage({ params }: Props) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const profile = await getProfileByUserId(user.id);
  if (!profile?.full_name) {
    redirect("/onboarding");
  }

  const article = await getArticleById(params.id);
  const categories = await listCategories();

  if (!article) {
    notFound();
  }

  return (
    <div className="grid">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Edit Article</h2>
        <Link href="/" className="button secondary">
          Back
        </Link>
      </div>
      <ArticleForm
        article={article}
        categories={categories}
        onSubmit={updateArticleAction.bind(null, article.id)}
        submitLabel="Save Changes"
      />
    </div>
  );
}
