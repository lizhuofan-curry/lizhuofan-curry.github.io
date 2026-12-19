"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowSquareOut, Images, UploadSimple, X } from "@phosphor-icons/react";
import { Moment, useMoments, topics, feelings, photoSrc } from "../_components/Moment";
import { Media } from "./Studio";
import { compress } from "./image";
import "./moments.css";

const empty = { body: "", images: [], topic: topics[0], mood: "" };
export default function MomentsPanel({ api, onClose }) {
  const read = useCallback(
    (before) => api(before ? { moments: 1, before } : { moments: 1 }),
    [api]
  );
  const { data, error, loading, load } = useMoments(read);
  const [draft, set] = useState(empty),
    [picker, pick] = useState(false),
    [preview, show] = useState(false);
  const [busy, lock] = useState(false),
    [notice, tell] = useState(""),
    [problem, warn] = useState("");
  const file = useRef(null),
    editor = useRef(null);
  const dirty = draft !== empty;
  const ready = !!draft.body.trim() || draft.images.length > 0;
  useEffect(() => {
    if (!dirty && !busy) return;
    function stop(e) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", stop);
    return () => window.removeEventListener("beforeunload", stop);
  }, [dirty, busy]);
  function discard() {
    return !dirty || confirm("放弃当前未保存的内容？");
  }
  function edit(item) {
    if (!discard()) return;
    set(item);
    show(false);
    warn("");
    tell("");
    editor.current.focus();
  }
  function add(url) {
    const id = new URL(url, location.origin).searchParams.get("image");
    if (!id) throw Error("图片地址无效");
    set((d) => (d.images.includes(id) ? d : { ...d, images: [...d.images, id] }));
  }
  async function run(task) {
    if (busy) return;
    lock(true);
    warn("");
    tell("");
    try {
      await task();
    } catch (e) {
      warn(e.message || "操作失败，请刷新再试。");
    } finally {
      lock(false);
    }
  }
  function upload(files) {
    run(async () => {
      if (files.length + draft.images.length > 9) throw Error("每条动态最多添加 9 张图片。");
      for (const f of files) {
        const { url } = await api({ editor: 1 }, { action: "upload", data: await compress(f) });
        add(url);
      }
    });
  }
  function save(action, item) {
    if (action === "remove" && !confirm("永久删除这条动态？删除后无法恢复。图片仍保留在素材库。"))
      return;
    run(async () => {
      const editing = action === "create" || action === "edit";
      await api(
        { moments: 1 },
        { action, ...(editing ? item : { id: item.id, version: item.version }) }
      );
      if (editing) {
        set(empty);
        show(false);
      }
      tell(
        {
          create: "已发布",
          edit: item.hidden ? "已保存，仍为隐藏状态" : "已更新",
          hide: "已隐藏",
          restore: "已恢复公开",
          remove: "已删除",
        }[action]
      );
      await load();
    });
  }
  if (picker)
    return (
      <div className="writer">
        <Media
          mode="moment"
          api={api}
          onClose={() => pick(false)}
          onPick={(url) => {
            add(url);
            pick(false);
          }}
        />
      </div>
    );
  const full = draft.images.length >= 9;
  return (
    <div className="writer moment-admin">
      <div className="admin-panel writer-head">
        <button disabled={busy} onClick={() => discard() && onClose()}>
          <ArrowLeft />
          数据与评论
        </button>
        <h1>动态管理</h1>
        <a href="/moments" target="_blank" rel="noopener">
          查看动态 <ArrowSquareOut />
        </a>
      </div>
      <section className="admin-panel">
        <fieldset disabled={busy}>
          <h2>{draft.id ? "编辑动态" : "写动态"}</h2>
          <textarea
            ref={editor}
            aria-label="动态内容"
            rows="4"
            maxLength={500}
            placeholder="今天有什么想记下来的？"
            value={draft.body}
            onChange={(e) => set({ ...draft, body: e.target.value })}
          />
          <div className="moment-tools">
            <label>
              分类
              <select
                value={draft.topic}
                onChange={(e) => set({ ...draft, topic: e.target.value })}
              >
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              心情
              <select value={draft.mood} onChange={(e) => set({ ...draft, mood: e.target.value })}>
                <option value="">不设置</option>
                {Object.entries(feelings).map(([t, v]) => (
                  <option key={t} value={t}>
                    {v} {t}
                  </option>
                ))}
              </select>
            </label>
            <small>{draft.body.length} / 500</small>
          </div>
          {!!draft.images.length && (
            <div className="moment-thumbs">
              {draft.images.map((id, i) => (
                <button
                  key={id}
                  aria-label={"移除图片 " + (i + 1)}
                  onClick={() => set({ ...draft, images: draft.images.filter((v) => v !== id) })}
                >
                  <Image unoptimized src={photoSrc(id, true)} width={76} height={76} alt="" />
                  <X />
                </button>
              ))}
            </div>
          )}
          <div className="moment-tools">
            <input
              hidden
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              ref={file}
              onChange={(e) => {
                upload([...e.target.files]);
                e.target.value = "";
              }}
            />
            <button disabled={full} onClick={() => file.current.click()}>
              <UploadSimple />
              上传图片
            </button>
            <button disabled={full} onClick={() => pick(true)}>
              <Images />
              素材库
            </button>
            <small>{draft.images.length} / 9 张</small>
          </div>
          {preview && ready && (
            <Moment item={{ ...draft, created: draft.created || preview }} admin />
          )}
          <div className="moment-tools">
            {dirty && <button onClick={() => edit(empty)}>取消</button>}
            <button disabled={!ready} onClick={() => show(preview ? false : Date.now())}>
              {preview ? "收起预览" : "预览"}
            </button>
            <button
              className="primary"
              disabled={!ready}
              onClick={() => save(draft.id ? "edit" : "create", draft)}
            >
              {draft.id ? (draft.hidden ? "保存并保持隐藏" : "保存修改") : "发布动态"}
            </button>
          </div>
        </fieldset>
      </section>
      {(notice || busy || problem || error) && (
        <div className="admin-panel moment-alert" role="status">
          {busy ? "正在处理…" : problem || error || notice}
          {error && <button onClick={() => load()}>重新加载</button>}
        </div>
      )}
      <section className="admin-panel">
        <h2>我的动态</h2>
        {data?.items.length === 0 && <p>还没有动态。</p>}
        {data?.items.map((row) => (
          <Moment key={row.id} item={row} admin>
            <div className="moment-tools">
              <button disabled={busy} onClick={() => edit(row)}>
                编辑
              </button>
              <button
                disabled={busy || draft.id === row.id}
                onClick={() => save(row.hidden ? "restore" : "hide", row)}
              >
                {row.hidden ? "恢复公开" : "隐藏"}
              </button>
              {!!row.hidden && (
                <button
                  className="remove"
                  disabled={busy || draft.id === row.id}
                  onClick={() => save("remove", row)}
                >
                  永久删除
                </button>
              )}
            </div>
          </Moment>
        ))}
        {loading ? (
          <p>正在读取动态…</p>
        ) : (
          data?.next && (
            <button disabled={busy} onClick={() => load(data.next)}>
              加载更多
            </button>
          )
        )}
      </section>
    </div>
  );
}
