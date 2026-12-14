/* sw.js – Offline-Cache
   Alles, was einmal geladen wurde, wird gespeichert und funktioniert danach ohne Internet.
   Bei Internet wird im Hintergrund die neueste Version geholt.
   Nach groesseren Aenderungen VERSION hochzaehlen (v2, v3 ...). */
var VERSION = "ki-konsole-v2";
var START = ["./", "index.html", "test.html", "konsole.js", "spiele.js", "manifest.json",
             "spiele/beispiel-quiz/index.html"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(START); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) { return n !== VERSION; })
                            .map(function (n) { return caches.delete(n); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(e.request).then(function (alt) {
      var neu = fetch(e.request).then(function (antwort) {
        if (antwort && antwort.ok) cache.put(e.request, antwort.clone());
        return antwort;
      }).catch(function () { return alt; });
      return alt || neu;
    });
  }));
});
