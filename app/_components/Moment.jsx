"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import "./moment.css";

export const topics = ["日常", "学习", "篮球", "项目", "旅行"];
export const feelings = { 开心: "😊", 专注: "🎧", 期待: "✨", 放松: "🌿", 疲惫: "😴", 感慨: "💭" };
export function beijing(stamp) {
  return new Date(stamp + 28800000).toISOString();
}
export function photoSrc(id, admin = false) {
  return "/api/" + (admin ? "admin" : "community") + "?image=" + id;
}
function Photos({ images, admin }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(null);
  const step = (by) => setIndex((i) => (i + by + images.length) % images.length);
  return (
    <>
      <div className="moment-photos" data-count={images.length}>
        {images.map((id, i) => (
          <button
            key={id}
            type="button"
            aria-label={`查看配图 ${i + 1}`}
            onClick={() => {
              setIndex(i);
              dialog.current.showModal();
            }}
          >
            <Image unoptimized src={photoSrc(id, admin)} alt="" width={640} height={480} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="moment-lightbox"
        aria-label="动态图片"
        onClose={() => setIndex(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
      >
        <button
          type="button"
          className="photo-close"
          aria-label="关闭图片"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        {index !== null && images[index] && (
          <Image
            unoptimized
            width={1600}
            height={1200}
            src={photoSrc(images[index], admin)}
            alt={`动态配图 ${index + 1}`}
          />
        )}
        {images.length > 1 && (
          <div>
            <button type="button" aria-label="上一张" onClick={() => step(-1)}>
              <CaretLeft />
            </button>
            <span aria-live="polite">
              {index + 1} / {images.length}
            </span>
            <button type="button" aria-label="下一张" onClick={() => step(1)}>
              <CaretRight />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}

export function Moment({ item, admin = false, children }) {
  const date = beijing(item.created);
  return (
    <article className="moment-entry">
      <header>
        <time dateTime={new Date(item.created).toISOString()}>
          {admin ? date.slice(0, 10) : date.slice(8, 10) + " 日"}　{date.slice(11, 16)}
        </time>
        <span className="moment-topic">{item.topic}</span>
        {item.mood && (
          <span>
            {feelings[item.mood]} {item.mood}
          </span>
        )}
        {!!item.hidden && <strong>已隐藏</strong>}
      </header>
      {item.body && <p>{item.body}</p>}
      {!!item.images.length && <Photos images={item.images} admin={admin} />}
      {children}
    </article>
  );
}

export function useMoments(read) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(false);
  const pending = useRef(0);
  const load = useCallback(
    async (before) => {
      const n = ++pending.current;
      setLoading(true);
      setError("");
      try {
        const result = await read(before);
        if (!Array.isArray(result.items)) throw Error("动态暂时不可用。");
        if (n === pending.current)
          setData((prev) =>
            before && prev ? { ...result, items: [...prev.items, ...result.items] } : result
          );
      } catch (e) {
        if (n === pending.current) setError(e.status ? e.message : "读取动态失败，请重试。");
      } finally {
        if (n === pending.current) setLoading(false);
      }
    },
    [read]
  );
  useEffect(() => {
    function refresh() {
      load();
    }
    function restore(e) {
      if (e.persisted) refresh();
    }
    refresh();
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pageshow", restore);
    };
  }, [load]);
  return { data, error, loading, load };
}
