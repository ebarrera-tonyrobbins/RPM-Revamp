"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useData } from "@/lib/data/store";
import { change } from "./change";
import { giveFile } from "@/lib/give-file";
import { Say } from "./part";
import { checkInsAhead, reminderFile } from "./reminder-file";
import { REMINDERS, whenReminder } from "./words";

/** RPM can't send anything yet, and it says so. What does work today is the person's own calendar. */
export function Reminders() {
  const data = useData();
  const { reminders } = data.settings;
  const [given, setGiven] = useState("");
  const none = checkInsAhead(data).length === 0;
  const chosen = REMINDERS.filter(({ id }) => reminders[id]);
  // A check-in needs a day, or there's nothing to put in the file
  const any = chosen.some(({ id }) => id !== "checkIns" || !none);
  const now = JSON.stringify([reminders, data.settings.planningDay, data.settings.planningTime, data.settings.morningTime, data.settings.eveningTime]);
  return (
    <>
      <Say>RPM can&rsquo;t reach you while it&rsquo;s closed. Your own calendar can. Pick what you want to hear about, and add it there.</Say>
      <ul className="flex flex-col gap-4">
        {REMINDERS.map(({ id, name }) => (
          <li key={id}>
            <Checkbox
              label={name}
              description={id === "checkIns" && none ? "None are coming up. You pick the days when you hand something off." : whenReminder(id, data.settings)}
              checked={reminders[id]}
              onChange={(e) => change({ reminders: { ...reminders, [id]: e.target.checked } })}
            />
          </li>
        ))}
      </ul>
      {any && (
        <div className="settle flex flex-col items-start gap-3">
          <Button
            variant="secondary"
            icon={<Icon name="download" />}
            onClick={() => {
              giveFile(reminderFile(data));
              setGiven(now);
            }}
          >
            Get the calendar file
          </Button>
          <p role="status" className="text-label text-pretty text-muted">
            {given === now
              ? "Open rpm-reminders.ics to add them. RPM can’t change them after that, so if you pick other times here, change them there too."
              : "Nothing will remind you until you open this file in your calendar."}
          </p>
        </div>
      )}
    </>
  );
}
