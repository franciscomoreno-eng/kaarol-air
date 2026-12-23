'use strict';
// Change the release when a bundled asset changes. An install is all or nothing.
const PREFIX = 'kaarol-air-';
const CACHE = PREFIX + 'v20261222.7';
const BASE = new URL(self.registration.scope);
const files = [
  'index.html', 'estudio-20261222.js', 'voces-v6.js', 'sofia-natural.js', 'manifest.webmanifest',
  'icons/kaarol-180.png', 'icons/kaarol-192.png',
  'icons/kaarol-512.png', 'icons/kaarol-maskable-512.png',
  'ort-web-122.js',
  'ort-wasm-simd-threaded.mjs',
  'motor-v2.js',
  'LICENSE-onnxruntime.txt',
  'LICENCIA-Supertonic.txt',
  'audios-v2.js',
  'voces/muestras.bin',
  'voces/sofia-natural-00.bin',
  'voces/sofia-natural-01.bin',
  'voces/sofia-natural-02.bin',
  'voces/sofia-natural-03.bin',
  'voces/sofia-natural-04.bin',
  'voces/sofia-natural-05.bin',
  'voces/sofia-natural-06.bin',
  'voces/sofia-natural-07.bin',
  'voces/sofia-natural-08.bin',
  'voces/sofia-natural-09.bin',
  'voces/sofia-natural-10.bin',
  'voces/sofia-natural-11.bin',
  'voces/sofia-natural-12.bin',
  'voces/sofia-natural-13.bin',
  'voces/sofia-natural-14.bin',
  'voces/sofia-natural-15.bin',
  'voces/sofia-natural-16.bin',
  'voces/sofia-natural-17.bin',

  'voces/sofia-mx-voz-1.bin',
  'voces/sofia-mx-quiz-0.bin',
  'voces/sofia-mx-quiz-1.bin',
  'voces/sofia-mx-t0-0.bin',
  'voces/sofia-mx-t0-1.bin',
  'voces/sofia-mx-t1-0.bin',
  'voces/sofia-mx-t1-1.bin',
  'voces/sofia-mx-t1-2.bin',
  'voces/sofia-mx-t2-0.bin',
  'voces/sofia-mx-t2-1.bin',
  'voces/sofia-mx-t3-0.bin',
  'voces/sofia-mx-t3-1.bin',
  'voces/sofia-mx-t3-2.bin',
  'voces/sofia-mx-t4-0.bin',
  'voces/sofia-mx-t4-1.bin',
  'voces/sofia-mx-t5-0.bin',
  'voces/sofia-mx-t5-1.bin',
  'voces/sofia-mx-t6-0.bin',
  'voces/sofia-mx-t6-1.bin',
  'voces/sofia-mx-t6-2.bin',
  'voces/sofia-mx-t7-0.bin',
  'voces/sofia-mx-t7-1.bin',
  'voces/sofia-mx-t7-2.bin',
  'voces/sofia-mx-t8-0.bin',
  'voces/sofia-mx-t8-1.bin',
  'voces/sofia-mx-t9-0.bin',
  'voces/sofia-mx-t9-1.bin',
  'voces/sofia-mx-t9-2.bin',
  'voces/sofia-mx-t10-0.bin',
  'voces/sofia-mx-t10-1.bin',
  'voces/sofia-mx-t11-0.bin',
  'voces/sofia-mx-t11-1.bin',
  'voces/sofia-mx-t12-0.bin',
  'voces/sofia-mx-t12-1.bin',
  'voces/sofia-mx-t12-2.bin',
  'voces/sofia-mx-t13-0.bin',
  'voces/sofia-mx-t13-1.bin',
  'voces/sofia-mx-t14-0.bin',
  'voces/sofia-mx-t14-1.bin',
  'voces/sofia-mx-t14-2.bin',
  'voces/sofia-mx-t15-0.bin',
  'voces/sofia-mx-t15-1.bin',
  'voces/sofia-mx-t16-0.bin',
  'voces/sofia-mx-t16-1.bin',
  'voces/sofia-mx-t17-0.bin',
  'voces/sofia-mx-t17-1.bin',
  'voces/sofia-mx-t18-0.bin',
  'voces/sofia-mx-t18-1.bin',
  'voces/sofia-mx-t18-2.bin',
  'voces/sofia-mx-t19-0.bin',
  'voces/sofia-mx-t19-1.bin',
  'voces/sofia-mx-t19-2.bin',
  'voces/sofia-mx-t20-0.bin',
  'voces/sofia-mx-t20-1.bin',
  'voces/sofia-mx-t20-2.bin',
  'voces/sofia-mx-t21-0.bin',
  'voces/sofia-mx-t21-1.bin',
  'voces/sofia-mx-t21-2.bin',
  'voces/sofia-mx-t22-0.bin',
  'voces/sofia-mx-t22-1.bin',
  'voces/sofia-mx-t22-2.bin',
  'voces/sofia-mx-t23-0.bin',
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
            ['?voces=1','?voces=2','?voces=3','?voces=4','?voces=5','?voces=6','?sonidos=1'].includes(u.search)) {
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
