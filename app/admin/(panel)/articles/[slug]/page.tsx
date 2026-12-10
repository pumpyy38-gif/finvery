import { notFound } from "next/navigation";
import { getArticles } from "@/lib/db";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata = { title: "Статья — админка", robots: { index: false } };

export default async function EditArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticles().find((a) => a.slug === slug);
  if (!article) notFound();
  return <ArticleForm initial={article} isNew={false} />;
}
