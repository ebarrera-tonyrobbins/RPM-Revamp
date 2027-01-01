"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { addDays, format, nameOf, today } from "@/lib/dates";
import { newId, settled, type Block, type Category, type Project, type Win } from "@/lib/rpm";
import { closeness, colorOf, daysUntil, nextColor, update, useData } from "@/lib/store";
import { Atmosphere } from "./atmosphere";
import { Choice, Icon, InlineText, Label, PhoneBar, Segments } from "./bits";
import { makeResult } from "./today";
import { useUi } from "./ui-context";

function goTo(hash: string) {
  location.hash = hash;
}

/** A list beside what's open. On a phone it's one or the other. */
function Split({ name, title, action, phoneAction, list, detail, back }: { name: string; title: string; action?: ReactNode; phoneAction?: ReactNode; list: ReactNode; detail: ReactNode; back: boolean }) {
  return (
    <div className="flex min-h-0 flex-1">
      <aside aria-label={title} className={`phone-end min-h-0 w-full flex-col overflow-auto border-r border-line bg-surface max-md:border-0 max-md:bg-transparent lg:flex lg:w-88 lg:shrink-0 ${back ? "hidden" : "flex"}`}>
        <div className="px-4 pb-3 md:hidden">
          <PhoneBar title={title}>{phoneAction}</PhoneBar>
        </div>
        <div className="hidden items-center justify-between gap-2 px-4 py-3 sm:px-6 md:flex">
          <h1 className="text-title font-semibold">{title}</h1>
          {action}
        </div>
        {list}
      </aside>
      <main className={`min-w-0 flex-1 phone-end overflow-auto px-3 pb-4 sm:px-6 md:py-4 lg:block lg:py-8 ${back ? "" : "hidden"}`}>
        <div className="mb-3 px-1 md:hidden">
          <PhoneBar back={{ label: title, href: `#${name}` }} />
        </div>
        <div className="mb-4 hidden md:block lg:hidden">
          <Button size="sm" variant="ghost" icon={<Icon name="left" />} onClick={() => goTo(name)}>
            {title}
          </Button>
        </div>
        <div className="mx-auto max-w-3xl">{detail}</div>
      </main>
    </div>
  );
}

function Row({ href, on, color, title, children }: { href: string; on: boolean; color: string; title: string; children?: ReactNode }) {
  return (
    <li className={color}>
      <a
        href={`#${href}`}
        aria-current={on || undefined}
        className={`block px-4 py-3 -outline-offset-2 outline-ink hover:bg-subtle focus-visible:outline-2 max-md:mx-3 max-md:mb-3 max-md:rounded-[22px] max-md:bg-surface max-md:py-4 sm:px-6 ${on ? "lg:bg-life-soft" : ""}`}
      >
        <span className="block text-label font-semibold wrap-anywhere text-life max-md:text-body">{title}</span>
        {children}
      </a>
    </li>
  );
}

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <h2 className="mb-1 text-caption text-muted">{label}</h2>
    {children}
  </div>
);

function Results({ blocks, onAdd, title = "Results" }: { blocks: Block[]; onAdd: () => void; title?: string }) {
  const ui = useUi();
  const data = useData();
  return (
    <section>
      <Label
        action={
          <Button size="sm" variant="ghost" icon={<Icon name="plus" />} onClick={onAdd}>
            New Result
          </Button>
        }
      >
        {title}
      </Label>
      <ul className={`border-t border-line max-md:mt-2 max-md:rounded-[22px] max-md:border-0 max-md:bg-surface max-md:px-4 ${blocks.length ? "" : "hidden"}`}>
        {blocks.map((block) => (
          <li key={block.id} className={`${colorOf(data, block.categoryId)} border-b border-line max-md:last:border-0`}>
            <button type="button" onClick={() => ui.openBlock(block.id)} className="flex w-full cursor-pointer items-center gap-4 py-3 text-left -outline-offset-2 outline-ink hover:bg-subtle focus-visible:outline-2">
              <span className="min-w-0 flex-1">
                <span className={`block text-label font-semibold wrap-anywhere ${block.achieved ? "text-muted line-through" : ""}`}>{block.result || "Untitled Result"}</span>
                <span className="block text-label text-muted">{block.purpose}</span>
                <span className="mt-1 block text-caption text-muted">
                  {block.achieved ? "Got it" : `${block.actions.filter(settled).length} of ${block.actions.length} actions settled`}
                </span>
              </span>
              <Icon name="right" />
            </button>
          </li>
        ))}
      </ul>
      {!blocks.length && <p className="py-3 text-label text-muted">No Results here yet.</p>}
    </section>
  );
}

function dueIn(day: string) {
  const left = daysUntil(day, today());
  if (left < 0) return `Was set for ${format(day, { month: "long", day: "numeric" })}`;
  return `${format(day, { month: "long", day: "numeric" })}, ${left === 1 ? "1 day" : `${left} days`} from now`;
}

export function Projects({ id }: { id: string }) {
  const data = useData();
  const ui = useUi();
  const project = data.projects.find((other) => other.id === id) ?? data.projects[0];
  const progress = (one: Project) => {
    const blocks = data.blocks.filter((block) => block.projectId === one.id);
    return { got: blocks.filter((block) => block.achieved).length, of: blocks.length, blocks };
  };
  const edit = (change: Partial<Project>) =>
    update((draft) => {
      draft.projects = draft.projects.map((other) => (other.id === project.id ? { ...other, ...change } : other));
    });
  const add = () => {
    const made = newId();
    update((draft) => void draft.projects.push({ id: made, categoryId: data.categories[0]?.id ?? "", result: "", purpose: "", due: addDays(today(), 90) }));
    goTo(`projects-${made}`);
  };
  const now = project && progress(project);

  return (
    <Split
      name="projects"
      title="Projects"
      back={Boolean(id && project)}
      action={
        <Button size="sm" variant="secondary" icon={<Icon name="plus" />} onClick={add}>
          New
        </Button>
      }
      phoneAction={<IconButton size="sm" label="New project" icon={<Icon name="plus" />} onClick={add} />}
      list={
        data.projects.length ? (
          <ul>
            {data.projects.map((one) => {
              const { got, of } = progress(one);
              return (
                <Row key={one.id} color={colorOf(data, one.categoryId)} href={`projects-${one.id}`} on={one.id === project?.id} title={one.result || "Untitled project"}>
                  <span className="mt-1 mb-2 block text-caption text-muted">
                    {got} of {of} Results, {format(one.due, { month: "short", day: "numeric" })}
                  </span>
                  <Segments label="Results so far" value={got} total={of} />
                </Row>
              );
            })}
          </ul>
        ) : (
          <p className="px-4 text-label text-muted sm:px-6">A project is a bigger Result that takes several smaller ones to reach.</p>
        )
      }
      detail={
        project &&
        now && (
          <div className={`flex flex-col gap-8 ${colorOf(data, project.categoryId)}`}>
            <div className="field rounded-card px-5 pt-6 max-md:rounded-[28px] pb-36 sm:px-8 sm:pt-8 sm:pb-14">
              <Atmosphere up={now.of ? now.got / now.of : 0} />
              <div className="sm:max-w-[68%]">
                <InlineText label="Project Result" placeholder="The big Result" value={project.result} onChange={(result) => edit({ result })} className="text-result font-semibold tracking-tight" />
                <h2 className="mt-6 text-label">Why it&apos;s a must</h2>
                <InlineText label="Project Purpose" placeholder="What will this give me? Who is it for?" value={project.purpose} onChange={(purpose) => edit({ purpose })} className="mt-1 text-heading font-medium tracking-tight" />
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-4 max-md:rounded-[22px] max-md:bg-surface max-md:p-4">
              <TextField type="date" label="By when" value={project.due} onChange={(e) => e.target.value && edit({ due: e.target.value })} />
              <p className="pb-1 text-label text-muted">{dueIn(project.due)}</p>
              <Choice
                label="Category"
                variant="secondary"
                items={data.categories.map((one) => ({ label: one.name, checked: one.id === project.categoryId, onSelect: () => edit({ categoryId: one.id }) }))}
              >
                {data.categories.find((one) => one.id === project.categoryId)?.name ?? "Choose a category"}
              </Choice>
            </div>
            <div>
              <div className="mb-4">
                <Segments label="Results so far" value={now.got} total={now.of} />
              </div>
              <Results title="Results that get me there" blocks={now.blocks} onAdd={() => ui.openBlock(makeResult([], { projectId: project.id, categoryId: project.categoryId }))} />
            </div>
          </div>
        )
      }
    />
  );
}

export function Life({ id }: { id: string }) {
  const data = useData();
  const ui = useUi();
  const category = data.categories.find((other) => other.id === id);
  const edit = (change: Partial<Category>) =>
    update((draft) => {
      draft.categories = draft.categories.map((other) => (other.id === id ? { ...other, ...change } : other));
    });
  const add = (area: Category["area"]) => {
    const made = newId();
    update((draft) => void draft.categories.push({ id: made, area, color: nextColor(data), name: "", vision: "", purpose: "", roles: "", oneYear: "", ninetyDays: "" }));
    goTo(`life-${made}`);
  };
  const text = (key: "roles" | "oneYear" | "ninetyDays", label: string, placeholder: string) =>
    category && (
      <Field label={label}>
        <InlineText label={label} placeholder={placeholder} value={category[key]} onChange={(value) => edit({ [key]: value })} className="text-title font-semibold" />
      </Field>
    );

  if (!category) {
    return (
      <main className="phone-end life-dusk min-h-0 flex-1 overflow-auto">
        <div className="field px-4 pb-44 sm:px-6 sm:pb-48 md:pt-12">
          <Atmosphere up={0.7} />
          <PhoneBar title="My Life" />
          <div className="mx-auto max-w-6xl">
            <h1 className="text-label font-semibold max-md:hidden">My Life</h1>
            <div className="mt-2 max-w-3xl max-md:mt-6">
              <InlineText
                label="My ultimate vision"
                placeholder="The life I want to live"
                value={data.vision}
                onChange={(vision) => update((draft) => void (draft.vision = vision))}
                className="text-result font-semibold tracking-tight"
              />
              <InlineText
                label="My ultimate purpose"
                placeholder="Why I'm here"
                value={data.purpose}
                onChange={(purpose) => update((draft) => void (draft.purpose = purpose))}
                className="mt-4 text-heading font-medium tracking-tight"
              />
            </div>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-3 py-8 max-md:relative max-md:-mt-7 max-md:rounded-t-[28px] max-md:bg-page max-md:py-5 sm:px-6">
          {(["Personal", "Professional"] as const).map((area) => (
            <section key={area}>
              <div className="mb-3 max-md:px-1">
                <Label
                  action={
                    <Button size="sm" variant="ghost" icon={<Icon name="plus" />} aria-label={`Add a ${area.toLowerCase()} category`} onClick={() => add(area)}>
                      Add
                    </Button>
                  }
                >
                  {area}
                </Label>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {data.categories
                  .filter((one) => one.area === area)
                  .map((one) => {
                    const mine = data.blocks.filter((block) => block.categoryId === one.id);
                    return (
                      <li key={one.id} className={colorOf(data, one.id)}>
                        <a href={`#life-${one.id}`} className="field flex h-full min-h-56 flex-col rounded-card p-5 pb-28 max-md:min-h-48 max-md:rounded-[28px] outline-offset-2 outline-ink focus-visible:outline-2">
                          <Atmosphere up={mine.length ? mine.reduce((sum, block) => sum + closeness(block), 0) / mine.length : 0.1} />
                          <span className="text-heading font-semibold tracking-tight">{one.name || "Name this category"}</span>
                          <span className="mt-2 max-w-md text-body">{one.vision || "What does it look like at its best?"}</span>
                        </a>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </div>
      </main>
    );
  }
  return (
    <main className={`phone-end min-h-0 flex-1 overflow-auto bg-life-soft ${colorOf(data, id)}`}>
      <div className="field px-4 pb-44 sm:px-6 sm:pb-20 md:pt-4">
        <Atmosphere up={0.7} />
        <PhoneBar back={{ label: "My Life", href: "#life" }} />
        <div className="mx-auto max-w-5xl">
          <div className="-ml-3 max-md:hidden">
            <Button size="sm" variant="ghost" icon={<Icon name="left" />} onClick={() => goTo("life")}>
              My Life
            </Button>
          </div>
          <div className="mt-4 sm:max-w-[68%]">
            <InlineText label="Category name" placeholder="A name that excites me" value={category.name} onChange={(name) => edit({ name })} className="text-display font-semibold tracking-tighter" />
            <h2 className="mt-6 text-label">My vision</h2>
            <InlineText label="My ultimate vision" placeholder="What it looks like at its best" value={category.vision} onChange={(vision) => edit({ vision })} className="mt-1 text-heading font-medium tracking-tight" />
            <h2 className="mt-6 text-label">Why it&apos;s a must</h2>
            <InlineText label="My purpose" placeholder="Who is it for?" value={category.purpose} onChange={(purpose) => edit({ purpose })} className="mt-1 text-heading font-medium tracking-tight" />
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-8 max-md:relative max-md:-mt-7 max-md:gap-6 max-md:rounded-t-[28px] max-md:bg-life-soft max-md:px-3 max-md:pt-3 sm:px-6">
        <div className="grid gap-8 max-md:gap-4 max-md:rounded-[22px] max-md:bg-surface max-md:p-4 sm:grid-cols-3">
          {text("roles", "Who I am here", "My roles")}
          {text("oneYear", "My 1-year outcome", "What I want a year from now")}
          {text("ninetyDays", "My 90-day outcome", "What I want in the next 90 days")}
        </div>
        <Results blocks={data.blocks.filter((block) => block.categoryId === id)} onAdd={() => ui.openBlock(makeResult([], { categoryId: id }))} />
      </div>
    </main>
  );
}

export function Journal() {
  const data = useData();
  const [kind, setKind] = useState<Win["kind"]>("win");
  const [show, setShow] = useState<"all" | Win["kind"]>("all");
  const [text, setText] = useState("");
  const wins = data.wins.filter((win) => show === "all" || win.kind === show);
  const days = [...new Set(wins.map((win) => win.day))].sort().reverse();
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    update((draft) => void draft.wins.unshift({ id: newId(), day: today(), kind, text: text.trim() }));
    setText("");
  };
  return (
    <main className="phone-end life-dusk min-h-0 flex-1 overflow-auto">
      <div className="field px-4 pb-44 sm:px-6 md:pt-12">
        <Atmosphere up={0.85} />
        <PhoneBar title="Journal" />
        <div className="mx-auto max-w-5xl">
          <h1 className="text-label font-semibold max-md:hidden">Journal</h1>
          <p className="mt-2 max-md:mt-6 max-w-2xl text-result font-semibold tracking-tight text-balance">Look at the life you&apos;re already living.</p>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-3 pb-10 sm:px-6">
        <form onSubmit={add} className="relative -mt-16 mb-10 rounded-card max-md:mb-6 max-md:rounded-[28px] bg-surface p-4 shadow-lg sm:p-5">
          <SegmentedControl
            aria-label="Kind"
            size="sm"
            value={kind}
            onChange={setKind}
            options={[
              { value: "win", label: "A win" },
              { value: "moment", label: "A magic moment" },
            ]}
          />
          <div className="mt-3 flex gap-2">
            <TextField
              className="flex-1"
              size="lg"
              aria-label={kind === "win" ? "A win" : "A magic moment"}
              placeholder={kind === "win" ? "What did you make happen?" : "What do you want to remember?"}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <Button type="submit" disabled={!text.trim()}>
              Save
            </Button>
          </div>
        </form>
        <SegmentedControl
          aria-label="Show"
          variant="underline"
          value={show}
          onChange={setShow}
          options={[
            { value: "all", label: "Everything" },
            { value: "win", label: "Wins" },
            { value: "moment", label: "Magic moments" },
          ]}
        />
        {days.map((day) => (
          <section key={day} className="mt-8">
            <h2 className="mb-2 text-label font-semibold">
              {daysUntil(today(), day) < 7 ? nameOf(day) : format(day, { month: "long", day: "numeric", year: "numeric" })}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {wins
                .filter((win) => win.day === day)
                .map((win) => (
                  <li
                    key={win.id}
                    className={`${colorOf(data, win.categoryId)} flex min-h-44 flex-col justify-between rounded-card p-5 max-md:rounded-[28px] ${win.kind === "win" ? "field" : "bg-life-light text-ink"}`}
                  >
                    {win.kind === "win" && <Atmosphere up={0.6} />}
                    <p className="text-heading font-semibold tracking-tight text-balance wrap-anywhere">{win.text}</p>
                    <div className="mt-6 flex items-center justify-between gap-4 text-label">
                      <span className={win.kind === "win" ? "rounded-small bg-life px-2 py-1" : ""}>{win.kind === "win" ? "Win" : "Magic moment"}</span>
                      <DropdownMenu
                        align="end"
                        aria-label={`More for ${win.text}`}
                        items={[{ label: "Delete", danger: true, onSelect: () => update((draft) => void (draft.wins = draft.wins.filter((other) => other.id !== win.id)), "Entry deleted") }]}
                        trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${win.text}`} icon={<Icon name="more" />} />}
                      />
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
        {!days.length && <p className="mt-8 text-body text-muted">Nothing here yet. What made you smile today?</p>}
      </div>
    </main>
  );
}
