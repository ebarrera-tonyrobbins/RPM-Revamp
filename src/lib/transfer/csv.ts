/*
 * Reads a table the way people really save them: commas, semicolons or tabs, quotes that hold several lines, and quotes someone forgot to close.
 */
export type Line = { /** The line in the file it starts on, counted from 1 */ at: number; cells: string[] };
export type Table = { lines: Line[]; /** Lines with a quote that never closes. They were read as they are. */ broken: number[] };

const SEPARATORS = [",", ";", "\t", "|"];
/** The one that splits the first lines most often, outside quotes */
function separatorOf(text: string): string {
  const told = /^sep=(.)/i.exec(text)?.[1];
  if (told) return told;
  const start = text.slice(0, 20_000).replace(/"(?:[^"]|"")*"/g, "");
  const counts = SEPARATORS.map((one) => start.split("\n").slice(0, 10).reduce((sum, line) => sum + line.split(one).length - 1, 0));
  return SEPARATORS[counts.indexOf(Math.max(...counts))];
}

export function parseTable(raw: string): Table {
  const text = raw.replace(/\r\n?/g, "\n");
  const split = separatorOf(text);
  const lines: Line[] = [];
  const broken: number[] = [];
  let at = 0;
  let line = 1;
  const keep = (cells: string[], where: number) => void (cells.some((cell) => cell.trim()) && lines.push({ at: where, cells }));

  while (at < text.length) {
    const start = at;
    const cells: string[] = [];
    let fine = true;
    for (let more = true; more; ) {
      let value = "";
      let from = at;
      while (text[from] === " ") from++;
      if (text[from] === '"') {
        at = from + 1;
        for (;;) {
          const end = text.indexOf('"', at);
          if (end < 0) {
            fine = false;
            break;
          }
          value += text.slice(at, end);
          at = end + 1;
          if (text[at] !== '"') break;
          value += '"';
          at++;
        }
        while (fine && text[at] === " ") at++;
        // A quote that closes in the middle of a word wasn't the end of it
        if (fine && at < text.length && text[at] !== split && text[at] !== "\n") fine = false;
        if (!fine) break;
      } else {
        const begin = at;
        while (at < text.length && text[at] !== split && text[at] !== "\n") at++;
        value = text.slice(begin, at);
      }
      cells.push(value.trim());
      more = text[at] === split;
      if (more) at++;
    }
    if (!fine) {
      // Only this line is read without its quotes, so one slip doesn't swallow everything after it
      const end = text.indexOf("\n", start);
      at = end < 0 ? text.length : end;
      broken.push(line);
      cells.splice(0, cells.length, ...text.slice(start, at).split(split).map((cell) => cell.trim().replace(/^"|"$/g, "")));
    }
    keep(cells, line);
    line += text.slice(start, at).split("\n").length;
    at++;
  }
  if (/^sep=.$/i.test(lines[0]?.cells.join(split).trim() ?? "")) lines.shift();
  return { lines, broken };
}
