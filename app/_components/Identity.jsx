import { siteConfig } from "../_data/site";
export function Identity({ compact = false }) {
  const Title = compact ? "strong" : "h1";
  return (
    <div className="identity">
      <Title>
        Zhuo{" "}
        <a href={siteConfig.github} target="_blank" rel="noreferrer">
          @{siteConfig.github.split("/").pop()}
        </a>
      </Title>
      <p>
        {compact
          ? "软件工程学生，喜欢捣鼓 AI 和小工具。"
          : "学软件工程，写代码，也写笔记。"}
      </p>
    </div>
  );
}
