"use client";

import { YouDidIt } from "@/components/shared/celebration";
import { colorOf } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { nameOfProject, partsOf } from "../data/read";
import { many } from "../words";

/** The same moment as a reached Result, for a whole project */
export function Celebration({ project, onClose }: { project: Project; onClose: () => void }) {
  const data = useData();
  const left = partsOf(data, project).open.length;
  return <YouDidIt label="You got what you were after" color={colorOf(data, project.categoryId)} name={nameOfProject(project)} purpose={project.purpose} left={left && `${many(left, "Result")} ${left === 1 ? "is" : "are"} left over`} onClose={onClose} />;
}
