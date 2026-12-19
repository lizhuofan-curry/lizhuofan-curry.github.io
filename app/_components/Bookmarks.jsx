"use client";
import { DocumentLink } from "./DocumentLink";
import { useSyncExternalStore, useState } from "react";
import { BookmarkSimple, ArrowRight, Heart } from "@phosphor-icons/react";
import { siteRequest } from "../../lib/site-request";
const prefix = "zhuo-saved:";
function subscribe(update) {
  window.addEventListener("storage", update);
  window.addEventListener("pageshow", update);
  window.addEventListener("bookmarksChanged", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("pageshow", update);
    window.removeEventListener("bookmarksChanged", update);
  };
}
function snapshot() {
  try {
    return JSON.stringify(
      Object.keys(localStorage)
        .filter((k) => k.startsWith(prefix))
        .map((k) => k.slice(prefix.length))
    );
  } catch {
    return false;
  }
}
function useSaved() {
  const keys = useSyncExternalStore(subscribe, snapshot, () => null);
  const [failed, setFailed] = useState(false);
  const saved = failed ? false : keys && new Set(JSON.parse(keys));
  function toggle(slug) {
    try {
      if (localStorage.getItem(prefix + slug) !== null) localStorage.removeItem(prefix + slug);
      else localStorage.setItem(prefix + slug, "1");
      window.dispatchEvent(new Event("bookmarksChanged"));
    } catch {
      setFailed(true);
    }
  }
  return [saved, toggle];
}
export function Bookmarks({ articles }) {
  const [saved, toggle] = useSaved();
  const list = articles.filter((a) => saved && saved.has(a.slug));
  return (
    <section className="saved-list">
      <h2>我的收藏</h2>
      <p>仅保存在当前浏览器，清除网站数据后会移除。</p>
      {list.map((a) => (
        <div key={a.slug}>
          <a href={"/articles/" + a.slug}>
            {a.title}
            <ArrowRight />
          </a>
          <button onClick={() => toggle(a.slug)} aria-label={"取消收藏 " + a.title}>
            <BookmarkSimple weight="fill" />
            取消收藏
          </button>
        </div>
      ))}
      {!list.length && (
        <p role="status">
          {saved === null
            ? "正在读取…"
            : saved === false
              ? "浏览器存储不可用。"
              : "还没有收藏。在文章末尾点「收藏」，就能在这里找到它。"}
        </p>
      )}
    </section>
  );
}
export function Actions({ slug, data, onChange }) {
  const [saved, toggle] = useSaved(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const marked = !!saved && saved.has(slug);
  async function like() {
    setBusy(true);
    setError("");
    try {
      onChange(
        await siteRequest("/api/community?like=1", { slug, action: "like", enabled: !data.liked })
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="article-actions">
      <button disabled={busy} aria-pressed={!!data.liked} onClick={like}>
        <Heart weight={data.liked ? "fill" : "regular"} />
        {data.liked ? "已点赞" : "点赞"} {data.likes ?? 0}
      </button>
      <button disabled={!saved} aria-pressed={marked} onClick={() => toggle(slug)}>
        <BookmarkSimple weight={marked ? "fill" : "regular"} />
        {marked ? "已收藏" : "收藏"}
      </button>
      <DocumentLink href="/articles?view=saved">
        我的收藏 <ArrowRight />
      </DocumentLink>
      {error && <p role="alert">{error}</p>}
      {saved === false && <p role="status">浏览器存储不可用，无法收藏。</p>}
    </div>
  );
}
