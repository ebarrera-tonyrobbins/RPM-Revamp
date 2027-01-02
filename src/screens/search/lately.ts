/* What someone opened from here lately, newest first. Only the ids, and only in this browser. */
const KEY = "rpm-lately";
export function lately(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}
export function remember(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([id, ...lately().filter((one) => one !== id)].slice(0, 12)));
  } catch {
    // Nothing that matters is lost
  }
}
