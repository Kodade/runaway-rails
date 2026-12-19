// A new worker waits for existing games to close before retiring their assets.
const prefix = 'runaway-rails:static:'
const current = prefix + version
const paths = new Set(files.map(file => file.url))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache =>
    cache.addAll(files.map(({ url, integrity }) => new Request(url, { integrity, cache: 'reload' })))))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== current).map(key => caches.delete(key))
  )).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!paths.has(path)) return
  event.respondWith(caches.open(current).then(cache => cache.match(path))
    .then(response => response || fetch(request)))
})
