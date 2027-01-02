import { update } from "@/lib/data/store";
import type { Settings } from "@/lib/data/types";

/** Every setting saves the moment it changes */
export const change = (next: Partial<Settings>, options?: string | { message?: string; merge?: string }) => update((draft) => void Object.assign(draft.settings, next), options);
