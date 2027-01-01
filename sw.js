// 한 번 받은 큰 파일을 기기에 두어 다음부터 빨리 켜지고, 인터넷이 없어도 켜지게 한다
const BOX = 'jongrandi', KEEP = ["index.js?v=7dbda3a579", "index.wasm.gz?v=d024426d0f", "index.pck.gz?v=2fffcd9d8c", "rest.pck.gz?v=27cc15f6fa"]; // 지금 판의 큰 파일 주소. 여기에 없는 옛 파일은 지운다
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll(['./', 'cover.jpg'])).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(BOX), ok = new Set(KEEP.map(u => new URL(u, registration.scope).href));
  for (const r of await c.keys()) if (new URL(r.url).searchParams.has('v') && !ok.has(r.url)) await c.delete(r);
})()));
const put = async (r, res) => { try { await (await caches.open(BOX)).put(r, res); } catch (e) {} };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  e.respondWith((async () => {
    if (u.searchParams.has('v')) { const old = await caches.match(r); if (old) return old; } // 주소에 내용 표시가 붙은 파일은 바뀌지 않는다
    try { const res = await fetch(r); if (res.status === 200) e.waitUntil(put(r, res.clone())); return res; }
    catch (x) { const old = await caches.match(r, { ignoreSearch: r.mode === 'navigate' }); if (old) return old; throw x; }
  })());
});
