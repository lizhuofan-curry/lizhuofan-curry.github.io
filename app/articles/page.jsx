import { getPublishedArticles } from "../../lib/content";
export const dynamic = "force-dynamic";
import { projects } from "../_data/site-data";
import { Archive } from "../_components/Archive";
import { ProjectVisual } from "../_components/ProjectVisual";
import { ArticleMeta } from "../_components/ArticleMeta";
import { ArticleStats } from "../_components/Community";
import { Bell } from "@phosphor-icons/react/ssr";
export const metadata = {
  title: "文章",
  description: "Zhuo 的技术笔记和项目记录。",
  alternates: { canonical: "/articles" },
};
export default async function Articles() {
  const articles = await getPublishedArticles();
  return (
    <main id="main-content" className="page-shell blog">
      <h1 className="sr-only">文章</h1>
      <div className="notice">
        <Bell weight="bold" />
        <span>这里有 {articles.length} 篇笔记，欢迎来读。</span>
      </div>
      <ArticleStats>
        <div className="posts">
          {articles
            .filter((a) => !a.archived)
            .map((a) => {
              const source = projects.find((p) => a.evidence?.includes(p.href));
              return (
                <a key={a.slug} className="entry" href={"/articles/" + a.slug}>
                  <div>
                    <h2>{a.title}</h2>
                    <ArticleMeta article={a} />
                    <p>{a.excerpt || a.description}</p>
                  </div>
                  {source && (
                    <div className="thumbnail">
                      <ProjectVisual project={source} />
                    </div>
                  )}
                </a>
              );
            })}
          <Archive base="/articles" items={articles} title="早期笔记" />
        </div>
      </ArticleStats>
    </main>
  );
}
