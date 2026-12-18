"use client";
import { GithubLogo, EnvelopeSimple, DiceFive } from "@phosphor-icons/react";
import { Navigation } from "./Navigation";
import { Portrait } from "./Portrait";
import { Identity } from "./Identity";
import { Clock } from "./Clock";
import { PaletteToggle, ThemeToggle } from "./ThemeToggle";
import { Search } from "./SiteHeader";
import { siteConfig } from "../_data/site";
import { articles } from "../_data/articles";
export function HomeCard() {
  return (
    <div className="calling-card">
      <Navigation />
      <Clock />
      <Portrait />
      <Identity />
      <div className="actions">
        <a
          className="tool"
          href={siteConfig.github}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
        >
          <GithubLogo weight="regular" />
          <span className="tip">GitHub</span>
        </a>
        <a
          className="tool"
          href={"mailto:" + siteConfig.email}
          aria-label="发邮件"
        >
          <EnvelopeSimple weight="regular" />
          <span className="tip">发邮件</span>
        </a>
        <a
          className="tool"
          aria-label="随机读一篇"
          href={"/articles/" + articles[0].slug}
          onClick={(event) => {
            event.currentTarget.href =
              "/articles/" +
              articles[Math.floor(Math.random() * articles.length)].slug;
          }}
        >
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
