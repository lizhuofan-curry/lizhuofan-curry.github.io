import { CalendarBlank, Clock } from "@phosphor-icons/react/ssr";
import { Numbers } from "./Community";

export function ArticleMeta({ article, detail = false }) {
  return (
    <div className="meta">
      <time dateTime={article.recordedAt} title="仓库收录日期">
        <span className="sr-only">收录于</span>
        {detail && <CalendarBlank aria-hidden="true" weight="bold" />}
        {article.recordedAt}
      </time>
      {detail && <a href="#article-body">阅读原文</a>}
      <span>#{article.category}</span>
      <span>
        <Clock weight="bold" aria-hidden="true" />
        {article.readingTime}
      </span>
      <Numbers slug={article.slug} detail={detail} />
    </div>
  );
}
