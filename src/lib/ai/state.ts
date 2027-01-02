/**
 * ready: there's a key, and this is the computer it's on.
 * noKey: no key in .env.local. away: not on localhost, where AI stays off until there are accounts and spending limits.
 * badKey: Claude didn't accept the key. unknown: not asked yet, or offline.
 */
export type AiState = "ready" | "noKey" | "badKey" | "away" | "unknown";
