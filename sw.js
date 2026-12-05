// Service worker mínimo: permite instalar a app (não guarda nada em cache; tudo vem sempre da rede).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
