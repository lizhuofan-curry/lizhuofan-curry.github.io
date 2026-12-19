"use client";
import { useEffect, useRef, useState } from "react";
import { CaretUp } from "@phosphor-icons/react";
export function Contents({ toc }) {
  const [active, setActive] = useState(""),
    progress = useRef(null);
  const navigation = useRef(null);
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
    const panel = nav.parentElement;
    if (panel.scrollHeight > panel.clientHeight) {
      const base = panel.getBoundingClientRect(),
        rect = link.getBoundingClientRect();
      if (rect.top < base.top + 10 || rect.bottom > base.bottom - 10)
        panel.scrollTop += rect.top - base.top - panel.clientHeight * 0.4;
    }
    if (nav.scrollWidth <= nav.clientWidth) return;
    const offset = link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    if (offset < 0 || offset + link.offsetWidth > nav.clientWidth) nav.scrollLeft += offset - 10;
  }, [active]);
  return (
    <>
      {!!toc.length && (
        <aside className="toc-card">
          <strong>目录</strong>
          <nav ref={navigation} aria-label="文章目录">
            {toc.map((item) => (
              <a
                href={"#" + item.id}
                aria-current={active === item.id ? "location" : undefined}
                key={item.id}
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
