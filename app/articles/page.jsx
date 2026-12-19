import { DocumentLink } from "../_components/DocumentLink";
import { getPublishedArticles } from "../../lib/content";
export const dynamic = "force-dynamic";
import { Columns, LibraryTabs } from "./Series";
import { Bookmarks } from "../_components/Bookmarks";
import KnowledgeMap from "./KnowledgeMap";
import { getSeries, getPublishedProjects } from "../../lib/content";
import Image from "next/image";
import { Archive } from "../_components/Archive";
import { ProjectVisual } from "../_components/ProjectVisual";
import { ArticleMeta } from "../_components/ArticleMeta";
import { ArticleStats } from "../_components/Community";
import { Announcement } from "../_components/Profile";
import { Bell } from "@phosphor-icons/react/ssr";
export const metadata = {
  title: "文章",
  description: "Zhuo 的技术笔记和项目记录。",
  alternates: { canonical: "/articles" },
};
export default async function Articles({ searchParams }) {
  const { category, tag, view, focus } = await searchParams;
  if (view === "saved") {
    const articles = (await getPublishedArticles()).map(({slug,title})=>({slug,title}));
    return <main id="main-content" className="page-shell blog">
      <h1 className="sr-only">收藏</h1>
      <div className="posts"><LibraryTabs view="saved"/><Bookmarks articles={articles}/></div>
    </main>;
  }
  if (view === "series" || view === "map") {
    const series = await getSeries();
    const articles = (await getPublishedArticles()).map(({ slug, title, tags }) => ({
      slug,
      title,
      tags,
    }));
    return (
      <main id="main-content" className="page-shell blog">
        <h1 className="sr-only">{view === "series" ? "文章专栏" : "知识地图"}</h1>
        <div className="posts">
          <LibraryTabs view={view} />
          {view === "series" ? (
            <Columns series={series} articles={articles} />
          ) : (
            <KnowledgeMap
              series={series}
              articles={articles}
              focus={typeof focus === "string" ? focus : ""}
            />
          )}
        </div>
      </main>
    );
  }
  const projects = await getPublishedProjects();
  const all = await getPublishedArticles();
  const articles = all.filter(
    (a) => (!category || a.category === category) && (!tag || a.tags.includes(tag))
  );
  const filters = [
    ["category", "全部分类", category, all.map((a) => a.category)],
    ["tag", "全部标签", tag, all.flatMap((a) => a.tags)],
  ];
  return (
    <main id="main-content" className="page-shell blog">
      <h1 className="sr-only">文章</h1>
      <div className="notice">
        <Bell weight="bold" />
        <Announcement fallback={`这里有 ${articles.length} 篇笔记，欢迎来读。`} />
        <form className="note-filter">
          {filters.map(([name, label, value, options]) => (
            <select key={name} name={name} aria-label={label} defaultValue={value || ""}>
              <option value="">{label}</option>
              {[...new Set(options)].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ))}
          <button>筛选</button>
          {(category || tag) && <DocumentLink href="/articles">重置</DocumentLink>}
        </form>
      </div>
      <ArticleStats>
        <div className="posts">
          <LibraryTabs view={null} />
          {articles
            .filter((a) => !a.archived || a.pinned)
            .map((a, i) => {
              const source = projects.find((p) => a.evidence?.includes(p.href));
              return (
                <a
                  key={a.slug}
                  style={{ "--order": Math.min(i, 6) }}
                  className="entry"
                  href={"/articles/" + a.slug}
                >
                  <div>
                    <h2>
                      {a.pinned && <small className="pin">置顶</small>}
                      {a.title}
                    </h2>
                    <ArticleMeta article={a} />
                    <p>{a.excerpt || a.description}</p>
                  </div>
                  {(a.cover || source) && (
                    <div className="thumbnail">
                      {a.cover ? (
                        <Image src={a.cover} width={480} height={270} alt="" unoptimized />
                      ) : (
                        <ProjectVisual project={source} />
                      )}
                    </div>
                  )}
                </a>
              );
            })}
          <Archive base="/articles" items={articles.filter((a) => !a.pinned)} title="早期笔记" />
        </div>
      </ArticleStats>
    </main>
  );
}
