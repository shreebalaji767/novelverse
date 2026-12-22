const VERSION = "novelverse-shell-v538";
const CORE=["./","./index.html","./novels.html","./404.html","./favicon.ico","./series.html","./characters.html","./character.html","./worlds.html","./world.html","./my-library.html","./reader.html","./calendar.html","./about.html","./css/about.css","./publish.html","./manifest.json","./assets/logo/favicon.svg","./assets/logo/novelverse-mark.svg","./assets/icons/download.png","./assets/vendor/jspdf.umd.min.js","./css/brand-refresh.css","./css/tokens.css","./css/base.css","./css/layout.css","./css/components.css","./css/pages.css","./css/responsive.css","./css/novels.css","./css/reader.css","./css/series.css","./css/encyclopedia.css","./css/publishing.css","./js/core/site.js","./js/core/data-loader.js","./js/pages/home.js","./js/pages/novels.js","./js/pages/series.js","./js/pages/characters.js","./js/pages/character.js","./js/pages/worlds.js","./js/pages/world.js","./js/pages/publish.js","./js/core/my-library.js","./js/core/reader.js","./js/pages/my-library.js","./js/pages/calendar.js","./data/site.json","./data/releases.json","./data/announcements.json","./data/novels.json","./data/characters.json","./data/worlds.json","./data/chapters.json","./js/core/seo.js"];
const CHAPTERS_INDEX = new URL("./data/chapters.json", self.registration.scope).href;

async function notify(client, data) {
  try { client?.postMessage(data); } catch (_) {}
}

async function cacheAllChapters(client) {
  const cache = await caches.open(VERSION);
  let catalogue;
  try {
    const response = await fetch(CHAPTERS_INDEX, { cache: "no-store" });
    if (response.ok) {
      await cache.put(CHAPTERS_INDEX, response.clone());
      catalogue = await response.json();
    }
  } catch (_) {}
  if (!catalogue) {
    const saved = await cache.match(CHAPTERS_INDEX);
    if (saved) catalogue = await saved.json();
  }
  const paths = [...new Set((catalogue?.chapters || [])
    .map(item => {
      const path = typeof item.path === "string" ? item.path : "";
      if (path.startsWith("./chapters/")) return path;
      if (path.startsWith("chapters/")) return "./" + path;
      return "";
    })
    .filter(path => path.startsWith("./chapters/") && !path.split("/").includes("..")))];
  let cursor = 0, processed = 0, savedCount = 0, failed = 0;
  await notify(client, { type: "OFFLINE_CACHE_PROGRESS", processed, total: paths.length, saved: savedCount, failed });
  async function worker() {
    while (cursor < paths.length) {
      const path = paths[cursor++];
      const url = new URL(path, self.registration.scope).href;
      try {
        const existing = await cache.match(url);
        if (existing) {
          savedCount++;
        } else {
          const response = await fetch(url, { cache: "no-store" });
          if (!response.ok || response.type === "opaque" || response.status !== 200) throw new Error("Chapter unavailable");
          await cache.put(url, response.clone());
          savedCount++;
        }
      } catch (_) {
        failed++;
      }
      processed++;
      if (processed % 8 === 0 || processed === paths.length) {
        await notify(client, { type: "OFFLINE_CACHE_PROGRESS", processed, total: paths.length, saved: savedCount, failed });
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, () => worker()));
  await notify(client, { type: "OFFLINE_CACHE_COMPLETE", processed, total: paths.length, saved: savedCount, failed });
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(CORE.map(async path => {
      const request = new Request(new URL(path, self.registration.scope).href);
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200) await cache.put(request, response);
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const current = await caches.open(VERSION);
    for (const key of keys) {
      if (!key.startsWith("novelverse-") || key === VERSION) continue;
      const previous = await caches.open(key);
      for (const request of await previous.keys()) {
        if (await current.match(request)) continue;
        const response = await previous.match(request);
        if (response) {
          try { await current.put(request, response); } catch (_) {}
        }
      }
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "CACHE_ALL_CHAPTERS") {
    event.waitUntil(cacheAllChapters(event.source));
  }
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  // Keep media range requests network-only; Cache.put cannot store HTTP 206 responses.
  if (request.headers.has("range")) {
    event.respondWith(fetch(request));
    return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.status === 200 && response.type !== "opaque" && !response.headers.has("content-range")) {
        const cache = await caches.open(VERSION);
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
      }
      return response;
    } catch (_) {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === "navigate") {
        const url = new URL(request.url);
        url.search = "";
        const page = await caches.match(new Request(url.href), { ignoreSearch: true });
        if (page) return page;
        return (await caches.match(new URL("./index.html", self.registration.scope).href)) || Response.error();
      }
      return Response.error();
    }
  })());
});
