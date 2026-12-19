import { NextChapter } from "../Series";
import { Reader } from "../../_components/Reader";
import Image from "next/image";
import { ArticleMeta } from "../../_components/ArticleMeta";
import { Discussion } from "../../_components/Community";
import { Lightbulb } from "@phosphor-icons/react/ssr";
import { Contents } from "../../_components/Contents";
import { DocumentLink } from "../../_components/DocumentLink";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { articleModules } from "../../_data/articles";
import { getPublishedArticle } from "../../../lib/content";
import { MarkdownArticle } from "../../_components/MarkdownArticle";
import { headingId } from "../../../lib/headings";
import { RelatedLinks } from "../../_components/RelatedLinks";

function headings(markdown = "") {
  return markdown
    .replace(/^`{3}[^\n]*\n[\s\S]*?^`{3}\s*$/gm, "")
    .split("\n")
    .filter((line) => /^##\s+/.test(line))
    .map((line) => {
      const text = line.replace(/^##\s+/, "");
      return { id: headingId(text), text };
    });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  return article
    ? {
        title: article.title,
        description: article.description,
        alternates: { canonical: `/articles/${slug}` },
        openGraph: {
          type: "article",
          title: article.title,
          description: article.description,
        },
      }
    : {};
}

export default async function ArticlePage({ params, searchParams }) {
  const { slug } = await params;
  const article = await getPublishedArticle(slug);
  if (!article) notFound();
  const toc =
    article.toc ||
    headings(
      article.body ??
        (await readFile(
          join(process.cwd(), "app/articles/_content", article.slug + ".mdx"),
          "utf8"
        ))
    );
  let LocalContent = null;
  if (article.source === "mdx" && articleModules[slug])
    LocalContent = (await articleModules[slug]()).default;
  return (
    <main id="main-content" className="article-page page-shell">
      <div className="article-layout">
        <article className="reading-card">
          <Discussion slug={slug}>
            <header className="article-header">
              <h1>{article.title}</h1>
              <ArticleMeta article={article} detail />
              <Reader slug={slug} />
              <div className="article-summary">
                <strong>
                  <Lightbulb weight="bold" aria-hidden="true" />
                  {article.source === "mdx" ? "AI 文章摘要" : "文章摘要"}
                </strong>
                <p>{article.summary || article.description}</p>
              </div>
            </header>
            {article.cover && (
              <Image
                className="note-cover"
                src={article.cover}
                width={1280}
                height={720}
                unoptimized
                alt=""
              />
            )}
            <div className="prose" id="article-body" tabIndex={-1}>
              {LocalContent ? <LocalContent /> : <MarkdownArticle>{article.body}</MarkdownArticle>}
            </div>
            <div className="large-tags">
              {article.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <NextChapter slug={slug} column={(await searchParams).column} />
          </Discussion>
          <footer className="article-end">
            <DocumentLink href="/articles">阅读其他文章</DocumentLink>
          </footer>
          <RelatedLinks current={article} kind="article" />
        </article>
        <Contents toc={toc} />
      </div>
    </main>
  );
}
