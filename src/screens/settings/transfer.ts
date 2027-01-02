/*
 * A stand-in. The real functions are being built in src/lib/transfer with the same names and the same shape.
 * To swap them in, replace everything in this file with:
 *   export { exportAll, exportReadable } from "@/lib/transfer";
 */
import type { Data } from "@/lib/data/types";
import { today } from "@/lib/dates";

export type Copy = { name: string; type: string; text: string };

export const exportAll = (data: Data): Copy => ({ name: `rpm-copy-${today()}.json`, type: "application/json", text: JSON.stringify(data, null, 2) });

export function exportReadable(data: Data): Copy {
  const list = (title: string, lines: string[]) => (lines.length ? [`## ${title}`, "", ...lines, ""] : []);
  const text = [
    data.settings.name ? `# ${data.settings.name}'s plans` : "# My plans",
    "",
    ...[data.vision, data.purpose].filter(Boolean).flatMap((line) => [line, ""]),
    ...list(
      "Results",
      data.blocks.flatMap((block) => [
        `### ${block.result || "A Result without a name yet"}`,
        ...(block.purpose ? [`Why: ${block.purpose}`] : []),
        ...block.actions.map((action) => `- ${action.text}${action.must ? " (must)" : ""}${action.status === "done" ? ", done" : ""}`),
        "",
      ]),
    ),
    ...list("Parts of life", data.categories.map((one) => `- ${[one.name, one.vision, one.purpose].filter(Boolean).join(". ")}`)),
    ...list("Still on my mind", data.thoughts.map((one) => `- ${one.text}`)),
    ...list("Wins and moments", data.wins.map((one) => `- ${one.day}: ${one.text}`)),
  ].join("\n");
  return { name: `rpm-plans-${today()}.md`, type: "text/markdown", text };
}
