export const dynamic="force-dynamic";
import { getPublishedArticles } from "../lib/content";
import { siteConfig } from "./_data/site";
import { getPublishedProjects } from "../lib/content";

export default async function sitemap() {
  const articles = await getPublishedArticles();
  const projects=await getPublishedProjects();
  const paths = [
    "",
    "/articles",
    "/moments",
    "/guestbook",
    "/projects",
    "/privacy",
    ...articles.map(({ slug }) => `/articles/${slug}`),
    ...projects.map(({ slug }) => `/projects/${slug}`),
  ];

  return paths.map((path) => ({
    url: `${siteConfig.siteUrl}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
