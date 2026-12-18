import { articles, getArticle } from "../app/_data/articles";

export async function getPublishedArticles() {
  return articles.map((article) => ({ ...article, source: "mdx" }));
}

export async function getPublishedArticle(slug) {
  const article = getArticle(slug);
  return article ? { ...article, source: "mdx" } : null;
}
