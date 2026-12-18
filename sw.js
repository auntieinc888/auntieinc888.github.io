const prefix = 'auntie-pwa-' + self.registration.scope + ':'
const cacheName = prefix + 'v1'
const assets = [
  'index.html', 'style.css', 'app.webmanifest',
  'icon-180.png', 'icon-192.png', 'icon-512.png',
  '342521.jpg', 'phone.jpg', 'tablet.jpg', 'laptop.jpg'
].map(path => new URL(path, self.registration.scope).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  url.hash = ''
  const key = url.href === self.registration.scope ? assets[0] : url.href
  if (!assets.includes(key)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    let response
    try {
      response = await fetch(request)
    } catch (error) {
      const saved = await cache.match(key)
      if (saved) return saved
      throw error
    }
    if (response.ok && !response.redirected && response.status === 200) {
      await cache.put(key, response.clone()).catch(() => {})
    }
    return response
  })())
})
