const CACHE_NAME = 'finova-shell-v1'
const APP_ROOT = new URL('./', self.registration.scope).href
const APP_SHELL = ['', 'manifest.webmanifest', 'pwa-icon-192.png', 'pwa-icon-512.png']
  .map((path) => new URL(path, APP_ROOT).href)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('finova-shell-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return

  // Chỉ cache giao diện và tài nguyên tĩnh; tuyệt đối không cache API/dữ liệu tài chính.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(async (response) => {
        if (response.ok) {
          await caches.open(CACHE_NAME)
            .then((cache) => cache.put(APP_ROOT, response.clone()))
            .catch((error) => console.error('Không lưu được app shell Finova.', error))
        }
        return response
      }).catch(async () => {
        const cachedPage = await caches.match(APP_ROOT)
        if (cachedPage) return cachedPage
        throw new Error('Không có kết nối và chưa có bản ứng dụng được lưu trên thiết bị.')
      }),
    )
    return
  }

  if (['script', 'style', 'image', 'font'].includes(request.destination)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then(async (response) => {
          if (response.ok) {
            await caches.open(CACHE_NAME)
              .then((cache) => cache.put(request, response.clone()))
              .catch((error) => console.error('Không lưu được tài nguyên tĩnh Finova.', error))
          }
          return response
        })
      }),
    )
  }
})
