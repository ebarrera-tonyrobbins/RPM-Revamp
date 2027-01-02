"use client";

import { useParams } from "next/navigation";
import { ProjectScreen } from "@/screens/projects/project";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <ProjectScreen key={id} id={id} />;
}
