"use client";

import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { SectionTitle } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/store";
import { PARTS, TOPICS } from "@/lib/learn/topics";
import { exampleFor } from "./example";
import { Questions } from "./questions";
import { Line } from "./line";
import { TOURS } from "./tour/tours";

/** The method on one page: the three questions with their own answers, tours on their own plans, and every answer in one line */
export function LearnScreen() {
  const data = useData();
  const now = useToday();
  const ui = useUi();
  return (
    <Page
      title="Learn RPM"
      actions={
        <Button size="sm" variant="secondary" className="max-md:hidden!" icon={<Icon name="search" />} onClick={ui.openSearch}>
          Ask something
        </Button>
      }
    >
      <Questions example={exampleFor("three-questions", data, now)} />

      <section aria-labelledby="tours" className="mt-14 md:mt-16">
        <SectionTitle id="tours">A minute, on your own plans</SectionTitle>
        <ul className="mt-1 grid gap-x-8 md:grid-cols-2">
          {TOURS.map((tour) => (
            <li key={tour.id}>
              <Line title={tour.title} line={tour.line} onOpen={() => ui.go(`${tour.path}?tour=${tour.id}`)} />
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 flex flex-col gap-10 md:mt-16 md:gap-12">
        {PARTS.map((part) => (
          <section key={part.name} aria-label={part.name} className="grid gap-x-8 gap-y-1 md:grid-cols-[11rem_minmax(0,1fr)]">
            <h2 className="text-label text-pretty text-muted md:pt-3">{part.name}</h2>
            <ul>
              {part.topics.map((topic) => (
                <li key={topic.id}>
                  <Line title={topic.title} line={topic.answer} onOpen={() => ui.go(`/learn/${topic.id}`)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-14 max-w-prose text-caption text-pretty text-muted">
        In our own words, from the course Time of Your Life. Every page says where to find it there.
      </p>
    </Page>
  );
}

export const nextAfter = (id: string) => TOPICS[TOPICS.findIndex((topic) => topic.id === id) + 1];
