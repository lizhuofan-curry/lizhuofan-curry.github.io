"use client";
import { useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Smiley, PencilLine, Flask, ArrowUUpLeft } from "@phosphor-icons/react";
import { navigation } from "../_data/site";

const icons = { "/": Smiley, "/articles": PencilLine, "/projects": Flask };
export function Navigation() {
  const nav = useRef(null);
  useEffect(() => {
    const el = nav.current;
    const current = el.querySelector("[aria-current]");
    if (!current) return;
    function place(link) {
      const label = link.querySelector("span");
      const inset = link === current ? 0 : 5;
      el.style.setProperty("--pill-left", label.offsetLeft - inset + "px");
      el.style.setProperty("--pill-width", label.offsetWidth + inset * 2 + "px");
    }
    function focus(e) {
      const link = e.target.closest("a:not(.return)");
      place(link || current);
    }
    function reset() {
      place(current);
    }
    reset();
    const observer = new ResizeObserver(reset);
    observer.observe(el);
    observer.observe(current);
    el.addEventListener("pointerover", focus);
    el.addEventListener("focusin", focus);
    el.addEventListener("focusout", reset);
    el.addEventListener("pointerleave", reset);
    return () => {
      observer.disconnect();
      el.removeEventListener("pointerover", focus);
      el.removeEventListener("pointerleave", reset);
      el.removeEventListener("focusin", focus);
      el.removeEventListener("focusout", reset);
    };
  }, []);
  const path = usePathname();
  const parent = path.split("/").length > 2 ? "/" + path.split("/")[1] : "/";
  return (
    <nav className="menu" ref={nav} aria-label="主导航">
      <i className="nav-pill" aria-hidden="true" />
      {path !== "/" && (
        <a className="return" href={parent} aria-label="返回上一级">
          <ArrowUUpLeft weight="bold" />
        </a>
      )}
      {navigation.map(({ href, label }) => {
        const Glyph = icons[href];
        const active = (["/moments", "/guestbook"].includes(path) && href === "/") || path === href || path.startsWith(href + "/");
        return (
          <a key={href} href={href} aria-current={active ? "page" : undefined}>
            <span>
              <Glyph weight="bold" aria-hidden="true" />
              {label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
