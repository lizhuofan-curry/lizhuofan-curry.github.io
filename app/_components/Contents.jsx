"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
export function Contents({ toc }) {
  const [active, setActive] = useState(""),
    progress = useRef(null);
  const navigation = useRef(null);
  const disclosure = useRef(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (!open) return;
    const nav = navigation.current;
    const panel = nav.parentElement;
    const mobile = matchMedia("(max-width: 900px)");
    const viewport = window.visualViewport;
    function place() {
      if (!mobile.matches) return;
      const rect = panel.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const bottom = top + (viewport?.height ?? innerHeight);
      const above = rect.top - top - 14;
      const below = bottom - rect.bottom - 14;
      const up = below < Math.min(nav.scrollHeight + 2, 360) && above > below;
      nav.dataset.side = up ? "above" : "below";
      nav.style.setProperty("--available", Math.max(0, Math.floor(up ? above : below)) + "px");
    }
    place();
    if (mobile.matches) {
      const current = nav.querySelector("[aria-current]");
      if (current)
        nav.scrollTop = current.offsetTop - (nav.clientHeight - current.offsetHeight) / 2;
    }
    const size = new ResizeObserver(place);
    size.observe(panel);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    viewport?.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
      viewport?.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (!navigation.current?.parentElement?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    const sections = toc.map((item) => document.getElementById(item.id)).filter(Boolean);
    const article = document.getElementById("article-body");
    let frame;
    function measure() {
      const rect = article.getBoundingClientRect();
      const value = Math.max(0, Math.min(1, (innerHeight - rect.top) / Math.max(1, rect.height)));
      const current = sections
        .filter((h) => h.getBoundingClientRect().top < innerHeight * 0.28)
        .at(-1);
      setActive((value === 1 ? sections.at(-1) : current || sections[0])?.id || "");
      const el = progress.current;
      el.hidden = scrollY < 180;
      el.style.setProperty("--read", value);
      el.querySelector("small").textContent = Math.round(value * 100) + "%";
      el.title = "正文阅读进度 " + Math.round(value * 100) + "%";
    }
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    const size = new ResizeObserver(update);
    size.observe(article);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [toc]);
  useEffect(() => {
    const nav = navigation.current;
    if (!nav) return;
    const link = nav.querySelector("[aria-current]");
    if (!link) return;
    if (matchMedia("(max-width: 900px)").matches) return;
    const panel = nav.parentElement;
    if (panel.scrollHeight > panel.clientHeight) {
      const base = panel.getBoundingClientRect(),
        rect = link.getBoundingClientRect();
      if (rect.top < base.top + 10 || rect.bottom > base.bottom - 10)
        panel.scrollTop += rect.top - base.top - panel.clientHeight * 0.4;
    }
  }, [active]);
  return (
    <>
      {!!toc.length && (
        <aside
          className="toc-card"
          onKeyDown={(e) => {
            if (e.key === "Escape" && open) {
              setOpen(false);
              disclosure.current.focus();
            }
          }}
          onBlur={(e) => {
            if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
          }}
        >
          <button
            type="button"
            className="toc-toggle"
            ref={disclosure}
            aria-expanded={open}
            aria-controls="section-list"
            onClick={() => setOpen((v) => !v)}
          >
            目录<span>{toc.find((item) => item.id === active)?.text || toc[0].text}</span>
            <CaretDown weight="bold" />
          </button>
          <strong>目录</strong>
          <nav id="section-list" ref={navigation} aria-label="文章目录">
            {toc.map((item) => (
              <a
                href={"#" + item.id}
                aria-current={active === item.id ? "location" : undefined}
                key={item.id}
                onClick={() => setOpen(false)}
              >
                {item.text}
              </a>
            ))}
          </nav>
        </aside>
      )}
      <button
        className="to-top"
        ref={progress}
        hidden
        aria-label="回到顶部"
        onClick={() => {
          document.querySelector(".menu [aria-current]")?.focus({ preventScroll: true });
          window.scrollTo({
            top: 0,
            behavior:
              document.documentElement.dataset.motion === "off" ||
              matchMedia("(prefers-reduced-motion:reduce)").matches
                ? "instant"
                : "smooth",
          });
        }}
      >
        <svg viewBox="0 0 52 52" aria-hidden="true">
          <rect x="2" y="2" width="48" height="48" rx="14" pathLength="1" />
        </svg>
        <CaretUp weight="bold" />
        <small aria-hidden="true" />
      </button>
    </>
  );
}
