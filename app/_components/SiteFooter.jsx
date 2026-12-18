import { DocumentLink } from "./DocumentLink";
export function SiteFooter() {
  return (
    <footer className="footer">
      <DocumentLink href="/privacy">隐私说明</DocumentLink>
      <DocumentLink className="signature" href="/">
        © {new Date().getFullYear()} ZHUO’S HOUSE
      </DocumentLink>
    </footer>
  );
}
