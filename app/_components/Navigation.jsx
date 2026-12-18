"use client";
import { usePathname } from "next/navigation";
import { Smiley, PencilLine, Flask, ArrowUUpLeft } from "@phosphor-icons/react";
import { navigation } from "../_data/site";

const icons = { "/": Smiley, "/articles": PencilLine, "/projects": Flask };
export function Navigation() {
  const path = usePathname();
  const parent = path.split("/").length > 2 ? "/" + path.split("/")[1] : "/";
  return (
    <nav className="menu" aria-label="主导航">
      {path !== "/" && (
        <a className="return" href={parent} aria-label="返回上一级">
          <ArrowUUpLeft weight="bold" />
        </a>
      )}
      {navigation.map(({ href, label }) => {
        const Glyph = icons[href];
        const active = path === href || path.startsWith(href + "/");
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
