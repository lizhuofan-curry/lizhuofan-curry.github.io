import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { headingId } from "../../lib/headings";

export function MarkdownArticle({ children, preview = false }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      skipHtml
      components={{
        img: ({ src, alt }) => {
          const url =
            preview && src?.startsWith("/api/community?image=")
              ? src.replace("/api/community?", "/api/admin?")
              : src;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              loading="lazy"
              decoding="async"
              style={{ maxWidth: "100%", height: "auto", borderRadius: 12 }}
              src={url}
              alt={alt || ""}
            />
          );
        },
        h2: ({ children: headingChildren }) => (
          <h2 id={headingId(headingChildren)}>{headingChildren}</h2>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
