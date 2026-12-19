"use client";
import { useProfile } from "./Presence";
import { defaults } from "./Profile";
export function Identity({ compact = false, preview = false }) {
  const Title = compact || preview ? "strong" : "h1";
  const p = useProfile() || defaults;
  const github = p.links.find(
    (x) => x.icon === "github" && /^https:\/\/github\.com\/[a-z0-9-]+\/?$/i.test(x.url)
  );
  const handle = github && "@" + github.url.split("/")[3];
  const line = compact ? p.bio : p.signature;
  return (
    <div className="identity">
      <Title>
        {p.name}{" "}
        {github &&
          (preview ? (
            <span className="preview-handle">{handle}</span>
          ) : (
            <a href={github.url} target="_blank" rel="noreferrer">
              {handle}
            </a>
          ))}
      </Title>
      {line && <p>{line}</p>}
    </div>
  );
}
