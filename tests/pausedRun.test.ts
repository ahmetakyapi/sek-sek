import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { World } from '../game/sim'
import type { Input } from '../game/types'
import { ALL_LEVELS } from '../game/levels'
import { GHOST_HZ, record } from '../game/ghost'
import { clearGhosts } from '../lib/storage'
import { YARIM_KEY } from '../lib/native'
import { yarimBul, yarimEskidi, yarimSakla, yarimSil, yarimSur } from '../lib/pausedRun'

const depo = new Map<string, string>()
beforeEach(() => {
  depo.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => depo.get(k) ?? null,
    setItem: (k: string, v: string) => void depo.set(k, v),
    removeItem: (k: string) => void depo.delete(k),
    key: (i: number) => [...depo.keys()][i] ?? null,
    get length() { return depo.size },
  })
})
afterEach(() => vi.unstubAllGlobals())

const bos: Input = { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, dashPressed: false }
const ek = { ghost: [] as number[], dashes: 3, splits: [1200, null], bossClean: false, rahat: false, sahip: null }
/** ikinci bayrağa konmuş, bir hatırası alınmış koşu */
function kosu(id: string, bayrak = 1) {
  const w = new World(ALL_LEVELS.find((l) => l.id === id)!)
  w.started = true
  const cp = w.checkpoints[bayrak]
  Object.assign(w.player, { x: cp.x + 2, y: cp.y + 16, vx: 0, vy: 0 })
  w.pickups[0].taken = true
  for (let i = 0; i < 120; i++) w.step(1 / 120, bos)
  return w
}

describe('yarım koşu', () => {
  it('kapanıp açılınca aynı bayraktan sürer: süre ve hatıra kalır, bir düşüş yazılır ve dünya "Bayraktan Dön" ile aynı oynar', () => {
    // düz, araçlı, düzenekli, sporlu şehirlerden birer örnek
    for (const id of ['edirne', 'napoli', 'dublin', 'kualalumpur']) {
      const w = kosu(id)
      expect(yarimSakla(w, ek), id).toBe(true)
      const v = yarimSur(yarimBul(null, id)!)!
      expect(v.checkpointIndex, id).toBe(w.checkpointIndex)
      expect(v.time).toBeCloseTo(w.time)
      expect(v.pickups[0].taken).toBe(true)
      const dusus = w.deaths
      w.retryFromCheckpoint()
      expect([w.deaths, v.deaths], id).toEqual([dusus + 1, dusus + 1])
      for (let i = 0; i < 360; i++) {
        const g = { ...bos, right: i > 30, jump: i % 90 > 60, jumpPressed: i % 90 === 61 }
        w.step(1 / 120, g)
        v.step(1 / 120, g)
      }
      expect([v.player.x, v.player.y, v.deaths], id).toEqual([w.player.x, w.player.y, w.deaths])
    }
  })

  it('hayalet kesilmez: örnek sayısı koşunun süresiyle aynı yürür', () => {
    const w = kosu('edirne')
    const ghost: number[] = []
    record(ghost, w)
    yarimSakla(w, { ...ek, ghost })
    const y = yarimBul(null, 'edirne')!
    const v = yarimSur(y)!
    for (let i = 0; i < 240; i++) {
      v.step(1 / 120, bos)
      record(y.ghost, v)
    }
    expect(y.ghost.length / 3).toBe(Math.floor(v.time * GHOST_HZ) + 1)
  })

  it('saklanmayacak koşu saklanmaz: bayraksız ve bitmiş', () => {
    expect(yarimSakla(new World(ALL_LEVELS[0]), ek)).toBe(false)
    const w = kosu('edirne')
    w.complete = true
    expect(yarimSakla(w, ek)).toBe(false)
  })

  it('en yeni üç şehir bekler; silinen ve hesaptan çıkınca hepsi gider', () => {
    for (const id of ['edirne', 'bursa', 'izmir', 'konya']) yarimSakla(kosu(id), ek)
    expect(yarimBul(null)!.level).toBe('konya')
    expect(yarimBul(null, 'edirne')).toBeNull()
    yarimSil('konya')
    expect(yarimBul(null)!.level).toBe('izmir')
    clearGhosts()
    expect(depo.has(YARIM_KEY)).toBe(false)
  })

  it('Rahat Mod işareti saklanır; başka hesabın koşusu görünmez, misafirinki giriş yapana kalır', () => {
    yarimSakla(kosu('edirne'), { ...ek, rahat: true, sahip: 'a' })
    expect(yarimBul('a', 'edirne')!.rahat).toBe(true)
    expect(yarimBul('b')).toBeNull()
    expect(yarimBul(null)).toBeNull()
    yarimSakla(kosu('bursa'), ek)
    expect(yarimBul('b')!.level).toBe('bursa')
  })

  it('bozuk kayıt, değişen harita ve eksik görüntü oyunu düşürmez', () => {
    depo.set(YARIM_KEY, '{yarım')
    expect(yarimBul(null)).toBeNull()
    yarimSakla(kosu('edirne'), ek)
    expect(yarimEskidi(null, 'edirne')).toBe(false)
    const [y] = JSON.parse(depo.get(YARIM_KEY)!)
    depo.set(YARIM_KEY, JSON.stringify([{ ...y, v: 'eski' }]))
    expect(yarimBul(null, 'edirne')).toBeNull()
    expect(yarimEskidi(null, 'edirne')).toBe(true)
    expect(yarimEskidi(null, 'bursa')).toBe(false)
    depo.set(YARIM_KEY, JSON.stringify([{ ...y, b: 0 }]))
    expect(yarimBul(null, 'edirne')).toBeNull()
    depo.set(YARIM_KEY, JSON.stringify([{ ...y, snap: { time: 5 } }]))
    expect(yarimSur(yarimBul(null, 'edirne')!)).toBeNull()
  })
})
