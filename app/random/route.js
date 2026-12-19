import { randomInt } from "node:crypto";
import { getPublishedArticles } from "../../lib/content";
export const dynamic = "force-dynamic";
export async function GET() {
  const articles = await getPublishedArticles();
  return new Response(null, {
    status: 302,
    headers: {
      Location: articles.length
        ? "/articles/" + articles[randomInt(articles.length)].slug
        : "/articles",
      "Cache-Control": "private, no-store",
    },
  });
}
