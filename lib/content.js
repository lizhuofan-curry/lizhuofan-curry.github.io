import { unstable_cache } from "next/cache";
import { cache } from "react";
import { articles, getArticle } from "../app/_data/articles";
import { publicContent } from "./site-api";
// Only cache published content. Throwing on failure preserves the last good result.
const catalog = unstable_cache(
  async () => {
    const data = await publicContent();
    if (data && !Array.isArray(data.items)) throw Error("Invalid catalog");
    return data?.items ?? [];
  },
  ["published-list-v1"],
  { tags: ["published-articles"], revalidate: 60 }
);
const loadCatalog = cache(catalog);
const articleBody = unstable_cache(
  async (slug) => {
    const result = await publicContent(slug);
    if (!result?.article) throw Error("Article unavailable");
    return result.article;
  },
  ["published-body-v1"],
  { tags: ["published-articles"], revalidate: 60 }
);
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
    updates = await loadCatalog();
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
    const entries = await loadCatalog();
    if (entries.some((entry) => entry.slug === slug)) return edited(await articleBody(slug));
  } catch (e) {
    if (!seed) throw e;
    console.warn("Using original article");
  }
  return seed ? original(seed) : null;
});
