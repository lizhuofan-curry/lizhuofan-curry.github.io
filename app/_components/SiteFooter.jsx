import { DocumentLink } from "./DocumentLink";
export function SiteFooter() {
  return (
    <footer className="footer">
      <div><DocumentLink href="/guestbook">留言板</DocumentLink>　<DocumentLink href="/privacy">隐私说明</DocumentLink></div>
      <DocumentLink className="signature" href="/">
        © {new Date().getFullYear()} ZHUO’S HOUSE
      </DocumentLink>
    </footer>
  );
}
