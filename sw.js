'use strict';
// Change the release when a bundled asset changes. An install is all or nothing.
const PREFIX = 'kaarol-air-';
const CACHE = PREFIX + 'v20261222.1';
const BASE = new URL(self.registration.scope);
const files = [
  'index.html', 'estudio-20261222.js', 'manifest.webmanifest',
  'icons/kaarol-180.png', 'icons/kaarol-192.png',
  'icons/kaarol-512.png', 'icons/kaarol-maskable-512.png'
];
const assets = files.map(path => new URL(path, BASE).href);
const routes = new Map(assets.map(url => [url, url]));
routes.set(BASE.href, assets[0]);
let installing;
function saveAll(required=assets) {
  if (!installing) {
    installing = caches.open(CACHE)
      .then(cache => cache.addAll(required.map(url =>
        new Request(url, {cache:'reload', credentials:'same-origin', redirect:'error'}))))
      .finally(() => { installing = null; });
  }
  return installing;
}
self.addEventListener('install', event => {
  event.waitUntil(saveAll().then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX+'v') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = url.hash = '';
  const asset = routes.get(url.href);
  if (!asset) return;
  event.respondWith((async () => {
    let cached;
    try { cached = await caches.match(asset, {cacheName:CACHE}); } catch {}
    if (cached) return cached;
    const response = await fetch(req);
    if (response.ok && !response.redirected && response.status === 200 && !new URL(req.url).search) {
      try { const cache = await caches.open(CACHE); await cache.put(asset, response.clone()); } catch {}
    }
    return response;
  })());
});
async function missingFiles() {
  const cache = await caches.open(CACHE);
  const entries = await Promise.all(assets.map(url => cache.match(url)));
  return assets.filter((_,index) => !entries[index]?.ok);
}
self.addEventListener('message', event => {
  const port = event.ports?.[0];
  if (event.data?.type !== 'KAAROL_CHECK' || !port) return;
  event.waitUntil((async () => {
    try {
      let missing = await missingFiles();
      if (missing.length && event.data.repair) {
        await saveAll(missing);
        missing = await missingFiles();
      }
      port.postMessage({ready:!missing.length, version:CACHE});
    } catch { port.postMessage({ready:false}); }
  })());
});
