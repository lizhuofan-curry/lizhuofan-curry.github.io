"use client";
import { useEffect, useState } from "react";
import { Bell, ArrowBendUpLeft } from "@phosphor-icons/react";
import { ReplyBox } from "../_components/ReplyBox";

export function Inbox({ api, data, open, busy }) {
  const [info, setInfo] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true,
      loading = false;
    async function poll() {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const result = await api({ inbox: 1 });
        if (active) {
          setInfo(result);
          setFailed(false);
        }
      } catch {
        if (active) setFailed(true);
      } finally {
        loading = false;
      }
    }
    poll();
    const timer = setInterval(poll, 30000);
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", poll);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [api, data]);
  const fresh = info?.pending && !data.queue.some((item) => item.id === info.latest);
  return (
    <div role="status" className="inbox" aria-live="polite">
      {failed ? (
        <small>评论提醒暂时无法更新，请刷新数据。</small>
      ) : (
        info?.pending > 0 && (
          <button disabled={busy} onClick={open}>
            <Bell weight="fill" />
            {fresh ? "查看待审留言" : "待审核"} · {info.pending} 条 <span>去审核 →</span>
          </button>
        )
      )}
    </div>
  );
}

export function OwnerForm({ item, api, refresh, busy }) {
  const [open, setOpen] = useState(false),
    [sending, setSending] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError("");
    const body = new FormData(e.currentTarget).get("body");
    try {
      await api({ reply: 1 }, { action: "ownerReply", parent: item.id, body });
      setOpen(false);
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  }
  if (!open)
    return (
      <button className="button hide-review" disabled={busy} onClick={() => setOpen(true)}>
        <ArrowBendUpLeft />
        回复
      </button>
    );
  return (
    <form className="owner-form" onSubmit={submit}>
      <ReplyBox owner disabled={busy || sending} />
      {error && <p role="alert">{error}</p>}
      <div>
        <button
          className="button hide-review"
          disabled={sending}
          type="button"
          onClick={() => setOpen(false)}
        >
          取消
        </button>
        <button className="button primary" disabled={sending || busy}>
          {sending ? "发布中…" : "公开回复"}
        </button>
      </div>
    </form>
  );
}
