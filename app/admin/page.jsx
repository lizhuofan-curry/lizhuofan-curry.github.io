import Console from "./Console";
import "./admin.css";

export const metadata = {
  title: "小屋管理",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};
export default function Admin() {
  return (
    <main id="main-content" className="admin">
      <Console />
    </main>
  );
}
