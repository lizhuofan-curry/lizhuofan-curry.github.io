"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Graph } from "@phosphor-icons/react";

// Avoid accepting changes before the client attaches the map handlers.
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function relations(article, all, series) {
  const result = new Map();
  const add = (slug, label, id) => {
    if (!result.has(slug)) result.set(slug, { slug, id, labels: [] });
    result.get(slug).labels.push(label);
  };
  for (const s of series) {
    const i = s.slugs.indexOf(article.slug);
    if (i < 0) continue;
    for (const n of [i - 1, i + 1])
      if (s.slugs[n]) add(s.slugs[n], s.title + " · " + (n < i ? "上一篇" : "下一篇"), s.id);
  }
  for (const a of all) {
    if (article.slug === a.slug) continue;
    const shared = a.tags.filter((t) => article.tags.includes(t));
    if (shared.length) add(a.slug, shared.map((t) => "#" + t).join("  "));
  }
  return [...result.values()];
}

export default function KnowledgeMap({ articles, series, focus }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const heading = useRef(null);
  const [slug, setSlug] = useState(focus);
  function select(next, explore = false) {
    setSlug(next);
    const url = new URL(window.location.href);
    url.searchParams.set("focus", next);
    window.history.replaceState(null, "", url);
    if (explore) requestAnimationFrame(() => heading.current?.focus());
  }
  const index = new Map(articles.map((a) => [a.slug, a]));
  const current = index.get(slug) || articles[0];
  if (!current) return <p>还没有公开文章。</p>;
  const links = relations(current, articles, series);
  return (
    <section className="knowledge">
      <label>
        从这篇开始
        <select disabled={!ready} value={current.slug} onChange={(e) => select(e.target.value)}>
          {articles.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.title}
            </option>
          ))}
        </select>
      </label>
      <p>连线表示相邻章节或共同标签。点选关联文章，继续探索。</p>
      <div className="branches" key={current.slug}>
        <div className="origin">
          <small aria-live="polite">
            <Graph /> {links.length} 篇关联文章
          </small>
          <h2 ref={heading} tabIndex={-1}>
            {current.title}
          </h2>
          <a href={"/articles/" + current.slug}>
            阅读全文 <ArrowUpRight />
          </a>
        </div>
        {links.length ? (
          <ul>
            {links.map(({ slug, id, labels }) => (
              <li key={slug}>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => select(slug, true)}
                  aria-label={"探索 " + index.get(slug).title}
                >
                  <small>{labels.join(" · ")}</small>
                  {index.get(slug).title}
                </button>
                <a
                  href={"/articles/" + slug + (id ? "?column=" + id : "")}
                  aria-label={"阅读 " + index.get(slug).title}
                >
                  <ArrowUpRight />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p>暂时没有相邻章节或共同标签，试试另一篇。</p>
        )}
      </div>
    </section>
  );
}
