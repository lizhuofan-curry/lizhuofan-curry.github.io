"use client";
import { useContext } from "react";
import { LatestMoment } from "./Presence";
import { Footprints, CaretRight, DiceFive } from "@phosphor-icons/react";
import { Navigation } from "./Navigation";
import { Portrait } from "./Portrait";
import { Identity } from "./Identity";
import { Clock } from "./Clock";
import { PaletteToggle, ThemeToggle } from "./ThemeToggle";
import { Search } from "./SiteHeader";
import { Socials, Announcement } from "./Profile";

export function HomeCard() {
  const latest = useContext(LatestMoment);
  return (
    <div className="calling-card">
      <Navigation />
      <Clock />
      <Portrait />
      <a className="latest-moment" href="/moments">
        <Footprints weight="bold" aria-hidden="true" />
        <b>{latest ? "最新动态" : "个人动态"}</b>
        {latest && <span>{latest.body || latest.topic + "相册"}</span>}
        <CaretRight weight="bold" aria-hidden="true" />
      </a>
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
