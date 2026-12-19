// Offline-Modus der Rollout-Zentrale: erst aus dem Netz laden (damit Updates ankommen),
// bei keinem oder sehr langsamem Netz die zuletzt geladene Version vom Gerät nehmen.
var CACHE = "rz-v1", FILES = ["./", "./index.html", "./apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  var fromCache = function () { return caches.match(r, { ignoreSearch: true }).then(function (m) { return m || caches.match("./index.html"); }); };
  var net = fetch(r).then(function (res) {
    if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); }
    return res;
  });
  e.respondWith(new Promise(function (resolve) {
    var done = false, t = setTimeout(function () { fromCache().then(function (m) { if (!done && m) { done = true; resolve(m); } }); }, 4000);
    net.then(function (res) { if (!done) { done = true; clearTimeout(t); resolve(res); } })
       .catch(function () { fromCache().then(function (m) { if (!done) { done = true; clearTimeout(t); resolve(m || Response.error()); } }); });
  }));
});
