"use client";
import { siteRequest as request } from "../../lib/site-request";
import { createContext, useContext, useEffect, useState } from "react";
import { Eye, Chats, PaperPlaneTilt } from "@phosphor-icons/react";
const Stats = createContext(null);
const endpoint = "/api/community";
export function ArticleStats({ children }) {
  const [totals, setTotals] = useState(null);
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const data = await request(endpoint);
        if (active) setTotals(data.totals ?? {});
      } catch {
        if (active) setTotals({});
      }
    }
    refresh();
    const restore = (e) => {
      if (e.persisted) refresh();
    };
    window.addEventListener("pageshow", restore);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return <Stats.Provider value={totals}>{children}</Stats.Provider>;
}

export function Numbers({ slug, detail }) {
  const totals = useContext(Stats);
  const stats = totals?.[slug];
  if (totals && (!Number.isSafeInteger(stats?.views) || !Number.isSafeInteger(stats?.comments))) {
    return (
      <span className="counts" role="status">
        统计暂不可用
      </span>
    );
  }
  const Count = detail && stats ? "a" : "span";
  return (
    <span className="counts">
      <span title="阅读次数">
        <Eye weight="bold" aria-hidden="true" />
        阅读 {stats?.views ?? "…"}
      </span>
      <Count
        href={detail && stats ? "#comments" : undefined}
        title={detail ? "查看评论或留言" : "公开评论"}
      >
        <Chats weight="bold" aria-hidden="true" />
        评论 {stats?.comments ?? "…"}
      </Count>
    </span>
  );
}

export function Discussion({ slug, children }) {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const url = endpoint + "?slug=" + encodeURIComponent(slug);
  useEffect(() => {
    let active = true,
      timer,
      read = false;
    function schedule() {
      clearTimeout(timer);
      if (read || document.hidden) return;
      timer = setTimeout(async () => {
        read = true;
        try {
          const { views } = await request(endpoint, {
            action: "read",
            slug,
            source: readingSource(),
          });
          if (active) setData((prev) => (prev ? { ...prev, views } : prev));
        } catch {
          read = false;
        }
      }, 4000);
    }
    async function start() {
      try {
        const result = await request(url);
        if (!active) return;
        if (!result.enabled) {
          setUnavailable(true);
          return;
        }
        setData(result);
        schedule();
        document.addEventListener("visibilitychange", schedule);
      } catch {
        if (active) setUnavailable(true);
      }
    }
    start();
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [slug, url]);

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSending(true);
    setMessage("");
    try {
      await request(endpoint, {
        action: "comment",
        slug,
        nickname: fields.get("nickname"),
        body: fields.get("body"),
      });
      form.reset();
      setMessage("评论已提交，审核通过后会显示在这里。");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSending(false);
    }
  }
  async function older() {
    setLoading(true);
    try {
      const page = await request(url + "&before=" + data.items.at(-1).id);
      setData((prev) => ({
        ...prev,
        items: [...prev.items, ...page.items],
        more: page.more,
      }));
    } catch {
      setMessage("暂时无法加载较早的评论，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }
  return (
    <Stats.Provider value={data ? { [slug]: data } : unavailable ? {} : null}>
      {children}
      {unavailable && <p role="status">评论暂时无法加载，请稍后刷新。</p>}
      {data && (
        <section className="discussion" id="comments" aria-labelledby="comments-title">
          <h2 id="comments-title">
            <Chats aria-hidden="true" />
            评论 · {data.comments}
          </h2>
          <form onSubmit={submit}>
            <label>
              昵称
              <input
                name="nickname"
                required
                maxLength={24}
                autoComplete="nickname"
                placeholder="怎么称呼你？"
              />
            </label>
            <label>
              留言
              <textarea name="body" required maxLength={800} rows={3} placeholder="写下你的想法…" />
            </label>
            <div>
              <small>审核通过后公开，请勿填写联系方式。</small>
              <button className="button" disabled={sending}>
                <PaperPlaneTilt aria-hidden="true" />
                {sending ? "正在提交…" : "提交评论"}
              </button>
            </div>
            <p role="status">{message}</p>
          </form>
          {data.items.map((item) => (
            <div className="comment" key={item.id}>
              <bdi>{item.nickname}</bdi>
              <time dateTime={new Date(item.created).toISOString()}>
                {new Date(item.created).toLocaleString("zh-CN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </time>
              <p dir="auto">{item.body}</p>
            </div>
          ))}
          {data.more && (
            <button className="button" onClick={older} disabled={loading}>
              查看更早的评论
            </button>
          )}
        </section>
      )}
    </Stats.Provider>
  );
}

function readingSource() {
  if (!document.referrer) return "direct";
  const { hostname, origin } = new URL(document.referrer);
  if (origin === location.origin) return "internal";
  if (/(^|\.)github\.com$/.test(hostname)) return "github";
  if (
    /(^|\.)(google\.(com|com\.hk|co\.jp|co\.uk)|bing\.com|baidu\.com|duckduckgo\.com|sogou\.com)$/.test(
      hostname
    )
  )
    return "search";
  if (
    /(^|\.)(weixin\.qq\.com|zhihu\.com|x\.com|twitter\.com|bilibili\.com|weibo\.com|xiaohongshu\.com)$/.test(
      hostname
    )
  )
    return "social";
  return "external";
}
