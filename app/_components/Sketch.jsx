import {
  Brain,
  TreeStructure,
  TerminalWindow,
  Graph,
  PlugsConnected,
  BookOpenText,
} from "@phosphor-icons/react/ssr";
const sketches = {
  "agent-book": [BookOpenText, "Agent Notes", "#e6edfc", "#4965ad"],
  "llm-pretrain": [Brain, "Transformer", "#eee8fa", "#7257a9"],
  "algorithm-templates": [
    TreeStructure,
    "C++ Algorithms",
    "#e0f3ef",
    "#2c756b",
  ],
  "hello-agents": [Graph, "Hello Agents", "#fdf0df", "#9d6237"],
  "llm-fullstack": [PlugsConnected, "Study Coach API", "#e2f1fb", "#436997"],
};
export function Sketch({ project }) {
  const [Glyph, label, paper, ink] = sketches[project.slug] || [
    TerminalWindow,
    project.title,
    "#e6edfc",
    "#4965ad",
  ];
  return (
    <div
      className="project-visual sketch"
      aria-hidden="true"
      style={{ backgroundColor: paper, color: ink }}
    >
      <Glyph weight="duotone" />
      <b>{label}</b>
    </div>
  );
}
