import { caseStudies } from "../_data/case-studies";

export function CaseStudy({ slug }) {
  const s = caseStudies[slug];
  if (!s) return null;
  return (
    <section className="case-study">
      <span className="case-study-label">从使用到实现</span>
      <h2>一段完整的使用路径</h2>
      <ol className="case-journey">
        {s.steps.map((t, i) => (
          <li key={t}>
            <span aria-hidden="true">0{i + 1}</span>
            <p>{t}</p>
          </li>
        ))}
      </ol>
      <h3>实现细节</h3>
      <p className="case-hint">逐项展开，查看具体做法。</p>
      <div className="case-details">
        {s.details.map(([t, p]) => (
          <details key={t}>
            <summary>
              {t}
              <span aria-hidden="true">+</span>
            </summary>
            <p>{p}</p>
          </details>
        ))}
      </div>
      <section className="case-tradeoff">
        <h3>从产品结构看取舍</h3>
        <p>{s.tradeoff}</p>
        <small>基于公开项目结构的设计解读。</small>
      </section>
      <h3>当前边界</h3>
      <ul>
        {s.limits.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <footer className="case-sources">
        <h3>继续读原始资料</h3>
        <p>查看仓库中的最新功能、运行方式与进度。</p>
        <a href={s.source} target="_blank" rel="noreferrer">
          阅读 README 中的功能与当前状态 ↗
        </a>
      </footer>
    </section>
  );
}
