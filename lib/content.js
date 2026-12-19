import starter from "../app/_data/series.json";
import { projects } from "../app/_data/site-data";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { articles, getArticle } from "../app/_data/articles";
import { publicContent } from "./site-api";
// Local previews and temporary test servers must not share a cached catalog.
const scope = process.env.ZHUO_TEST_ORIGIN ? String(process.pid) : "site";
// Only cache published content. Throwing on failure preserves the last good result.
const catalog = unstable_cache(
  async () => {
    const data = await publicContent();
    if (data && !Array.isArray(data.items)) throw Error("Invalid catalog");
    return data ?? { items: [] };
  },
  ["published-list-v3", scope],
  { tags: ["published-articles"], revalidate: 60 }
);
const loadCatalog = cache(async () => {
  const data = await catalog();
  // A timer can fire on the origin without a Vercel request.
  return data.nextAt && data.nextAt <= Date.now() ? await publicContent() : data;
});
export const getPublishedProjects = cache(async () => {
  const { projects: updates = [] } = await loadCatalog();
  const all = new Map(projects.map((p) => [p.slug, p]));
  for (const p of updates) all.set(p.slug, { ...all.get(p.slug), ...p });
  return [...all.values()].filter((p) => !p.hidden);
});
// Body cache keys include the published revision. Visibility is always
// checked against the short-lived catalog first, even for a warm body.
const articleBody = unstable_cache(
  async (slug) => {
    const result = await publicContent(slug);
    if (!result?.article) throw Error("Article unavailable");
    return result.article;
  },
  ["published-body-v2", scope],
  { tags: ["published-articles"], revalidate: 3600 }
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
  const { items: updates, hidden = [] } = await loadCatalog();
  const bySlug = new Map(updates.map((a) => [a.slug, edited(a)]));
  return [
    ...updates.filter((a) => !getArticle(a.slug)).map(edited),
    ...articles.map((a) => bySlug.get(a.slug) ?? original(a)),
  ]
    .filter((a) => !hidden.includes(a.slug))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
});
export const getPublishedArticle = cache(async (slug) => {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const entry = (await getPublishedArticles()).find((a) => a.slug === slug);
  if (!entry || entry.source === "mdx") return entry ?? null;
  return edited(await articleBody(slug, entry.revision));
});

export const getSeries = cache(async () => {
  const { series = starter } = await loadCatalog();
  const visible = new Set((await getPublishedArticles()).map(a=>a.slug));
  return series.map(s=>({...s,slugs:s.slugs.filter(slug=>visible.has(slug))}));
});
