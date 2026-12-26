// Guarda o jogo no aparelho (só no site; o app já tem tudo dentro). Gerado em www/sw.js por build-www.mjs.
// Código e figuras: do aparelho primeiro. Página: da rede (3 s), senão do aparelho. Voz e música: não passa
// por aqui (o navegador pede áudio em pedaços e já tem o próprio cache).
const CACHE = 'ivy-__VERSAO__';
const GUARDAR = __GUARDAR__;
const RAIZ = new URL('./', self.location).href;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.add(new Request('./', { cache: 'reload' }));
    // de 4 em 4, para não disputar a rede com as falas e o jogo que está aberto
    for (let i = 0; i < GUARDAR.length; i += 4) await Promise.all(GUARDAR.slice(i, i + 4).map((f) => c.add(new Request(f, /^(src|styles)-/.test(f) ? {} : { cache: 'no-cache' }))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // a versão anterior fica por mais uma troca: quem está jogando nela não perde arquivo no meio
    const antigas = (await caches.keys()).filter((k) => k.startsWith('ivy-') && k !== CACHE);
    await Promise.all(antigas.slice(0, -1).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(RAIZ) || /\/assets\/(voz|musica)\/|\.mp4$/.test(r.url) || r.headers.has('range')) return;
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const guardada = async () => (await caches.open(CACHE)).match('./');
      try {
        return await Promise.race([fetch(r), new Promise((_, n) => setTimeout(() => n(new Error('rede lenta')), 3000))]);
      } catch { return (await guardada()) || fetch(r); }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    return (await c.match(r)) || (await caches.match(r)) || fetch(r);
  })());
});
