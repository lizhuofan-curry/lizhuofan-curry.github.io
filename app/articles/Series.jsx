import { getPublishedArticles, getSeries } from "../../lib/content";
import { BookmarkSimple, Books, Graph, ListBullets, ArrowLeft, ArrowRight } from "@phosphor-icons/react/ssr";
import "./series.css";

export function LibraryTabs({ view }) {
  return (
    <nav className="library-tabs" aria-label="文章视图">
      {[
        [null, "全部文章", ListBullets],
        ["series", "专栏", Books],
        ["map", "知识地图", Graph],
        ["saved", "收藏", BookmarkSimple],
      ].map(([id, title, Icon]) => (
        <a
          key={title}
          aria-current={view === id ? "page" : undefined}
          href={id ? "/articles?view=" + id : "/articles"}
        >
          <Icon aria-hidden="true" />
          {title}
        </a>
      ))}
    </nav>
  );
}
const url = (slug, id) => "/articles/" + slug + (id ? "?column=" + id : "");
export function Columns({ series, articles }) {
  const index = new Map(articles.map((a) => [a.slug, a]));
  return (
    <div className="shelves">
      {series.map((s) => (
        <section key={s.id} id={"column-" + s.id}>
          <header>
            <h2>{s.title}</h2>
            <span>{s.slugs.length} 篇</span>
          </header>
          <p>{s.description}</p>
          {s.slugs.length ? (
            <ol>
              {s.slugs.map((slug, i) => (
                <li key={slug}>
                  <a href={url(slug, s.id)}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {index.get(slug).title}
                    <ArrowRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <small>还没有发布文章</small>
          )}
        </section>
      ))}
      {!series.length && <p>暂时没有专栏。</p>}
    </div>
  );
}

export async function NextChapter({ slug, column }) {
  const [articles, series] = await Promise.all([getPublishedArticles(), getSeries()]);
  const matches = series.filter((s) => s.slugs.includes(slug));
  const active = matches.find((s) => s.id === column) || matches[0];
  const slugs = active?.slugs ?? articles.map((a) => a.slug);
  const pos = slugs.indexOf(slug);
  return (
    <nav className="chapters" aria-label="章节导航">
      <div>
        <a href={active ? "/articles?view=series#column-" + active.id : "/articles"}>
          <Books />
          {active?.title || "全部文章"} · 第 {pos + 1} / {slugs.length} 篇
        </a>
        <a href={"/articles?view=map&focus=" + slug}>
          <Graph />
          知识地图
        </a>
      </div>
      {[-1, 1].map((offset) => {
        const target = slugs[pos + offset];
        return (
          target && (
            <a key={target} rel={offset < 0 ? "prev" : "next"} href={url(target, active?.id)}>
              <small>
                {offset < 0 ? (
                  <>
                    <ArrowLeft />
                    上一篇
                  </>
                ) : (
                  <>
                    下一篇
                    <ArrowRight />
                  </>
                )}
              </small>
              {articles.find((a) => a.slug === target).title}
            </a>
          )
        );
      })}
    </nav>
  );
}
