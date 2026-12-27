import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Player } from '../lib/storage'

/** React'in dört kancasının en küçük hâli: her çizimde hücreler sırayla okunur, bağımlılığı değişen etki çizimden sonra koşar */
const kanca = vi.hoisted(() => ({ hucre: [] as unknown[], i: 0, etki: [] as (() => void)[] }))
vi.mock('react', () => {
  const hucre = <T>(ilk: () => T) => {
    const i = kanca.i++
    if (!(i in kanca.hucre)) kanca.hucre[i] = ilk()
    return i
  }
  const degisti = (i: number, deps?: unknown[]) => {
    const once = kanca.hucre[i] as unknown[] | null
    kanca.hucre[i] = deps ?? null
    return !deps || !once || deps.some((d, k) => d !== once[k])
  }
  return {
    useState: (v: unknown) => [kanca.hucre[hucre(() => (typeof v === 'function' ? (v as () => unknown)() : v))], () => {}],
    useRef: (v: unknown) => kanca.hucre[hucre(() => ({ current: v }))],
    useCallback: (f: unknown) => kanca.hucre[hucre(() => f)],
    useEffect: (f: () => void, deps?: unknown[]) => {
      if (degisti(hucre(() => null), deps)) kanca.etki.push(f)
    },
  }
})
const { useScore } = await import('../lib/useScore')

const kisi = (id: string, token = `${id}-jeton`) => ({ id, name: id, token }) as Player
let net: ReturnType<typeof vi.fn<(url: string, init: { body: string }) => Promise<Response>>>
const giden = () => net.mock.calls.map(([, init]) => (JSON.parse(init.body) as { playerId: string }).playerId)

beforeEach(() => {
  Object.assign(kanca, { hucre: [], i: 0, etki: [] })
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })
  vi.stubGlobal('window', { addEventListener: () => {}, removeEventListener: () => {} })
  net = vi.fn(async (_url, init) => new Response('{}', { status: init.body.includes('eski') ? 401 : 200 }))
  vi.stubGlobal('fetch', net)
})
afterEach(() => vi.unstubAllGlobals())

const is = { sonuc: {}, body: { level: 'kural', timeMs: 61_000 } }
async function ciz(player: Player | null) {
  kanca.i = 0
  useScore(is, player, () => {})
  for (const f of kanca.etki.splice(0)) f()
  await new Promise((r) => setTimeout(r, 5))
}

it('oturumu düşen hesabın koşusu aynı ekrandan giren başka hesaba yazılmaz, sahibi dönünce gider', async () => {
  await ciz(kisi('ada', 'eski'))
  expect(giden()).toContain('ada')
  net.mockClear()
  await ciz(null)
  await ciz(kisi('can'))
  expect(giden()).not.toContain('can')
  await ciz(null)
  await ciz(kisi('ada'))
  expect(giden()).toContain('ada')
})

it('misafirin koşusu ilk giren hesaba bir kez yazılır', async () => {
  await ciz(null)
  expect(net).not.toHaveBeenCalled()
  await ciz(kisi('can'))
  await ciz(kisi('can'))
  expect(giden()).toEqual(['can'])
})
