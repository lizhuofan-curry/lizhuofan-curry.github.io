"use client";
import { useEffect, useRef, useState } from "react";
import {
  TextAa,
  Minus,
  Plus,
  X,
  CaretLeft,
  CaretRight,
  BookmarkSimple,
} from "@phosphor-icons/react";

function useCopy() {
  useEffect(() => {
    const clean = [];
    for (const pre of document.querySelectorAll("#article-body pre")) {
      const code = pre.querySelector("code");
      if (!code) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "copy-snippet";
      button.textContent = "复制代码";
      let timer;
      button.onclick = async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          button.textContent = "已复制";
        } catch {
          const range = document.createRange();
          range.selectNodeContents(code);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          button.textContent = "已选中，请手动复制";
        }
        clearTimeout(timer);
        timer = setTimeout(() => (button.textContent = "复制代码"), 2200);
      };
      pre.prepend(button);
      clean.push(() => {
        clearTimeout(timer);
        button.remove();
      });
    }
    return () => clean.forEach((fn) => fn());
  }, []);
}

function Gallery() {
  const dialog = useRef(null),
    stage = useRef(null),
    touch = useRef(null);
  const [images, setImages] = useState([]),
    [index, setIndex] = useState(0),
    [zoom, setZoom] = useState(1);
  const current = images[index];
  useEffect(() => {
    const imgs = [...document.querySelectorAll(".reading-card .note-cover,#article-body img")];
    const listeners = imgs.map((img, i) => {
      const attrs = ["tabindex", "role", "aria-label"].map((key) => [key, img.getAttribute(key)]);
      const open = (e) => {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        setImages(imgs.map((el) => ({ src: el.currentSrc || el.src, alt: el.alt })));
        setIndex(i);
        setZoom(1);
        dialog.current.showModal();
      };
      if (!img.closest("a")) {
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", "放大查看 " + (img.alt || "文章封面"));
        img.addEventListener("keydown", open);
      }
      img.addEventListener("click", open);
      return () => {
        img.removeEventListener("keydown", open);
        img.removeEventListener("click", open);
        for (const [k, v] of attrs)
          if (v === null) img.removeAttribute(k);
          else img.setAttribute(k, v);
      };
    });
    return () => listeners.forEach((fn) => fn());
  }, []);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [zoom, index]);
  function move(delta) {
    if (images.length > 1) {
      setIndex((n) => (n + delta + images.length) % images.length);
      setZoom(1);
    }
  }
  function setScale(delta) {
    setZoom((n) => Math.max(1, Math.min(4, n + delta)));
  }
  return (
    <dialog
      className="gallery"
      aria-label="图片查看器"
      ref={dialog}
      onClose={() => setImages([])}
      onKeyDown={(e) => {
        switch (e.key) {
          case "ArrowLeft":
            move(-1);
            break;
          case "ArrowRight":
            move(1);
            break;
          case "+":
          case "=":
            setScale(0.5);
            break;
          case "-":
            setScale(-0.5);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <div className="gallery-bar">
        <span aria-live="polite">
          {index + 1} / {images.length}
        </span>
        <button aria-label="缩小" onClick={() => setScale(-0.5)} disabled={zoom === 1}>
          <Minus />
        </button>
        <button onClick={() => setZoom(1)} aria-label="重置缩放">
          {zoom * 100}%
        </button>
        <button aria-label="放大" onClick={() => setScale(0.5)} disabled={zoom === 4}>
          <Plus />
        </button>
        <button aria-label="关闭图片" onClick={() => dialog.current.close()}>
          <X />
        </button>
      </div>
      <div
        className="gallery-stage"
        ref={stage}
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchEnd={(e) => {
          if (!touch.current || zoom !== 1) return;
          const dx = e.changedTouches[0].clientX - touch.current.clientX,
            dy = e.changedTouches[0].clientY - touch.current.clientY;
          touch.current = null;
          if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
        }}
      >
        {current && (
          // Keep the original URL, including public media and external Markdown sources.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={current.src}
            src={current.src}
            alt={current.alt}
            draggable={false}
            style={{
              width: zoom * 100 + "%",
              height: zoom * 100 + "%",
              cursor: zoom > 1 ? "zoom-out" : "zoom-in",
            }}
            onClick={() => setZoom(zoom === 1 ? 2 : 1)}
          />
        )}
      </div>
      <div className="gallery-bar">
        <button aria-label="上一张" onClick={() => move(-1)} disabled={images.length < 2}>
          <CaretLeft />
        </button>
        <span>{current?.alt || "文章图片"}</span>
        <button aria-label="下一张" onClick={() => move(1)} disabled={images.length < 2}>
          <CaretRight />
        </button>
      </div>
    </dialog>
  );
}
function Resume({ slug }) {
  const key = "zhuo-position:" + slug;
  const [mark, setMark] = useState(null);
  useEffect(() => {
    const article = document.getElementById("article-body");
    let timer;
    function prepare() {
      if (location.hash || scrollY > 150) return;
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved?.percent > 0 && saved.percent < 100 && Number.isInteger(saved.index))
          setMark(saved);
      } catch {}
    }
    prepare();
    function store() {
      const rect = article.getBoundingClientRect(),
        line = innerHeight * 0.22;
      if (rect.top >= line) return;
      try {
        if (rect.bottom <= innerHeight * 0.88) {
          localStorage.removeItem(key);
          setMark(null);
          return;
        }
        const blocks = Array.from(article.children);
        const index = blocks.findLastIndex((b) => b.getBoundingClientRect().top <= line);
        if (index < 0) return;
        const block = blocks[index].getBoundingClientRect();
        const percent = Math.round((100 * (line - rect.top)) / rect.height);
        const offset = (line - block.top) / Math.max(1, block.height);
        localStorage.setItem(key, JSON.stringify({ index, offset, percent }));
        setMark(null);
      } catch {}
    }
    function scroll() {
      clearTimeout(timer);
      timer = setTimeout(store, 230);
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pagehide", store);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pagehide", store);
    };
  }, [key]);
  if (!mark) return null;
  return (
    <span className="resume-note">
      <button
        onClick={() => {
          setMark(null);
          requestAnimationFrame(() => {
            const article = document.getElementById("article-body"),
              block = article.children[mark.index]?.getBoundingClientRect();
            const top = block
              ? block.top + block.height * mark.offset
              : article.getBoundingClientRect().top + (article.offsetHeight * mark.percent) / 100;
            window.scrollBy({ top: top - innerHeight * 0.22, behavior: "instant" });
          });
        }}
      >
        <BookmarkSimple />
        继续阅读 · {mark.percent}%
      </button>
      <button
        aria-label="清除阅读位置"
        onClick={() => {
          try {
            localStorage.removeItem(key);
          } catch {}
          setMark(null);
        }}
      >
        <X />
      </button>
    </span>
  );
}
export function Reader({ slug }) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(16),
    [spacing, setSpacing] = useState(1.95);
  useCopy();
  function change(s, l) {
    setSize(s);
    setSpacing(l);
    const root = document.documentElement;
    root.style.setProperty("--reader-size", s + "px");
    root.style.setProperty("--reader-line", l);
    try {
      localStorage.setItem("zhuo-size", s);
      localStorage.setItem("zhuo-spacing", l);
    } catch {}
  }
  return (
    <div className="reader-tools">
      <button
        aria-expanded={open}
        onClick={() => {
          const style = document.documentElement.style;
          setSize(parseFloat(style.getPropertyValue("--reader-size")) || 16);
          setSpacing(parseFloat(style.getPropertyValue("--reader-line")) || 1.95);
          setOpen(!open);
        }}
      >
        <TextAa />
        阅读设置
      </button>
      <Resume slug={slug} />
      {open && (
        <div className="type-settings">
          <label>
            字号 · {size}px
            <input
              type="range"
              min="14"
              max="24"
              value={size}
              onChange={(e) => change(Number(e.target.value), spacing)}
            />
          </label>
          <label>
            行距 · {spacing}
            <input
              type="range"
              min="1.5"
              max="2.5"
              step=".05"
              value={spacing}
              onChange={(e) => change(size, Number(e.target.value))}
            />
          </label>
          <button onClick={() => change(16, 1.95)}>恢复默认</button>
        </div>
      )}
      <Gallery />
    </div>
  );
}
