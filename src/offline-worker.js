// The build supplies a project-specific cache name and the complete asset list.
const root = self.registration.scope
const urls = files.map(file => new URL(file, root).href)
const entry = new URL('index.html', root).href

async function prepare() {
  const cache = await caches.open(cacheName)
  const stored = new Set((await cache.keys()).map(request => request.url))
  const missing = urls.filter(url => !stored.has(url))
  // A stale page can point at assets outside this build. Reject the entire install.
  if (missing.length) await cache.addAll(missing.map(url => new Request(url, {
    cache: 'reload', integrity: url === entry ? entryIntegrity : '',
  })))
}

self.addEventListener('install', event => event.waitUntil(prepare()))
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('break-squelch-first-contact-') && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('message', event => {
  event.waitUntil(prepare().then(() => event.ports[0].postMessage(true), () => event.ports[0].postMessage(false)))
})
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const path = event.request.url.split('?')[0]
  const url = path === root ? entry : path
  if (!urls.includes(url)) return
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url)) || fetch(event.request)))
})
