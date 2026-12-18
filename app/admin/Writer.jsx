"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  NotePencil,
  Plus,
  Eye,
  FloppyDisk,
  PaperPlaneTilt,
} from "@phosphor-icons/react";
const Preview = dynamic(() =>
  import("../_components/MarkdownArticle").then((m) => m.MarkdownArticle)
);
const prompts = {
  publish: "确认发布当前内容？访客将能看到这篇文章。",
  withdraw: "从网站撤回这篇文章并保留为草稿？",
  discard: "确认删除草稿？已发布的内容不会改变。",
};
export default function Writer({ api, onClose }) {
  const [items, setItems] = useState(null),
    [doc, setDoc] = useState(null),
    [preview, setPreview] = useState(false),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [error, setError] = useState("");
  const ref = useRef(null);
  const call = (params = {}, payload) => api({ editor: 1, ...params }, payload);
  useEffect(() => {
    let active = true;
    api({ editor: 1 })
      .then((r) => {
        if (active) setItems(r.items);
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
  function show(r, stay = false) {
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
    if (busy) return;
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
    if (dirty && !window.confirm("还有未保存的修改，确认放弃并返回吗？")) return;
    run(async () => {
      setItems((await call()).items);
      show(null);
    });
  }
  function update(key, value) {
    setDoc((prev) => ({ ...prev, page: { ...prev.page, [key]: value } }));
    setDirty(true);
    setMsg("");
    setError("");
  }
  const field = (key) => ({ value: page[key], onChange: (e) => update(key, e.target.value) });
  function save(action) {
    if (["draft", "publish"].includes(action) && !page.title.trim())
      return setError("请填写标题。");
    if (action === "publish" && !page.body.trim()) return setError("请填写正文。");
    if (prompts[action] && !window.confirm(prompts[action])) return;
    run(async () => {
      const { slug, title, tags, body, category, summary } = page;
      const result = await call(
        {},
        {
          action,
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
      if (result.removed) {
        show(null);
        setItems((await call()).items);
        return;
      }
      show(result, true);
      setMsg(
        {
          publish: "已发布",
          draft: "草稿已保存",
          discard: "已恢复原文",
          withdraw: "已撤回并保留草稿",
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
  return (
    <div className="writer">
      <div className="admin-panel writer-head">
        <button disabled={busy} onClick={doc ? back : onClose}>
          <ArrowLeft /> {doc ? "文章列表" : "数据与评论"}
        </button>
        <h1>{doc ? (doc.create ? "写文章" : "编辑文章") : "文章管理"}</h1>
        {!doc ? (
          <button
            className="button primary"
            disabled={busy}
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
            {dirty ? "尚未保存" : doc.hasDraft ? "已存草稿" : doc.live ? "已发布" : "新文章"}
          </small>
        )}
      </div>
      {!doc ? (
        <section className="admin-panel writer-list">
          {!items && !error && <p>正在加载文章…</p>}
          {items?.map((item) => (
            <button
              key={item.slug}
              disabled={busy}
              onClick={() => run(async () => show(await call({ slug: item.slug })))}
            >
              <strong>{item.title}</strong>
              <small>{item.hasDraft ? (item.live ? "有新草稿" : "草稿") : "已发布"}</small>
              <NotePencil />
            </button>
          ))}
        </section>
      ) : (
        <>
          <section className="admin-panel compose">
            <div className="writer-tabs switches">
              <button disabled={busy} aria-pressed={!preview} onClick={() => setPreview(false)}>
                <NotePencil />
                编辑
              </button>
              <button disabled={busy} aria-pressed={preview} onClick={() => setPreview(true)}>
                <Eye />
                预览
              </button>
            </div>
            {preview ? (
              <article className="writer-preview">
                <h1>{page.title || "未命名文章"}</h1>
                <p>
                  {page.category} · 约{" "}
                  {Math.max(1, Math.ceil(page.body.replace(/\s/g, "").length / 400))} 分钟
                </p>
                {page.summary && <div className="article-summary">{page.summary}</div>}
                <div className="prose">
                  <Preview>{page.body || "还没有正文。"}</Preview>
                </div>
              </article>
            ) : (
              <fieldset disabled={busy}>
                <label>
                  标题
                  <input placeholder="给文章起个名字" maxLength={100} {...field("title")} />
                </label>
                <div className="writer-fields">
                  <label>
                    网址标识
                    <input disabled={!doc.create} maxLength={80} {...field("slug")} />
                    <small>
                      {doc.create
                        ? "首次保存后固定，可用小写字母、数字和短横线"
                        : "保留原链接和统计"}
                    </small>
                  </label>
                  <label>
                    分类
                    <input maxLength={30} {...field("category")} />
                  </label>
                  <label>
                    标签
                    <input placeholder="用逗号分隔" {...field("tags")} />
                  </label>
                </div>
                <label>
                  摘要
                  <textarea
                    rows={2}
                    placeholder="留空时自动摘取正文开头"
                    maxLength={600}
                    {...field("summary")}
                  />
                </label>
                <div className="format-tools">
                  <strong>正文</strong>
                  <button onClick={() => insert("\n## ", "\n", "小标题")}>小标题</button>
                  <button onClick={() => insert("**", "**", "加粗")}>加粗</button>
                  <button onClick={() => insert("[", "](https://)", "链接文字")}>链接</button>
                  <button onClick={() => insert("\n```\n", "\n```\n", "代码")}>代码块</button>
                  <small>{page.body.length} / 50000</small>
                </div>
                <textarea
                  ref={ref}
                  aria-label="正文"
                  rows={15}
                  placeholder="从这里开始写作，支持 Markdown…"
                  maxLength={50000}
                  {...field("body")}
                />
              </fieldset>
            )}
          </section>
          <div className="admin-panel writer-actions">
            {doc.hasDraft && (doc.live || doc.canDiscard) && (
              <button disabled={busy} onClick={() => save("discard")}>
                删除草稿
              </button>
            )}
            {doc.live && !doc.original && !dirty && !doc.hasDraft && (
              <button disabled={busy} onClick={() => save("withdraw")}>
                撤回文章
              </button>
            )}
            {doc.live && (
              <a href={"/articles/" + page.slug} target="_blank" rel="noreferrer">
                查看原文 ↗
              </a>
            )}
            <span role="status">{busy ? "正在处理…" : msg}</span>
            <button disabled={busy} className="button" onClick={() => save("draft")}>
              <FloppyDisk />
              保存草稿
            </button>
            <button disabled={busy} className="button primary" onClick={() => save("publish")}>
              <PaperPlaneTilt />
              {doc.live ? "发布更新" : "发布文章"}
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
