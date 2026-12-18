import { ProjectVisual } from "./ProjectVisual";
import { Icon } from "./Icon";
export function ProjectCard({ project }) {
  return (
    <a className="project-card" href={"/projects/" + project.slug}>
      <ProjectVisual project={project} />
      <div className="project-copy">
        <h3>
          {project.title}
          <Icon name="diagonal" />
        </h3>
        <p>{project.summary}</p>
      </div>
    </a>
  );
}
