"use client";
import { siteRequest as request } from "../../lib/site-request";
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { Eye, Chats, PaperPlaneTilt } from "@phosphor-icons/react";
import { ReplyBox } from "./ReplyBox";
import { Actions } from "./Bookmarks";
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
  const board = slug === ":guestbook";
  const formRef = useRef(null);
  const [target, setTarget] = useState(null);
  function reply(item) {
    setTarget(item);
    setMessage("");
    formRef.current.elements.body.focus();
  }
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
        if (board) return;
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
  }, [slug, url, board]);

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
        parent: target?.id,
        nickname: fields.get("nickname"),
        body: fields.get("body"),
      });
      form.reset();
      setTarget(null);
      setMessage((target ? "回复" : board ? "留言" : "评论") + "已提交，审核通过后会显示在这里。");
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
        <>
          {!board && (
            <Actions
              slug={slug}
              data={data}
              onChange={(changes) => setData((prev) => ({ ...prev, ...changes }))}
            />
          )}
          <section className="discussion" id="comments" aria-labelledby="comments-title">
            <h2 id="comments-title">
              <Chats aria-hidden="true" />
              {board ? "留言" : "评论"} · {data.comments}
              {!board && (
                <a className="board-link" href="/guestbook">
                  去留言板 →
                </a>
              )}
            </h2>
            <form ref={formRef} onSubmit={submit}>
              {target && (
                <div className="replying">
                  <span>
                    回复 <bdi>{target.nickname}</bdi>
                  </span>
                  <button type="button" disabled={sending} onClick={() => setTarget(null)}>
                    取消回复
                  </button>
                </div>
              )}
              <label>
                昵称
                <input
                  name="nickname"
                  disabled={sending}
                  required
                  maxLength={24}
                  autoComplete="nickname"
                  placeholder="怎么称呼你？"
                />
              </label>
              <ReplyBox disabled={sending} />
              <div>
                <small>审核通过后公开，请勿填写联系方式。</small>
                <button className="button" disabled={sending}>
                  <PaperPlaneTilt aria-hidden="true" />
                  {sending ? "正在提交…" : target ? "提交回复" : board ? "提交留言" : "提交评论"}
                </button>
              </div>
              <p role="status">{message}</p>
            </form>
            {data.items.map((item) => (
              <Thread key={item.id} root={item} url={url} onReply={reply} sending={sending} />
            ))}
            {data.more && (
              <button className="button" onClick={older} disabled={loading}>
                查看更早的评论
              </button>
            )}
          </section>
        </>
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

function Thread({ root, url, onReply, sending }) {
  const [children, setChildren] = useState(root.replies ?? []);
  const [more, setMore] = useState(root.moreReplies);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function next() {
    setLoading(true);
    setError("");
    try {
      const page = await request(url + "&root=" + root.id + "&after=" + children.at(-1).id);
      setChildren((prev) => [...prev, ...page.replies]);
      setMore(page.moreReplies);
    } catch {
      setError("加载回复失败，请重试。");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="comment-thread">
      {[root, ...children].map((item) => (
        <div className={"comment" + (item.parent ? " nested-comment" : "")} key={item.id}>
          <div className="comment-by">
            <bdi>{item.nickname}</bdi>
            {!!item.owner && <strong className="host-badge">博主</strong>}
            <time dateTime={new Date(item.created).toISOString()}>
              {new Date(item.created).toLocaleString("zh-CN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </time>
            <button disabled={sending} onClick={() => onReply(item)}>
              回复
            </button>
          </div>
          <p dir="auto">
            {item.replyTo && (
              <span>
                回复 <bdi>{item.replyTo}</bdi>{" "}
              </span>
            )}
            {item.body}
          </p>
        </div>
      ))}
      {more && (
        <button className="button" onClick={next} disabled={loading}>
          更多回复
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
