"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Portrait } from "./Portrait";
import { Identity } from "./Identity";
import { Navigation } from "./Navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { ThemeToggle } from "./ThemeToggle";
import { Icon } from "./Icon";

export function Search() {
  const dialogRef = useRef(null),
    inputRef = useRef(null),
    triggerRef = useRef(null),
    previousFocus = useRef(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [index, setIndex] = useState([]);
  const normalized = query.trim().toLocaleLowerCase();
  const results = normalized
    ? index.filter((item) =>
        [item.title, item.description, ...item.tags, ...item.keywords]
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalized)
      )
    : index.filter((item) => !item.archived);
  function open() {
    previousFocus.current =
      document.activeElement === document.body ? triggerRef.current : document.activeElement;
    dialogRef.current?.showModal();
    setStatus("正在读取公开目录…");
    setIndex([]);
    fetch("/api/search?index=1", { cache: "no-store" })
      .then((res) => res.json())
      .then((result) => {
        if (!Array.isArray(result.items)) throw Error();
        setIndex(result.items);
        setStatus("");
      })
      .catch(() => setStatus("目录暂时不可用，请稍后重新打开搜索。"));
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
  }
  function close() {
    dialogRef.current?.close();
  }
  function closed() {
    setQuery("");
    document.body.style.overflow = "";
    (previousFocus.current instanceof HTMLElement
      ? previousFocus.current
      : triggerRef.current
    )?.focus();
  }
  useEffect(() => {
    const shortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) close();
        else open();
      }
    };
    document.addEventListener("keydown", shortcut);
    return () => {
      document.removeEventListener("keydown", shortcut);
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <>
      <button
        ref={triggerRef}
        className="tool"
        type="button"
        onClick={open}
        aria-label="搜索文章与项目"
        aria-haspopup="dialog"
      >
        <MagnifyingGlass weight="bold" />
        <span className="tip">搜索 ⌘K</span>
      </button>
      <dialog
        ref={dialogRef}
        className="search-dialog"
        aria-labelledby="search-heading"
        onClose={closed}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="search-inner">
          <div className="dialog-heading">
            <h2 id="search-heading">搜索文章与项目</h2>
            <button className="icon-button" aria-label="关闭搜索" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <label className="search-field">
            <Icon name="search" />
            <span className="sr-only">关键词</span>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入关键词…"
              autoComplete="off"
            />
          </label>
          <p className="search-hint" aria-live="polite">
            {status || (normalized ? `找到 ${results.length} 项内容` : "推荐内容")}
          </p>
          <div className="search-results">
            {results.map((item) => (
              <a href={item.href} key={item.href}>
                <span className="small-label">{item.type}</span>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </a>
            ))}
            {!status && !results.length && (
              <div className="empty-state">
                <Icon name="search" size={30} />
                <h3>暂时没有找到</h3>
                <p>试试更短的关键词，或者重新看看全部内容。</p>
                <button
                  className="button secondary"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                >
                  清除关键词
                </button>
              </div>
            )}
          </div>
          <div className="search-bottom">
            搜索本站公开内容{" "}
            <span>
              <kbd>Esc</kbd> 关闭
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/admin") return null;
  return (
    <header
      className={
        "site-header shell " +
        (pathname === "/articles" || ["/moments", "/guestbook"].includes(pathname)
          ? "writer"
          : pathname === "/projects"
            ? "shelf-head"
            : pathname.startsWith("/articles/")
              ? "reader-head writer"
              : "")
      }
    >
      <div className="mast">
        <Navigation />
        {(pathname === "/articles" ||
          ["/moments", "/guestbook"].includes(pathname) ||
          pathname.startsWith("/articles/")) && (
          <div className="byline">
            <Portrait />
            <Identity compact />
          </div>
        )}
      </div>
      <div className="actions">
        <Search />
        <ThemeToggle />
      </div>
    </header>
  );
}
