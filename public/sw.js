const scope = new URL(self.registration.scope)
const cachePrefix = 'gestor-canciones:' + scope.pathname + ':'
const shellName = cachePrefix + 'shell-v2'
const runtimeName = cachePrefix + 'runtime-v2'
const indexURL = new URL('index.html', scope).href

function isAppURL(url) {
  return url.origin === scope.origin && url.pathname.startsWith(scope.pathname)
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellName)
    await cache.addAll([
      indexURL,
      new URL('manifest.webmanifest', scope).href,
      new URL('icons/icon-192.png', scope).href,
      new URL('icons/icon-512.png', scope).href
    ])

    // Vite enlaza en index.html los archivos de la compilación que llevan hash.
    const index = await cache.match(indexURL)
    const html = await index.text()
    const assets = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)]
      .map(match => new URL(match[1], scope))
      .filter(url => isAppURL(url) && url.pathname.startsWith(scope.pathname + 'assets/'))
      .map(url => url.href)
    await cache.addAll([...new Set(assets)])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    const oldCaches = keys.filter(
      key => key.startsWith(cachePrefix) && key !== shellName && key !== runtimeName
    )
    await Promise.all(oldCaches.map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

async function navigate(request) {
  const runtime = await caches.open(runtimeName)
  try {
    const response = await fetch(request)
    if (response.ok && isAppURL(new URL(response.url))) {
      await runtime.put(request, response.clone())
    }
    return response
  } catch {
    const shell = await caches.open(shellName)
    return (await runtime.match(request)) || (await shell.match(indexURL)) || Response.error()
  }
}

async function loadAsset(request) {
  const shell = await caches.open(shellName)
  const runtime = await caches.open(runtimeName)
  const cached = (await shell.match(request)) || (await runtime.match(request))
  if (cached) return cached

  const response = await fetch(request)
  if (response.ok && isAppURL(new URL(response.url))) {
    await runtime.put(request, response.clone())
  }
  return response
}

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || !isAppURL(url)) return

  if (request.mode === 'navigate') {
    event.respondWith(navigate(request))
  } else if (/\.(?:js|css|png|jpg|jpeg|gif|svg|webp|woff2?)$/i.test(url.pathname)) {
    event.respondWith(loadAsset(request))
  }
})
