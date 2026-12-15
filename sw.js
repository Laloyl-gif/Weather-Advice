/* Weather Advice : le site s'ouvre tout de suite, même sans réseau.
   - la page : le réseau d'abord (une nouvelle version s'affiche tout de suite), la copie gardée hors ligne ;
   - le reste du site (code, styles, icônes, numérotés par version) : la copie gardée d'abord ;
   - les données (liste, fiches, mots-clés) : le réseau d'abord, la copie gardée si on est hors ligne ;
   - les affiches : gardées une fois chargées (500 au plus). */
const VERSION = "wa-8";
const SITE = ["./", "index.html", "app.js?v=8", "style.css?v=8", "icones/logo.svg?v=8", "icones/favicon.png?v=8"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SITE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))));
  self.clients.claim();
});
async function rogner(nom, max) {
  const c = await caches.open(nom), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const donnees = /\/data\/[\w-]+\.json$/.test(u.pathname) || (u.hostname === "api.github.com" && /\/contents\/data\//.test(u.pathname));
  if (donnees) {                                         // réseau d'abord
    e.respondWith(fetch(r).then((rep) => { if (rep.ok) { const copie = rep.clone(); caches.open(VERSION + "-donnees").then((c) => c.put(u.origin + u.pathname, copie)); } return rep; })
      .catch(() => caches.match(u.origin + u.pathname).then((x) => x || Response.error())));
    return;
  }
  if (u.hostname === "image.tmdb.org") {               // affiches : la copie gardée
    e.respondWith(caches.match(r).then((x) => x || fetch(r).then((rep) => { const copie = rep.clone(); caches.open(VERSION + "-images").then((c) => c.put(r, copie).then(() => rogner(VERSION + "-images", 500))); return rep; })));
    return;
  }
  if (r.mode === "navigate") {                         // la page : le réseau d'abord (nouvelle version tout de suite), la copie hors ligne
    e.respondWith(fetch(r).then((rep) => { const copie = rep.clone(); caches.open(VERSION).then((c) => c.put("index.html", copie)); return rep; })
      .catch(() => caches.match("index.html").then((x) => x || caches.match("./"))));
    return;
  }
  if (u.origin === location.origin) {                  // le site : tout de suite, puis mis à jour
    e.respondWith(caches.match(r).then((x) => {
      const reseau = fetch(r).then((rep) => { if (rep.ok) { const copie = rep.clone(); caches.open(VERSION).then((c) => c.put(r, copie)); } return rep; }).catch(() => x);
      return x || reseau;
    }));
  }
});
