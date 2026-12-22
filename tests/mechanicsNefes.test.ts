import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { mirrorLevel } from '../game/mirror'
import { BREATH, World, breathPhase, restore, snapshot } from '../game/sim'
import { emptyInput } from '../game/types'
import { key, solve } from '../scripts/solver'
import { mk, step } from './yardim/dunya'

/** Nefes bacası (BREATH, `û` `Û`): yüzler saatle kapanır (5 ↔ 3 karo; kolay hâli 4 ↔ 2), önce uyarır, içindekini ezmez, ortaya iter. */
const W = 36
const row = (parts: Record<number, string> = {}) => {
  const r = Array.from({ length: W }, () => ' ')
  for (const [at, s] of Object.entries(parts)) [...s].forEach((ch, i) => (r[Number(at) + i] = ch))
  return r.join('')
}
/** duvarlı baca: sol yüz 8. sütunda (faz 0), iç açıklık 9-11 (`inner` boş karo) */
const shaft = (h = 10, inner = 3) => {
  const s = `#û${' '.repeat(inner)}Û#`
  return [...Array.from({ length: h }, () => row({ 7: s })), row({ 3: 'P', 7: s }), '#'.repeat(W), '#'.repeat(W)]
}
/** boşlukta asılı baca: yalnız kapalıyken tırmanılır; altı oyuk sahanlığa başka yol yok */
const climb = (l = 'û', r = 'Û') => [
  row(),
  row({ 16: 'E' }),
  row({ 12: '#'.repeat(W - 12) }),
  row(),
  ...Array.from({ length: 6 }, () => row({ 5: `${l}   ${r}` })),
  row(),
  row({ 2: '^^^^', 7: 'P', 11: '^'.repeat(W - 11) }),
  '#'.repeat(W),
  '#'.repeat(W),
]
const at = (w: World, x: number, y: number) => Object.assign(w.player, { x, y, vx: 0, vy: 0 })

describe('nefes bacası', () => {
  it('saatle açılır ve kapanır: açıkken 5, kapalıyken 3 karo; kapanmadan 0,6 saniyeden önce uyarır', () => {
    const w = mk(shaft())
    const open = () => [8, 9, 10, 11, 12].filter((tx) => !w.isSolid(tx, 5)).length
    const cues: number[] = []
    let shutAt = 0
    at(w, 9 * 16 + 10, 10 * 16 + 2)
    for (let i = 1; i <= 120 * 4 + 1; i++) {
      w.events.length = 0
      const was = open()
      step(w, 1 / 120)
      if (w.events.some((e) => e.type === 'breathIn')) cues.push(i / 120)
      if (was === 5 && open() === 3) shutAt = i / 120
    }
    expect(shutAt).toBeCloseTo(BREATH.half, 1)
    expect(cues).toHaveLength(1)
    expect(shutAt - cues[0]).toBeGreaterThanOrEqual(0.6)
    expect(open()).toBe(5)
  })

  it('kapanırken içindeki yolcuyu ezmez: ortaya iter, çıkınca katılaşır; ölüm yok', () => {
    for (const x of [8 * 16, 12 * 16 + 4]) {
      const w = mk(shaft())
      w.clock = BREATH.half - 0.1
      at(w, x, 10 * 16 + 2)
      step(w, 0.12)
      expect(w.isSolid(Math.floor((x + 6) / 16), 10)).toBe(false)
      step(w, 0.4)
      expect(w.player.dead).toBe(false)
      expect(w.player.x).toBeGreaterThanOrEqual(9 * 16)
      expect(w.player.x + w.player.w).toBeLessThanOrEqual(12 * 16)
      expect(w.isSolid(8, 10) && w.isSolid(12, 10)).toBe(true)
    }
  })

  it('bayraktan kapalı yüzün içinde doğan sıkışmaz', () => {
    const w = mk(shaft())
    w.clock = BREATH.half + 0.3
    w.spawn = { x: 8 * 16 + 2, y: 10 * 16 + 2 }
    w.respawn()
    step(w, 0.4)
    expect(w.player.x).toBeGreaterThanOrEqual(9 * 16)
    step(w, 0.2, { jump: true }, true)
    expect(w.player.y).toBeLessThan(10 * 16)
  })

  it('kapalıyken her basış baca sekmesidir, açıkken (5 karo) havadan sekilmez ama duvardan sekilir; kolay hâli (4 ↔ 2) hep seker', () => {
    const rise = (clock: number, inner = 3) => {
      const w = mk(shaft(40, inner))
      w.clock = clock
      at(w, 9 * 16 + 10, 40 * 16 + 2)
      step(w, 0.05)
      const y0 = w.player.y
      for (let i = 0; i < 120 * 1.7; i++) w.step(1 / 120, { ...emptyInput(), jump: i % 24 < 14, jumpPressed: i % 24 === 0 })
      return { hops: w.player.hop, up: y0 - w.player.y }
    }
    const open = rise(0.05)
    const shut = rise(BREATH.half + 0.05)
    expect(open.hops).toBe(0)
    expect(shut.hops).toBeGreaterThan(4)
    expect(shut.up).toBeGreaterThan(open.up + 8 * 16)
    expect(rise(0.05, 2).hops).toBeGreaterThan(4)
    expect(rise(BREATH.half + 0.05, 2).hops).toBeGreaterThan(4)
    const w = mk(shaft(40))
    at(w, 9 * 16, 38 * 16)
    w.player.x = 8 * 16
    step(w, 0.05, { left: true })
    step(w, 0.05, { jump: true }, true)
    expect(w.player.vy).toBeLessThan(-200)
  })

  it('faz sol yüzün sütunundan (mod 4); aynalı haritada aynı baca aynı anda kapanır', () => {
    const level = { ...LEVELS[0], map: [row({ 3: 'P', 8: 'û  Û', 17: 'û  Û', 26: 'û   Û' }), '#'.repeat(W)], wind: 0 }
    const a = new World(level)
    const b = new World(mirrorLevel(level))
    for (const tx of [8, 11, 17, 20, 26, 30]) expect(b.breaths.get(W - 1 - tx), String(tx)).toBe(a.breaths.get(tx))
    expect([8, 11, 17, 20, 26, 30].map((tx) => a.breaths.get(tx))).toEqual([0, 0, 1, 1, 2, 2])
    expect(breathPhase(0, 2).shut).toBe(true)
  })

  it('evre çözücü anahtarına yalnız yakındayken girer; geri alınan dünya aynı oyunu verir', () => {
    const w = mk(shaft())
    const k0 = key(snapshot(w), w)
    expect(k0).toMatch(/\|n0$/)
    expect(key({ ...snapshot(w), clock: 2.1 }, w)).not.toBe(k0)
    const far = snapshot(w)
    far.player.x = 33 * 16
    expect(key(far, w)).not.toMatch(/\|n/)
    at(w, 8 * 16, 10 * 16 + 2)
    w.clock = BREATH.half - 0.05
    const s = snapshot(w)
    const run = () => {
      step(w, 1, { right: true, jump: true }, true)
      return [w.player.x, w.player.y, w.player.vy]
    }
    const first = run()
    restore(w, s)
    expect(run()).toEqual(first)
  })

  it('çözücü bacayla çıkar: nefes yüzleriyle çözülür, yüzler olmadan çözülmez', () => {
    const go = (l: string, r: string) => solve({ ...LEVELS[0], map: climb(l, r), wind: 0 }, { exitOnly: true, budget: 12000 }).won
    expect(go('û', 'Û')).toBe(true)
    expect(go(' ', ' ')).toBe(false)
  }, 60000)
})
