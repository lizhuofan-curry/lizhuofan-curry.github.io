"use client";
import { useEffect, useRef, useState } from "react";
import { Cover, Media, chinaTime } from "./Studio";
import { compress } from "./image";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  NotePencil,
  Plus,
  Eye,
  FloppyDisk,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
const SeriesPanel = dynamic(() => import("./SeriesPanel"));
const Preview = dynamic(() =>
  import("../_components/MarkdownArticle").then((m) => m.MarkdownArticle)
);
const recoveryPrefix = "zhuo-recover-v1:";
function pending() {
  try {
    return Object.keys(localStorage)
      .filter((k) => k.startsWith(recoveryPrefix))
      .map((k) => JSON.parse(localStorage.getItem(k)))
      .filter((x) => x?.page && x.key)
      .sort((a, b) => b.at - a.at);
  } catch {
    return [];
  }
}
function storeLocal(key, doc) {
  try {
    if (doc) localStorage.setItem(key, JSON.stringify({ ...doc, key, at: Date.now() }));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
const prompts = {
  cancel: "取消定时发布并保留草稿？",
  schedule: "按所选北京时间发布当前内容？确认后需先取消定时才能修改。",
  restore: "将此版本恢复为草稿？当前草稿会保留在历史中，公开正文不变。",
  publish: "确认发布当前内容？访客将能看到这篇文章。",
  withdraw: "从网站撤回这篇文章并保留为草稿？",
  discard: "确认删除草稿？已发布的内容不会改变。",
};
export default function Writer({ api, onClose }) {
  const [seriesOpen, setSeriesOpen] = useState(false);
  const [items, setItems] = useState(null),
    [doc, setDoc] = useState(null),
    [preview, setPreview] = useState(false),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [error, setError] = useState("");
  const [media, setMedia] = useState(""),
    [due, setDue] = useState(""),
    [filter, setFilter] = useState("all"),
    [category, setCategory] = useState(""),
    [tag, setTag] = useState("");
  const ref = useRef(null);
  const visible = (items || []).filter(
    (a) =>
      (filter === "trash"
        ? a.deleted
        : !a.deleted &&
          (filter === "all" ||
            (filter === "scheduled" && a.due) ||
            (filter === "draft" && a.hasDraft) ||
            (filter === "live" && a.live))) &&
      (!category || category === a.category) &&
      (!tag || a.tags.includes(tag))
  );
  function recycle(item) {
    if (
      !confirm(
        item.deleted
          ? item.live
            ? "恢复文章并重新公开原发布版本？"
            : "恢复草稿？"
          : "移入回收站并取消定时？原链接和统计会保留。"
      )
    )
      return;
    run(async () => {
      await call(
        {},
        { action: item.deleted ? "untrash" : "trash", slug: item.slug, version: item.version }
      );
      setItems((await call()).items);
      setMsg(item.deleted ? "已恢复" : "已移入回收站");
    });
  }
  const selection = useRef({});
  const file = useRef(null),
    change = useRef(0),
    localKey = useRef("");
  const [sync, setSync] = useState(false),
    [recoveries, setRecoveries] = useState([]),
    [history, setHistory] = useState(null),
    [past, setPast] = useState(null);
  const locked = busy || sync;
  const call = (params = {}, payload) => api({ editor: 1, ...params }, payload);
  useEffect(() => {
    let active = true;
    api({ editor: 1 })
      .then((r) => {
        if (active) {
          setItems(r.items);
          setRecoveries(pending());
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [api]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  // A server acknowledgment only clears the matching local edit.
  useEffect(() => {
    if (
      !dirty ||
      !doc ||
      locked ||
      error ||
      !doc.page.title.trim() ||
      !/^([a-z0-9]+-)*[a-z0-9]+$/.test(doc.page.slug)
    )
      return;
    const timer = setTimeout(async () => {
      const seq = change.current;
      setSync(true);
      try {
        const r = await api(
          { editor: 1 },
          {
            ...doc.page,
            action: "draft",
            version: doc.version,
            create: !!doc.create,
            tags: doc.page.tags.split(/[,，]/),
            auto: true,
          }
        );
        const same = seq === change.current;
        setDoc((prev) => ({ ...r, page: prev.page }));
        if (same) {
          setDirty(false);
          storeLocal(localKey.current, null);
          setMsg("已自动保存");
        }
      } catch (e) {
        setError(e.message + " 请保留当前页面，联网后重试。");
      } finally {
        setSync(false);
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [api, dirty, doc, locked, error]);
  useEffect(() => {
    function online() {
      if (dirty) setError("");
    }
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, [dirty]);
  useEffect(() => {
    if (dirty && doc) storeLocal(localKey.current, doc);
  }, [dirty, doc]);
  function show(r, stay = false) {
    setDue("");
    setMedia("");
    setPast(null);
    setHistory(null);
    setRecoveries(pending());
    localKey.current = recoveryPrefix + crypto.randomUUID();
    setDoc(r ? { ...r, page: { ...r.page, tags: r.page.tags.join("，") } } : null);
    setDirty(false);
    setMsg("");
    setError("");
    if (!stay) {
      setPreview(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  async function run(fn) {
    if (locked) return;
    setBusy(true);
    setMsg("");
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(
        e.status === 401
          ? "登录已过期，请复制未保存的内容，刷新后重新登录。"
          : e.message || "连接失败，请重试。"
      );
    } finally {
      setBusy(false);
    }
  }
  const page = doc?.page;
  function back() {
    if (dirty && !window.confirm("尚未同步到服务器，确认返回文章列表吗？")) return;
    run(async () => {
      setItems((await call()).items);
      show(null);
    });
  }
  function update(key, value) {
    change.current++;
    const next = { ...doc, page: { ...page, [key]: value } };
    const stored = storeLocal(localKey.current, next);
    setDoc(next);
    setDirty(true);
    setMsg(stored ? "已暂存到本机" : "浏览器存储不可用，请手动保存");
    setError("");
  }
  function addImage(img) {
    if (!img) return;
    if (locked) {
      setError("保存完成后请重新添加图片。");
      return;
    }
    const start = ref.current.selectionStart,
      end = ref.current.selectionEnd;
    run(async () => {
      const data = await compress(img);
      const { url } = await call({}, { action: "upload", data });
      const code = "\n\n![图片](" + url + ")\n\n";
      update("body", page.body.slice(0, start) + code + page.body.slice(end));
      requestAnimationFrame(() => {
        ref.current?.focus();
        ref.current?.setSelectionRange(start + 4, start + 6);
      });
    });
  }
  function recover(item) {
    run(async () => {
      let current;
      try {
        current = await call({ slug: item.page.slug });
      } catch (e) {
        if (e.status !== 404) throw e;
      }
      const copy =
        current &&
        (current.deleted || current.due || item.create || current.version !== item.version);
      const draft = !current || copy ? { create: true, version: 0 } : current;
      draft.page = {
        ...item.page,
        tags: item.page.tags.split(/[,，]/),
        slug: copy ? "note-" + crypto.randomUUID().slice(0, 10) : item.page.slug,
      };
      show(draft);
      localKey.current = item.key;
      setDirty(true);
      if (copy) setMsg("服务器已有其他版本，已恢复为新的草稿。");
    });
  }
  function save(action, revision) {
    if (["draft", "publish"].includes(action) && !page.title.trim())
      return setError("请填写标题。");
    if (action === "publish" && !page.body.trim()) return setError("请填写正文。");
    const time = Date.parse(due + ":00+08:00");
    if (action === "schedule" && !Number.isFinite(time)) return setError("请选择未来的北京时间。");
    if (prompts[action] && !window.confirm(prompts[action])) return;
    run(async () => {
      const { slug, title, tags, body, category, summary } = page;
      const result = await call(
        {},
        {
          action,
          revision,
          due: action === "schedule" ? time : undefined,
          cover: page.cover,
          pinned: page.pinned,
          version: doc.version,
          create: !!doc.create,
          slug,
          title,
          tags: tags.split(/[,，]/),
          body,
          category,
          summary,
        }
      );
      storeLocal(localKey.current, null);
      if (result.removed) {
        show(null);
        setItems((await call()).items);
        return;
      }
      show(result, true);
      setMsg(
        {
          restore: "已恢复为草稿，确认后再发布",
          publish: "已发布",
          draft: "草稿已保存",
          discard: "已恢复原文",
          withdraw: "已撤回并保留草稿",
          schedule: "已设置定时发布",
          cancel: "已取消定时",
        }[action]
      );
    });
  }
  function insert(before, after, sample) {
    const el = ref.current,
      a = el.selectionStart,
      b = el.selectionEnd,
      word = page.body.slice(a, b) || sample;
    update("body", page.body.slice(0, a) + before + word + after + page.body.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + before.length, a + before.length + word.length);
    });
  }
  if (seriesOpen) return <SeriesPanel api={api} onClose={() => setSeriesOpen(false)} />;
  if (media)
    return (
      <div className="writer">
        <Media
          api={api}
          mode={media}
          onClose={() => setMedia("")}
          onPick={(url) => {
            if (media === "cover") update("cover", url);
            else {
              const { start, end } = selection.current;
              update(
                "body",
                page.body.slice(0, start) + "\n\n![图片](" + url + ")\n\n" + page.body.slice(end)
              );
            }
            setMedia("");
          }}
        />
      </div>
    );
  return (
    <div className="writer">
      <div className="admin-panel writer-head">
        <button disabled={locked} onClick={doc ? back : onClose}>
          <ArrowLeft /> {doc ? "文章列表" : "数据与评论"}
        </button>
        <h1>{doc ? (doc.create ? "写文章" : "编辑文章") : "文章管理"}</h1>
        {!doc && <button className="button" disabled={locked} onClick={()=>setSeriesOpen(true)}>专栏管理</button>}
        {!doc ? (
          <button
            className="button primary"
            disabled={locked}
            onClick={() =>
              show({
                create: true,
                version: 0,
                page: {
                  title: "",
                  slug: "note-" + crypto.randomUUID().slice(0, 10),
                  body: "",
                  summary: "",
                  tags: [],
                  category: "随笔",
                },
              })
            }
          >
            <Plus />
            写文章
          </button>
        ) : (
          <small>
            {sync
              ? "正在自动保存…"
              : dirty
                ? "尚未同步"
                : doc.hasDraft
                  ? "已存草稿"
                  : doc.live
                    ? "已发布"
                    : "新文章"}
          </small>
        )}
      </div>
      {!doc ? (
        <section className="admin-panel writer-list">
          {recoveries.map((item) => (
            <div className="recovery" key={item.key}>
              <button disabled={locked} onClick={() => recover(item)}>
                恢复本机未同步内容 · {item.page.title || "未命名文章"}
              </button>
              <button
                disabled={locked}
                onClick={() => {
                  if (confirm("删除这份本机暂存？")) {
                    storeLocal(item.key, null);
                    setRecoveries(pending());
                  }
                }}
              >
                删除
              </button>
            </div>
          ))}
          {!items && !error && <p>正在加载文章…</p>}
          <div className="list-controls">
            <select
              aria-label="文章状态"
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setCategory("");
                setTag("");
              }}
            >
              <option value="all">全部文章</option>
              <option value="live">已发布</option>
              <option value="draft">含草稿</option>
              <option value="scheduled">定时发布</option>
              <option value="trash">回收站</option>
            </select>
            <select
              aria-label="分类筛选"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">全部分类</option>
              {[...new Set(items?.map((i) => i.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select aria-label="标签筛选" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">全部标签</option>
              {[...new Set(items?.flatMap((i) => i.tags))].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <small>{visible.length} 篇</small>
          </div>
          {msg && <p role="status">{msg}</p>}
          {items && !visible.length && <p className="studio-empty">这里还没有文章。</p>}
          {visible.map((item) => (
            <div className="note-row" key={item.slug}>
              <button
                disabled={locked || !!item.deleted}
                onClick={() => run(async () => show(await call({ slug: item.slug })))}
              >
                <span>
                  <strong>
                    {item.pinned ? "置顶 · " : ""}
                    {item.title}
                  </strong>
                  <small>
                    {item.category}
                    {item.due
                      ? " · " + chinaTime(item.due) + " 定时发布（北京时间）"
                      : item.deleted
                        ? " · " + chinaTime(item.deleted) + " 移入回收站"
                        : ""}
                  </small>
                </span>
                <small>{item.hasDraft ? (item.live ? "有新草稿" : "草稿") : "已发布"}</small>
                {!item.deleted && <NotePencil />}
              </button>
              <button disabled={locked} onClick={() => recycle(item)}>
                {item.deleted ? "恢复文章" : "移入回收站"}
              </button>
            </div>
          ))}
        </section>
      ) : (
        <>
          <section className="admin-panel compose">
            <div className="writer-tabs switches">
              <button
                disabled={busy}
                aria-pressed={!preview && !history}
                onClick={() => {
                  setHistory(null);
                  setPast(null);
                  setPreview(false);
                }}
              >
                <NotePencil />
                编辑
              </button>
              <button
                disabled={busy}
                aria-pressed={preview && !history}
                onClick={() => {
                  setHistory(null);
                  setPast(null);
                  setPreview(true);
                }}
              >
                <Eye />
                预览
              </button>
              {!doc.create && !doc.due && (
                <button
                  aria-pressed={!!history}
                  disabled={locked || dirty}
                  onClick={() =>
                    run(async () => {
                      setHistory((await call({ slug: page.slug, history: 1 })).items);
                      setPast(null);
                    })
                  }
                >
                  历史版本
                </button>
              )}
            </div>
            {history ? (
              <div className="history-pane">
                <small>最多保留 30 个版本。恢复后先存为草稿。</small>
                {!history.length && <p>暂无历史版本</p>}
                {history.map((r) => (
                  <button
                    key={r.id}
                    disabled={locked}
                    aria-pressed={past?.id === r.id}
                    onClick={() =>
                      run(async () =>
                        setPast({
                          id: r.id,
                          ...(await call({ history: 1, slug: page.slug, revision: r.id })).page,
                        })
                      )
                    }
                  >
                    <span>
                      {r.kind === "published"
                        ? "原发布版"
                        : r.kind === "auto"
                          ? "自动保存"
                          : "草稿"}{" "}
                      · {r.title}
                    </span>
                    <small>{new Date(r.stamp).toLocaleString("zh-CN")}</small>
                  </button>
                ))}
                {past && (
                  <article className="writer-preview">
                    <button
                      className="button primary"
                      disabled={locked}
                      onClick={() => save("restore", past.id)}
                    >
                      恢复为草稿
                    </button>
                    <h1>{past.title}</h1>
                    <div className="prose">
                      <Preview preview>{past.body}</Preview>
                    </div>
                  </article>
                )}
              </div>
            ) : preview ? (
              <article className="writer-preview">
                <h1>{page.title || "未命名文章"}</h1>
                <p>
                  {page.category} · 约{" "}
                  {Math.max(1, Math.ceil(page.body.replace(/\s/g, "").length / 400))} 分钟
                </p>
                <Cover url={page.cover} />
                {page.summary && <div className="article-summary">{page.summary}</div>}
                <div className="prose">
                  <Preview preview>{page.body || "还没有正文。"}</Preview>
                </div>
              </article>
            ) : (
              <fieldset disabled={busy || !!doc.due}>
                <label>
                  标题
                  <input
                    placeholder="给文章起个名字"
                    maxLength={100}
                    value={page.title}
                    onChange={(e) => update("title", e.target.value)}
                  />
                </label>
                <div className="writer-fields">
                  <label>
                    网址标识
                    <input
                      disabled={!doc.create || sync}
                      maxLength={80}
                      value={page.slug}
                      onChange={(e) => update("slug", e.target.value)}
                    />
                    <small>
                      {doc.create
                        ? "可自定义小写字母、数字和短横线。首次自动保存后固定。"
                        : "保留原链接和统计"}
                    </small>
                  </label>
                  <label>
                    分类
                    <input
                      maxLength={30}
                      value={page.category}
                      onChange={(e) => update("category", e.target.value)}
                    />
                  </label>
                  <label>
                    标签
                    <input
                      placeholder="用逗号分隔"
                      value={page.tags}
                      onChange={(e) => update("tags", e.target.value)}
                    />
                  </label>
                </div>
                <label>
                  摘要
                  <textarea
                    rows={2}
                    placeholder="留空时自动摘取正文开头"
                    maxLength={600}
                    value={page.summary}
                    onChange={(e) => update("summary", e.target.value)}
                  />
                </label>
                <div className="cover-box">
                  <Cover url={page.cover} />
                  <div className="format-tools">
                    <button onClick={() => setMedia("cover")}>
                      {page.cover ? "更换封面" : "设置封面"}
                    </button>
                    {page.cover && <button onClick={() => update("cover", "")}>移除封面</button>}
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={!!page.pinned}
                        onChange={(e) => update("pinned", e.target.checked)}
                      />
                      发布后置顶
                    </label>
                  </div>
                </div>
                <div className="format-tools">
                  <strong>正文</strong>
                  <button onClick={() => insert("\n## ", "\n", "小标题")}>小标题</button>
                  <button onClick={() => insert("**", "**", "加粗")}>加粗</button>
                  <button onClick={() => insert("[", "](https://)", "链接文字")}>链接</button>
                  <button onClick={() => insert("\n```\n", "\n```\n", "代码")}>代码块</button>
                  <input
                    type="file"
                    ref={file}
                    hidden
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      addImage(e.target.files[0]);
                      e.target.value = "";
                    }}
                  />
                  <button disabled={locked} onClick={() => file.current.click()}>
                    上传图片
                  </button>
                  <button
                    onClick={() => {
                      selection.current = {
                        start: ref.current.selectionStart,
                        end: ref.current.selectionEnd,
                      };
                      setMedia("body");
                    }}
                  >
                    素材库
                  </button>
                  <small>{page.body.length} / 50000</small>
                </div>
                <textarea
                  ref={ref}
                  onPaste={(e) => {
                    const img = e.clipboardData.files[0];
                    if (img) {
                      e.preventDefault();
                      addImage(img);
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addImage(e.dataTransfer.files[0]);
                  }}
                  aria-label="正文"
                  rows={15}
                  placeholder="从这里开始写作，支持 Markdown，可粘贴或拖入图片…"
                  maxLength={50000}
                  value={page.body}
                  onChange={(e) => update("body", e.target.value)}
                />
              </fieldset>
            )}
          </section>
          {!history && (
            <div className="admin-panel schedule">
              {doc.due ? (
                <>
                  <strong>定时发布 · {chinaTime(doc.due)} 北京时间</strong>
                  <button className="button" disabled={locked} onClick={() => save("cancel")}>
                    取消定时
                  </button>
                  <small>发布后返回列表重新打开即可继续编辑。</small>
                  <span role="status">{msg}</span>
                </>
              ) : (
                <>
                  <label>
                    发布时间（北京时间）
                    <input
                      type="datetime-local"
                      value={due}
                      onChange={(e) => setDue(e.target.value)}
                    />
                  </label>
                  <button
                    className="button"
                    disabled={locked || !due}
                    onClick={() => save("schedule")}
                  >
                    定时发布
                  </button>
                </>
              )}
            </div>
          )}
          {!history && !doc.due && (
            <div className="admin-panel writer-actions">
              {!doc.live && !doc.create && (
                <button
                  disabled={locked || dirty}
                  onClick={() => {
                    if (confirm("将这篇草稿移入回收站？"))
                      run(async () => {
                        await call({}, { action: "trash", slug: page.slug, version: doc.version });
                        setItems((await call()).items);
                        show(null);
                        setMsg("已移入回收站");
                      });
                  }}
                >
                  移入回收站
                </button>
              )}
              {doc.hasDraft && doc.live && (
                <button disabled={locked} onClick={() => save("discard")}>
                  删除草稿
                </button>
              )}
              {doc.live && !doc.original && !dirty && !doc.hasDraft && (
                <button disabled={locked} onClick={() => save("withdraw")}>
                  撤回文章
                </button>
              )}
              {doc.live && (
                <a href={"/articles/" + page.slug} target="_blank" rel="noreferrer">
                  查看原文 ↗
                </a>
              )}
              <span role="status">{sync ? "正在自动保存…" : busy ? "正在处理…" : msg}</span>
              <button disabled={locked} className="button" onClick={() => save("draft")}>
                <FloppyDisk />
                保存草稿
              </button>
              <button disabled={locked} className="button primary" onClick={() => save("publish")}>
                <PaperPlaneTilt />
                {doc.live ? "发布更新" : "发布文章"}
              </button>
            </div>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
