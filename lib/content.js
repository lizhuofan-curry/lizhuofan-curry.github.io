import { cache } from "react";
import { articles, getArticle } from "../app/_data/articles";
import { publicContent } from "./site-api";
const original = (a) => ({ ...a, source: "mdx" });
function edited(a) {
  const seed = getArticle(a.slug);
  return {
    ...a,
    source: "markdown",
    keywords: seed?.keywords ?? [],
    evidence: seed?.evidence ?? [],
    excerpt: a.summary,
  };
}
export const getPublishedArticles = cache(async () => {
  let updates = [];
  try {
    updates = (await publicContent())?.items ?? [];
  } catch {
    console.warn("Article index unavailable");
  }
  const bySlug = new Map(updates.map((a) => [a.slug, edited(a)]));
  return [
    ...updates.filter((a) => !getArticle(a.slug)).map(edited),
    ...articles.map((a) => bySlug.get(a.slug) ?? original(a)),
  ];
});
export const getPublishedArticle = cache(async (slug) => {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const seed = getArticle(slug);
  try {
    const data = await publicContent(slug);
    if (data?.article) return edited(data.article);
  } catch (e) {
    if (!seed) throw e;
    console.warn("Using original article");
  }
  return seed ? original(seed) : null;
});
