"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUp, ArrowDown, Plus, X, FloppyDisk } from "@phosphor-icons/react";
import "./series-panel.css";
const query = { editor: 1, series: 1 };
function move(items, i, delta) {
  const next = [...items];
  const [item] = next.splice(i, 1);
  next.splice(i + delta, 0, item);
  return next;
}
export default function SeriesPanel({ api, onClose }) {
  const [data, setData] = useState(null),
    [selected, setSelected] = useState(0),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api(query)
      .then((result) => {
        if (active) setData(result);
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
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const series = data?.series || [],
    current = series[selected],
    titles = new Map(data?.articles.map((a) => [a.slug, a.title]));
  function change(next, position = selected) {
    setData({ ...data, series: next });
    setSelected(position);
    setDirty(true);
    setMessage("");
    setError("");
  }
  function update(fields) {
    change(series.map((s) => (s === current ? { ...s, ...fields } : s)));
  }
  function discard() {
    return !dirty || confirm("放弃未保存的专栏调整？");
  }
  async function sync(reload = false) {
    if (reload && !discard()) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api(
        query,
        reload ? undefined : { action: "saveSeries", version: data.version, series }
      );
      setData(result);
      setDirty(false);
      if (reload) setSelected(0);
      setMessage(reload ? "已重新载入" : "专栏已发布");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function add() {
    change(
      [...series, { id: crypto.randomUUID(), title: "", description: "", slugs: [] }],
      series.length
    );
  }
  function remove() {
    if (confirm("移除这个专栏？文章仍会保留，保存后生效。"))
      change(
        series.filter((s) => s !== current),
        Math.max(0, selected - 1)
      );
  }
  const choices = data?.articles.filter((a) => !current?.slugs.includes(a.slug)) || [];
  return (
    <div className="writer series-edit">
      <div className="admin-panel writer-head">
        <button
          disabled={busy}
          onClick={() => {
            if (discard()) onClose();
          }}
        >
          <ArrowLeft />
          文章列表
        </button>
        <h1>专栏管理</h1>
        <button className="button primary" disabled={!dirty || busy} onClick={() => sync()}>
          <FloppyDisk />
          保存并发布
        </button>
      </div>
      <div className="admin-panel">
        <div className="series-bar">
          <span role="status">
            {busy
              ? "正在同步…"
              : message ||
                (dirty
                  ? "有未发布的调整"
                  : data
                    ? "调整专栏与章节顺序，保存后公开。"
                    : "正在载入…")}
          </span>
          <button disabled={busy} onClick={() => sync(true)}>
            重新载入
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {data && (
          <fieldset disabled={busy}>
            <div className="series-bar">
              <select
                aria-label="选择专栏"
                value={selected}
                onChange={(e) => setSelected(Number(e.target.value))}
              >
                {!series.length && <option value={0}>暂无专栏</option>}
                {series.map((s, i) => (
                  <option key={s.id} value={i}>
                    {i + 1}. {s.title || "未命名专栏"}（{s.slugs.length}）
                  </option>
                ))}
              </select>
              <button onClick={add} disabled={series.length >= 40}>
                <Plus />
                新建专栏
              </button>
            </div>
            {current && (
              <>
                <div className="series-bar">
                  <button
                    disabled={!selected}
                    onClick={() => change(move(series, selected, -1), selected - 1)}
                  >
                    专栏前移
                  </button>
                  <button
                    disabled={selected === series.length - 1}
                    onClick={() => change(move(series, selected, 1), selected + 1)}
                  >
                    专栏后移
                  </button>
                  <button onClick={remove}>移除专栏</button>
                </div>
                <label>
                  专栏名称
                  <input
                    maxLength={32}
                    value={current.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                <label>
                  简介
                  <textarea
                    rows={2}
                    maxLength={120}
                    value={current.description}
                    onChange={(e) => update({ description: e.target.value })}
                  />
                </label>
                <label>
                  添加章节
                  <select
                    value=""
                    disabled={!choices.length || current.slugs.length >= 200}
                    onChange={(e) => {
                      if (e.target.value) update({ slugs: [...current.slugs, e.target.value] });
                    }}
                  >
                    <option disabled value="">
                      {choices.length ? "选择已发布文章" : "暂无可添加的文章"}
                    </option>
                    {choices.map((a) => (
                      <option value={a.slug} key={a.slug}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </label>
                <ol>
                  {current.slugs.map((slug, i) => (
                    <li key={slug}>
                      <span>
                        {i + 1}. {titles.get(slug) || "暂不可见 · " + slug}
                      </span>
                      <div>
                        {[-1, 1].map((delta) => (
                          <button
                            aria-label={(delta < 0 ? "上移" : "下移") + "第 " + (i + 1) + " 篇"}
                            key={delta}
                            disabled={!current.slugs[i + delta]}
                            onClick={() => update({ slugs: move(current.slugs, i, delta) })}
                          >
                            {delta < 0 ? <ArrowUp /> : <ArrowDown />}
                          </button>
                        ))}
                        <button
                          aria-label={"移除第 " + (i + 1) + " 篇"}
                          onClick={() => update({ slugs: current.slugs.filter((a) => a !== slug) })}
                        >
                          <X />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </fieldset>
        )}
      </div>
    </div>
  );
}
