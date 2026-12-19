"use client";
import { DocumentLink } from "../_components/DocumentLink";
import { useState } from "react";
import { Footprints, CaretDown, Notebook } from "@phosphor-icons/react";
import { siteRequest } from "../../lib/site-request";
import { Moment, beijing, useMoments } from "../_components/Moment";
const read = (before) =>
  siteRequest("/api/community?moments=1" + (before ? "&before=" + before : ""));

export default function Timeline() {
  const { data, error, loading, load } = useMoments(read);
  const [folded, setFolded] = useState({});
  const months = new Map();
  for (const item of data?.items || []) {
    const k = beijing(item.created).slice(0, 7);
    if (!months.has(k)) months.set(k, []);
    months.get(k).push(item);
  }
  return (
    <div className="moment-sheet">
      <header className="moment-title">
        <h1>
          <Footprints />
          个人动态
        </h1>
        {data && (
          <button
            disabled={loading}
            onClick={() => {
              setFolded({});
              load();
            }}
          >
            刷新
          </button>
        )}
      </header>
      {data && !data.items.length && (
        <div className="moment-empty">
          <Notebook weight="duotone" />
          <h2>还没有公开动态</h2>
          <DocumentLink href="/articles">先去看看文章 →</DocumentLink>
        </div>
      )}
      {Array.from(months, ([key, items]) => (
        <section key={key} className="moment-month">
          <h2>
            <button
              aria-expanded={!folded[key]}
              aria-controls={"month-" + key}
              onClick={() => setFolded({ ...folded, [key]: !folded[key] })}
            >
              {key.slice(0, 4)} 年 {Number(key.slice(5))} 月 <CaretDown weight="bold" />
            </button>
          </h2>
          <div id={"month-" + key} hidden={folded[key]}>
            {items.map((item) => (
              <Moment key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}
      {error && <p role="alert">{error}</p>}
      {loading ? (
        <p role="status">正在读取动态…</p>
      ) : (
        (error || data?.next) && (
          <button
            className="moment-more"
            onClick={() => {
              setFolded({});
              load(data?.next);
            }}
          >
            {error ? "重试" : "更早的动态"}
          </button>
        )
      )}
    </div>
  );
}
