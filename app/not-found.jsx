import { DocumentLink } from "./_components/DocumentLink";
export default function NotFound() {
  return (
    <main id="main-content" className="page-shell empty-page">
      <span className="error-number">404</span>
      <h1>好像走到小路上了。</h1>
      <p>这个页面暂时不在这里，回首页继续逛逛吧。</p>
      <DocumentLink href="/" className="button primary">
        回到首页
      </DocumentLink>
    </main>
  );
}
