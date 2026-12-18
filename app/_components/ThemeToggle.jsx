"use client";
import { MoonStars, Sun, Palette } from "@phosphor-icons/react";
function change(key, value) {
  document.documentElement.dataset[key] = value;
  try {
    localStorage.setItem("zhuo-" + key, value);
  } catch {}
}
export function ThemeToggle() {
  return (
    <button
      type="button"
      className="tool theme"
      aria-label="切换深浅模式"
      onClick={() =>
        change(
          "theme",
          document.documentElement.dataset.theme === "dark" ? "light" : "dark",
        )
      }
    >
      <MoonStars className="day" weight="regular" />
      <Sun className="night" weight="bold" />
      <span className="tip day">深色模式</span>
      <span className="tip night">浅色模式</span>
    </button>
  );
}
const colors = ["sky", "mint", "peach", "lilac"];
export function PaletteToggle() {
  return (
    <button
      className="tool"
      aria-label="切换配色"
      onClick={() => {
        const current = document.documentElement.dataset.palette || "sky";
        change(
          "palette",
          colors[(colors.indexOf(current) + 1) % colors.length],
        );
      }}
    >
      <Palette weight="regular" />
      <span className="tip">换个颜色</span>
    </button>
  );
}
