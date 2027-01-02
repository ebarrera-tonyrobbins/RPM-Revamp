"use client";

import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { EmptyNote } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useTitle } from "@/components/shared/use-title";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/store";
import { findTopic, sourceOf } from "@/lib/learn/topics";
import { nextAfter } from ".";
import { exampleFor } from "./example";
import { ExampleLight } from "./example-light";
import { Line } from "./line";

const BACK = { label: "Learn RPM", path: "/learn" };

/** One answer: the short one, the whole one, and then their own words with something to do */
export function TopicScreen({ id }: { id: string }) {
  const data = useData();
  const now = useToday();
  const ui = useUi();
  const topic = findTopic(id);
  useTitle(topic?.title ?? "Learn RPM");
  if (!topic)
    return (
      <Page title="Learn RPM" back={BACK}>
        <EmptyNote
          action={
            <Button variant="secondary" onClick={() => ui.go("/learn")}>
              See everything
            </Button>
          }
        >
          This page isn&apos;t here.
        </EmptyNote>
      </Page>
    );
  const next = nextAfter(id);
  return (
    <main id="main" className="phone-end mx-auto w-full max-w-[52rem] px-4 pb-20 md:px-8">
      <div className="flex items-center justify-between pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:pt-7 md:pb-3">
        <button type="button" onClick={() => ui.go("/learn")} aria-label="Back to Learn RPM" className="press -ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-2 pr-3.5 text-label text-muted hover:bg-subtle hover:text-ink">
          <Icon name="left" />
          Learn RPM
        </button>
        <div className="flex items-center gap-1 md:hidden">{ui.corner}</div>
      </div>
      <article className="max-w-[38rem] pt-3 md:pt-5">
        <h1 className="text-result font-medium tracking-tight text-balance">{topic.title}</h1>
        <p className="mt-3 text-heading text-pretty text-muted">{topic.answer}</p>
        <div className="mt-7 flex flex-col gap-4 text-[17px] leading-7 text-pretty">
          {topic.text.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        {topic.quote && (
          <figure className="mt-8">
            <blockquote className="text-heading font-medium tracking-tight text-pretty">“{topic.quote.words}”</blockquote>
            <figcaption className="mt-1.5 text-caption text-muted">
              Tony Robbins, Day {topic.quote.track.replace(".", " track ")}
            </figcaption>
          </figure>
        )}
      </article>

      <div className="mt-11 md:mt-12">
        <ExampleLight key={id} example={exampleFor(id, data, now)} />
      </div>

      <div className="mt-6 flex max-w-[38rem] flex-col gap-1 text-caption text-pretty text-muted">
        <p>From {sourceOf(topic)}.</p>
        {topic.ours && <p>{topic.ours}</p>}
      </div>

      {next && (
        <section aria-labelledby="next" className="mt-14">
          <h2 id="next" className="text-label text-muted">
            Next
          </h2>
          <Line title={next.title} line={next.answer} onOpen={() => ui.go(`/learn/${next.id}`)} />
        </section>
      )}
    </main>
  );
}
