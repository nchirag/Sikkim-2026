const CACHE = "sikkim-trip-v1";
const BASE = self.registration.scope;
const SHELL = [
  new URL("./", BASE).href,
  new URL("./index.html", BASE).href,
  new URL("./manifest.webmanifest", BASE).href,
  new URL("./icon.svg", BASE).href,
  new URL("./icon.png", BASE).href,
  new URL("./apple-touch-icon.png", BASE).href
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("sikkim-trip-") && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(async response => {
          if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
          return response;
        })
        .catch(async () => (await caches.match(request, { ignoreSearch: true })) || caches.match(new URL("./index.html", BASE).href))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
      return response;
    }))
  );
});
