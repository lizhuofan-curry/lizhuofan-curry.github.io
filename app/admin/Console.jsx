"use client";
import {Inbox,OwnerForm} from "./CommentTools";
import dynamic from "next/dynamic";
import { siteRequest } from "../../lib/site-request";
import { useState, useCallback, useEffect, useRef } from "react";
import {
  ArrowClockwise,
  ArrowSquareOut,
  ChartBar,
  Check,
  Chats,
  Eye,
  LockKey,
  SignOut,
  X,
  ArrowCounterClockwise,
  House,
  Article,
  Footprints,
  Flask,
  Images,
  UserCircle,
  Pulse,
} from "@phosphor-icons/react";
import { Media, Projects } from "./Studio";
import Operations, { HealthNotice } from "./Operations";
import PresencePanel from "./PresencePanel";
import Writer from "./Writer";
import { DocumentLink } from "../_components/DocumentLink";
import { ThemeToggle } from "../_components/ThemeToggle";
const MomentsPanel=dynamic(()=>import("./MomentsPanel"));
const Homepage = dynamic(() => import("./Homepage"));
const labels = { pending: "待审核", approved: "已公开", rejected: "已隐藏" };
const fmt = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const sum = (xs) => xs.reduce((a, b) => a + (b ?? 0), 0);
function api(params = {}, payload) {
  return siteRequest("/api/admin?" + new URLSearchParams(params), payload);
}

function Trend({ data, range, setRange }) {
  const [show, setShow] = useState(null);
  const days = data.days.slice(-range);
  const posts = data.posts.filter((post) => !data.slug || data.slug === post.slug);
  const history = days.map((day, i) =>
    day < data.first ? null : sum(posts.map((p) => p.history.at(i - range)))
  );
  const peak = Math.max(1, ...history);
  const tracked = history.filter((n) => n !== null);
  const best = history.indexOf(peak);
  const active = days.includes(show) ? days.indexOf(show) : range - 1;
  const status = (i) =>
    days[i].slice(5).replace("-", "/") +
    " · " +
    (history[i] === null ? "未记录" : history[i] + " 次");
  return (
    <section className="admin-panel trend">
      <div className="panel-head">
        <h2>
          <ChartBar />
          阅读趋势
        </h2>
        <div className="switches">
          {[7, 30].map((n) => (
            <button key={n} aria-pressed={range === n} onClick={() => setRange(n)}>
              近 {n} 天
            </button>
          ))}
        </div>
      </div>
      <div className="plot-head">
        <span>
          期间共 <b>{sum(history)}</b> 次
        </span>
        <span>{status(active)}</span>
      </div>
      <div className="plot" onMouseLeave={() => setShow(null)} onBlur={() => setShow(null)}>
        {days.map((day, i) => (
          <button
            key={day}
            aria-label={status(i)}
            data-active={i === active}
            data-missing={history[i] === null}
            onClick={() => setShow(day)}
            onMouseEnter={() => setShow(day)}
            onFocus={() => setShow(day)}
          >
            <i style={{ height: Math.max(3, (history[i] / peak) * 96) + "%" }} />
            <small>
              {range === 7 ? day.slice(5).replace("-", "/") : i % 7 === 0 ? day.slice(-2) : ""}
            </small>
          </button>
        ))}
      </div>
      <div className="trend-summary">
        <span>
          日均 <b>{tracked.length ? (sum(tracked) / tracked.length).toFixed(1) : "—"}</b>
        </span>
        <span>
          最高 <b>{best < 0 ? "—" : days[best].slice(5) + " · " + peak + " 次"}</b>
        </span>
      </div>
      <small>日均只计算有统计的日期，含今天。</small>
      <br />
      <small>北京时间 · 从 {data.first} 开始记录每日数据</small>
    </section>
  );
}

function Overview({ data, select }) {
  const [range, setRange] = useState(7);
  const [all, setAll] = useState(false);
  const sorted = data.posts
    .map((p) => ({ ...p, views: all ? p.views : sum(p.history.slice(-range)) }))
    .sort((a, b) => b.views - a.views);
  const total = sum(
    data.posts
      .filter((p) => !data.slug || p.slug === data.slug)
      .map((p) => sum(p.history.slice(-range)))
  );
  const names = {
    internal: "站内跳转",
    github: "GitHub",
    social: "社交平台",
    search: "搜索引擎",
    external: "其他外链",
    direct: "直接或未知",
    old: "历史未记录",
  };
  const counts = {};
  for (const row of data.sources || [])
    if (row.day >= data.days.at(-range)) counts[row.kind] = (counts[row.kind] || 0) + row.views;
  const old = total - sum(Object.values(counts));
  if (old > 0) counts.old = old;
  const peak = Math.max(1, sorted[0]?.views || 0);
  return (
    <div className="overview">
      <Trend data={data} range={range} setRange={setRange} />
      <section className="admin-panel rank">
        <div className="panel-head">
          <h2>
            <Eye />
            {all ? "文章统计" : "热门文章"}
          </h2>
          <div className="switches">
            <button aria-pressed={!all} onClick={() => setAll(false)}>
              近 {range} 天
            </button>
            <button aria-pressed={all} onClick={() => setAll(true)}>
              累计
            </button>
          </div>
        </div>
        <div className="rank-labels">
          <span>文章</span>
          <span>阅读</span>
          <span>累计评论</span>
        </div>
        {sorted.map((post) => (
          <button
            key={post.slug}
            onClick={() => select(post.slug)}
            aria-pressed={post.slug === data.slug}
          >
            <span>{post.title}</span>
            <b title={all ? "累计阅读" : "时段阅读"}>
              <span className="sr-only">阅读 </span>
              {post.views}
            </b>
            <b title="公开评论">
              <span className="sr-only">公开评论 </span>
              {post.comments}
            </b>
            <i>
              <span style={{ width: (100 * post.views) / peak + "%" }} />
            </i>
          </button>
        ))}
      </section>
      <section className="admin-panel sources">
        <div className="panel-head">
          <h2>阅读来源</h2>
          <small>
            近 {range} 天 · {total} 次阅读
          </small>
        </div>
        {total ? (
          Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .map(([key, n]) => (
              <div key={key} className="source-row">
                <span>{names[key]}</span>
                <progress aria-label={names[key]} value={n} max={total} />
                <strong>
                  {n} 次 · {Math.round((n * 100) / total)}%
                </strong>
              </div>
            ))
        ) : (
          <p>这段时间暂无阅读记录。</p>
        )}
        <small>按进入文章时的来源分类，未提供来源的访问计入「直接或未知」。</small>
      </section>
    </div>
  );
}

export default function Console() {
  const [writing, setWriting] = useState(false);
  const [remembered, setRemembered] = useState(false);
  const [signed, setSigned] = useState(null);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState({ status: "pending", slug: "", page: 1 });
  const version = useRef(0);
  const load = useCallback(async (q, payload, notice = "") => {
    const n = ++version.current;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (payload) {
        const reply = await api({}, payload);
        if (n !== version.current) return;
        if (typeof reply.remembered === "boolean") setRemembered(reply.remembered);
      }
      if (payload?.action === "logout") {
        setSigned(false);
        setData(null);
        setQuery({ status: "pending", slug: "", page: 1 });
        return;
      }
      const result = await api(q);
      if (n !== version.current) return;
      setRemembered(!!result.remembered);
      setData(result);
      setQuery({ ...q, page: result.page });
      setSigned(true);
      setMessage(notice);
    } catch (e) {
      if (n !== version.current) return;
      if (typeof e.remembered === "boolean") setRemembered(e.remembered);
      if (e.status === 401 || e.status === 404) {
        setSigned(false);
        setData(null);
        if (!payload && e.status === 401) return;
      }
      setError(e.status ? e.message : "连接失败，请稍后刷新。");
      if (e.status === 409) {
        try {
          const fresh = await api(q);
          if (n === version.current) setData(fresh);
        } catch {
          setData(null);
          setSigned(false);
        }
      }
    } finally {
      if (n === version.current) setBusy(false);
    }
  }, []);
  useEffect(() => {
    function start() {
      load({ status: "pending", slug: "", page: 1 });
    }
    function restore(e) {
      if (e.persisted) start();
    }
    start();
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pageshow", restore);
    };
  }, [load]);
  const expired = useCallback(() => {
    setWriting(false);
    setSigned(false);
    setData(null);
  }, []);
  const login = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    e.currentTarget.reset();
    load(query, { action: "login", key: form.get("key"), trust: form.has("trust") });
  };
  if (!signed || !data)
    return (
      <div className="gate admin-panel">
        <span className="gate-avatar" aria-hidden="true" />
        <h1>小屋管理</h1>
        {signed === null && !error ? (
          <p role="status">正在检查登录状态…</p>
        ) : (
          <form onSubmit={login}>
            <label>
              管理口令
              <input
                type="password"
                name="key"
                autoComplete="current-password"
                required
                maxLength={128}
                placeholder={remembered ? "六位口令或原长口令" : "输入原长口令"}
              />
            </label>
            {remembered ? (
              <div className="device-option">
                <span>已信任此浏览器</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => load(query, { action: "logout", forget: true })}
                >
                  取消信任
                </button>
              </div>
            ) : (
              <label className="device-option">
                <input type="checkbox" name="trust" />
                信任此浏览器 30 天，可用六位口令
              </label>
            )}
            <button className="button primary" disabled={busy}>
              <LockKey />
              {busy ? "正在验证…" : "进入后台"}
            </button>
          </form>
        )}
        {error && <p role="alert">{error}</p>}
        <DocumentLink href="/">返回小屋</DocumentLink>
      </div>
    );
  const closeStudio = () => {
    setWriting(false);
    load({ ...query, slug: "", page: 1 });
  };
  if (writing === "moments") return <MomentsPanel api={api} onClose={closeStudio}/>;
  if (writing === "profile") return <Homepage api={api} onClose={closeStudio} />;
  if (writing === "ops") return <Operations api={api} onClose={closeStudio} onExpired={expired} />;
  if (writing === "presence") return <PresencePanel api={api} onClose={closeStudio} />;
  if (writing === "projects") return <Projects api={api} onClose={closeStudio} />;
  if (writing === "media")
    return (
      <div className="writer">
        <Media api={api} onClose={closeStudio} />
      </div>
    );
  if (writing)
    return (
      <Writer
        api={api}
        onClose={() => {
          setWriting(false);
          load({ status: "pending", slug: "", page: 1 });
        }}
      />
    );
  const selected = data.posts.filter((p) => !data.slug || p.slug === data.slug);
  const select = (slug) => {
    if (!busy) load({ ...query, page: 1, slug });
  };
  const act = (item, to) => {
    if(to==="rejected"&&item.hasReplies&&!confirm("撤下这条评论及其公开回复？恢复时需要逐条重新公开。"))return;
    load(
      query,
      { action: "review", id: item.id, from: item.status, to },
      to === "approved" ? "评论已公开。" : "评论已隐藏，可在「已隐藏」中恢复。"
    );
  };
  return (
    <>
      <header className="admin-head admin-panel">
        <div>
          <h1>小屋管理</h1>
          <small>更新于 {fmt.format(data.now)}</small>
        </div>
        <div className="admin-tools">
          <DocumentLink href="/" aria-label="返回首页" title="返回首页">
            <House />
          </DocumentLink>
          <button
            aria-label="刷新数据"
            title="刷新数据"
            disabled={busy}
            onClick={() => load(query)}
          >
            <ArrowClockwise />
          </button>
          <ThemeToggle />
          <button disabled={busy} onClick={() => load(query, { action: "logout" })}>
            <SignOut />
            退出
          </button>
        </div>
      </header>
      <Inbox api={api} busy={busy} data={data} open={async()=>{
        await load({status:"pending",slug:"",page:1});
        requestAnimationFrame(()=>document.querySelector(".moderation")?.scrollIntoView({block:"start"}));
      }}/>
      <div className="admin-filter">
        {[
          [true, "文章管理", Article],
          ["moments", "动态管理", Footprints],
          ["projects", "项目管理", Flask],
          ["media", "图片素材库", Images],
          ["profile", "首页管理", House],
          ["presence", "我的状态", UserCircle],
          ["ops", "运维中心", Pulse],
        ].map(([panel, title, Icon]) => (
          <button
            key={title}
            className={panel === true ? "button primary" : "studio-link"}
            onClick={() => setWriting(panel)}
          >
            <Icon aria-hidden="true" />
            {title}
          </button>
        ))}
        <select
          aria-label="筛选文章"
          disabled={busy}
          value={query.slug}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">全部文章与留言</option>
          <option value=":guestbook">留言板</option>
          {data.posts.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}
            </option>
          ))}
        </select>
        {data.slug === ":guestbook" ? <a href="/guestbook" target="_blank" rel="noreferrer">查看留言板 <ArrowSquareOut/></a> : data.slug && (
          <a href={"/articles/" + data.slug} target="_blank" rel="noreferrer">
            查看文章 <ArrowSquareOut />
          </a>
        )}
      </div>
      <HealthNotice status={data.health} open={() => setWriting("ops")} />
      {data.slug!==":guestbook"&&<>
      <div className="metrics">
        {[
          ["累计阅读", sum(selected.map((p) => p.views))],
          ["今日阅读", sum(selected.map((p) => p.history.at(-1)))],
          ["公开评论", data.tally.approved],
          ["待审核", data.tally.pending],
        ].map(([label, value]) => (
          <div key={label} className="admin-panel">
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <Overview data={data} select={select} /></>}
      <section className="admin-panel moderation" aria-busy={busy}>
        <div className="panel-head">
          <h2>
            <Chats />
            评论审核
          </h2>
          <div className="switches">
            {Object.entries(labels).map(([status, label]) => (
              <button
                key={status}
                disabled={busy}
                aria-pressed={query.status === status}
                onClick={() => load({ ...query, page: 1, status })}
              >
                {label} {data.tally[status]}
              </button>
            ))}
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
        <p role="status">{message}</p>
        {!data.queue.length && (
          <p className="admin-empty">
            {query.status === "pending"
              ? "没有待审核的评论。"
              : "暂无" + labels[query.status] + "的评论。"}
          </p>
        )}
        {data.queue.map((item) => (
          <article key={item.id} className="review">
            <div>
              <strong>
                <bdi>{item.nickname}</bdi>{!!item.owner&&<span className="host-badge">博主</span>}
              </strong>
              <small>{fmt.format(item.created)}</small>
              <a href={item.slug===":guestbook"?"/guestbook":"/articles/" + item.slug} target="_blank" rel="noreferrer">
                {item.slug===":guestbook"?"留言板":data.posts.find((p) => p.slug === item.slug)?.title || item.slug}{" "}
                <ArrowSquareOut />
              </a>
            </div>
            {item.parent&&<blockquote>回复 <bdi>{item.replyTo}</bdi> · {item.original}
              {item.parentState!=="approved"&&<strong>（请先恢复上级评论）</strong>}</blockquote>}
            <p dir="auto">{item.body}</p>
            <footer>
              {item.status==="approved"&&<OwnerForm item={item} api={api} busy={busy} refresh={()=>load({...query,page:1},null,"博主回复已公开。")}/>}
              {item.status !== "rejected" && (
                <button
                  disabled={busy}
                  className="button hide-review"
                  onClick={() => act(item, "rejected")}
                >
                  <X />
                  {item.status === "approved" ? "撤下" : "拒绝"}
                </button>
              )}
              {item.status !== "approved" && (
                <button
                  disabled={busy||!!(item.parent&&item.parentState!=="approved")}
                  className="button primary"
                  onClick={() => act(item, "approved")}
                >
                  {item.status === "rejected" ? (
                    <>
                      <ArrowCounterClockwise />
                      恢复公开
                    </>
                  ) : (
                    <>
                      <Check />
                      通过
                    </>
                  )}
                </button>
              )}
            </footer>
          </article>
        ))}
        {data.pages > 1 && (
          <div className="queue-pages">
            <button
              disabled={busy || data.page === 1}
              onClick={() => load({ ...query, page: data.page - 1 })}
            >
              上一页
            </button>
            {data.page} / {data.pages}
            <button
              disabled={busy || data.page === data.pages}
              onClick={() => load({ ...query, page: data.page + 1 })}
            >
              下一页
            </button>
          </div>
        )}
      </section>
    </>
  );
}
