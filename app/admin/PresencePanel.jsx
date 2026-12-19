"use client";
import { useState, useEffect } from "react";
import { ArrowLeft, Check } from "@phosphor-icons/react";
import { moods, timeLabel } from "../_components/Presence";
import { Portrait } from "../_components/Portrait";
export default function PresencePanel({ api, onClose }) {
  const [mode, setMode] = useState("idle"),
    [message, setMessage] = useState(""),
    [minutes, setMinutes] = useState(120),
    [state, setState] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState("");
  useEffect(() => {
    let active = true;
    api({ presence: 1 })
      .then((data) => {
        if (!active) return;
        setState(data);
        setMode(data.presence?.mode || "idle");
        setMessage(data.presence?.message || "");
        if (data.presence && !data.presence.expires) setMinutes(0);
      })
      .catch((e) => setError(e.message));
    return () => {
      active = false;
    };
  }, [api]);
  useEffect(() => {
    if (!state?.presence?.expires) return;
    const timer = setTimeout(
      () => {
        setState((prev) => ({ ...prev, presence: null }));
        setSaved("状态已到期，首页已恢复默认形象。");
      },
      Math.max(0, state.presence.expires - Date.now())
    );
    return () => clearTimeout(timer);
  }, [state]);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved("");
    try {
      const result = await api(
        { presence: 1 },
        { action: "presence", mode, message, minutes, version: state.version }
      );
      setState(result);
      if (!result.presence) setMessage("");
      setSaved(result.presence ? "已公开，已打开的页面会在一分钟内同步。" : "状态已清除。");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const live = state?.presence;
  return (
    <div className="writer">
      <header className="admin-panel writer-head">
        <button disabled={busy} onClick={onClose}>
          <ArrowLeft />
          数据与评论
        </button>
        <h1>我的状态</h1>
        <a href="/" target="_blank" rel="noreferrer">
          查看首页 ↗
        </a>
      </header>
      <div className="admin-panel mood-panel">
        <div className="mood-sample">
          <Portrait mode={mode} />
          <strong>{mode === "idle" ? "默认形象" : moods[mode][1]}</strong>
          {mode !== "idle" && <p>{message}</p>}
          <small>形象预览</small>
        </div>
        <form onSubmit={submit}>
          <fieldset disabled={!state || busy} onChange={() => setSaved("")}>
            <legend>选择公开状态</legend>
            <div className="mood-options">
              {Object.entries(moods).map(([key, [icon, label]]) => (
                <button
                  type="button"
                  aria-pressed={key === mode}
                  key={key}
                  onClick={() => {
                    setMode(key);
                    setSaved("");
                  }}
                >
                  <span aria-hidden="true">{icon}</span>
                  {label}
                </button>
              ))}
            </div>
            {mode !== "idle" && (
              <>
                <label>
                  状态文字
                  <input
                    placeholder="选填，最多 60 个字符"
                    maxLength={60}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </label>
                <label>
                  自动到期
                  <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
                    {[30, 60, 120, 240, 480, 1440, 0].map((n) => (
                      <option key={n} value={n}>
                        {n === 0 ? "手动清除" : n < 60 ? n + " 分钟" : n / 60 + " 小时"}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <small>
              {live
                ? "当前公开 · " +
                  moods[live.mode][1] +
                  " · " +
                  timeLabel(live.updated) +
                  " 更新" +
                  (live.expires ? " · " + timeLabel(live.expires) + " 到期" : " · 手动清除") +
                  "（北京时间）"
                : state
                  ? "当前没有公开状态"
                  : "正在读取…"}
            </small>
            <button className="button primary">
              <Check />
              {busy ? "保存中…" : mode === "idle" ? "清除状态" : "发布状态"}
            </button>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          {saved && <p role="status">{saved}</p>}
        </form>
      </div>
    </div>
  );
}
