/*
 * Keeps the app's own pages on this device, so every page opens without a connection.
 * It only holds the app itself. What people write is never in here, and nothing is sent anywhere.
 */
const KEEP = "rpm-app-1";
const MOST = 400;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== KEEP) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);

/** Pages with a name of their own in the address, like one project, ask for their contents apart. These headers are Next's. */
const INSIDE = { rsc: "1", "next-router-prefetch": "1", "next-router-segment-prefetch": "/_full" };
const insideOf = (url) => `${pageOf(url)}?inside`;
const asksInside = (request) => request.headers.get("rsc") === "1" && request.headers.get("next-router-segment-prefetch") === "/_full";

const pageOf = (url) => new URL(url).origin + new URL(url).pathname;

async function keep(key, response) {
  if (!response.ok || response.redirected) return;
  const box = await caches.open(KEEP);
  await box.put(key, response);
}

/** The scripts, styles and fonts a page needs */
async function keepParts(html) {
  const box = await caches.open(KEEP);
  const parts = new Set([...html.matchAll(/(?:\/_next\/)?(static\/[^"'\\\s)<>]+?\.(?:js|css|woff2))/g)].map((found) => `/_next/${found[1]}`));
  await Promise.all(
    [...parts].map(async (part) => {
      if (await box.match(part)) return;
      const got = await fetch(part).catch(() => null);
      if (got?.ok) await box.put(part, got);
    }),
  );
  // Old versions of the app pile up otherwise. The oldest ones go first.
  const keys = await box.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MOST)).map((key) => box.delete(key)));
}

/** The app says which pages this person has */
self.addEventListener("message", (event) => {
  const pages = event.data?.pages;
  if (!Array.isArray(pages)) return;
  event.waitUntil(
    (async () => {
      for (const page of pages) {
        const url = new URL(page, self.location.origin);
        if (url.origin !== self.location.origin) continue;
        const got = await fetch(url, { headers: { accept: "text/html" } }).catch(() => null);
        if (!got?.ok || got.redirected) continue;
        const html = await got.clone().text();
        await keep(pageOf(url), got);
        await keepParts(html);
        if (/^\/(projects|life)\/./.test(url.pathname)) {
          const inside = await fetch(url, { headers: INSIDE }).catch(() => null);
          if (inside?.ok) await (await caches.open(KEEP)).put(insideOf(url), new Response(await inside.blob(), { headers: inside.headers }));
        }
      }
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const got = await fetch(request);
          event.waitUntil(keep(pageOf(request.url), got.clone()).catch(() => {}));
          return got;
        } catch (error) {
          const kept = await caches.match(pageOf(request.url));
          if (kept) return kept;
          const path = new URL(request.url).pathname;
          // The address without a page only leads to Today
          if (path === "/") return Response.redirect("/today");
          // Something made without a connection has no page yet. Its list does.
          const list = /^\/(projects|life)\/./.exec(path);
          if (list) return Response.redirect(`/${list[1]}`);
          throw error;
        }
      })(),
    );
  } else if (asksInside(request)) {
    event.respondWith(
      fetch(request).catch(async (error) => {
        const kept = await caches.match(insideOf(request.url));
        if (kept) return kept;
        throw error;
      }),
    );
  } else if (url.pathname.startsWith("/_next/static/")) {
    // Their names change with every version, so a kept one is always right
    event.respondWith(
      (async () => {
        const kept = await caches.match(request);
        if (kept) return kept;
        const got = await fetch(request);
        event.waitUntil(keep(request, got.clone()).catch(() => {}));
        return got;
      })(),
    );
  }
});
