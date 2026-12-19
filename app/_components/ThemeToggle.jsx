"use client";
import { useState, useEffect, useRef } from "react";
import { MoonStars, Sun, Palette, X, Check } from "@phosphor-icons/react";
export const palettes = {
  sky: ["晴空", "#6a86cf"],
  mint: ["薄荷", "#4cae9f"],
  peach: ["蜜桃", "#dd8773"],
  lilac: ["丁香", "#9876db"],
};
const system = () => matchMedia("(prefers-color-scheme: dark)");
function apply(key, value) {
  const root = document.documentElement;
  if (key === "theme") {
    root.dataset.scheme = value;
    root.dataset.theme = value === "system" ? (system().matches ? "dark" : "light") : value;
  } else if (key === "hue") root.style.setProperty("--custom-hue", value);
  else if (key === "motion") {
    root.dataset.motion = value;
    window.dispatchEvent(new Event("zhuo-motion"));
  } else root.dataset[key] = value;
  if(key==="palette") root.dataset.chosen="yes";
  try {
    localStorage.setItem("zhuo-" + key, value);
  } catch {}
}
export function SystemTheme() {
  useEffect(() => {
    const query = system();
    function sync() {
      if (document.documentElement.dataset.scheme === "system")
        document.documentElement.dataset.theme = query.matches ? "dark" : "light";
    }
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return null;
}
export function ThemeToggle() {
  return (
    <button
      className="tool theme"
      type="button"
      aria-label="切换深浅模式"
      onClick={() =>
        apply("theme", document.documentElement.dataset.theme === "dark" ? "light" : "dark")
      }
    >
      <MoonStars className="day" />
      <Sun className="night" />
      <span className="tip day">深色模式</span>
      <span className="tip night">浅色模式</span>
    </button>
  );
}
export function PaletteToggle() {
  const dialog = useRef(null);
  const [settings, setSettings] = useState({});
  function open() {
    const root = document.documentElement;
    setSettings({
      theme: root.dataset.scheme,
      palette: root.dataset.palette,
      hue: root.style.getPropertyValue("--custom-hue") || "204",
      motion: root.dataset.motion,
    });
    dialog.current.showModal();
  }
  function change(values) {
    for (const [k, v] of Object.entries(values)) apply(k, v);
    setSettings((prev) => ({ ...prev, ...values }));
  }
  return (
    <>
      <button type="button" className="tool palette" aria-label="外观设置" onClick={open}>
        <Palette />
        <span className="tip">外观设置</span>
      </button>
      <dialog
        className="appearance"
        ref={dialog}
        aria-label="外观设置"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <header>
            <h2>外观设置</h2>
            <button
              className="icon-button"
              aria-label="关闭外观设置"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </header>
          <h3>主题颜色</h3>
          <div className="swatches">
            {Object.entries(palettes).map(([key, [label, color]]) => (
              <button
                key={key}
                aria-pressed={settings.palette === key}
                onClick={() => change({ palette: key })}
              >
                <span style={{ background: color }}>
                  {settings.palette === key && <Check weight="bold" />}
                </span>
                {label}
              </button>
            ))}
          </div>
          <label className="hue">
            <span>自定义色相</span>
            <input
              type="range"
              min="0"
              max="359"
              value={settings.hue || "0"}
              onChange={(e) => change({ palette: "custom", hue: e.target.value })}
            />
            <b>{settings.hue}°</b>
          </label>
          <h3>深浅模式</h3>
          <div className="pref-segment">
            {Object.entries({ light: "浅色", dark: "深色", system: "跟随系统" }).map(
              ([key, name]) => (
                <button
                  key={key}
                  aria-pressed={settings.theme === key}
                  onClick={() => change({ theme: key })}
                >
                  {name}
                </button>
              )
            )}
          </div>
          <label className="motion-check">
            <input
              type="checkbox"
              checked={settings.motion === "off"}
              onChange={(e) => change({ motion: e.target.checked ? "off" : "auto" })}
            />
            关闭动画
          </label>
          <small>自动保存到本机，也会尊重系统的减少动态效果设置。</small>
        </div>
      </dialog>
    </>
  );
}
