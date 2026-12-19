"use client";
import {
  GithubLogo,
  EnvelopeSimple,
  VideoCamera,
  Globe,
  Link,
  Camera,
  MusicNotes,
  ChatsCircle,
  Bell,
} from "@phosphor-icons/react";
import { useProfile } from "./Presence";
import { siteConfig } from "../_data/site";

export const defaults = {
  name: siteConfig.name,
  signature: "学软件工程，写代码，也写笔记。",
  bio: "软件工程学生，喜欢捣鼓 AI 和小工具。",
  palette: "sky",
  notice: "",
  greeting: "",
  season: "none",
  until: "",
  links: [
    { icon: "github", label: "GitHub", url: siteConfig.github },
    { icon: "mail", label: "发邮件", url: "mailto:" + siteConfig.email },
  ],
};
export const icons = {
  github: ["GitHub", GithubLogo],
  mail: ["邮箱", EnvelopeSimple],
  globe: ["网站", Globe],
  video: ["视频", VideoCamera],
  camera: ["照片", Camera],
  music: ["音乐", MusicNotes],
  chat: ["社区", ChatsCircle],
  link: ["链接", Link],
};
export function Socials({ preview = false }) {
  const { links } = useProfile() || defaults;
  return links.map(({ icon, label, url }, i) => {
    const Symbol = icons[icon][1];
    const content = (
      <>
        <Symbol />
        <span className="tip">{label}</span>
      </>
    );
    return preview ? (
      <span key={i} className="tool" title={label}>
        {content}
      </span>
    ) : (
      <a
        className="tool"
        key={i}
        href={url}
        target={url.startsWith("https:") ? "_blank" : undefined}
        rel="noreferrer"
        aria-label={label}
      >
        {content}
      </a>
    );
  });
}
export function Announcement({ fallback }) {
  const text = useProfile()?.notice;
  if (fallback) return <span className="profile-note">{text || fallback}</span>;
  return text ? (
    <div className="profile-banner">
      <Bell weight="bold" aria-hidden="true" />
      <span>{text}</span>
    </div>
  ) : null;
}
