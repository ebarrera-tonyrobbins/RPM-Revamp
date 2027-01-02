import type { Found } from "./found";
import { NoPlans, readJson, TooNew } from "./json";
import { NoColumns, readTable } from "./table";

/** Why a file couldn't be read, and what to do about it */
export type Trouble = { title: string; text: string };
export const isTrouble = (one: Found | Trouble): one is Trouble => "title" in one;

const MOST = 60 * 1024 * 1024;
const CSV = "Save it as CSV there, and choose that file.";

const starts = (bytes: Uint8Array, ...signs: number[]) => signs.every((sign, i) => bytes[i] === sign);
/** Files that hold something else than text */
function otherKind(bytes: Uint8Array, name: string): Trouble | null {
  const sheet = /\.(xlsx?|xlsm|numbers|ods)$/i.test(name);
  if (sheet || starts(bytes, 0xd0, 0xcf, 0x11, 0xe0)) return { title: "This is a spreadsheet file", text: `We can't look inside it here. Open it in the app it came from. ${CSV}` };
  if (starts(bytes, 0x50, 0x4b)) return { title: "This file is packed", text: "It's a zip file, or a document. If it's a zip file, open it first and choose the file inside that ends in .json or .csv." };
  if (starts(bytes, 0x25, 0x50, 0x44, 0x46)) return { title: "This is a PDF", text: "We can't read plans out of a PDF. Choose the file the RPM app gave you, ending in .json or .csv." };
  return null;
}

/** Turns bytes into text, whichever way the program that wrote them stores letters */
function decode(bytes: Uint8Array): string | null {
  if (starts(bytes, 0xff, 0xfe)) return new TextDecoder("utf-16le").decode(bytes);
  if (starts(bytes, 0xfe, 0xff)) return new TextDecoder("utf-16be").decode(bytes);
  const head = bytes.subarray(0, 4000);
  const zeros = head.reduce((sum, byte) => sum + Number(byte === 0), 0);
  if (zeros > head.length / 4) return new TextDecoder(head[0] === 0 ? "utf-16be" : "utf-16le").decode(bytes);
  if (zeros) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    // Older Windows programs
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

export async function readFile(file: File): Promise<{ text: string } | Trouble> {
  if (!file.size) return { title: "This file is empty", text: "Nothing was saved in it. Make the file again in the RPM app, and then choose the new one." };
  if (file.size > MOST) return { title: "This file is very large", text: `It's ${Math.round(file.size / 1024 / 1024)} MB. Even ten years of plans are only a few, so it's probably another file. If it is the right one, ask for a file with fewer years in it.` };
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    return { title: "We couldn't open this file", text: "It may have moved, or it isn't on this device yet. Open its folder, make sure it's there, and choose it again." };
  }
  const other = otherKind(bytes, file.name);
  if (other) return other;
  const text = decode(bytes);
  return text === null ? { title: "This isn't a file with plans", text: "It looks like a picture or a program. Choose the file the RPM app gave you, ending in .json or .csv." } : { text };
}

/** Everything that's in the text, or why it can't be read. Nothing leaves the browser. */
export function readText(raw: string, name = ""): Found | Trouble {
  const text = raw.replace(/^\uFEFF/, "").trim();
  if (!text) return { title: "There's nothing in it", text: "The file only has blank space. Make it again in the RPM app, and then choose the new one." };
  if (/^<(!doctype|html|\?xml)/i.test(text))
    return { title: "This is a page to read", text: "It can't be brought back in. If you saved it from this app, choose the file that ends in .json instead. If you got it from a website, you may have been signed out while it downloaded." };
  const json = /^[[{]/.test(text);
  if (!json && /\.json$/i.test(name)) return { title: "This file is damaged", text: "It should start with a curly bracket, and it doesn't. Make the file again, and don't open or change it in between." };
  try {
    const found = json ? readJson(JSON.parse(text)) : readTable(text);
    const any = [found.categories, found.projects, found.blocks, found.thoughts, found.wins, found.people, found.slots].some((list) => list.length) || found.vision || found.purpose;
    if (any) return found;
    return found.unread.length
      ? { title: "We couldn't read anything in it", text: `${found.unread.length === 1 ? "The one line in it has" : `None of its ${found.unread.length.toLocaleString("en-US")} entries has`} the words we look for. ${found.unread[0].where}: ${found.unread[0].text}` }
      : { title: "There are no plans in it", text: "The file is fine, but it's empty inside. Check that you're signed in to the right account in the RPM app, and make the file again." };
  } catch (error) {
    if (error instanceof TooNew) return { title: "This file is newer than this page", text: "Reload the page to get the newest version, and then choose the file again." };
    if (error instanceof NoPlans) return { title: "There are no plans in it", text: "We looked for categories, projects and blocks, and found none. Choose the file the RPM app gave you, or one you saved from Settings here." };
    if (error instanceof NoColumns) {
      const names = error.names.length > 1 ? ` It starts with ${new Intl.ListFormat("en-US").format(error.names.slice(0, 4).map((one) => `“${one.length > 24 ? `${one.slice(0, 22)}…` : one}”`))}.` : "";
      return { title: "We can't tell which part is the Result", text: `The first line should name the columns, like Category, Result, Purpose and Actions.${names} Add that line at the top, and try again.` };
    }
    if (json && error instanceof SyntaxError) return broken(text, error);
    throw error;
  }
}

function broken(text: string, error: SyntaxError): Trouble {
  const closed = text.startsWith("{") ? "}" : "]";
  if (!text.endsWith(closed)) return { title: "This file stops in the middle", text: "The end is missing, so it probably didn't finish downloading. Download it again, and choose the new one." };
  const at = Number(/position (\d+)/.exec(error.message)?.[1]);
  const line = at ? ` Something goes wrong around line ${text.slice(0, at).split("\n").length.toLocaleString("en-US")}.` : "";
  return { title: "This file is damaged", text: `We can't read it safely, so nothing was taken from it.${line} Make the file again, and don't open or change it in between.` };
}
