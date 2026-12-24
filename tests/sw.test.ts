import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** public/sw.js'i sahte worker ortamında çalıştırır: olay dinleyicileri, tek önbellek ve elle yönetilen ağ */
const ORIGIN = 'https://oyun.test'
type Res = { ok: boolean; type: string; body: string; clone: () => Res }
const res = (body: string): Res => ({ ok: true, type: 'basic', body, clone: () => res(body) })
const at = (r: string | { url: string }) => new URL(typeof r === 'string' ? r : r.url, ORIGIN)

function worker(net: (path: string) => Promise<Res>, full = false) {
  const store = new Map<string, Res>()
  const cache = {
    match: async (r: string | { url: string }, o?: { ignoreSearch?: boolean }) => store.get(at(r).pathname + (o?.ignoreSearch ? '' : at(r).search)),
    put: async (r: string | { url: string }, v: Res) => {
      if (full) throw new Error('QuotaExceededError')
      store.set(at(r).pathname + at(r).search, v)
    },
    add: async () => {},
  }
  const on: Record<string, (e: unknown) => void> = {}
  const asked: string[] = []
  const self = { location: { origin: ORIGIN }, addEventListener: (k: string, f: (e: unknown) => void) => (on[k] = f), skipWaiting() {}, clients: { claim() {} } }
  const fetch = (r: { url: string }) => (asked.push(at(r).pathname), net(at(r).pathname))
  new Function('self', 'caches', 'fetch', readFileSync('public/sw.js', 'utf8'))(self, { open: async () => cache, keys: async () => [], delete: async () => true }, fetch)
  const get = (path: string, mode = 'no-cors') => {
    const waits: Promise<unknown>[] = []
    let out: Promise<Res> | undefined
    on.fetch({ request: { method: 'GET', url: ORIGIN + path, mode }, respondWith: (p: Promise<Res>) => (out = p), waitUntil: (p: Promise<unknown>) => waits.push(p) })
    return { out, body: out?.then((r) => r.body), rest: () => Promise.all(waits) }
  }
  return { store, asked, get }
}

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

describe('service worker', () => {
  it('görsel önbellekten hemen gelir, arkada bir kez tazelenir; özetli dosya yeniden sorulmaz', async () => {
    const w = worker(async () => res('yeni'))
    w.store.set('/portreler/uktun.png', res('eski'))
    w.store.set('/_next/static/a.js', res('js'))
    const first = w.get('/portreler/uktun.png')
    expect(await first.body).toBe('eski')
    await first.rest()
    expect(await w.get('/portreler/uktun.png').body).toBe('yeni')
    expect(await w.get('/_next/static/a.js').body).toBe('js')
    expect(w.asked).toEqual(['/portreler/uktun.png'])
  })

  it('önbellekte olmayan görsel ağdan gelir ve saklanır; tazeleme düşerse eldeki kalır', async () => {
    let up = true
    const w = worker(async () => (up ? res('ağ') : Promise.reject(new Error('ağ yok'))))
    expect(await w.get('/resimler/porto.webp').body).toBe('ağ')
    up = false
    const again = w.get('/resimler/porto.webp')
    expect(await again.body).toBe('ağ')
    await again.rest()
    expect(w.store.get('/resimler/porto.webp')?.body).toBe('ağ')
  })

  it('ağ 3,5 saniyede yanıt vermezse önbellekteki sayfa açılır, geç yanıt önbelleği tazeler', async () => {
    let answer: (r: Res) => void = () => {}
    const w = worker(() => new Promise<Res>((r) => (answer = r)))
    w.store.set('/', res('eski'))
    const page = w.get('/?mod=gunluk', 'navigate')
    await vi.advanceTimersByTimeAsync(3400)
    let got: string | undefined
    void page.body?.then((b) => (got = b))
    await vi.advanceTimersByTimeAsync(0)
    expect(got).toBeUndefined()
    await vi.advanceTimersByTimeAsync(200)
    expect(got).toBe('eski')
    answer(res('yeni'))
    await page.rest()
    expect(w.store.get('/')?.body).toBe('yeni')
  })

  it('yavaş ağda önbelleği olmayan sayfa yerine ana sayfa gösterilmez; ağ yoksa gösterilir', async () => {
    let answer: (r: Res) => void = () => {}
    const slow = worker(() => new Promise<Res>((r) => (answer = r)))
    slow.store.set('/', res('ana'))
    const page = slow.get('/siralama', 'navigate')
    await vi.advanceTimersByTimeAsync(5000)
    answer(res('sıralama'))
    expect(await page.body).toBe('sıralama')
    const off = worker(() => Promise.reject(new Error('ağ yok')))
    off.store.set('/', res('ana'))
    expect(await off.get('/siralama', 'navigate').body).toBe('ana')
  })

  it('önbellek dolu olsa da sayfa ağdan yeni gelir', async () => {
    const w = worker(async () => res('yeni'), true)
    w.store.set('/', res('eski'))
    const page = w.get('/', 'navigate')
    expect(await page.body).toBe('yeni')
    await page.rest()
  })

  it('API yanıtına karışmaz', () => {
    expect(worker(async () => res('x')).get('/api/scores?level=istanbul').out).toBeUndefined()
  })
})
