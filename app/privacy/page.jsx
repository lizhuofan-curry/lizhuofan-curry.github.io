import { DocumentLink } from "../_components/DocumentLink";
import { siteConfig } from "../_data/site";
export const metadata = { title: "隐私与说明", alternates: { canonical: "/privacy" } };
export default function Privacy() {
  return (
    <main id="main-content" className="page-shell inner-page legal-page">
      <DocumentLink className="back-link" href="/">
        ← 回到首页
      </DocumentLink>
      <h1>隐私与说明</h1>
      <div className="prose">
        <h2>关于这个空间</h2>
        <p>
          这是 Zhuo
          的个人网站，展示公开项目与学习笔记。项目介绍依据公开仓库整理，在线产品的实际功能以对应项目为准。
        </p>
        <h2>浏览与本地偏好</h2>
        <p>主题、动效、字号、行距及各篇文章的阅读位置保存在当前浏览器的 localStorage 中，不随账号同步。清除本站数据会移除这些记录。</p>
        <h2>阅读与评论</h2>
        <p>
          正文连续可见 4 秒后计一次阅读。同一浏览器重复打开同一篇文章，30
          分钟内只计一次。浏览器用有效期 30 分钟的随机 Cookie
          去重。服务器保存其摘要和近期访问时间，另按日期汇总阅读次数。阅读次数不等于读者人数。浏览器只向统计接口提交来源类别，如站内、搜索引擎或社交平台。来源统计不保存外部网址，缺少来源时计为直接或未知。
        </p>
        <p>
          提交的昵称、留言、文章和时间会保存在阿里云服务器。站主审核通过后，昵称、留言和时间才会公开。请勿填写联系方式或敏感信息。需要撤下留言时，可以通过本页邮箱联系我。
        </p>
        <p>
          为减少刷量和垃圾留言，站点用网络地址生成每小时变化的限流标识，短期保存在内存中。站主登录后的会话
          Cookie 最长有效 8 小时，退出即失效。
        </p>
        <p>
          为恢复故障前的数据，站点数据库每日备份。含评论的备份在服务器和站主电脑上各保留最近 30
          个备份日期，电脑上的副本已加密。
        </p>
        <h2>搜索</h2>
        <p>页面中的搜索在浏览器内匹配本站公开文章和项目。只读搜索接口也只返回这些公开内容。</p>
        <h2>外部链接</h2>
        <p>
          GitHub、项目演示及邮件链接会转到相应服务。托管服务商可能按其政策处理正常请求日志；第三方网站有独立的隐私政策。
        </p>
        <h2>素材与角色</h2>
        <p>
          Q 版人物用 SVG
          绘制。鼠标位置只用于控制人物的视线，本站不保存这些数据。项目界面图来自站主公开项目仓库，可能展示历史版本。HenuBCI
          图示是功能示意，不包含真实成员资料。
        </p>
        <h2>联系</h2>
        <p>
          关于网站内容与素材，请联系 <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>。
        </p>
      </div>
    </main>
  );
}
