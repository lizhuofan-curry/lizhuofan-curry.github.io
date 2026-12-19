import Timeline from "./Timeline";
export const metadata = {
  title: "个人动态",
  description: "按月翻看小屋里的学习、篮球和生活片段。",
  alternates: { canonical: "/moments" },
};
export default function Moments() {
  return (
    <main id="main-content" className="page-shell moment-page">
      <Timeline />
    </main>
  );
}
