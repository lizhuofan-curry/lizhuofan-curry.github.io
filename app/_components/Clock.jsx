"use client";
import { useEffect, useState, useRef } from "react";
import { useProfile, usePresence, moods, timeLabel } from "./Presence";
const format = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
export function Clock() {
  const name = useProfile()?.name || "Zhuo";
  const presence = usePresence();
  const [icon, label] = moods[presence?.mode || "idle"];
  const [open, setOpen] = useState(false),
    [time, setTime] = useState("");
  const wrap = useRef(null);
  useEffect(() => {
    if (!open) return;
    const tick = () => setTime(format.format(Date.now()));
    const id = setInterval(tick, 1000);
    function outside(e) {
      if (!wrap.current.contains(e.target)) setOpen(false);
    }
    function dismiss(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", dismiss);
    return () => {
      clearInterval(id);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", dismiss);
    };
  }, [open]);
  function show() {
    setTime(format.format(Date.now()));
    setOpen(true);
  }
  return (
    <div
      ref={wrap}
      className="clock"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") show();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOpen(false);
      }}
      onBlur={() => setOpen(false)}
    >
      <button
        aria-label={presence ? "查看状态和北京时间 · " + label : "查看北京时间"}
        aria-expanded={open}
        onClick={(e) => {
          if (open && e.nativeEvent.pointerType !== "mouse") setOpen(false);
          else show();
        }}
      >
        <span aria-hidden="true">{icon}</span>
      </button>
      {open && (
        <div className="clock-info">
          {presence ? (
            <>
              <strong>
                {name} · {label}
              </strong>
              {presence.message && <span className="personal-message">{presence.message}</span>}
              <small>{timeLabel(presence.updated)} 更新</small>
            </>
          ) : (
            <>
              {" "}
              <strong>{name} 的小屋</strong>
              <span>
                {Number(time.slice(0, 2)) < 6
                  ? "夜深了，早点休息"
                  : Number(time.slice(0, 2)) < 12
                    ? "早上好！"
                    : Number(time.slice(0, 2)) < 18
                      ? "下午好！"
                      : "晚上好！"}
              </span>
            </>
          )}
          <hr />
          北京时间<b>GMT+8 {time}</b>
        </div>
      )}
    </div>
  );
}
