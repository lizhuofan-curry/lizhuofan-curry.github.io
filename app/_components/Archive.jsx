import { Numbers } from "./Community";
import { Icon } from "./Icon";
export function Archive({ items, base, title }) {
  const entries = items.filter((item) => item.archived);
  if (!entries.length) return null;
  return (
    <details className="archive">
      <summary>
        {title} · {entries.length}
      </summary>
      {entries.map(({ slug, title }) => (
        <a key={slug} href={base + "/" + slug}>
          <span>{title}</span>
          {base === "/articles" && <Numbers slug={slug} />}
          <Icon name="diagonal" size={18} />
        </a>
      ))}
    </details>
  );
}
