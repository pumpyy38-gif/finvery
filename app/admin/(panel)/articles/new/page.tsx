import { ArticleForm } from "@/components/admin/ArticleForm";
import type { Article } from "@/lib/types";

export const metadata = { title: "Новая статья — админка", robots: { index: false } };

export default function NewArticlePage() {
  const initial: Article = {
    slug: "",
    title: "",
    description: "",
    category: "Как выбрать",
    date: new Date().toISOString().slice(0, 10),
    readingTime: 5,
    author: "Анна Северова",
    content: "<p></p>",
  };
  return <ArticleForm initial={initial} isNew />;
}
