"use client";
import { DiceFive } from "@phosphor-icons/react";
import { Navigation } from "./Navigation";
import { Portrait } from "./Portrait";
import { Identity } from "./Identity";
import { Clock } from "./Clock";
import { PaletteToggle, ThemeToggle } from "./ThemeToggle";
import { Search } from "./SiteHeader";
import { Socials, Announcement } from "./Profile";

export function HomeCard() {
  return (
    <div className="calling-card">
      <Navigation />
      <Clock />
      <Portrait />
      <Identity />
      <Announcement />
      <div className="actions">
        <Socials />
        <a className="tool" aria-label="随机读一篇" href="/random">
          <DiceFive weight="regular" />
          <span className="tip">随机读一篇</span>
        </a>
        <Search />
        <PaletteToggle />
        <ThemeToggle />
      </div>
    </div>
  );
}
