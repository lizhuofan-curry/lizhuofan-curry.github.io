import { DocumentLink } from "../../_components/DocumentLink";
import { RelatedLinks } from "../../_components/RelatedLinks";
import { notFound } from "next/navigation";
import { getPublishedProjects } from "../../../lib/content";
import { ProjectVisual } from "../../_components/ProjectVisual";
import { CaseStudy } from "../../_components/CaseStudy";
import { caseStudies } from "../../_data/case-studies";
import { Icon } from "../../_components/Icon";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (await getPublishedProjects()).find((p) => p.slug === slug);
  return p
    ? { title: p.title, description: p.summary, alternates: { canonical: `/projects/${slug}` } }
    : {};
}
export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = (await getPublishedProjects()).find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <main id="main-content" className="page-shell detail-page">
      <DocumentLink className="back-link" href="/projects">
        ← 返回小项目们
      </DocumentLink>
      <header className="detail-hero">
        <span className="project-category">
          {p.category}
          {p.archived ? " · 项目归档" : ""}
        </span>
        <h1>{p.title}</h1>
        <p>{p.summary}</p>
        <div className="detail-actions">
          <a href={p.href} className="button primary" target="_blank" rel="noreferrer">
            <Icon name="github" />
            查看源码
          </a>
          {p.demo && (
            <a href={p.demo} className="button secondary" target="_blank" rel="noreferrer">
              打开项目 <Icon name="diagonal" size={18} />
            </a>
          )}
        </div>
      </header>
      {(p.image || p.slug === "henubci") && <ProjectVisual project={p} detail />}
      <div className="case-layout">
        <article>
          {Object.hasOwn(caseStudies, slug) && !p.version ? (
            <CaseStudy slug={slug} />
          ) : (
            <>
              {(p.question || (p.copy && p.copy !== p.summary)) && (
                <section>
                  <h2>从什么问题开始？</h2>
                  <p>{p.question}</p>
                  {p.copy !== p.summary && <p>{p.copy}</p>}
                </section>
              )}
              {!!p.highlights.length && (
                <section>
                  <h2>它能做些什么</h2>
                  <ul className="feature-list">
                    {p.highlights.map((text) => (
                      <li key={text}>
                        <Icon name="check" size={19} />
                        <span>{text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section>
                <h2>继续探索</h2>
                <p>{p.boundary || "具体功能、运行方式与后续计划，以项目仓库中的最新说明为准。"}</p>
                <a className="text-link" href={p.href} target="_blank" rel="noreferrer">
                  阅读项目 README <Icon name="diagonal" size={17} />
                </a>
              </section>
            </>
          )}
          {p.version && Object.hasOwn(caseStudies, slug) ? <CaseStudy slug={slug} /> : null}
        </article>
        <aside className="project-facts">
          <h3>关于这个项目</h3>
          <p className="small-label">使用的技术</p>
          <div className="tags">
            {p.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p className="small-label">项目类型</p>
          <p>{p.category}</p>
          <p className="small-label">资料来源</p>
          <a href={p.href} target="_blank" rel="noreferrer">
            公开源码仓库 <Icon name="diagonal" size={15} />
          </a>
          {p.image && (
            <p className="image-note">图片来自仓库的界面展示，可能与当前在线版本不同。</p>
          )}
        </aside>
      </div>
      <RelatedLinks kind="project" current={p} />
      <DocumentLink className="more-work" href="/projects">
        再看看其他项目 <Icon name="arrow" />
      </DocumentLink>
    </main>
  );
}
