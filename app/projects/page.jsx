import { getPublishedProjects } from "../../lib/content";
export const dynamic = "force-dynamic";
import { Explore } from "../_components/Explore";
import { Archive } from "../_components/Archive";

export const metadata = {
  title: "小项目们",
  description: "Zhuo 的 AI 应用、协作工具与学习实验。",
  alternates: { canonical: "/projects" },
};
export default async function Projects() {
  const projects = await getPublishedProjects();
  return (
    <main id="main-content" className="page-shell projects">
      <h1 className="sr-only">小项目们</h1>
      <Explore projects={projects} />
      <Archive base="/projects" items={projects} title="早期项目" />
    </main>
  );
}
