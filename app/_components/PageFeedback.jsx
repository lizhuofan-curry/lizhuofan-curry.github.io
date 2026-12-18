"use client";
import { useEffect, useRef } from "react";
export function PageFeedback() {
  const feedback = useRef(null);
  useEffect(() => {
    let delay, expiry;
    const el = feedback.current;
    function reset() {
      clearTimeout(delay);
      clearTimeout(expiry);
      el.hidden = true;
    }
    function navigate(e) {
      const a = e.target.closest?.("a[href]");
      if (
        !a ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        a.target ||
        a.download ||
        a.origin !== location.origin ||
        a.pathname === location.pathname
      )
        return;
      reset();
      delay = setTimeout(() => {
        el.hidden = false;
      }, 185);
      expiry = setTimeout(reset, 8000);
    }
    function escape(e) {
      if (e.key === "Escape") reset();
    }
    document.addEventListener("click", navigate);
    window.addEventListener("keydown", escape);
    window.addEventListener("pageswap", reset);
    window.addEventListener("pageshow", reset);
    window.addEventListener("pagehide", reset);
    return () => {
      reset();
      document.removeEventListener("click", navigate);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("pageswap", reset);
      window.removeEventListener("pageshow", reset);
      window.removeEventListener("pagehide", reset);
    };
  }, []);
  return (
    <div hidden ref={feedback} className="pending" role="status">
      <span className="sr-only">页面加载中</span>
      <span className="orbit">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
