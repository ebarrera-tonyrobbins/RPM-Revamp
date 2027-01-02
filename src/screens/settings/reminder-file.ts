import { checksLeft } from "@/screens/leverage/handoffs";
import { findBlock, findPerson, nameOfBlock, nextPlanningDay } from "@/lib/data/select";
import type { Data, Day } from "@/lib/data/types";
import { today } from "@/lib/dates";
import type { Made } from "@/lib/transfer";

/*
 * Reminders as a calendar file. A website can't reach anyone while it's closed, but their own calendar can.
 * Times have no time zone on purpose, so 7 AM stays 7 AM when they travel.
 */

const CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const pad = (n: number) => String(n).padStart(2, "0");
const at = (day: Day, minute: number) => `${day.replaceAll("-", "")}T${pad(Math.floor(minute / 60))}${pad(minute % 60)}00`;
const plain = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
/** A line in a calendar file holds 75 bytes. The rest goes on the next one, after a space. */
function fold(line: string) {
  const bytes = new TextEncoder();
  const rows = [""];
  for (const letter of line) {
    if (bytes.encode(rows[rows.length - 1] + letter).length > 73) rows.push(" ");
    rows[rows.length - 1] += letter;
  }
  return rows.join("\r\n");
}

type Event = { id: string; name: string; note: string; day: Day; start: number; length: number; repeat?: string };

/** Check-ins from today on, for what's still in play */
export const checkInsAhead = (data: Data) =>
  data.handoffs
    .filter((handoff) => {
      const block = findBlock(data, handoff.blockId);
      return handoff.status !== "done" && block && !block.achievedOn && !block.resting;
    })
    .flatMap((handoff) => checksLeft(handoff).filter((check) => check.day >= today()).map((check) => ({ handoff, check })));

export function reminderFile(data: Data): Made {
  const { planningDay, planningTime, morningTime, eveningTime, reminders } = data.settings;
  const now = today();
  const events: Event[] = [
    ...(reminders.week ? [{ id: "week", name: "Plan my week", note: "What do I really want from this week?", day: nextPlanningDay(data, now), start: planningTime, length: 60, repeat: `FREQ=WEEKLY;BYDAY=${CODES[planningDay]}` }] : []),
    ...(reminders.morning ? [{ id: "morning", name: "Plan my day", note: "What do I really want from today?", day: now, start: morningTime, length: 15, repeat: "FREQ=DAILY" }] : []),
    ...(reminders.evening ? [{ id: "evening", name: "Close the day", note: "What was great today?", day: now, start: eveningTime, length: 15, repeat: "FREQ=DAILY" }] : []),
    ...(reminders.checkIns
      ? checkInsAhead(data).map(({ handoff, check }) => ({ id: check.id, name: `Check in with ${findPerson(data, handoff.personId)?.name.trim() || "someone"}`, note: nameOfBlock(findBlock(data, handoff.blockId)), day: check.day, start: morningTime, length: 15 }))
      : []),
  ];
  const stamp = `${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//RPM//Reminders//EN",
    ...events.flatMap(({ id, name, note, day, start, length, repeat }) => [
      "BEGIN:VEVENT",
      `UID:rpm-${id}@rpm`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${at(day, start)}`,
      `DURATION:PT${length}M`,
      ...(repeat ? [`RRULE:${repeat}`] : []),
      `SUMMARY:${plain(name)}`,
      `DESCRIPTION:${plain(note)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${plain(name)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return { name: "rpm-reminders.ics", type: "text/calendar", text: `${lines.map(fold).join("\r\n")}\r\n` };
}
