/** Puts a file with the person's other downloads */
export function giveFile({ name, text, type = "application/json" }: { name: string; text: string; type?: string }) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
