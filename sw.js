const CACHE_NAME = 'meus-gastos-v2';

const APP_URL = new URL('./', self.registration.scope);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Armazena somente a página do aplicativo.
    await cache.add(APP_URL);

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const nomes = await caches.keys();

    await Promise.all(
      nomes
        .filter(nome => nome.startsWith('meus-gastos-') &&
                        nome !== CACHE_NAME)
        .map(nome => caches.delete(nome))
    );

    await self.clients.claim();
  })());
});

// Somente a página principal terá fallback offline.
// Nenhum dado financeiro ou resposta da API será armazenado.
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;
  if (request.mode !== 'navigate') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch (error) {
      const cache = await caches.open(CACHE_NAME);
      const pagina = await cache.match(APP_URL);

      return pagina || new Response(
        'Aplicativo indisponível sem conexão.',
        {
          status: 503,
          headers: {'Content-Type': 'text/plain; charset=utf-8'}
        }
      );
    }
  })());
});
