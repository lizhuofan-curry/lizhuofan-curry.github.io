import { projects } from "../_data/site-data";
import { Explore } from "../_components/Explore";
import { Archive } from "../_components/Archive";

export const metadata = {
  title: "小项目们",
  description: "Zhuo 的 AI 应用、协作工具与学习实验。",
  alternates: { canonical: "/projects" },
};
export default function Projects() {
  return (
    <main id="main-content" className="page-shell projects">
      <h1 className="sr-only">小项目们</h1>
      <Explore />
      <Archive base="/projects" items={projects} title="早期项目" />
    </main>
  );
}
