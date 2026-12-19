# 2026-12-19 · 线路切换与运维中心

- 提交 fix: shorten origin failover and show disk and service history。vercel.json 调整主备区域。lib/site-api.js 和 lib/site-request.js 缩短建连等待，标签页短期记住可用线路，写入仅在明确未建连时切换。app/admin/Operations.jsx 和 operations.css 展示磁盘变化与服务用量。README.md 补充采样口径。

# 2026-12-19 · 第三阶段

## 访客互动与留言板

- 提交 feat: add moderated guestbook, threaded replies, likes and browser bookmarks。app/guestbook、app/_components 下的 Community、ReplyBox、Bookmarks 与 app/interactions.css 实现回复、表情、点赞和浏览器收藏。SiteHeader、Navigation、SiteFooter、app/layout.jsx、app/sitemap.js 及 app/articles 的 page.jsx 和 Series.jsx 提供页面入口。app/admin/Console.jsx 和 CommentTools.jsx 支持博主回复、待审提醒和留言板筛选。lib/site-api.js 隔离点赞标识，app/privacy/page.jsx 和 README.md 记录数据用途与审核规则。阿里云服务独立迁移已有评论，保留历史审核状态。

# 2026-12-19 · 知识地图初次加载

- 提交 fix: enable map controls only after hydration。app/articles/KnowledgeMap.jsx 在交互事件就绪后开放下拉框和探索按钮，避免慢速网络下首次选择与地图内容不一致，保留文章直达链接。

# 2026-12-19 · 文章专栏与知识地图

- 提交 feat: add article series and interactive knowledge map。app/articles 的列表、专栏和地图共用公开文章，详情页按专栏顺序展示上下篇。app/_data/series.json 提供初始章节。app/admin/Writer.jsx、SeriesPanel.jsx 和 series-panel.css 提供专栏与章节编辑。lib/content.js、lib/site-api.js 在发布后刷新公开目录。私有服务单独发布，沿用已登录的编辑接口，按版本和公开文章清单校验，撤回时隐藏对应章节。

# 2026-12-19 · 全站界面细节

- 提交 fix: refine responsive menus, navigation, search and reading layouts。app/_components/Contents.jsx 和 app/collection.css 根据可视空间定位目录并优化混排标题。app/experience.css 对齐下拉选项。app/_components/SiteHeader.jsx、app/globals.css 改善搜索输入提示及小屏结果。app/home.css 调整短屏名片。app/admin/Console.jsx 和 app/admin/admin.css 统一管理入口。app/motion.css 统一过渡并保留减少动态效果设置。

# 2026-12-19 · 下拉选项与窄屏排版

- 提交 fix: keep dropdowns and card contents within responsive layouts。app/experience.css、app/collection.css、app/admin/admin.css 统一下拉框的箭头间距和选项换行，适配小屏筛选、后台工具栏、文章统计、表格及项目卡片。app/_components/Contents.jsx 将手机端横向目录换成可以收起、键盘操作和滚动的目录，保留桌面目录跟随。

# 2026-12-19 · 个人动态时间轴

- 提交 feat: publish personal moments with a monthly timeline。app/moments、app/_components/Moment.jsx 和首页名片接入公开动态与月份归档。app/admin 的动态管理支持编辑、配图、隐藏和恢复。导航沿用「我」，在 app/sitemap.js 收录 /moments。lib/site-api.js 为登录后的动态提交限制请求大小并要求重新验证公开图片。私有服务和素材引用检查单独部署。

# 2026-12-19 · 首页管理

- 提交 feat: add homepage customization and live preview。app/admin/Console.jsx、Homepage.jsx 和 homepage.css 增加首页预览、发布和多窗口冲突提示。app/_components 下的 HomeCard、Identity、Clock、Portrait、Profile 和 Presence 共享名片、公告及限时装饰。app/articles/page.jsx 显示公告。app/layout.jsx 和 ThemeToggle 保留访客配色。lib/site-api.js 仅为登录后的首页编辑请求扩大请求上限。私有后端独立发布。

# 2026-12-19 · 受信浏览器登录

- 提交 feat: support opt-in trusted browser sign-in。app/admin/Console.jsx 和 admin.css 增加独立的浏览器信任选项及撤销入口。lib/site-api.js 和 lib/site-request.js 将登录会话与受信凭据分开，主备管理入口共用同一验证规则。登录校验和失败计数保留在私有后端。

# 2026-12-19 · 运维中心与文章加载

- 提交 feat: add private operations dashboard and coalesce public article reads。app/admin/Console.jsx、Operations.jsx 和 operations.css 增加登录后的主机指标、快照校验、线路历史、手动测速和异常提示。运维服务与采集器独立部署。
- app/_components/Presence.jsx 和 Community.jsx 共用文章首次互动请求。lib/site-request.js 合并进行中的公开读请求。lib/content.js 将按修订号缓存的正文保留一小时，目录仍为一分钟，发布失效和定时可见性检查保留。

# 2026-12-19 · 公开内容优先从主线路读取

- 首尔备用入口重复超时，保留已通过登录和公开计数测试的美国西部主入口，将备用入口移到美国东部。渲染文章时优先请求源站，仅在失败时通过备用区域读取公开内容。不会转发会话或重复写入。

# 2026-12-19 · 分离主备接口区域

- 香港节点的主备入口均出现连续连接超时。将默认区域设回美国西部，两个备用路由指定首尔。公开目录和正文先查备用路由，再由页面所在区域直接请求。延长第一次建连的等待时间，写请求只在尚未建立连接时重试。

# 2026-12-19 · 个人站接口连接

- 美国西部节点的状态、统计和管理接口在连接源站时连续超时，SSH 直连同一服务校验通过。调整 vercel.json 的单一函数区域到香港，保留原有证书、权限和重试策略。

# 2026-12-19 · 个人状态、形象与阅读体验

- 名片和文章页人物响应六种状态，支持触摸、表情、视线和休息动作。管理后台「我的状态」提供预览、自定义文字及自动到期。
- 名片、导航、背景和文章进场动画支持减少动态效果。主题增加自定义色相和跟随系统。
- 阅读页新增图片查看器、复制代码、阅读位置、文字与行距设置。目录和进度跟随正文。

# 2026-12-19 · 内容管理与阅读分析

- 文章、项目、搜索、推荐、随机阅读和站点地图共用公开目录。文章支持封面裁剪、置顶、分类标签筛选、定时发布及回收站。
- 管理后台增加项目编辑、图片复用及占用统计、分时段热门文章与来源分析。服务端数据与管理凭据继续独立部署。

# 2026-12-19 · 写作、阅读与备份

- 公开文章缓存和发布失效处理，统计保持动态。涉及 lib/site-api.js、lib/content.js。
- 后台支持自动保存、未同步内容恢复、粘贴与拖放压缩图片、版本预览和恢复为草稿。涉及 app/admin、app/_components/MarkdownArticle.jsx、app/api、后端 editor.mjs 与 service.mjs。
- 在 Mac 上定期拉取已校验的站点快照，加密保留最近 30 个日期。安装工具和数据库均不进入公开仓库。README.md 和 app/privacy/page.jsx 同步更新使用与备份说明。

# 2026-12-18 · 服务连接区域

- 东京的主备入口同时出现建连超时，直连阿里云的同版后台通过正式库验收。将 vercel.json 的函数区域调整至美国西部以复测不同线路。

# 2026-12-18 · 接口连接容错

- 区分代理建连失败与已发送的请求。仅在建连失败时，后台与文章互动客户端才切换到同域备用路径，延用原有权限检查、会话路径和审核逻辑。涉及 app/api、app/admin/Console.jsx、app/_components/Community.jsx 和 lib/site-api.js、lib/site-request.js。

# 2026-12-18 · 文章加载和编辑体验

- 正式站读取动态文章时先查本站公开接口，失败时再直连源站。未发布的文章不出现在公开接口中。修正后台发文的日期提示和写作区底部遮挡。涉及 lib/site-api.js、app/_components/ArticleMeta.jsx 和 app/admin/admin.css。

# 2026-12-18 · 正式站连接复测

- 新加坡区域请求连续在建立连接时超时，直连源站正常。切换函数到东京，增加仅在尚未建立连接时的单次重试。涉及 vercel.json 和 lib/site-api.js。

# 2026-12-18 · 后台写作

- 增加 Markdown 编辑、独立草稿、预览、发布、撤回新文章和并发冲突保护。动态加载文章列表、正文、搜索和站点地图，保留七篇原文的本地回退。文章内容纳入 SQLite 备份。
- 改动涉及 app/admin、app/articles、app/_components、app/api/search、app/sitemap.js、lib/content.js、lib/site-api.js 和阿里云 service.mjs、editor.mjs。修复复用 HTTPS 连接时重复附加事件监听的问题。

# 2026-12-18 · 文章互动数据和备份

- 列表、早期笔记和正文同时显示阅读数和公开评论数，区分零值与请求失败。管理页按文章并列显示两列实际数据。涉及 Community.jsx、Archive.jsx、collection.css、admin/Console.jsx 和 admin.css。
- 正式库已启用每日在线备份，保留最近 30 个成功日期，恢复和完整性测试通过。

# 2026-12-18 · 连接超时排查

- 首次上线后远端请求超时，调整函数区域并区分连接、握手和响应超时，不返回上游错误正文。涉及 vercel.json、lib/site-api.js。

# 2026-12-18 · 公开站互动服务

- 接入独立的正式数据库，文章支持阅读去重和先审后发评论。管理页需要登录，支持统计筛选、审核和撤下。
- 仅通过同源接口访问正式后端。服务器连接凭据、口令、预览数据均不随源码发布。更新 app/api、app/admin、app/articles、app/_components、app/privacy、app/robots.js、lib、next.config.mjs 和部署说明。

# 2026-12-18 · 移动端转场

- 修复移动浏览器切换页面时视口变化导致转场中断的问题。触屏使用页面内入场动画，鼠标设备保留跨页翻转。涉及 app/motion.css。

# 2026-12-18 · 个人站公开版

- 首页换为互动人物名片，导航整合为我、文章和小项目们，旧关于链接转向首页。
- 更新七篇文章、阅读目录、摘要和项目页。公开版仅保留只读搜索，文章显示收录日期、分类和阅读时长。
- 更新 app、lib/content.js、next.config.mjs、站点图标和分享图。移除旧角色资源。

# 2026-10-23 · 网站图标更新

- 用深绿 Z 字与奶黄色圆点的自绘标识替换旧像素篮球图标。
- 同步 SVG favicon、PNG 与 Apple touch icon；原素材归档。
- 涉及 app/icon.svg、app/icon.png、app/apple-icon.png、ASSET-CREDITS.md；待提交。

# 2026-10-23 · 表情素材与案例升级

- 奶龙增加独立摸头、投喂、休息姿态素材，统一互动反馈。
- 首页作品展示合并，补充精选项目案例与生动动效。
- 多 agent 分工实现与只读审核。涉及 app/、public/images/；本地待提交。

# 2026-10-23 · 互动与内容扩展

- 奶龙新增摸摸、投喂、跳舞与休息动作；新增项目筛选和交互实验台。
- 新增滚动入场、阅读进度与卡片反馈，尊重减少动态效果。
- 公开 GitHub 学习资料扩展，保留出处与实现边界。
- 文件：app/_components/、app/_data/、app/page.jsx、app/globals.css；本地待提交。

# 2026-10-23 · Zhuo 的个人空间重做

- 按确认需求重写首页、作品、笔记、关于、导航、搜索与主题样式。
- 以奶龙互动插画为视觉中心，加入原生页面过渡与减少动态效果降级。
- 从公开 GitHub 重新整理问渠、HenuBCI、拾词及学习实验；保留旧文章和项目地址作为归档。
- 涉及 app/、public/、README.md、AGENTS.md、ASSET-CREDITS.md；提交：本地待提交。

# Changelog

本站的 bug 修复与功能/创新改动记录。每次改动先在此登记（日期、内容、涉及文件与提交），再提交。

## 2026-08-27

- **feat/design**：首页完全重构为 daidr.me 风格四 Tab 可交互卡片——顶部 32px 圆角胶囊导航（我/文章/小项目/更多），「我」面板为 128px 圆形头像 + 名字 + 签名 + 圆形社交按钮（hover 扩散边框），「文章/小项目」面板为简洁列表/网格，「更多」面板为简介 + 标签 + 链接。涉及 `app/_components/HomeCard.jsx`、`app/globals.css`。
- **content**：移除全站「学习留下痕迹，作品保留证据」相关文案与「可核验证据」徽章/区域——页脚改为简洁签名，文章/项目卡片去掉证据计数徽章，文章详情页去掉证据列表区，项目详情页证据卡改为「项目链接」，关于页「证据」价值观改为「记录」。涉及 `SiteFooter.jsx`、`FilterableGrid.jsx`、`articles/[slug]/page.jsx`、`projects/[slug]/page.jsx`、`about/page.jsx`、`articles/page.jsx`、`projects/page.jsx`、`roadmap/page.jsx`、`HomeCard.jsx`。
- **feat/design**：首页隐藏全局导航栏，非首页导航去掉登录/注册入口（暂时隐藏 `AuthMenu`），保留搜索与主题切换。涉及 `app/_components/SiteHeader.jsx`、`app/layout.jsx`。
- **refactor**：清理 `globals.css` 中已废弃的 `.home-hero`、`.hero-court`、`.pixel-court-stage`、`.personal-path`、`.basketball-cursor` 等样式块及媒体查询残留，减少约 18KB 无用 CSS。涉及 `app/globals.css`。
- **style**：全局令牌微调——`--radius-card` 从 16px 增至 20px，`--shadow` 强度降低，让整体更轻盈。涉及 `app/globals.css`。
- **refactor**：全站移除认证、收藏、路线、Studio、评论、点赞、在线人数与站点助手功能——删除对应路由目录（`app/login`、`app/register`、`app/forgot-password`、`app/reset-password`、`app/verify-email`、`app/account`、`app/saved`、`app/roadmap`、`app/studio`）、API 路由（`app/api/auth|studio|media|articles|presence|assistant`）、21 个组件与 11 个 `lib` 服务端模块及 `app/_data/assistant-profile.js`；`lib/content.js` 简化为仅本地 MDX 回退；导航精简为 我/文章/小项目/更多 四项；`package.json` 移除 `@supabase/supabase-js`、`better-auth`、`pg`、`resend`、`zod`。涉及 `app/`、`lib/`、`package.json`、`package-lock.json`、`AGENTS.md`。
- **feat/design**：文章列表页与项目列表页重构为 daidr.me 风格极简列表（大标题 header + 逐条渐入的 `article-item` 卡片，hover 时主色渐变从左扫过、边框变色）；非首页头部重构为 daidr MainNav 风格（左侧 32px 圆形头像 + 名字，右侧 `menu-item` 导航——hover/active 时底部 3px 小条向上铺满按钮背景，以及搜索按钮与主题切换）；新增 `app/template.jsx` 页面过渡动画；清理 `globals.css` 中认证/Studio/收藏/路线/评论/在线状态等死样式。涉及 `app/articles/page.jsx`、`app/projects/page.jsx`、`app/_components/SiteHeader.jsx`、`app/template.jsx`、`app/globals.css`。
- **docs/chore**：同步移除后端功能的周边——`app/robots.js` 的 disallow 精简为 `/api/`；`app/privacy/page.jsx` 改写为纯静态站点口径；`README.md` 移除后台/认证/导览助手说明；`ASSET-CREDITS.md` 更新哆啦A梦（首页名片与导航头像）与像素小人（暂无 UI 引用）的用途说明；删除仅描述已移除后端的 `db/` 与 `docs/FULLSTACK_SETUP.md`、`docs/SELF_HOSTING.md`。涉及 `app/robots.js`、`app/privacy/page.jsx`、`README.md`、`ASSET-CREDITS.md`。

## 2026-08-26

- **fix/design**：首页名片卡的邮件入口由 ✉️ 表情换成 Phosphor `EnvelopeSimple` 图标，与 GitHub 入口风格统一。涉及 `app/_components/HomeCard.jsx`。
- **fix/design**：首页名片卡的 GitHub 入口由 🐙 表情换成 Phosphor `GithubLogo` 官方风格图标（与登录页 GitHub 按钮一致），悬停变色与提示气泡行为不变。涉及 `app/_components/HomeCard.jsx`。
- 以下首页重构、列表页、详情页/关于页、认证页/路线页四期设计改动与文档同步统一为单笔提交（`feat: restyle site as dual-theme rounded card language`）。
- **docs**：同步 `AGENTS.md` 与重构后现状——视觉方向更新为蓝白/slate 双模式圆角卡片语言，重要文件改列 `HomeCard.jsx`/`GuestCount.jsx` 并标注 `PersonalPath.jsx`/`PixelCourt.jsx` 已从首页移除，`notes` 标注为暂无引用，URL 状态规则移除首页 `path` 参数，在线状态与验证清单第 5 条改为名片卡口径。涉及 `AGENTS.md`。
- **feat/design**：认证页（登录/注册/找回与重置密码/验证邮箱）、账户页与学习路线页统一为新卡片语言——认证卡去掉 3px 描边与硬阴影，左侧信号面板改为柔和蓝色渐变 + 白色大号字符（去掉黄色球场色装饰与文字描影），Tab 与社交登录按钮胶囊化，输入框 1px 圆角描边 + 柔和聚焦环，表单提示条圆角化并适配深色模式；`.surface-card` 全站统一为 1px 描边；路线页去掉像素虚线轨道与节点硬阴影，链接徽章胶囊化。以追加覆盖方式实现，不改组件结构。涉及 `app/globals.css`。
- **feat/design**：文章详情页、项目详情页与关于页统一为新卡片语言——去掉像素侧轨、页面顶部像素块、斜切渐变、硬阴影与虚线边框；阅读卡/目录卡/证据区/相关推荐/项目证据卡/联系横幅统一为 1px 描边 + 柔和投影 + 圆角；引用块、行内代码、代码块、标签与点赞按钮改为柔和胶囊风；关于页旅程卡改为 accent 左边条 + 柔和数字徽章，价值观卡取消错位与旋转悬停；深色模式下证据卡/联系横幅改为柔和表面卡以避免对比度问题。以追加覆盖方式实现，不改组件结构。涉及 `app/globals.css`。
- **feat/design**：文章/项目列表页统一为新卡片语言——页面头去掉硬阴影、斜切渐变与像素徽章（改为柔和圆角徽章），筛选组改 1px 描边 + 胶囊标签，内容网格取消 12 列像素马赛克改为统一双列圆角白卡（悬停上浮 + 描边高亮），「可核验证据」徽章改为柔和胶囊；手机端单列堆叠。以追加覆盖方式实现，不改组件结构。涉及 `app/globals.css`。
- **chore**：删除设计预览临时公开文件 `public/design-preview/`（用户确认）。

- **feat/design**：首页重构为「一屏一卡」互动名片——居中卡片内嵌 我/文章/项目/关于 四个 Tab（面板按方向左右滑入、卡片宽度随面板平滑变化），「我」面板为可互动像素头像（看向鼠标、点击跳跃+星星+随机冒泡、在线小绿点、当地时钟）、圆形入口按钮与公告跑马灯；舞台底部为 "@ 2026 ZHUO'S HOUSE" 与真实在线人数（新增 `GuestCount`，与 `OnlinePresence` 共用会话 ID 不重复计数）。全局令牌换成蓝白浅色 + slate 深色双模式（沿用 `zhuo-theme`），硬像素阴影改为柔和投影、圆角放大；首页隐藏像素状态栏。原 `PixelCourt`/`PersonalPath` 从首页移除（组件文件保留）。涉及 `app/globals.css`、`app/page.jsx`、`app/_components/HomeCard.jsx`（新增）、`app/_components/GuestCount.jsx`（新增）、`app/_components/SiteHeader.jsx`。
- **fix/content**：问渠项目的在线体验入口更新为新域名 `https://wenqu.zhuofan.me/`。涉及 `app/_data/site-data.js`。

## 2026-08-24

- **feat**：新增浏览器本地“收藏”功能——文章与项目详情页可收藏/取消收藏，新增 `/saved` 个性化收藏页，支持跨标签页同步、空状态、失效条目提示、逐项移除、移除后焦点衔接与内联确认清空；收藏只保存类型、slug 和时间，不上传服务器。同步补主导航、页脚、手机端 3×2 导航、文章发布后刷新收藏目录、无障碍状态与项目文档。涉及 `lib/saved-items.client.js`、`app/_components/SaveButton.jsx`、`app/_components/SavedItems.jsx`、`app/saved/page.jsx`、文章/项目详情页、`SiteFooter.jsx`、`site.js`、`app/studio/actions.js`、`globals.css`、`AGENTS.md`（commit `7ccb479`）。
- **fix/security**：后台认证改为 fail closed，认证未配置时不再继续渲染 Studio；登录回跳严格限制为同源站内 URL，拒绝反斜杠与控制字符绕过。涉及 `lib/session.js`、`app/_components/AuthStation.jsx`。
- **fix/a11y**：修复手机端投篮场和导览助手的触摸滚动范围、深色主题强调按钮文字对比度、搜索输入焦点、在线状态读屏播报及筛选结果动态播报。涉及 `app/globals.css`、`app/_components/OnlinePresence.jsx`、`app/_components/FilterableGrid.jsx`。
- **fix**：消除筛选器 URL 同步的级联状态更新与投篮场渲染时读取 ref，保持中文输入法、历史导航和拖动站位行为。涉及 `app/_components/FilterableGrid.jsx`、`app/_components/PixelCourt.jsx`。
- **feat**：恢复首页“按兴趣探索路线”，直接使用当前已发布文章和项目生成可分享的三站路线，避免数据库内容与静态候选脱节；补桌面、手机和减少动态效果样式。涉及 `app/page.jsx`、`app/_components/PersonalPath.jsx`、`app/globals.css`。

## 2026-08-15

- **feat/docs**：新增 `/roadmap` 学习路线页面，将算法基础、PyTorch/机器学习、AI 应用产品和作品集沉淀串成公开路线；导航与 sitemap 同步加入路线入口，并补充路线页样式。涉及 `app/roadmap/page.jsx`、`app/_data/site.js`、`app/sitemap.js`、`app/globals.css`。
- **fix**：补匿名助手消息 30 天保留期清理——新增 `pruneAssistantMessages()`（惰性删除 `created_at` 早于 30 天前的 `assistant_messages`），在 `/api/assistant` 每次成功写入前顺带执行，满足 AGENTS.md「匿名助手消息保留期不超过 30 天」要求。涉及 `lib/assistant.js`、`app/api/assistant/route.js`。

- **fix**：修复篮球像素小人（`PixelCourt`）点击/拖动时瞬移。根因：全局 `button:active` 的 `scale(.97)` 覆盖了 `.court-player` 的居中 `transform: translate(-50%, -50%)`，按下瞬间居中位移丢失导致跳位。改为 `button:active:not(.court-player)`。涉及 `app/globals.css`（commit `ec6379c`）。
- **docs**：同步 `AGENTS.md` 内容模型——补文章 `evidence`/`toc` 字段、`site-data.js` 的 `notes` 导出、`assistant-profile.js` 重要文件；`ASSET-CREDITS.md` 补 `spiderman-pixel-sprite.png` 署名。涉及 `AGENTS.md`、`ASSET-CREDITS.md`（commit `ad5a3df`）。
- **fix**：`robots.js` 的 `disallow` 去掉 `/studio` 尾斜杠并补 4 个认证页路径；`README.md` 对外姓名统一为 `Zhuo`；`articles.js` 的 `headingId` import 移到文件顶部。涉及 `app/robots.js`、`README.md`、`app/_data/articles.js`。
- **feat**：新增 `scripts/validate-content.mjs` 内容一致性校验脚本（零依赖，校验文章 slug ↔ `articleModules` 键 ↔ MDX 文件名三向一致、项目 slug 唯一且 `href` 可核验），并在 `package.json` 加 `validate:content` npm script。涉及 `scripts/validate-content.mjs`、`package.json`。
- **docs**：新增本 `CHANGELOG.md`，并在 `AGENTS.md` 开发流程加入「先记录、后提交」规则。
- **refactor**：`PersonalPath.jsx` 的路线标题与链接改为从 `articles.js`/`site-data.js` 注册表按 slug 派生，消除第二份硬编码副本的漂移风险（保留首页专用的短描述与兴趣信号）。涉及 `app/_components/PersonalPath.jsx`。
- **fix/docs**：`globals.css` 为 `button:active:not(.court-player)` 补注释说明排除原因（防回归）；`articles.js` 补 `source` 字段注入约定说明；`ASSET-CREDITS.md` 为 doraemon 条目补许可说明。涉及 `app/globals.css`、`app/_data/articles.js`、`ASSET-CREDITS.md`。
- **feat**：新增 GitHub Actions 工作流 `.github/workflows/validate.yml`，在 push/PR 时运行 `node scripts/validate-content.mjs` 做内容一致性校验。
- **feat**：投篮练习场（`PixelCourt`）比分持久化到 `localStorage`（键 `pixel-court-score`），刷新后保留命中/出手数；无效记录静默忽略。涉及 `app/_components/PixelCourt.jsx`。
- **feat**：全局搜索彻底统一到 DB 优先来源——`/api/search` 空查询返回最近 6 项，`SiteHeader` 搜索面板打开即拉取最近内容、优先用远端结果（静态 `searchItems` 仅作即时兜底）。涉及 `app/api/search/route.js`、`app/_components/SiteHeader.jsx`。
- **feat**：工程化收尾——新增 ESLint flat config（`eslint.config.mjs`，Next 16 core-web-vitals，将 `react-hooks/set-state-in-effect` 与 `react-hooks/refs` 两条激进规则降级为警告）、Prettier 配置（`.prettierrc.json` / `.prettierignore`），并在 `package.json` 加 `lint` / `format` 脚本与 devDependencies（eslint、eslint-config-next、prettier）。涉及 `eslint.config.mjs`、`.prettierrc.json`、`.prettierignore`、`package.json`、`package-lock.json`。
- **docs**：`ASSET-CREDITS.md` 补头像/图标视觉核验结论——`zhuo-avatar.png` 经 Qwen 视觉模型判定为「库里扁平插画、DiceBear 相邻风格、待替换」；`icon.png`/`apple-icon.png` 为像素风角色（合规）。涉及 `ASSET-CREDITS.md`。
- **feat**：证据链标注——文章/项目卡片显示「证据 ×N」可核验链接数徽章；文章详情页新增「可核验证据」区列出 evidence 链接。涉及 `FilterableGrid.jsx`、`articles/[slug]/page.jsx`、`globals.css`。
- **feat**：投篮练习场连击成就——新增命中率、最高连中（`bestStreak` 持久化到 localStorage）、连中徽章（≥3/5/8 解锁）。涉及 `PixelCourt.jsx`、`globals.css`。
- **feat**：跨类型相关推荐——新增 `RelatedLinks` 组件（按证据链接/共享标签/类别打分，文章↔项目互推），接入文章与项目详情页。涉及 `RelatedLinks.jsx`、`articles/[slug]/page.jsx`、`projects/[slug]/page.jsx`、`globals.css`。
- **feat**：登录/注册 UI 优化——打开自动聚焦首个输入框、错误提示置顶且 `role="alert"`、注册密码实时提示（长度/一致性）、弱化「AUTH.EXE」装饰面板并在手机端隐藏。涉及 `AuthStation.jsx`、`globals.css`。
- **fix**：投篮场篮架/三分线随球场宽度缩放（`courtScale`），并让篮板右缘与三分线对齐——修复手机端篮板伸出三分线、比例失调。涉及 `PixelCourt.jsx`。
- **fix**：投篮场——记分板精简（去掉标题/最高连中/常驻多枚勋章）、连击勋章改为只显示最高档且动态弹出约 2 秒后消失（尊重 `prefers-reduced-motion`）、移除「拖动站位·点击投篮」提示；蓝色油漆区（`.pixel-court-stage::after`）手机端等比缩小；记分板 `pointer-events: none` 不再挡住球员拖动。涉及 `PixelCourt.jsx`、`globals.css`。
- **fix**：证据徽章文案「证据 ×N」改为「可核验证据 ×N」并加 tooltip 说明用途；文章详情证据区补一句解释——解决「证据」含义不明的问题。涉及 `FilterableGrid.jsx`、`articles/[slug]/page.jsx`、`globals.css`。
- **fix**：删除投篮场比分 localStorage 持久化（刷新即重置为 0:0）；蓝色油漆区（`.pixel-court-stage::after`）右缘对齐三分线、桌面与手机端均收进三分线内不再超出。涉及 `PixelCourt.jsx`、`globals.css`。
- **fix**：回退三分线/篮架的 `courtScale` 缩放（恢复原固定几何，避免手机端三分线弧线探出球场 surface）；蓝色油漆区进一步缩小并收进三分线内。涉及 `PixelCourt.jsx`、`globals.css`。
- **fix**：三分线弧线放大（sideX/topY/baselineY 向外扩）、蓝色油漆区等比例放大并对称居中于弧线内（桌面+手机）、记分牌缩小、像素小人放大。涉及 `PixelCourt.jsx`、`globals.css`。
- **fix**：桌面端蓝色油漆区贴到球场右边缘（底线），并加大尺寸以匹配弧线比例。涉及 `globals.css`。
