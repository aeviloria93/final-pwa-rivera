/* global self, caches, URL, fetch, console */
const CACHE_NAME = 'finpers-precache-dev'

const DYNAMIC_CACHE = 'finpers-dynamic-v1'

const BUILD_ASSETS = []

const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable.png',
  ...BUILD_ASSETS,
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => {
            return key.startsWith('finpers-precache-') && key !== CACHE_NAME
          })
          .map((key) => caches.delete(key))
      )
    })
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return
  }

  const url = new URL(event.request.url)

  if (url.origin !== self.location.origin || url.pathname.includes('/server/')) {
    return
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      if (event.request.mode === 'navigate') {
        const response = await cache.match('/index.html')

        return response || fetch(event.request)
      }

      const options = {
        ignoreVary: url.pathname.startsWith('/assets/'),
      }

      const response = await cache.match(event.request, options)

      if (response) {
        return response
      }

      if (!url.pathname.startsWith('/assets/') && !url.pathname.startsWith('/icons/')) {
        return fetch(event.request)
      }

      const dynamicCache = await caches.open(DYNAMIC_CACHE)

      const cachedResponse = await dynamicCache.match(event.request, options)

      if (cachedResponse) {
        return cachedResponse
      }

      const networkResponse = await fetch(event.request)

      if (networkResponse.ok) {
        await dynamicCache
          .put(event.request, networkResponse.clone())
          .catch((error) => console.warn(error))
      }

      return networkResponse
    })
  )
})
