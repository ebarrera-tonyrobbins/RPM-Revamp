"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/store";
import { openProjects } from "./data/read";
import { Aside } from "./list/aside";
import { Featured } from "./list/featured";
import { featuredOf, Others } from "./list/others";
import { Plans } from "./list/plans";
import { Reached } from "./list/reached";
import { isWriting, Start } from "./list/start";

/** What someone is going for that takes more than one Result. The one that moves next is on the light. */
export function ProjectsScreen() {
  const data = useData();
  const now = useToday();
  const open = openProjects(data);
  const [writing, setWriting] = useState(isWriting);
  // This page stays around, hidden, after someone goes to the project they started
  useEffect(() => () => setWriting(isWriting()), []);
  const leave = () => {
    setWriting(false);
    requestAnimationFrame(() => document.getElementById("start-project")?.focus());
  };
  const starting = writing || !open.length;
  const first = starting ? null : featuredOf(data, open, now);

  return (
    <Page
      title="Projects"
      actions={
        !starting && (
          <Button id="start-project" variant="secondary" icon={<Icon name="plus" size={14} />} onClick={() => setWriting(true)}>
            Start a project
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-12 md:gap-14">
        <div className="flex flex-col gap-9 md:gap-10">
          {starting ? <Start first={!open.length} onLeave={leave} /> : <Featured project={first!} />}
          <Others projects={open.filter((project) => project !== first)} />
        </div>
        <Plans />
        <Aside />
        <Reached />
      </div>
    </Page>
  );
}
