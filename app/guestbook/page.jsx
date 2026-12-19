import { Discussion } from "../_components/Community";
import { Chats } from "@phosphor-icons/react/ssr";
export const metadata = {
  title: "留言板",
  description: "给 Zhuo 留一句话。",
  alternates: { canonical: "/guestbook" },
};
export default function Guestbook() {
  return (
    <main id="main-content" className="page-shell blog">
      <div className="posts board">
        <h1>
          <Chats aria-hidden="true" />
          留言板
        </h1>
        <p>路过这里，想聊点什么？可以分享近况，也可以给小屋提个建议。</p>
        <Discussion slug=":guestbook" />
      </div>
    </main>
  );
}
