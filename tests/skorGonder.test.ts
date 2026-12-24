import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { istanbulDay, shiftDay } from '../lib/extras'
import { KUYRUK_EN_COK, KUYRUK_KEY, gecerliKayit, kuyruk, kuyrukGonder, skorGonder, type KuyrukKaydi } from '../lib/skorGonder'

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
      during = store.get(KUYRUK_KEY) ?? ''
      return reply(200, { rank: 3, total: 9 })
    })
    expect(await settle(skorGonder(ada, body))).toEqual({ ok: true, data: { rank: 3, total: 9 } })
    expect(sent()).toEqual([{ ...body, playerId: 'ada', token: 'gizli-jeton' }])
    expect(during).toContain('"owner":"ada"')
    expect(during).not.toContain('gizli-jeton')
    expect(kuyruk()).toEqual([])
  })

  it('429, 5xx ve ağ hatasında bekleyip yeniden dener; Retry-After uyulur, en çok 30 sn', async () => {
    const at: number[] = []
    const answers = [() => reply(429, {}, { 'Retry-After': '9999' }), () => reply(503), () => Promise.reject(new TypeError('ağ')), () => reply(200, { rank: 1 })]
    net.mockImplementation(async () => (at.push((Date.now() - NOW) / 1000), answers[at.length - 1]()))
    expect(await settle(skorGonder(ada, body))).toMatchObject({ ok: true })
    expect(at).toEqual([0, 30, 35, 47])
  })

  it('bağlantı hiç gelmezse skor cihazda kalır ve sonraki açılışta gider', async () => {
    net.mockRejectedValue(new TypeError('ağ'))
    expect(await settle(skorGonder(ada, body))).toEqual({ ok: false, neden: 'ag', sakli: true })
    expect(net).toHaveBeenCalledTimes(4)
    expect(kuyruk()).toEqual([{ owner: 'ada', body, at: NOW }])
    net.mockResolvedValue(reply(200))
    await settle(kuyrukGonder(ada))
    expect(kuyruk()).toEqual([])
  })

  it('depo yoksa saklandı demez', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('dolu') }, removeItem: () => {} })
    net.mockRejectedValue(new TypeError('ağ'))
    expect(await settle(skorGonder(ada, body))).toMatchObject({ neden: 'ag', sakli: false })
  })

  it('sunucunun reddettiği skor yeniden denenmez ve kuyruktan çıkar; düşen oturumunki bekler', async () => {
    net.mockResolvedValueOnce(reply(422, { error: 'Bu süre çok hızlı' }))
    expect(await settle(skorGonder(ada, body))).toEqual({ ok: false, neden: 'ret', mesaj: 'Bu süre çok hızlı' })
    expect(kuyruk()).toEqual([])
    net.mockResolvedValueOnce(reply(401))
    expect(await settle(skorGonder(ada, body))).toEqual({ ok: false, neden: 'oturum' })
    expect(net).toHaveBeenCalledTimes(2)
    expect(kuyruk()).toHaveLength(1)
  })

  it('bitiş ekranı gönderirken kuyruk aynı skoru ikinci kez göndermez', async () => {
    net.mockImplementation(() => new Promise((r) => setTimeout(() => r(reply(200)), 500)))
    await settle(Promise.all([skorGonder(ada, body), kuyrukGonder(ada)]))
    expect(net).toHaveBeenCalledTimes(1)
  })
})

describe('bekleyen skor kuyruğu', () => {
  const put = (...list: KuyrukKaydi[]) => store.set(KUYRUK_KEY, JSON.stringify(list))

  it('başka hesabın skoru gönderilmez, silinmez', async () => {
    put({ owner: 'ada', body, at: NOW }, { owner: 'can', body, at: NOW })
    net.mockImplementation(async () => reply(200))
    await settle(kuyrukGonder(can))
    expect(sent().map((b) => b.playerId)).toEqual(['can'])
    expect(kuyruk().map((k) => k.owner)).toEqual(['ada'])
  })

  it('bağlantı hâlâ yoksa ilk denemede durur, reddedilen öbürlerini tutmaz', async () => {
    const b = { ...body, timeMs: 80_000 }
    put({ owner: 'ada', body, at: NOW }, { owner: 'ada', body: b, at: NOW })
    net.mockRejectedValueOnce(new TypeError('ağ'))
    await settle(kuyrukGonder(ada))
    expect(net).toHaveBeenCalledTimes(1)
    expect(kuyruk()).toHaveLength(2)
    net.mockResolvedValueOnce(reply(400)).mockResolvedValueOnce(reply(200))
    await settle(kuyrukGonder(ada))
    expect(kuyruk()).toEqual([])
  })

  it('en çok 20 kayıt tutar, en eskisi düşer', async () => {
    net.mockRejectedValue(new TypeError('ağ'))
    for (let i = 0; i < KUYRUK_EN_COK + 3; i++) await settle(skorGonder(ada, { level: 'kural', timeMs: 60_000 + i }))
    expect(kuyruk().map((k) => k.body.timeMs)).toEqual(Array.from({ length: KUYRUK_EN_COK }, (_, i) => 60_003 + i))
  })

  it('kuyruk dolunca günün tek hakkı değil, yeniden koşulabilen en eski koşu düşer', async () => {
    net.mockRejectedValue(new TypeError('ağ'))
    await settle(skorGonder(ada, body))
    for (let i = 0; i < KUYRUK_EN_COK + 3; i++) await settle(skorGonder(can, { level: 'kural', timeMs: 60_000 + i }))
    expect(kuyruk()).toHaveLength(KUYRUK_EN_COK)
    expect(kuyruk()[0]).toMatchObject({ owner: 'ada', body })
    expect(kuyruk().at(-1)?.body.timeMs).toBe(60_000 + KUYRUK_EN_COK + 2)
  })

  it('günü, haftası ya da ömrü geçen düşer', () => {
    const today = istanbulDay(new Date(NOW))
    const k = (b: object, days = 0): KuyrukKaydi => ({ owner: 'ada', body: { level: 'x', ...b }, at: NOW - days * 86_400_000 })
    expect(gecerliKayit(k({ day: today }), NOW)).toBe(true)
    expect(gecerliKayit(k({ day: shiftDay(today, -1) }, 1), NOW)).toBe(true)
    expect(gecerliKayit(k({ day: shiftDay(today, -2) }, 2), NOW)).toBe(false)
    // perşembe: bu haftanın salısı geçerli, geçen haftanın pazarı değil
    expect(gecerliKayit(k({ week: '2026-W52' }, 2), NOW)).toBe(true)
    expect(gecerliKayit(k({ week: '2026-W51' }, 4), NOW)).toBe(false)
    // pazartesi günü dünün haftası hâlâ açık
    expect(gecerliKayit(k({ week: '2026-W51' }, 4), NOW - 3 * 86_400_000)).toBe(true)
    expect(gecerliKayit(k({}, 6), NOW)).toBe(true)
    expect(gecerliKayit(k({}, 8), NOW)).toBe(false)
  })

  it('bozuk depo boş kuyruktur', () => {
    for (const bad of ['{', 'null', '5', '[null,{"owner":1}]']) {
      store.set(KUYRUK_KEY, bad)
      expect(kuyruk(), bad).toEqual([])
    }
  })
})
