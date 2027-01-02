"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Icon, type IconName } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { useData } from "@/lib/data/store";
import { CHOICES } from "@/lib/product-choices";

const PAGES: { path: string; name: string; short: string; icon: IconName }[] = [
  { path: "/today", name: "Today", short: "Today", icon: "today" },
  { path: "/week", name: "This Week", short: "Week", icon: "week" },
  ...(CHOICES.projectsIsMainPage ? [{ path: "/projects", name: "Projects", short: "Projects", icon: "projects" as const }] : []),
  { path: "/life", name: "My Life", short: "My Life", icon: "life" },
  { path: "/journal", name: "Journal", short: "Journal", icon: "journal" },
];
const isOn = (here: string, path: string) => here === path || here.startsWith(`${path}/`);

/** Search and the profile photo, with everything that isn't a main page behind it */
export function Corner() {
  const ui = useUi();
  const { settings, welcomed } = useData();
  // On the first visit there's nothing to search yet, and no settings to open
  if (!welcomed) return null;
  return (
    <>
      <button type="button" aria-label="Search" title="Search (/)" onClick={ui.openSearch} className="press flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-subtle md:size-9">
        <Icon name="search" size={19} />
      </button>
      <DropdownMenu
        align="end"
        aria-label="You and your settings"
        items={[
          { label: "Learn RPM", icon: <Icon name="book" />, onSelect: () => ui.go("/learn") },
          { label: "With others", description: "What you've handed off", icon: <Icon name="person" />, onSelect: () => ui.go("/leverage") },
          { label: "Bring in your plans", icon: <Icon name="upload" />, onSelect: () => ui.go("/import") },
          { label: "Settings", icon: <Icon name="gear" />, divider: true, onSelect: () => ui.go("/settings") },
        ]}
        trigger={({ triggerProps }) => (
          <button type="button" {...triggerProps} aria-label="You and your settings" className="press flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-subtle md:size-9">
            {settings.name || settings.photo ? <Avatar name={settings.name} src={settings.photo || undefined} size={32} aria-hidden="true" /> : <Icon name="person" size={19} />}
          </button>
        )}
      />
    </>
  );
}

export function TopBar() {
  const here = usePathname();
  const ui = useUi();
  return (
    <header className="sticky top-0 z-40 hidden border-b border-line bg-page/90 backdrop-blur-md md:block">
      <div className="mx-auto flex h-15 max-w-[76rem] items-center gap-2 px-8 max-lg:px-5">
        <Link href="/today" className="mr-4 thumb:-ml-0.5 thumb:px-0.5 thumb:py-2.5 text-title font-semibold tracking-tight max-lg:mr-1">
          RPM
        </Link>
        <nav aria-label="Main" className="flex flex-1 items-center gap-0.5">
          {PAGES.map((page) => (
            <Link
              key={page.path}
              href={page.path}
              aria-current={isOn(here, page.path) ? "page" : undefined}
              className={`press flex h-9 thumb:h-11 items-center rounded-full px-3.5 text-label max-lg:px-2.5 ${isOn(here, page.path) ? "bg-subtle font-medium" : "text-muted hover:text-ink"}`}
            >
              {page.name}
            </Link>
          ))}
        </nav>
        <Corner />
        <Button className="ml-1" size="sm" icon={<Icon name="plus" size={14} />} title="Capture (C)" onClick={() => ui.openCapture()}>
          Capture
        </Button>
      </div>
    </header>
  );
}

export function PhoneBar() {
  const here = usePathname();
  const ui = useUi();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2 bg-linear-to-t from-page from-35% to-transparent px-3 pt-8 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
      <nav aria-label="Main" className="float pointer-events-auto flex h-15 max-w-sm min-w-0 flex-1 items-center rounded-full p-1">
        {PAGES.map((page) => {
          const on = isOn(here, page.path);
          return (
            <Link
              key={page.path}
              href={page.path}
              aria-current={on ? "page" : undefined}
              className={`press flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-3.5 tracking-tight ${on ? "bg-subtle font-medium" : "text-muted"}`}
            >
              <Icon name={page.icon} size={19} />
              {page.short}
            </Link>
          );
        })}
      </nav>
      <button type="button" aria-label="Capture" onClick={() => ui.openCapture()} className="press pointer-events-auto flex size-15 shrink-0 cursor-pointer items-center justify-center rounded-full bg-(--aui-primary) text-(--aui-on-primary) shadow-float max-[340px]:size-12">
        <Icon name="plus" size={22} />
      </button>
    </div>
  );
}
