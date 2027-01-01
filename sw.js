/* Glassbox Jet — offline shell.

   NETWORK-FIRST, deliberately.

   A cache-first shell is the usual advice and it would be the wrong choice here. This project
   has already lost hours to deploys that appeared not to land, and a service worker happily
   serving yesterday's index.html is indistinguishable from exactly that failure — except it
   also survives a hard reload, so it is worse. Online always wins. The cache only answers when
   the network genuinely cannot.

   What is cached: this app's own same-origin GET responses.
   What is never cached: anything cross-origin, and anything that is not a GET. Model calls are
   cross-origin POSTs to the user's provider, so neither prompts, completions, nor API keys ever
   reach this cache. That is a property of the two guards below, not a promise. */

const CACHE = 'glassbox-shell-v2';
const SHELL = ['./', './index.html', './manifest.webmanifest'];

/* Pass 71. The page is 7 MB, and an update opens it at a new address (?gbv=...). Each of those addresses used to be kept as a
   page of its own, so every update left another 7 MB behind until the phone ran out of room. A page is now kept once, under
   its path. Provider replies through /api/ and the desktop installers are not part of the offline app and are not kept. */
const isPagePath = p => /(\.html?|\/)$/.test(p) || p === '/linux';
const keep = p => !/\/(api|desktop)\//.test(p);
const pageKey = url => url.origin + url.pathname;
/* Online always wins, but only if it answers. On a train the request for the page can hang for a minute with the whole app
   sitting in the cache. After this long the kept copy opens; the newer one is still fetched, kept, and offered by the page. */
const PAGE_WAIT = 5000;

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      /* addAll is atomic — one 404 would reject the whole install and leave no worker at all,
         so each file is allowed to fail on its own. */
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      /* what earlier versions of this worker left behind */
      .then(() => caches.open(CACHE))
      .then(c => c.keys().then(rs => Promise.all(rs.filter(r => {
        const u = new URL(r.url);
        return !keep(u.pathname) || (u.search && isPagePath(u.pathname));
      }).map(r => c.delete(r)))))
      .catch(() => {})
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                          // never a model call
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;           // provider traffic is not ours

  /* The PAGE always revalidates. Network-first was not enough on its own: fetch() inside a worker
     still consults the HTTP cache, and a host that sends no freshness headers (python http.server,
     which is what the desktop app serves from) gets heuristic caching — so after an update the
     worker fetched "from the network" and was handed yesterday's page. Found in pass 30 when a
     local tab ran a build two versions old. `no-cache` is a conditional request: a 304 when
     nothing changed, so it costs nothing. */
  if (!keep(url.pathname) || req.headers.has('range')) return;  // straight to the network, never kept
  const isPage = req.mode === 'navigate' || isPagePath(url.pathname);
  const key = isPage ? pageKey(url) : req;
  const live = (isPage ? fetch(req, { cache: 'no-cache' }) : fetch(req))
      .then(res => {
        /* Opaque and error responses are not worth storing; caching a 500 would serve that 500
           back while offline and look like the app itself is broken. */
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          const put = caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {});
          try { e.waitUntil(put); } catch (_) {}               // a worker that is already being put to sleep
        }
        return res;
      });
  const kept = () => caches.match(key).then(hit =>
    hit ||
    /* A navigation to any path should still open the app rather than a browser error. */
    (req.mode === 'navigate' ? caches.match('./index.html').then(h => h || caches.match('./')) : undefined));
  const orKept = live.catch(() => kept().then(hit => hit || Response.error()));
  /* `gbv` is the address an update opens: there the newest copy is the point, so it is waited for. */
  if (req.mode !== 'navigate' || url.searchParams.has('gbv')) { e.respondWith(orKept); return; }
  e.waitUntil(orKept.then(() => {}, () => {}));
  e.respondWith(Promise.race([
    orKept,
    /* Only the page that was asked for: with nothing kept for this address, /linux on a slow line opened the app's front page. */
    new Promise(res => setTimeout(() => caches.match(key).then(hit => { if (hit) res(hit); }, () => {}), PAGE_WAIT))
  ]));
});

/* Lets the page retire a worker without waiting for a reload cycle. */
self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});
