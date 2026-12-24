
const CACHE_NAME = 'meus-gastos-estaticos-v1';

const ARQUIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );

});

self.addEventListener('activate', event => {

  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );

});

self.addEventListener('fetch', event => {

  const url = new URL(event.request.url);

  // Nunca armazenar dados financeiros ou respostas da API.
  if (
    url.origin !== self.location.origin ||
    url.pathname.includes('/api') ||
    event.request.method !== 'GET'
  ) {
    return;
  }

  // Somente arquivos estáticos do aplicativo.
  event.respondWith(
    fetch(event.request)
      .then(response => {

        if (
          response.ok &&
          response.type === 'basic'
        ) {
          const copia = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => cache.put(event.request, copia));
        }

        return response;

      })
      .catch(async () => {

        const salvo = await caches.match(event.request);

        if (salvo) return salvo;

        return new Response(
          'Conecte-se à internet para utilizar o Meus Gastos.',
          {
            status: 503,
            headers: {
              'Content-Type': 'text/plain;charset=utf-8'
            }
          }
        );

      })
  );

});
