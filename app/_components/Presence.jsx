"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { siteRequest } from "../../lib/site-request";

export const moods = {
  idle: ["🎧", "不显示状态"],
  code: ["💻", "写代码"],
  learn: ["📚", "学习中"],
  music: ["🎧", "听音乐"],
  basket: ["🏀", "打篮球"],
  sleep: ["🌙", "休息中"],
  break: ["☕", "摸鱼中"],
};
export const timeLabel = (stamp) =>
  new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(stamp);
export const LatestMoment = createContext(null);
export const Profile = createContext(null);
export const useProfile = () => useContext(Profile);
const Status = createContext(null);
export const usePresence = () => useContext(Status);
export function Presence({ children }) {
  const path = usePathname();
  const [latest, setLatest] = useState(null);
  const [profile, setProfile] = useState(null);
  const [value, setValue] = useState(null);
  useEffect(() => {
    if (
      path !== "/" &&
      path !== "/moments" &&
      !path.startsWith("/articles") &&
      !path.startsWith("/projects")
    )
      return;
    let alive = true,
      busy = false,
      expiry,
      festival;
    async function refresh(initial = false) {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const slug = path.split("/")[2];
        const standalone = "/api/community?presence=1";
        const url =
          initial === true && path.startsWith("/articles")
            ? "/api/community" + (slug ? "?slug=" + encodeURIComponent(slug) : "")
            : standalone;
        let data = await siteRequest(url);
        if (url !== standalone && !Object.hasOwn(data, "presence"))
          data = await siteRequest(standalone);
        const p = data.presence;
        if (!alive) return;
        const settings = data.profile || null;
        setProfile(settings);
        if (path === "/") setLatest(data.latest || null);
        clearTimeout(festival);
        if (settings?.until) {
          const left = Date.parse(settings.until + "T00:00:00+08:00") + 86400000 - Date.now();
          if (left < 2147483647)
            festival = setTimeout(
              () =>
                setProfile((prev) => prev && { ...prev, season: "none", greeting: "", until: "" }),
              Math.max(left, 0)
            );
        }
        const palette = settings?.palette || "sky";
        try {
          const chosen = localStorage.getItem("zhuo-palette");
          localStorage.setItem("zhuo-default", palette);
          if (!chosen) document.documentElement.dataset.palette = palette;
        } catch {
          if (!document.documentElement.dataset.chosen)
            document.documentElement.dataset.palette = palette;
        }
        clearTimeout(expiry);
        const remaining = p?.expires ? p.expires - Date.now() : Infinity;
        setValue(p && Object.hasOwn(moods, p.mode) && remaining > 0 ? p : null);
        if (remaining > 0 && Number.isFinite(remaining))
          expiry = setTimeout(() => setValue(null), remaining);
      } catch {
        /* Keep the previous status only until its local expiry. */
      } finally {
        busy = false;
      }
    }
    refresh(true);
    const polling = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    const restore = (e) => {
      if (e.persisted) refresh();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      alive = false;
      clearTimeout(festival);
      clearInterval(polling);
      clearTimeout(expiry);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", restore);
    };
  }, [path]);
  return (
    <Profile.Provider value={profile}>
      <LatestMoment.Provider value={latest}>
        <Status.Provider value={value}>{children}</Status.Provider>
      </LatestMoment.Provider>
    </Profile.Provider>
  );
}
