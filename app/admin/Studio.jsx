"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, Images, Plus, NotePencil } from "@phosphor-icons/react";
import { compress } from "./image";

export const chinaTime = (ms) =>
  new Date(ms + 8 * 3600000).toISOString().slice(0, 16).replace("T", " ");
const privateSrc = (url) => url.replace("/community", "/admin");
export function Cover({ url }) {
  return url ? (
    <Image
      className="cover-preview"
      src={privateSrc(url)}
      width={1280}
      height={720}
      alt="封面预览"
      unoptimized
    />
  ) : null;
}
function Crop({ file, onApply, busy }) {
  const canvas = useRef(null);
  const [img, setImg] = useState(null),
    [error, setError] = useState("");
  const [values, setValues] = useState([100, 50, 50]);
  useEffect(() => {
    let active = true,
      bitmap;
    createImageBitmap(file)
      .then((image) => {
        bitmap = image;
        if (active) setImg(image);
        else image.close();
      })
      .catch(() => setError("无法读取图片，请换一张。"));
    return () => {
      active = false;
      bitmap?.close();
    };
  }, [file]);
  useEffect(() => {
    if (!img) return;
    const [zoom, x, y] = values;
    const scale = (Math.max(1280 / img.width, 720 / img.height) * zoom) / 100;
    const w = 1280 / scale,
      h = 720 / scale;
    const ctx = canvas.current.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.drawImage(
      img,
      ((img.width - w) * x) / 100,
      ((img.height - h) * y) / 100,
      w,
      h,
      0,
      0,
      1280,
      720
    );
  }, [img, values]);
  return (
    <div className="crop">
      <canvas aria-label="裁剪预览" width={1280} height={720} ref={canvas} />
      <div>
        {["缩放", "水平位置", "垂直位置"].map((label, i) => (
          <label key={label}>
            {label} · {values[i]}%
            <input
              type="range"
              min={i === 0 ? 100 : 0}
              max={i === 0 ? 350 : 100}
              value={values[i]}
              onChange={(e) =>
                setValues(values.map((v, j) => (j === i ? Number(e.target.value) : v)))
              }
            />
          </label>
        ))}
        <button
          className="button primary"
          disabled={!img || busy}
          onClick={() =>
            canvas.current.toBlob(
              (blob) => (blob ? onApply(blob) : setError("图片处理失败。")),
              "image/jpeg",
              0.96
            )
          }
        >
          使用裁剪封面
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    </div>
  );
}
export function Media({ api, mode, onPick, onClose }) {
  const [data, setData] = useState(),
    [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [unused, setUnused] = useState(false);
  const cover = mode === "cover";
  const params = { editor: 1, media: 1 };
  useEffect(() => {
    api({ editor: 1, media: 1 })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [api]);
  async function run(task) {
    setError("");
    setBusy(true);
    try {
      await task();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function upload(blob) {
    run(async () => {
      const { url } = await api({ editor: 1 }, { action: "upload", data: await compress(blob) });
      if (onPick) onPick(url);
      else {
        setData(await api(params));
        setUnused(false);
      }
    });
  }
  const used = data?.bytes || 0;
  function load(page, onlyUnused = unused) {
    run(async () => {
      const r = await api({ ...params, page, unused: onlyUnused ? 1 : 0 });
      setData(r);
      setUnused(onlyUnused);
    });
  }
  const files = data?.items.filter((f) => !unused || !f.used.length);
  return (
    <section className="admin-panel media">
      <div className="panel-head">
        <button disabled={busy} onClick={() => (file ? setFile(null) : onClose())}>
          <ArrowLeft />
          {file ? "取消裁剪" : onPick ? "返回编辑" : "数据与评论"}
        </button>
        <h2>
          <Images />
          {cover ? "文章封面 · 16∶9" : "图片素材库"}
        </h2>
        <label className="button primary">
          上传{cover ? "封面" : "素材"}
          <input
            className="sr-only"
            aria-label={cover ? "上传封面" : "上传素材"}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(e) => {
              const img = e.target.files[0];
              e.target.value = "";
              if (!img) return;
              setError("");
              if (
                img.size > 20 * 1024 * 1024 ||
                !["image/png", "image/jpeg", "image/webp"].includes(img.type)
              )
                return setError("支持 20 MB 以内的 JPG、PNG 或 WebP 图片");
              if (cover) setFile(img);
              else upload(img);
            }}
          />
        </label>
      </div>
      {busy && <p role="status">正在处理图片…</p>}
      {error && <p role="alert">{error}</p>}
      {file ? (
        <Crop
          key={file.name + file.size + file.lastModified}
          file={file}
          onApply={upload}
          busy={busy}
        />
      ) : data ? (
        <>
          <div className="asset-info">
            <small>
              {data.total} 张 · 已用 {(used / 1048576).toFixed(2)} / {data.limit / 1048576} MB
            </small>
            <progress max={data.limit} value={used} aria-label="存储占用" />
            <label className="check">
              <input
                type="checkbox"
                checked={unused}
                disabled={busy}
                onChange={(e) => load(1, e.target.checked)}
              />
              只看未引用
            </label>
          </div>
          {!files.length && (
            <p className="studio-empty">
              {unused ? "没有未引用的图片" : "还没有图片，可以上传第一张素材。"}
            </p>
          )}
          {data.pages > 1 && (
            <div className="asset-info">
              <button disabled={busy || data.page <= 1} onClick={() => load(data.page - 1)}>
                上一页
              </button>
              <small>
                {data.page} / {data.pages}
              </small>
              <button
                disabled={busy || data.page >= data.pages}
                onClick={() => load(data.page + 1)}
              >
                下一页
              </button>
            </div>
          )}
          <div className="assets">
            {files.map((f) => (
              <article key={f.id}>
                <a href={privateSrc(f.url)} target="_blank" rel="noreferrer">
                  <Image
                    alt="查看原图"
                    src={privateSrc(f.url)}
                    width={320}
                    height={180}
                    unoptimized
                  />
                </a>
                <small>
                  {chinaTime(f.added)} · {Math.ceil(f.size / 1024)} KB
                </small>
                {f.used.length ? (
                  <details>
                    <summary>{f.used.length} 处引用</summary>
                    {f.used.map((t) => (
                      <small key={t}>{t}</small>
                    ))}
                  </details>
                ) : (
                  <small>未引用</small>
                )}
                {onPick ? (
                  <button
                    disabled={busy}
                    onClick={() =>
                      cover
                        ? run(async () => {
                            const res = await fetch(privateSrc(f.url));
                            if (!res.ok) throw Error("图片加载失败");
                            setFile(await res.blob());
                          })
                        : onPick(f.url)
                    }
                  >
                    {cover ? "裁剪为封面" : mode === "moment" ? "选用图片" : "插入正文"}
                  </button>
                ) : (
                  <button
                    disabled={busy || !!f.used.length}
                    onClick={() =>
                      confirm("永久删除这张未引用的图片？") &&
                      run(async () =>
                        setData(
                          await api(
                            { ...params, page: data.page, unused: unused ? 1 : 0 },
                            { action: "deleteMedia", id: f.id }
                          )
                        )
                      )
                    }
                  >
                    删除素材
                  </button>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        !error && <p>加载素材中…</p>
      )}
    </section>
  );
}
const split = (s) =>
  s
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);
const fields = [
  ["title", "项目名称", 100],
  ["slug", "网址标识", 80],
  ["category", "项目分类", 30],
  ["tags", "标签（逗号分隔）", 500],
  ["href", "源码链接", 1500],
  ["demo", "演示链接（可选）", 1500],
  ["summary", "项目简介", 600],
  ["question", "想解决的问题", 1500],
  ["copy", "详细介绍", 1500],
  ["highlights", "功能亮点（每行一条）", 8000],
  ["boundary", "项目说明", 1500],
];
export function Projects({ api, onClose }) {
  const [items, setItems] = useState(),
    [doc, setDoc] = useState(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState("");
  useEffect(() => {
    api({ editor: 1, projects: 1 })
      .then((r) => setItems(r.items))
      .catch((e) => setError(e.message));
  }, [api]);
  function edit(p) {
    setSaved("");
    setError("");
    setDoc({
      ...p,
      group: p.archived ? "archive" : p.featured ? "tools" : "labs",
      tags: p.tags.join("，"),
      highlights: p.highlights.join("\n"),
    });
  }
  async function submit(e) {
    e.preventDefault();
    if (!confirm(doc.hidden ? "保存项目并从前台隐藏？" : "确认将项目更新发布到网站？")) return;
    setBusy(true);
    setError("");
    try {
      const result = await api(
        { editor: 1 },
        {
          ...doc,
          action: "project",
          tags: split(doc.tags),
          highlights: doc.highlights.split("\n"),
          archived: doc.group === "archive",
          featured: doc.group === "tools",
        }
      );
      setItems(result.items);
      setSaved(doc.hidden ? "已保存并隐藏" : "项目已发布");
      setDoc(null);
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="writer">
      <header className="admin-panel writer-head">
        <button
          disabled={busy}
          onClick={() => {
            if (!doc) return onClose();
            if (confirm("返回项目列表并放弃未保存的修改？")) {
              setDoc(null);
              setError("");
            }
          }}
        >
          <ArrowLeft />
          {doc ? "项目列表" : "数据与评论"}
        </button>
        <h1>{doc ? "编辑项目" : "项目管理"}</h1>
        {!doc && (
          <button
            className="button primary"
            onClick={() =>
              edit({ version: 0, create: true, tags: [], highlights: [], category: "学习实验" })
            }
          >
            <Plus />
            新增项目
          </button>
        )}
      </header>
      {saved && <p role="status">{saved}</p>}
      {doc ? (
        <form className="admin-panel" onSubmit={submit}>
          <fieldset disabled={busy}>
            <div className="project-fields">
              {fields.map(([key, label, max], i) => {
                const props = {
                  value: doc[key] || "",
                  maxLength: max,
                  required: ["title", "slug", "href", "category", "summary"].includes(key),
                  onChange: (e) => setDoc({ ...doc, [key]: e.target.value }),
                };
                return (
                  <label key={key}>
                    {label}
                    {props.required ? " *" : ""}
                    {i < 6 ? (
                      <input
                        {...props}
                        type={["href", "demo"].includes(key) ? "url" : "text"}
                        disabled={key === "slug" && !doc.create}
                        placeholder={key === "slug" ? "例如 my-project" : undefined}
                      />
                    ) : (
                      <textarea rows={3} {...props} />
                    )}
                  </label>
                );
              })}
            </div>
            <label>
              展示位置
              <select value={doc.group} onChange={(e) => setDoc({ ...doc, group: e.target.value })}>
                <option value="labs">学习实验</option>
                <option value="tools">实用工具</option>
                <option value="archive">早期项目</option>
              </select>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={!!doc.hidden}
                onChange={(e) => setDoc({ ...doc, hidden: e.target.checked })}
              />
              隐藏项目
            </label>
            <button className="button primary">{doc.hidden ? "保存并隐藏" : "保存并发布"}</button>
          </fieldset>
        </form>
      ) : (
        <section className="admin-panel writer-list">
          {items?.map((p) => (
            <button key={p.slug} onClick={() => edit(p)}>
              <strong>{p.title}</strong>
              <small>
                {p.hidden
                  ? "已隐藏"
                  : p.archived
                    ? "早期项目"
                    : p.featured
                      ? "实用工具"
                      : "学习实验"}
              </small>
              <NotePencil />
            </button>
          ))}
          {!items && !error && "加载项目中…"}
        </section>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
