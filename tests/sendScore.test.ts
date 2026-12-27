import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { istanbulDay, shiftDay } from '../lib/extras'
import { QUEUE_MAX, QUEUE_KEY, validEntry, readQueue, flushQueue, sendScore, type QueueEntry } from '../lib/sendScore'

const NOW = Date.parse('2026-12-24T09:00:00Z') // perşembe
const ada = { id: 'ada', name: 'Ada', token: 'gizli-jeton' }
const can = { id: 'can', name: 'Can', token: 'öbür-jeton' }
const body = { level: 'gunluk', day: istanbulDay(new Date(NOW)), timeMs: 90_000 }
const reply = (status: number, json: object = {}, headers: Record<string, string> = {}) => new Response(JSON.stringify(json), { status, headers })

let store: Map<string, string>
let net: ReturnType<typeof vi.fn<(url: string, init: { body: string }) => Promise<Response>>>
const sent = () => net.mock.calls.map(([, init]) => JSON.parse(init.body) as Record<string, unknown>)

beforeEach(() => {
  vi.useFakeTimers({ now: NOW })
  store = new Map()
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
  net = vi.fn()
  vi.stubGlobal('fetch', net)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

/** süren gönderimi zamanlayıcılarıyla birlikte bitirir */
async function settle<T>(p: Promise<T>): Promise<T> {
  await vi.runAllTimersAsync()
  return p
}

describe('skor gönderimi', () => {
  it('ulaşan skor bir kez gider, kuyrukta kalmaz; jeton cihaza yazılmaz', async () => {
    let during = ''
    net.mockImplementation(async () => {
      during = store.get(QUEUE_KEY) ?? ''
      return reply(200, { rank: 3, total: 9 })
    })
    expect(await settle(sendScore(ada, body))).toEqual({ ok: true, data: { rank: 3, total: 9 } })
    expect(sent()).toEqual([{ ...body, playerId: 'ada', token: 'gizli-jeton' }])
    expect(during).toContain('"owner":"ada"')
    expect(during).not.toContain('gizli-jeton')
    expect(readQueue()).toEqual([])
  })

  it('429, 5xx ve ağ hatasında bekleyip yeniden dener; Retry-After uyulur, en çok 30 sn', async () => {
    const at: number[] = []
    const answers = [() => reply(429, {}, { 'Retry-After': '9999' }), () => reply(503), () => Promise.reject(new TypeError('ağ')), () => reply(200, { rank: 1 })]
    net.mockImplementation(async () => (at.push((Date.now() - NOW) / 1000), answers[at.length - 1]()))
    expect(await settle(sendScore(ada, body))).toMatchObject({ ok: true })
    expect(at).toEqual([0, 30, 35, 47])
  })

  it('bağlantı hiç gelmezse skor cihazda kalır ve sonraki açılışta gider', async () => {
    net.mockRejectedValue(new TypeError('ağ'))
    expect(await settle(sendScore(ada, body))).toEqual({ ok: false, neden: 'ag', sakli: true })
    expect(net).toHaveBeenCalledTimes(4)
    expect(readQueue()).toEqual([{ owner: 'ada', body, at: NOW }])
    net.mockResolvedValue(reply(200))
    await settle(flushQueue(ada))
    expect(readQueue()).toEqual([])
  })

  it('depo yoksa saklandı demez', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('dolu') }, removeItem: () => {} })
    net.mockRejectedValue(new TypeError('ağ'))
    expect(await settle(sendScore(ada, body))).toMatchObject({ neden: 'ag', sakli: false })
  })

  it('sunucunun reddettiği skor yeniden denenmez ve kuyruktan çıkar; düşen oturumunki bekler', async () => {
    net.mockResolvedValueOnce(reply(422, { error: 'Bu süre çok hızlı' }))
    expect(await settle(sendScore(ada, body))).toEqual({ ok: false, neden: 'ret', mesaj: 'Bu süre çok hızlı' })
    expect(readQueue()).toEqual([])
    net.mockResolvedValueOnce(reply(401))
    expect(await settle(sendScore(ada, body))).toEqual({ ok: false, neden: 'oturum' })
    expect(net).toHaveBeenCalledTimes(2)
    expect(readQueue()).toHaveLength(1)
  })

  it('bitiş ekranı gönderirken kuyruk aynı skoru ikinci kez göndermez', async () => {
    net.mockImplementation(() => new Promise((r) => setTimeout(() => r(reply(200)), 500)))
    await settle(Promise.all([sendScore(ada, body), flushQueue(ada)]))
    expect(net).toHaveBeenCalledTimes(1)
  })
})

describe('bekleyen skor kuyruğu', () => {
  const put = (...list: QueueEntry[]) => store.set(QUEUE_KEY, JSON.stringify(list))

  it('başka hesabın skoru gönderilmez, silinmez', async () => {
    put({ owner: 'ada', body, at: NOW }, { owner: 'can', body, at: NOW })
    net.mockImplementation(async () => reply(200))
    await settle(flushQueue(can))
    expect(sent().map((b) => b.playerId)).toEqual(['can'])
    expect(readQueue().map((k) => k.owner)).toEqual(['ada'])
  })

  it('bağlantı hâlâ yoksa ilk denemede durur, reddedilen öbürlerini tutmaz', async () => {
    const b = { ...body, timeMs: 80_000 }
    put({ owner: 'ada', body, at: NOW }, { owner: 'ada', body: b, at: NOW })
    net.mockRejectedValueOnce(new TypeError('ağ'))
    await settle(flushQueue(ada))
    expect(net).toHaveBeenCalledTimes(1)
    expect(readQueue()).toHaveLength(2)
    net.mockResolvedValueOnce(reply(400)).mockResolvedValueOnce(reply(200))
    await settle(flushQueue(ada))
    expect(readQueue()).toEqual([])
  })

  it('en çok 20 kayıt tutar, en eskisi düşer', async () => {
    net.mockRejectedValue(new TypeError('ağ'))
    for (let i = 0; i < QUEUE_MAX + 3; i++) await settle(sendScore(ada, { level: 'kural', timeMs: 60_000 + i }))
    expect(readQueue().map((k) => k.body.timeMs)).toEqual(Array.from({ length: QUEUE_MAX }, (_, i) => 60_003 + i))
  })

  it('kuyruk dolunca günün tek hakkı değil, yeniden koşulabilen en eski koşu düşer', async () => {
    net.mockRejectedValue(new TypeError('ağ'))
    await settle(sendScore(ada, body))
    for (let i = 0; i < QUEUE_MAX + 3; i++) await settle(sendScore(can, { level: 'kural', timeMs: 60_000 + i }))
    expect(readQueue()).toHaveLength(QUEUE_MAX)
    expect(readQueue()[0]).toMatchObject({ owner: 'ada', body })
    expect(readQueue().at(-1)?.body.timeMs).toBe(60_000 + QUEUE_MAX + 2)
  })

  it('günü, haftası ya da ömrü geçen düşer', () => {
    const today = istanbulDay(new Date(NOW))
    const k = (b: object, days = 0): QueueEntry => ({ owner: 'ada', body: { level: 'x', ...b }, at: NOW - days * 86_400_000 })
    expect(validEntry(k({ day: today }), NOW)).toBe(true)
    expect(validEntry(k({ day: shiftDay(today, -1) }, 1), NOW)).toBe(true)
    expect(validEntry(k({ day: shiftDay(today, -2) }, 2), NOW)).toBe(false)
    // perşembe: bu haftanın salısı geçerli, geçen haftanın pazarı değil
    expect(validEntry(k({ week: '2026-W52' }, 2), NOW)).toBe(true)
    expect(validEntry(k({ week: '2026-W51' }, 4), NOW)).toBe(false)
    // pazartesi günü dünün haftası hâlâ açık
    expect(validEntry(k({ week: '2026-W51' }, 4), NOW - 3 * 86_400_000)).toBe(true)
    expect(validEntry(k({}, 6), NOW)).toBe(true)
    expect(validEntry(k({}, 8), NOW)).toBe(false)
  })

  it('bozuk depo boş kuyruktur', () => {
    for (const bad of ['{', 'null', '5', '[null,{"owner":1}]']) {
      store.set(QUEUE_KEY, bad)
      expect(readQueue(), bad).toEqual([])
    }
  })
})
