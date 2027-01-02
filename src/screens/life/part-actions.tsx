"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Dot } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { categoriesOf, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { nameOfProject } from "@/screens/projects/data/read";
import { deletePart, inWords, putAway, putTogether, runningIn } from "./changes";
import { isBare, nameOfPart } from "./parts";

/** Putting a part of life away, together with another one, or out. What's still going on in it gets one question, and it's always one Undo. */
export function usePartActions(category: Category, { page = false }: { /** On its own page, which closes when the part is gone */ page?: boolean } = {}): { items: DropdownMenuItem[]; dialog: ReactNode } {
  const data = useData();
  const ui = useUi();
  const [asking, setAsking] = useState<"away" | "delete" | null>(null);
  const name = nameOfPart(category);
  const others = categoriesOf(data).filter((one) => one.id !== category.id);
  const { results, projects } = runningIn(data, category.id);
  const running = results.length + projects.length;
  const unfinished = { results: data.blocks.filter((one) => one.categoryId === category.id && !one.achievedOn), projects: data.projects.filter((one) => one.categoryId === category.id && !one.achievedOn) };
  const leave = (to = "/life") => page && ui.go(to);

  const away = (everything: boolean) => {
    setAsking(null);
    leave();
    update((draft) => putAway(draft, category.id, everything), !running ? `${name} is put away` : everything ? `${name} is put away, with what was open in it` : `${name} is put away. What's open stays in your plan.`);
  };
  const gone = (to: string | null, where = "") => {
    setAsking(null);
    leave();
    update((draft) => deletePart(draft, category.id, to), where ? `${name} is deleted. Everything in it is in ${where} now.` : `${name} is deleted`);
  };

  const items: DropdownMenuItem[] = [
    ...(others.length
      ? [
          {
            label: "Put together with",
            icon: page && <Icon name="link" />,
            divider: true,
            submenu: others.map((one) => ({
              label: nameOfPart(one),
              icon: (
                <span className={`life-${one.color}`}>
                  <Dot className="block size-2.5!" />
                </span>
              ),
              onSelect: () => {
                leave(`/life/${one.id}`);
                update((draft) => putTogether(draft, category.id, one.id), `Now together in ${nameOfPart(one)}`);
              },
            })),
          },
        ]
      : []),
    ...(category.archived || isBare(data, category) ? [] : [{ label: "Put it away", description: "Nothing in it is lost", icon: page && <Icon name="rest" />, divider: !others.length, onSelect: () => (running ? setAsking("away") : away(false)) }]),
    { label: "Delete", danger: true, icon: page && <Icon name="trash" />, divider: true, onSelect: () => (unfinished.results.length + unfinished.projects.length ? setAsking("delete") : gone("")) },
  ];

  const close = (open: boolean) => !open && setAsking(null);
  const words = inWords(results.length, projects.length);
  const open = [...projects.map(nameOfProject), ...results.map(nameOfBlock)];
  const dialog = asking && createPortal(
    // Outside the part of life, so its buttons don't take its color. A press in here isn't a press on the part behind it.
    <div className="contents" onPointerDown={(e) => e.stopPropagation()}>
      {asking === "away" ? (
        <Dialog
          open
          onOpenChange={close}
          title={`${words[0].toUpperCase()}${words.slice(1)} ${running === 1 ? "is" : "are"} still open here`}
          footer={
            <>
              <Button variant="secondary" onClick={() => away(false)}>
                Keep {running === 1 ? "it" : "them"} in my plan
              </Button>
              <Button onClick={() => away(true)}>Set {running === 1 ? "it" : "them"} aside too</Button>
            </>
          }
        >
          <ul className="flex flex-col gap-1.5 text-body font-medium text-ink">
            {open.slice(0, 3).map((text, i) => (
              <li key={i} className="line-clamp-2 wrap-anywhere">
                {text}
              </li>
            ))}
            {open.length > 3 && <li className="font-normal text-muted">and {open.length - 3} more</li>}
          </ul>
          <p className="mt-4 text-label text-pretty text-muted">Set aside, {running === 1 ? "it leaves" : "they leave"} your weeks and days, and {running === 1 ? "its" : "their"} Block Time is free again. All of it comes back when you bring this part of life back.</p>
        </Dialog>
      ) : (
        <Dialog open onOpenChange={close} title={`Where should its ${unfinished.results.length ? "Results" : "projects"} go?`} description={`Everything in ${name} moves along. Only its own page goes away: the vision, the roles and the outcomes.`}>
          <ul className="-mx-2 flex flex-col">
            {others.map((one) => (
              <li key={one.id} className={`life-${one.color}`}>
                <Choice onClick={() => gone(one.id, nameOfPart(one))}>
                  <Dot />
                  <span className="line-clamp-2 min-w-0 wrap-anywhere">{nameOfPart(one)}</span>
                </Choice>
              </li>
            ))}
            {!others.length && (
              <li>
                <Choice onClick={() => gone("")}>Keep them without a part of life</Choice>
              </li>
            )}
            <li className="mt-1 border-t border-line pt-1">
              <Choice onClick={() => gone(null)}>
                <span>
                  Delete what&apos;s open too
                  <span className="block text-label text-muted">What you reached stays in your Journal</span>
                </span>
              </Choice>
            </li>
          </ul>
        </Dialog>
      )}
    </div>,
    document.body,
  );
  return { items, dialog };
}

const Choice = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="press flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-control px-2 py-2 text-left text-body text-ink hover:bg-subtle">
    {children}
  </button>
);
