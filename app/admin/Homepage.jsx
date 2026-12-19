"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Trash,
  Plus,
  Check,
  IdentificationCard,
  Link,
  Sparkle,
  DiceFive,
  MagnifyingGlass,
  Palette,
  MoonStars,
} from "@phosphor-icons/react";
import { Profile } from "../_components/Presence";
import { Announcement, Socials, icons, defaults } from "../_components/Profile";
import { Portrait } from "../_components/Portrait";
import { Identity } from "../_components/Identity";
import { palettes } from "../_components/ThemeToggle";
import "./homepage.css";

const themes = { sky: 224, mint: 168, peach: 11, lilac: 260 };
const seasons = {
  none: "无装饰",
  spring: "新春灯笼",
  moon: "中秋月牙",
  winter: "冬日雪花",
  birthday: "生日礼帽",
};
const sections = [
  ["个人名片", IdentificationCard],
  ["社交链接", Link],
  ["外观和彩蛋", Sparkle],
];
function Preview({ draft }) {
  return (
    <Profile.Provider value={draft}>
      <aside
        className="profile-sample"
        style={{ "--h": themes[draft.palette], "--button": palettes[draft.palette][1] }}
      >
        <div className="calling-card">
          <div className="sample-menu" aria-hidden="true">
            <b>我</b>文章　小项目们
          </div>
          <Portrait key={draft.greeting} />
          <Identity preview />
          <Announcement />
          <div className="actions" aria-hidden="true">
            <Socials preview />
            {[DiceFive, MagnifyingGlass, Palette, MoonStars].map((Glyph, i) => (
              <span key={i} className="tool">
                <Glyph />
              </span>
            ))}
          </div>
        </div>
        <small>名片预览 · 点击头像试试彩蛋</small>
      </aside>
    </Profile.Provider>
  );
}

export default function Homepage({ api, onClose }) {
  const [saved, setSaved] = useState(null),
    [draft, setDraft] = useState(null);
  const [tab, setTab] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const dirty = saved && JSON.stringify(draft) !== JSON.stringify(saved.profile || defaults);
  useEffect(() => {
    let active = true;
    api({ profile: 1 })
      .then((r) => {
        if (!active) return;
        if (!Number.isSafeInteger(r.version)) throw Error("暂时无法加载首页设置");
        setSaved(r);
        setDraft(r.profile || defaults);
        setError("");
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [api, refresh]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const leave = () => !dirty || confirm("放弃本次未发布的修改？");
  function change(values) {
    setDraft({ ...draft, ...values });
    setNotice("");
    setError("");
  }
  function editLink(i, values) {
    change({ links: draft.links.map((link, j) => (j === i ? { ...link, ...values } : link)) });
  }
  function move(i, step) {
    const links = [...draft.links];
    const [item] = links.splice(i, 1);
    links.splice(i + step, 0, item);
    change({ links });
  }
  const field = (key, label, limit, hint) => (
    <label>
      {label}
      <input
        name={key}
        maxLength={limit}
        placeholder={hint}
        value={draft[key]}
        onChange={(e) => change({ [key]: e.target.value })}
      />
    </label>
  );
  async function save(e) {
    e.preventDefault();
    if (!draft.name.trim()) {
      setTab(0);
      setError("请填写昵称。");
      return;
    }
    if (
      draft.links.some(
        (l) => !l.label.trim() || !/^https:\/\/\S+$|^mailto:\S+@\S+$/i.test(l.url.trim())
      )
    ) {
      setTab(1);
      setError("请给每个链接填写名称和 HTTPS 网址或 mailto 邮箱。");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const next = await api(
        { profile: 1 },
        { action: "profile", version: saved.version, profile: draft }
      );
      if (!next.profile) throw Error("未收到保存确认，请重新载入。");
      setSaved(next);
      setDraft(next.profile);
      setNotice("已发布，打开首页即可查看");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="profile-editor">
      <header className="admin-panel writer-head">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (leave()) onClose();
          }}
        >
          <ArrowLeft />
          数据与评论
        </button>
        <h1>首页管理</h1>
        <a href="/" target="_blank" rel="noreferrer">
          查看首页 ↗
        </a>
      </header>
      {draft && (
        <div className="profile-layout">
          <form className="admin-panel writer profile-form" onSubmit={save}>
            <fieldset disabled={busy}>
              <div className="profile-tabs">
                {sections.map(([title, Glyph], i) => (
                  <button
                    key={title}
                    type="button"
                    aria-pressed={tab === i}
                    onClick={() => setTab(i)}
                  >
                    <Glyph />
                    {title}
                  </button>
                ))}
              </div>
              {tab === 0 && (
                <>
                  {field("name", "昵称", 20, "首页与文章名片的名字")}
                  {field("signature", "首页签名", 60, "写一句想让访客看到的话")}
                  {field("bio", "个人简介", 100, "显示在文章列表和正文上方")}
                  {field("notice", "公告栏", 100, "留空时首页隐藏公告，文章页显示篇数")}
                  <small>
                    公告同步显示在首页和文章列表。GitHub 个人主页链接会自动显示为昵称旁的账号。
                  </small>
                </>
              )}
              {tab === 1 && (
                <>
                  <small>
                    最多 6 个链接。用箭头调整顺序，随机阅读、搜索和主题按钮始终保留。
                  </small>
                  {draft.links.map((l, i) => (
                    <div className="social-editor" key={i}>
                      <div>
                        <select
                          aria-label={`图标 ${i + 1}`}
                          value={l.icon}
                          onChange={(e) => editLink(i, { icon: e.target.value })}
                        >
                          {Object.entries(icons).map(([k, [label]]) => (
                            <option key={k} value={k}>
                              {label}
                            </option>
                          ))}
                        </select>
                        <input
                          aria-label={`名称 ${i + 1}`}
                          placeholder="链接名称"
                          value={l.label}
                          maxLength={14}
                          onChange={(e) => editLink(i, { label: e.target.value })}
                        />
                        <button
                          type="button"
                          aria-label={`上移 ${i + 1}`}
                          disabled={!i}
                          onClick={() => move(i, -1)}
                        >
                          <ArrowUp />
                        </button>
                        <button
                          type="button"
                          aria-label={`下移 ${i + 1}`}
                          disabled={i === draft.links.length - 1}
                          onClick={() => move(i, 1)}
                        >
                          <ArrowDown />
                        </button>
                        <button
                          type="button"
                          aria-label={`删除 ${i + 1}`}
                          onClick={() => change({ links: draft.links.filter((_, j) => j !== i) })}
                        >
                          <Trash />
                        </button>
                      </div>
                      <input
                        aria-label={`地址 ${i + 1}`}
                        type="text"
                        inputMode="url"
                        placeholder="https:// 或 mailto:"
                        value={l.url}
                        maxLength={360}
                        onChange={(e) => editLink(i, { url: e.target.value })}
                      />
                    </div>
                  ))}
                  {draft.links.length < 6 && (
                    <button
                      type="button"
                      onClick={() =>
                        change({ links: [...draft.links, { icon: "link", url: "", label: "" }] })
                      }
                    >
                      <Plus />
                      添加链接
                    </button>
                  )}
                </>
              )}
              {tab === 2 && (
                <>
                  <b>默认主题色</b>
                  <div className="profile-colors">
                    {Object.entries(palettes).map(([key, [name, color]]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={draft.palette === key}
                        onClick={() => change({ palette: key })}
                      >
                        <span style={{ background: color }}>
                          {draft.palette === key && <Check weight="bold" />}
                        </span>
                        {name}
                      </button>
                    ))}
                  </div>
                  <small>访客自己选过的颜色会保留。</small>
                  <label>
                    节日装饰
                    <select
                      value={draft.season}
                      onChange={(e) => change({ season: e.target.value })}
                    >
                      {Object.entries(seasons).map(([key, label]) => (
                        <option value={key} key={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {field("greeting", "人物彩蛋", 22, "点头像时出现的特别问候，留空保持原样")}
                  <label>
                    装饰和彩蛋显示至
                    <input
                      name="until"
                      type="date"
                      value={draft.until}
                      onChange={(e) => change({ until: e.target.value })}
                    />
                  </label>
                  <small>
                    按北京时间显示至所选日期结束，留空则持续显示。预览始终展示选中的装饰。
                  </small>
                </>
              )}
              <div className="profile-submit">
                <button
                  type="button"
                  disabled={!dirty}
                  onClick={() => {
                    if (leave()) {
                      setDraft(saved.profile || defaults);
                      setError("");
                      setNotice("");
                    }
                  }}
                >
                  撤销修改
                </button>
                <button className="button primary" disabled={!dirty}>
                  <Check />
                  {busy ? "发布中…" : "发布首页"}
                </button>
              </div>
            </fieldset>
            <div role="status">{notice || (dirty ? "修改仅在预览中显示" : "")}</div>
          </form>
          <Preview draft={draft} />
        </div>
      )}
      {!draft && !error && (
        <p className="admin-panel" role="status">
          正在读取首页…
        </p>
      )}
      {error && (
        <div className="admin-panel profile-error" role="alert">
          {error}{" "}
          <button
            onClick={() => {
              if (leave()) {
                setDraft(null);
                setSaved(null);
                setError("");
                setRefresh((n) => n + 1);
              }
            }}
          >
            重新载入
          </button>
        </div>
      )}
    </div>
  );
}
