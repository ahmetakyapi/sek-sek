/*
 * Sek-Sek service worker: çevrimdışı oynanış (elle yazılmış, bağımlılıksız).
 *  - /_next/static/* (adı içerik özetli, değişmez): önce önbellek.
 *  - Görseller (portre, şehir resmi, atlas, simge; adı aynı kalıp içeriği yenilenebilir): önbellekten hemen, arkada tazelenir,
 *    yenisi bir sonraki açılışta görünür.
 *  - Sayfa gezinmesi: önce ağ; ağ yoksa önbellekteki sayfa, o da yoksa önbellekteki "/". Ağ 3,5 saniyede yanıt vermezse
 *    önbellekteki aynı sayfa gösterilir, yanıt gelince önbelleği tazeler.
 *  - /api/* asla önbelleğe alınmaz (skor, hesap, hayalet: hep canlı).
 *  - Sürüm adı değişince eski önbellekler silinir.
 */
const VERSION = 'seksek-v9'
const SHELL = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon.png', '/apple-icon.png', '/logo-emblem.png',
  '/images/terrace.webp', '/images/textures.webp',
  '/portraits/uktun.png', '/portraits/memo.png',
  '/images/modes.webp', '/images/keepsakes/istanbul.webp', '/images/boss/istanbul.webp',
  '/images/istanbul.webp', '/images/sky.webp', '/atlas/anatolia.webp', '/atlas/europe.webp', '/atlas/americas.webp', '/atlas/asia.webp']

const sameOrigin = (url) => url.origin === self.location.origin
const isHashed = (url) => url.pathname.startsWith('/_next/static/')
const isStatic = (url) => isHashed(url) || /^\/(cities|portraits|images)\//.test(url.pathname) || SHELL.includes(url.pathname)

/** "/" sayfasının yüklediği /_next/static dosyaları: ilk ziyarette sayfa denetim altında değilken indirildiler */
async function precacheShell(cache) {
  await Promise.all(SHELL.map((u) => cache.add(u).catch(() => {})))
  const res = await cache.match('/')
  if (!res) return
  const html = await res.text()
  const urls = new Set(Array.from(html.matchAll(/\/_next\/static\/[^"'\s)\\]+/g), (m) => m[0]))
  await Promise.all(Array.from(urls, (u) => cache.add(u).catch(() => {})))
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then(precacheShell).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('seksek-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/** sayfa, kayıttan önce indirdiği dosyaları bildirir (tembel yüklenen parçalar HTML'de yazmaz) */
self.addEventListener('message', (event) => {
  const data = event.data
  if (!data || data.type !== 'cache-urls' || !Array.isArray(data.urls)) return
  event.waitUntil(
    caches.open(VERSION).then((cache) =>
      Promise.all(
        data.urls
          .map((u) => new URL(u, self.location.origin))
          .filter((u) => sameOrigin(u) && isStatic(u))
          .map((u) => cache.match(u.pathname).then((hit) => hit || cache.add(u.pathname).catch(() => {}))),
      ),
    ),
  )
})

async function cacheFirst(request) {
  const cache = await caches.open(VERSION)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok && res.type === 'basic') cache.put(request, res.clone())
  return res
}

/** bu worker çalışırken tazelenen görseller: aynı resim her ekranda yeniden sorulmasın */
const refreshed = new Set()

async function staleWhileRevalidate(event) {
  const { request } = event
  const cache = await caches.open(VERSION)
  const hit = await cache.match(request)
  if (!hit) return cacheFirst(request)
  if (!refreshed.has(request.url)) {
    refreshed.add(request.url)
    event.waitUntil(
      fetch(request, { cache: 'no-cache' })
        .then((res) => (res.ok && res.type === 'basic' ? cache.put(request, res) : undefined))
        .catch(() => refreshed.delete(request.url)),
    )
  }
  return hit
}

const PAGE_WAIT_MS = 3500

async function networkFirstPage(event) {
  const { request } = event
  const cache = await caches.open(VERSION)
  let saved
  const network = fetch(request).then((res) => {
    // yalnız oyunun kendisi ("/", sorgusuz anahtarla) saklanır: çevrimdışı açılışın yedeği. Yazım yanıtı bekletmez ve düşürmez (kota)
    if (res.ok && new URL(request.url).pathname === '/') saved = cache.put('/', res.clone())
    return res
  })
  // geç gelen yanıt da önbelleği tazeler; ağın hatası aşağıda ele alınır
  event.waitUntil(network.then(() => saved).catch(() => {}))
  let timer
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), PAGE_WAIT_MS)
  })
  try {
    const res = await Promise.race([network, slow])
    // ağ yavaş: aynı sayfanın önbellektekisi; yoksa başka sayfa göstermek yerine beklenir
    return res || (await cache.match(request, { ignoreSearch: true })) || (await network)
  } catch (err) {
    const hit = (await cache.match(request, { ignoreSearch: true })) || (await cache.match('/'))
    if (hit) return hit
    throw err
  } finally {
    clearTimeout(timer)
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  // film parça parça istenir (Range): önbellekten tam yanıt iPhone'da oynamaz, tarayıcının kendisine bırakılır
  if (!sameOrigin(url) || url.pathname.startsWith('/api/') || url.pathname.endsWith('.mp4')) return
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstPage(event))
    return
  }
  if (isStatic(url)) event.respondWith(isHashed(url) ? cacheFirst(request) : staleWhileRevalidate(event))
})
