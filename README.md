# Zhuo 的个人空间

中文个人作品集，Next.js 16 + React 19 + MDX。导航分为“我、文章、小项目们”，原 /about 永久跳转到首页。首页采用 Q 版人物名片，支持指针跟随、点击问候、随机阅读、四套配色、深浅模式、全站搜索及原生页面过渡。按 ⌘K 或 Ctrl+K 搜索。

## 本地运行

```sh
npm ci
NEXT_TELEMETRY_DISABLED=1 npm run dev
```

## 构建与启动

```sh
NEXT_TELEMETRY_DISABLED=1 npm run build
NEXT_TELEMETRY_DISABLED=1 npm run start
```

## 更新内容

- 项目资料：`app/_data/site-data.js`。
- 笔记元数据和注册：`app/_data/articles.js`。
- 笔记正文：`app/articles/_content/*.mdx`。
- 联系方式及规范域名：`app/_data/site.js`。
- 图片：`public/images/`；来源见 `ASSET-CREDITS.md`。
- 视觉约定见 `DESIGN.md`，首页和头像组件在 `app/_components/HomeCard.jsx` 和 `app/_components/Portrait.jsx`。

旧文章与项目地址保留在归档中。如在源码中维护内置笔记，需同时添加 MDX 与注册条目。运行 `npm run validate:content` 检查。项目描述以公开仓库为依据，不能将计划写成已实现功能。

## 部署

现有 Vercel 项目 `zhuo-blog-preview`，规范域名 `https://www.zhuofan.me`，根域名转向 www。代码仓库 `lizhuofan-curry/lizhuofan-curry.github.io`。仅在完成构建与浏览器验证后部署。

## 互动服务

互动服务暂时不可用时，仍可阅读内置文章原版和项目。生产服务器通过 ZHUO_LIVE_ORIGIN 访问阿里云的专用接口。只在 Vercel 生产环境设置该机密，禁止放入前端、仓库或日志。凭据缺失时接口会关闭。管理入口 /admin，未登录的访问者只能看到登录表单。

登录 /admin，打开「文章管理」→「写文章」，填写标题、分类和 Markdown 正文。首次保存前可自定义网址标识。填写标题后，停笔 3 秒会自动存为草稿，未同步的改动会暂存在当前浏览器。可粘贴、拖放或选择图片。点击「历史版本」预览旧稿并恢复为草稿，最多保留 30 个版本。离开前请确认已保存。确认「发布文章」后，文章会出现在列表、搜索和站点地图中。修改旧文可从文章管理中点开原文，保存草稿后访客仍看到原版本，点「发布更新」才会替换公开内容。

后台发布的版本保存在服务器 SQLite 中，不会写回源码仓库。管理口令和数据库单独维护，公开仓库仅包含前端和同源转发代码。
