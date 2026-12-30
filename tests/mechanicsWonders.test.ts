import { describe, expect, it } from 'vitest'
import { bornAt } from '../scripts/spawn'
import { solve } from '../scripts/solver'
import { BUBBLE, CANNON, FLAME, HARIKA_CHARS, RAIL, cannonDir, railPace, railY, twinOf } from '../game/wonders'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { World, restore, snapshot, RHYTHM } from '../game/sim'
import { mk, step } from './helpers/world'

const T = 16
const G = '#'.repeat(40)
const row = (parts: Record<number, string>, fill = ' ', w = 40) => {
  const r = Array.from({ length: w }, () => fill)
  for (const [x, s] of Object.entries(parts)) [...s].forEach((c, i) => (r[+x + i] = c))
  return r.join('')
}
const kinds = (w: World) => w.events.flatMap((e) => (e.type === 'harika' ? [e.kind] : []))
/** `secs` boyunca oynatıp çıkan harika olaylarını toplar */
const play = (w: World, secs: number, inp = {}, press = false) => {
  const out: string[] = []
  for (let i = 0; i < Math.round(secs * 120); i++) {
    step(w, 1 / 120, inp, press && i === 0)
    out.push(...kinds(w))
    w.events = []
  }
  return out
}
const col = (w: World) => (w.player.x + w.player.w / 2) / T
const dash = { dashPressed: true }

describe('kayak rayı', () => {
  const map = [...Array<string>(4).fill(row({})), row({ 1: 'P', 38: 'E' }), row({ 0: '####ž' }), row({ 5: 'ž' }), row({ 6: 'ž' }), row({ 7: 'ž' }), row({ 8: 'ž' }), row({ 9: 'ž' }), row({ 10: 'žžž' }), row({}), G]
  it('inişte hızlanır, ucundan teğet hızla uçar', () => {
    const w = mk(map)
    const got = play(w, 0.75, { right: true })
    expect(got).toContain('rail')
    expect(w.player.rideV).toBeGreaterThan(RAIL.min + 40)
    expect(play(w, 0.8, { right: true })).toContain('railOff')
  })
  it('duran yolcu da en az hızla kayar, zıplayınca raydan kopar', () => {
    const w = mk(map)
    play(w, 0.75, { right: true })
    expect(w.player.ride).toBe(1)
    expect(play(w, 0.05, { jump: true }, true)).toEqual(['railOff'])
    expect(w.player.vy).toBeLessThan(-150)
  })
  it('ray ucunu geçtikten hemen sonraki basış da raydan zıplayıştır; geç kalan ve Af Yok boşa basar (Oslo, elle oynandı)', () => {
    const late = (ms: number, noMercy = false) => {
      const w = new World({ ...LEVELS[0], map, wind: 0, noMercy })
      for (let i = 0; i < 600 && w.player.ride !== 1; i++) step(w, 1 / 120, { right: true })
      for (let i = 0; i < 600 && w.player.ride === 1; i++) step(w, 1 / 120, { right: true })
      expect(w.player.grounded).toBe(false)
      play(w, ms / 1000, { right: true })
      play(w, 1 / 120, { right: true, jump: true }, true)
      return w.player.vy
    }
    expect(late(70)).toBeLessThan(-150)
    expect(late(170)).toBeGreaterThan(0)
    expect(late(70, true)).toBeGreaterThan(0)
  })
  it('yolu kapanan yolcu düşmez: engelin önünde tutunur, açılınca aynı hızla sürer, isterse zıplar', () => {
    // sütun 9 ritim perdesi, altı boşluk (Oslo Operası: eskiden kopup suya düşüyordu)
    const shut = [...Array<string>(3).fill(row({ 9: '}' })), row({ 1: 'P', 9: '}', 38: 'E' }), row({ 0: '####žžžžžžžžžžžžžžžž' }), row({}), row({}), G]
    const w = mk(shut)
    w.clock = RHYTHM.half
    const got = play(w, 1.3, { right: true })
    expect(got.filter((k) => k === 'railStop')).toHaveLength(1)
    expect([w.player.ride, w.player.vx, w.deaths]).toEqual([1, 0, 0])
    expect(col(w)).toBeLessThan(9)
    const v = w.player.rideV
    play(w, 0.6)
    expect(w.player.vx).toBeGreaterThan(0)
    expect(w.player.rideV).toBe(v)
    expect(col(w)).toBeGreaterThan(9)
  })
  it('yolculuk biriken hızdan ağırdır, ucunda biriken hızla uçar (kullanıcı: Oslo çok hızlı)', () => {
    expect(railPace(RAIL.max)).toBeLessThan(230)
    expect(railPace(RAIL.min)).toBeGreaterThan(100)
    const w = mk(map)
    for (let i = 0; i < 600 && w.player.ride !== 1; i++) step(w, 1 / 120, { right: true })
    play(w, 0.4)
    const { rideV, vx, vy } = w.player
    expect(Math.hypot(vx, vy)).toBeCloseTo(railPace(rideV), 0)
    play(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeGreaterThan(vx * 1.05)
  })
  it('eğri karo üstlerinden geçer', () => {
    const r = mk(map).harika!.rails[0]
    r.ys.forEach((y, i) => expect(railY(r, r.x + (i + 0.5) * T)).toBeCloseTo(y))
  })
})

describe('top namlusu', () => {
  const map = [...Array<string>(6).fill(row({})), row({ 6: 'Č', 12: 'č' }), ...Array<string>(4).fill(row({})), row({ 5: 'P', 38: 'E' }), G]
  it('içine gireni tutar, zıplayınca namlunun yönünde düz atar', () => {
    const w = mk(map)
    Object.assign(w.player, { x: 6 * T + 2, y: 6 * T })
    expect(play(w, 0.02)).toEqual(['cannon'])
    while (cannonDir(w.harika!.cannons[0], w.clock)[0] < 0.99) step(w, 1 / 120)
    const y = w.player.y
    expect(play(w, 0.1, { jump: true }, true)).toContain('shot')
    expect(w.player.vx).toBeCloseTo(CANNON.speed)
    // yandaki topun içine düşer
    expect(play(w, 0.3)).toContain('cannon')
    expect(Math.abs(w.player.y - y)).toBeLessThan(2)
  })
  it('beklemekten sıkılan top kendiliğinden atar: kimse içinde kalmaz', () => {
    const w = mk(map)
    Object.assign(w.player, { x: 6 * T + 2, y: 6 * T })
    expect(play(w, CANNON.wait + 0.3)).toContain('shot')
  })
})

it('izafiyet: duran yolcunun yanında platform da saat de durur, yürüyünce akar', () => {
  const w = mk([...Array<string>(6).fill(row({})), row({ 8: '| MM     |' }), row({}), row({ 1: 'īP', 24: 'ī', 38: 'E' }), G])
  step(w, 0.4)
  const [c, x] = [w.clock, w.platforms[0].x]
  step(w, 1)
  expect([w.clock, w.platforms[0].x]).toEqual([c, x])
  step(w, 0.3, { right: true })
  expect(w.clock).toBeGreaterThan(c + 0.2)
  expect(w.platforms[0].x).not.toBe(x)
})

describe('baloncuk', () => {
  const map = [row({}), row({ 5: 'vvv' }), ...Array<string>(6).fill(row({})), row({ 6: 'ē' }), row({}), row({ 5: 'P', 38: 'E' }), G]
  it('yükseltir; dikende yolcunun yerine patlar, sonra yeniden doğar', () => {
    const w = mk(map)
    Object.assign(w.player, { x: 6 * T, y: 8 * T })
    expect(play(w, 0.5)).toContain('bubble')
    expect(w.player.vy).toBeCloseTo(-BUBBLE.rise)
    expect(play(w, 2.4)).toContain('pop')
    expect(w.deaths).toBe(0)
    play(w, BUBBLE.back + 0.1)
    expect(w.harika!.bubbles[0].active).toBe(true)
  })
  it('düşerek girenle birlikte batmaz (elle oynanan Karlovy Vary: kaynar suya iniyordu)', () => {
    const w = mk(map)
    Object.assign(w.player, { x: 6 * T, y: 7.6 * T, vy: 300 })
    const y = w.harika!.bubbles[0].y
    let low = 0
    for (let i = 0; i < 40; i++) {
      play(w, 1 / 120)
      low = Math.max(low, w.player.y + w.player.h / 2)
    }
    expect(w.player.ride).not.toBe(0)
    expect(low - y).toBeLessThan(BUBBLE.reach)
  })
  it('zıplayan patlatıp sıçrar', () => {
    const w = mk(map)
    Object.assign(w.player, { x: 6 * T, y: 8 * T })
    play(w, 0.3)
    expect(play(w, 0.02, { jump: true }, true)).toEqual(['pop'])
    expect(w.player.vy).toBeLessThan(-280)
  })
})

describe('boya', () => {
  const map = [...Array<string>(6).fill(row({ 12: 'ŏ', 20: 'Ą' })), row({ 12: 'ŏ', 20: 'Ą' }), row({ 1: 'P', 4: 'ą', 8: 'ę', 12: 'ŏ', 16: 'ų', 20: 'Ą', 38: 'E' }), G]
  it('kırmızı ile sarı karışıp turuncu taşı açar; çeşme yıkar, yanlış renk geçirmez', () => {
    const w = mk(map)
    play(w, 0.65, { right: true })
    expect(w.player.paint).toBe(1)
    play(w, 3, { right: true })
    expect(w.player.paint).toBe(0)
    expect(col(w)).toBeLessThan(20)
    expect(col(w)).toBeGreaterThan(19)
  })
  it('bayraktaki renk ölünce geri gelir', () => {
    const w = mk(map)
    w.harika!.cpPaint = 5
    w.kill()
    step(w, 1)
    expect(w.player.paint).toBe(5)
  })
})

it('rüzgâr gülü her değişte döner; yelkenli taş rüzgârla gider ve yolcusunu taşır', () => {
  const w = mk([...Array<string>(6).fill(row({})), row({ 10: '|ŴŴ       |' }), row({}), row({ 1: 'P', 3: 'ŵ', 38: 'E' }), G])
  expect(play(w, 0.6, { right: true })).toContain('vane')
  expect(w.harika!.vane).toBe(1)
  Object.assign(w.player, { x: w.platforms[0].x + 10, y: 5 * T, vx: 0, vy: 0 })
  play(w, 0.4)
  const x = w.player.x
  play(w, 0.5)
  expect(w.player.x - x).toBeGreaterThan(24)
  play(w, 4)
  expect(w.platforms[0].x).toBe(w.platforms[0].max)
})

it('rüzgâr gülü: asılı gülün tepesindeki kuşa değmek de çevirir, yerdeki gülün üstünden atlanır (Selanik, elle oynandı)', () => {
  const at = (up: number, air = true) => {
    const w = mk([...Array<string>(6).fill(row({})), row(air ? { 5: 'ŵ' } : {}), row({}), row(air ? { 1: 'P', 38: 'E' } : { 1: 'P', 5: 'ŵ', 38: 'E' }), G])
    const q = w.harika!.vanes[0]
    Object.assign(w.player, { x: q.x - w.player.w / 2, y: q.y - up - w.player.h / 2, vx: 0, vy: 0 })
    step(w, 1 / 120)
    return w.harika!.vane
  }
  expect([at(30), at(48), at(30, false), at(10, false)]).toEqual([1, 0, 0, 1])
  // yelkenli taşın üstünde duran, altındaki gülü çevirmez (Ushuaia'nın bulmacası)
  const w = mk([...Array<string>(6).fill(row({})), row({ 5: '|ŴŴ   |' }), row({ 7: 'ŵ' }), row({}), row({ 1: 'P', 38: 'E' }), G])
  const q = w.harika!.vanes[0]
  Object.assign(w.player, { x: q.x - w.player.w / 2, y: q.y - 30 - w.player.h / 2, vx: 0, vy: 0 })
  step(w, 1 / 120)
  expect(w.harika!.vane).toBe(0)
})

it('kanca: dash menzildeki halkaya çeker ve öteye savurur; menzil dışında olağan dash', () => {
  const w = mk([...Array<string>(5).fill(row({})), row({ 9: 'ŝ', 15: 'ŝ' }), row({}), row({}), row({ 5: 'P', 38: 'E' }), G])
  step(w, 0.2)
  expect(play(w, 0.4, { right: true, up: true, ...dash })).toEqual(expect.arrayContaining(['hook', 'fling']))
  expect(w.player.vx).toBeGreaterThan(150)
  const far = mk([...Array<string>(8).fill(row({})), row({ 5: 'P', 30: 'ŝ', 38: 'E' }), G])
  step(far, 0.2)
  expect(play(far, 0.05, { right: true, ...dash })).toEqual([])
  expect(far.player.dashTime).toBeGreaterThan(0)
})

it('yansı: nilüferi yolcunun eksendeki yansısı yakar, hepsi yanınca kapı açılır', () => {
  const w = mk([...Array<string>(6).fill(row({ 30: 'Ĭ' })), row({ 12: 'ĭ', 30: 'Ĭ' }), row({ 2: 'P', 16: 'ĩ', 20: 'ĩ', 30: 'Ĭ', 38: 'E' }), G])
  step(w, 0.1)
  expect(twinOf(w.harika!, w.player)!.x / T).toBeCloseTo(22.5, 0)
  expect(w.isSolid(30, 7)).toBe(true)
  const got = play(w, 1.2, { right: true })
  expect(got.filter((k) => k === 'lotus')).toHaveLength(2)
  expect(got).toContain('twin')
  expect(w.isSolid(30, 7)).toBe(false)
})

describe('buz bloğu', () => {
  const map = [...Array<string>(6).fill(row({})), row({ 1: 'P', 3: 'ō', 7: 'Ō', 38: 'E' }), `${'#'.repeat(14)}  ${'#'.repeat(24)}`, `${'#'.repeat(14)}~~${'#'.repeat(24)}`, `${'#'.repeat(14)}~~${'#'.repeat(24)}`, G]
  it('yürüyen itemez; dash ile kayar, boşluğa düşer, suda yüzer; taş geri kurar', () => {
    const w = mk(map)
    play(w, 1.5, { right: true })
    const c = w.crates[0]
    expect(c.x).toBe(7 * T)
    expect(play(w, 0.1, dash)).toContain('ice')
    play(w, 2)
    expect([c.x / T, c.y / T]).toEqual([14, 8])
    Object.assign(w.player, { x: 3 * T, y: 6 * T - 4, vx: 0, vy: 0 })
    expect(play(w, 0.2)).toContain('reset')
    expect([c.x / T, c.y / T]).toEqual([7, 6])
  })
  it('dolu yuvanın üstünden geçen blok takılmaz, sonraki deliğe düşer', () => {
    const floor = `${'#'.repeat(11)}^${'#'.repeat(6)}  ${'#'.repeat(20)}`
    const w = mk([...Array<string>(6).fill(row({})), row({ 1: 'P', 6: 'Ō', 9: 'Ō', 38: 'E' }), floor, `${'#'.repeat(18)}^^${'#'.repeat(20)}`, G, G])
    const [far, near] = [...w.crates].sort((a, b) => b.x - a.x)
    Object.assign(w.player, { x: 8 * T + 1, y: 7 * T - w.player.h, vx: 0, vy: 0 })
    play(w, 0.1, dash)
    play(w, 1.5)
    expect([far.x / T, far.y / T]).toEqual([11, 7])
    Object.assign(w.player, { x: 5 * T + 1, y: 7 * T - w.player.h, vx: 0, vy: 0, dashTime: 0 })
    play(w, 0.1, dash)
    play(w, 2.5)
    expect(near.x / T).toBe(18)
  })
})

it('dilek feneri: ateş taşınır, dash söndürür; yanan fener yolcusuyla yükselir, iner ve söner', () => {
  const w = mk([row({}), row({ 12: ':' }), ...Array<string>(6).fill(row({})), row({ 1: 'P', 5: 'ŋ', 38: 'E' }), row({ 0: '############  ##########################' }, '#').replace('#  #', '#ŊŊ#'), G])
  play(w, 0.7, { right: true })
  expect(w.player.flame).toBeGreaterThan(FLAME.time - 1)
  expect(play(w, 0.02, dash)).toContain('flameOut')
  w.player.flame = 1.5
  Object.assign(w.player, { x: 12 * T + 8, y: 9 * T - w.player.h, vx: 0, vy: 0, dashTime: 0 })
  expect(play(w, 1)).toContain('lantern')
  expect(w.player.onPlatform?.axis).toBe('l')
  play(w, 2)
  expect(w.platforms[0].y).toBe(w.platforms[0].min)
  play(w, FLAME.hold + 3)
  expect([w.platforms[0].y, w.platforms[0].vs]).toEqual([w.platforms[0].max, 0])
})

it('görüntü ve geri yükleme her parçayı aynen kurar', () => {
  const w = mk([...Array<string>(5).fill(row({ 25: 'ē', 14: 'ĭ' })), row({ 1: 'P', 3: 'ą', 5: 'ŵ', 7: 'Ō', 10: 'ŋ', 18: 'ĩ', 38: 'E' }), G])
  play(w, 1.1, { right: true })
  play(w, 0.02, dash)
  const s = snapshot(w)
  const a = play(w, 1, { right: true, jump: true }, true)
  const end = JSON.stringify(snapshot(w))
  restore(w, s)
  expect(play(w, 1, { right: true, jump: true }, true)).toEqual(a)
  expect(JSON.stringify(snapshot(w))).toBe(end)
})

it('parçası olmayan şehirde hiçbiri kurulmaz', () => {
  for (const l of LEVELS) expect(l.map.some((r) => [...HARIKA_CHARS].some((c) => r.includes(c)))).toBe(false)
  expect(mk(LEVELS[0].map).harika).toBeNull()
})

it('çözücü top, kanca ve boya zincirini kendisi bulur', () => {

  const map = [
    ...Array<string>(9).fill('').map((_, y) => row({ 33: 'ŏ', ...(y === 4 ? { 10: 'ŝ', 16: 'ŝ' } : y === 5 ? { 22: 'č' } : {}) })),
    row({ 1: 'P', 28: 'ą', 30: 'ę', 33: 'ŏ', 38: 'E' }),
    `${'#'.repeat(7)}${' '.repeat(19)}${'#'.repeat(14)}`,
    `${'#'.repeat(7)}${'^'.repeat(19)}${'#'.repeat(14)}`,
    G,
  ]
  expect(solve({ ...LEVELS[0], map, wind: 0 }, { exitOnly: true, budget: 60_000 }).won).toBe(true)
}, 20_000)

it.each([['agra', 4, 'ikiz'], ['chiangmai', 6, 'fener'], ['harbin', 5, 'buz bloğu']] as const)('%s, %i. bayrak: çözücü %s odasını dar bütçeyle geçer', (id, n, _oda) => {
  const level = ALL_LEVELS.find((l) => l.id === id)!
  expect(solve(level, { segment: { extra: 0 }, budget: 300, start: snapshot(bornAt(level, n)) }).arrivals.length).toBeGreaterThan(0)
}, 120_000)
