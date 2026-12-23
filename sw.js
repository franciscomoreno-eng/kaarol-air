'use strict';
// Change the release when a bundled asset changes. An install is all or nothing.
const PREFIX = 'kaarol-air-';
const CACHE = PREFIX + 'v20261222.6';
const BASE = new URL(self.registration.scope);
const files = [
  'index.html', 'estudio-20261222.js', 'voces-v5.js', 'sofia-clara.js', 'manifest.webmanifest',
  'icons/kaarol-180.png', 'icons/kaarol-192.png',
  'icons/kaarol-512.png', 'icons/kaarol-maskable-512.png',
  'ort-web-122.js',
  'ort-wasm-simd-threaded.mjs',
  'motor-v2.js',
  'LICENSE-onnxruntime.txt',
  'LICENCIA-Supertonic.txt',
  'audios-v2.js',
  'voces/muestras.bin',
  'voces/sofia-clara-00.bin',
  'voces/sofia-clara-01.bin',
  'voces/sofia-clara-02.bin',
  'voces/sofia-clara-03.bin',
  'voces/sofia-clara-04.bin',
  'voces/sofia-clara-05.bin',
  'voces/sofia-clara-06.bin',
  'voces/sofia-clara-07.bin',
  'voces/sofia-clara-08.bin',
  'voces/sofia-clara-09.bin',
  'voces/sofia-clara-10.bin',
  'voces/sofia-clara-11.bin',
  'voces/sofia-clara-12.bin',
  'voces/sofia-clara-13.bin',
  'voces/sofia-clara-14.bin',
  'voces/sofia-clara-15.bin',
  'voces/sofia-clara-16.bin',
  'voces/sofia-clara-17.bin',
  'voces/sofia-clara-18.bin',
  'voces/sofia-clara-19.bin',
  'voces/sofia-clara-20.bin',
  'voces/sofia-clara-21.bin',
  'voces/sofia-clara-22.bin',
  'voces/sofia-clara-23.bin',
  'voces/sofia-clara-24.bin',
  'voces/sofia-clara-25.bin',
  'voces/sofia-clara-26.bin',
  'voces/sofia-clara-27.bin',
  'voces/sofia-clara-28.bin',
  'voces/sofia-clara-29.bin',
  'voces/sofia-clara-30.bin',
  'voces/sofia-clara-31.bin',
  'voces/sofia-clara-32.bin',
  'voces/sofia-clara-33.bin',
  'voces/sofia-clara-34.bin',
  'voces/sofia-clara-35.bin',
  'voces/sofia-clara-36.bin',
  'voces/sofia-clara-37.bin',
  'voces/sofia-clara-38.bin',
  'voces/sofia-clara-39.bin',
  'voces/sofia-clara-40.bin',
  'voces/sofia-clara-41.bin',


  'voces/inicio-es-F5.bin',
  'voces/inicio-es-F2.bin',
  'voces/inicio-es-F1.bin',
  'voces/inicio-en-F5.bin',
  'voces/inicio-en-F2.bin',
  'voces/inicio-en-F1.bin',
  'voces/inicio-de-F5.bin',
  'voces/inicio-de-F2.bin',
  'voces/inicio-de-F1.bin',
  'voces/inicio-pt-F5.bin',
  'voces/inicio-pt-F2.bin',
  'voces/inicio-pt-F1.bin',
  'voces/nivel1-F5.bin',
  'voces/nivel1-F2.bin',
  'voces/nivel1-F1.bin',
  'voces/nivel1-F1-2.bin',
  'voces/nivel1-F5-2.bin',
  'voces/nivel1-F2-2.bin',
  'voces/glosario0-F5.bin',
  'voces/glosario0-F2.bin',
  'voces/glosario0-F1.bin',
  'voces/glosario1-F5.bin',
  'voces/glosario1-F2.bin',
  'voces/glosario1-F1.bin',
  'voces/glosario2-F5.bin',
  'voces/glosario2-F2.bin',
  'voces/glosario2-F1.bin',
  'voces/glosario3-F5.bin',
  'voces/glosario3-F2.bin',
  'voces/glosario3-F1.bin'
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
    // A link opened under the old cached page still carries its install-time query.
    if (self.clients.matchAll && keys.some(k => k.startsWith(PREFIX+'v') && k !== CACHE)) {
      const tabs = await self.clients.matchAll({type:'window'});
      for (const tab of tabs) {
        const u = new URL(tab.url);
        if (u.origin === BASE.origin && u.pathname === BASE.pathname &&
            ['?voces=1','?voces=2','?voces=3','?voces=4','?voces=5','?sonidos=1'].includes(u.search)) {
          tab.navigate(tab.url).catch(() => {});
        }
      }
    }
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
