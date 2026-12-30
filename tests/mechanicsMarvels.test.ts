import { describe, expect, it } from 'vitest'
import { solve } from '../scripts/solver'
import { ARROW, MARVEL_CHARS, MOCHI, SERPENT, STAINED, UMBRELLA, marvelProblem, saveMarvel, sweepX } from '../game/marvels'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { MECH_TIPS } from '../game/tips'
import { SYMBOLS } from '../lib/customLevel'
import { World, restore, snapshot } from '../game/sim'
import { mk, step } from './helpers/world'

const T = 16
const G = '#'.repeat(40)
const row = (parts: Record<number, string> = {}, fill = ' ', w = 40) => {
  const r = Array.from({ length: w }, () => fill)
  for (const [x, s] of Object.entries(parts)) [...s].forEach((c, i) => (r[+x + i] = c))
  return r.join('')
}
const blank = (n: number) => Array<string>(n).fill(row())
/** `secs` boyunca oynatıp çıkan olayları toplar */
const play = (w: World, secs: number, inp = {}, press = false) => {
  const out: string[] = []
  for (let i = 0; i < Math.round(secs * 120); i++) {
    step(w, 1 / 120, inp, press && i === 0)
    out.push(...w.events.flatMap((e) => (e.type === 'marvel' ? [e.kind] : [])))
    w.events = []
  }
  return out
}
const col = (w: World) => (w.player.x + w.player.w / 2) / T
const feet = (w: World) => (w.player.y + w.player.h) / T
const put = (w: World, c: number, r: number) => Object.assign(w.player, { x: c * T + 2, y: r * T - 14, vx: 0, vy: 0, grounded: false })
const dash = { dashPressed: true }

describe('şemsiye (Selanik)', () => {
  const map = [...blank(14), row({ 1: 'P', 3: 'ū', 38: 'E' }), G]
  it('düşerken zıplamayı tutan süzülür, bırakan düşer', () => {
    const w = mk(map)
    expect(play(w, 0.4, { right: true })).toContain('umbrella')
    put(w, 20, 2)
    expect(play(w, 0.6, { jump: true })).toContain('umbrellaOpen')
    expect(w.player.vy).toBeCloseTo(UMBRELLA.fall)
    play(w, 0.2)
    expect(w.player.vy).toBeGreaterThan(UMBRELLA.fall * 3)
  })
  it('açık şemsiyeyi rüzgâr daha çok iter', () => {
    const go = (jump: boolean) => {
      const w = new World({ ...LEVELS[0], map, wind: 60 })
      put(w, 15, 2)
      w.player.brolly = 5
      play(w, 0.5, { jump })
      return w.player.vx
    }
    expect(go(true)).toBeGreaterThan(go(false) * 1.8)
  })
  it('süresi bitince biter', () => {
    const w = mk(map)
    play(w, 0.3, { right: true })
    put(w, 20, 14)
    expect(play(w, UMBRELLA.time + 0.2)).toEqual(['umbrellaWarn', 'umbrellaOff'])
  })
})

describe('altın yük (Bogotá)', () => {
  const map = [...blank(8).map(() => row({ 20: 'Ņ' })), row({ 1: 'P', 4: 'ġ', 12: 'ņ', 16: 'Ġ', 20: 'Ņ', 38: 'E' }), G]
  it('yüksüz yolcu plakayı çökertemez, altınlı açar; kâse yükü alır', () => {
    const w = mk(map)
    put(w, 12, 9)
    expect(play(w, 0.4)).toEqual([])
    put(w, 3, 9)
    expect(play(w, 2.4, { right: true })).toEqual(['gold', 'goldGate', 'offer'])
    expect(w.isSolid(20, 3)).toBe(false)
    expect(w.player.load).toBe(false)
  })
  it('Co-op: bayrağa altınsız olan değse de öbürünün yükü saklanır', () => {
    const w = mk(map)
    w.enableCoop()
    w.partner!.load = true
    saveMarvel(w.marvel!, w.bodies())
    expect(w.marvel!.cpLoad).toBe(true)
  })
  it('altınlı alçak zıplar', () => {
    const top = (load: boolean) => {
      const w = mk(map)
      put(w, 8, 9)
      play(w, 0.2)
      w.player.load = load
      let y = 99
      play(w, 1 / 120, { jump: true }, true)
      for (let i = 0; i < 60; i++) {
        play(w, 1 / 120, { jump: true })
        y = Math.min(y, feet(w))
      }
      return 9 - y
    }
    expect(top(false)).toBeGreaterThan(2.9)
    expect(top(true)).toBeLessThan(1.8)
    expect(top(true)).toBeGreaterThan(1.2)
  })
})

describe('balon (Albuquerque)', () => {
  const map = [...blank(16).map((_, y) => (y === 10 ? row({ 15: 'ő' }) : row())), row({ 1: 'P', 38: 'E' }), G]
  it('alevle yükselip sağa, sönünce alçalıp sola sürüklenir; dash bırakır', () => {
    const w = mk(map)
    put(w, 15, 11)
    expect(play(w, 0.1)).toContain('balloon')
    play(w, 0.4, { jump: true })
    expect(w.player.vx).toBeLessThan(0)
    play(w, 2, { jump: true })
    expect(w.player.vx).toBeGreaterThan(40)
    expect(play(w, 0.05, { ...dash, right: true })).toContain('balloonOff')
    expect(w.player.dashTime).toBeGreaterThan(0)
  })
  it('yere inince bırakır ve geri gelir', () => {
    const w = mk(map)
    put(w, 15, 11)
    play(w, 0.1)
    expect(play(w, 3)).toContain('balloonOff')
    expect(w.player.grounded).toBe(true)
    play(w, 2.2)
    expect(w.marvel!.balloons[0].active).toBe(true)
  })
})

describe('mochi (Nara)', () => {
  const map = [...blank(4), row({ 8: 'ńńńńńńńń', 25: 'ń' }), ...blank(4).map(() => row({ 25: 'ń' })), row({ 1: 'P', 38: 'E' }), G]
  it('hamurdayken de taşınan alev yanar, dash onu söndürür', () => {
    const w = mk(map.map((r, i) => (i === 9 ? r.slice(0, 3) + 'ŋ' + r.slice(4) : r)))
    put(w, 9, 7)
    play(w, 1 / 120)
    w.player.vy = -220
    play(w, 0.3, { jump: true })
    expect(w.player.ride).toBe(7)
    w.player.flame = 7
    play(w, 1)
    expect(w.player.flame).toBeCloseTo(6, 1)
    play(w, 1 / 120, dash)
    expect(w.player.flame).toBe(0)
  })
  it('baş birkaç piksel kala da tutunur; yanından aşağı kayan altına döner', () => {
    const w = mk(map)
    put(w, 9, 7)
    play(w, 1 / 120)
    Object.assign(w.player, { y: 5 * T + MOCHI.reach - 1, vy: 0 })
    play(w, 1 / 120)
    expect([w.player.ride, w.player.rideV]).toEqual([7, 2])
    expect(w.player.y).toBeCloseTo(5 * T, 0)
    const v = mk(map)
    put(v, 7, 5)
    Object.assign(v.player, { x: 8 * T - v.player.w - 0.5, y: 4 * T, vy: 0 })
    play(v, 1 / 120)
    expect([v.player.ride, v.player.rideV]).toEqual([7, 1])
    play(v, 0.6, { down: true })
    expect([v.player.ride, v.player.rideV]).toEqual([7, 2])
    // aşağı düşürmez, zıplama bırakır
    play(v, 0.1)
    play(v, 0.05, { down: true })
    expect(v.player.ride).toBe(7)
    play(v, 1 / 120, { jump: true }, true)
    expect(v.player.ride).toBe(0)
    // en alt karoda hamura doğru basmak da altına döndürür
    const r = mk(map)
    put(r, 7, 5)
    Object.assign(r.player, { x: 8 * T - r.player.w - 0.5, y: 4 * T, vy: 0 })
    play(r, 0.1, { right: true })
    expect([r.player.ride, r.player.rideV]).toEqual([7, 2])
  })
  it('tavanına yapışan yürür, zıplayınca kopar', () => {
    const w = mk(map)
    put(w, 9, 7)
    play(w, 1 / 120)
    w.player.vy = -220
    expect(play(w, 0.3, { jump: true })).toContain('cling')
    const x = col(w)
    play(w, 1, { right: true })
    expect(col(w) - x).toBeCloseTo(MOCHI.crawl / T, 0)
    expect(w.player.ride).toBe(7)
    expect(play(w, 0.02, { right: true, jump: true }, true)).toContain('peel')
    expect(w.player.vx).toBeGreaterThan(100)
  })
  it('süresi dolunca bırakır; yan yüzünden karşıya sıçranır', () => {
    const w = mk(map)
    put(w, 24, 7)
    w.player.vx = 60
    expect(play(w, 0.3, { right: true })).toContain('cling')
    play(w, 0.02, { jump: true }, true)
    expect(w.player.vx).toBeLessThan(-100)
    put(w, 9, 6)
    Object.assign(w.player, { y: 5 * T + 1, rideLock: 0 })
    expect(play(w, MOCHI.time + 0.2)).toEqual(['cling', 'peel'])
  })
})

describe('kilit taşı (Mostar)', () => {
  it('altı derin su olan taş kırılınca su oraya yükselir: iki su arasında boşluk kalmaz', () => {
    const w = mk([row({ 1: 'P' }), ...blank(9), row({ 0: 'ťťť', 3: '#'.repeat(37) }), row({ 0: 'WWWW', 4: '#'.repeat(36) }), G])
    expect(w.isSolid(1, 10)).toBe(true)
    play(w, 2)
    expect(w.tile(1, 10)).toBe(w.tile(1, 11))
    expect(w.isSolid(1, 10)).toBe(false)
  })
  const map = [...blank(9), row({ 1: 'P', 38: 'E' }), row({ 0: '####', 10: 'ťťť', 30: '##########' }), ...blank(4), G]
  const drop = (from: number) => {
    const w = mk(map)
    put(w, 11, from)
    const got = play(w, 1.2)
    return { w, got }
  }
  it('alçaktan düşeni taşır, yüksekten düşende kırılır ve hız kesilmez', () => {
    expect(drop(7).got).toEqual([])
    expect(drop(7).w.player.grounded).toBe(true)
    const { w, got } = drop(2)
    expect(got).toEqual(['slam'])
    expect(feet(w)).toBeCloseTo(15, 1)
  })
  it('ölünce geri gelir', () => {
    const { w } = drop(2)
    expect(w.isSolid(10, 10)).toBe(false)
    w.kill()
    play(w, 2)
    expect(w.isSolid(10, 10)).toBe(true)
  })
})

describe('dantel (Brugge)', () => {
  const map = [...blank(6), row({ 5: 'ļ', 13: 'ļ' }), row({ 1: 'P', 38: 'E' }), row({ 0: '#######', 12: '#'.repeat(28) }), ...blank(3), row({ 13: 'ļ' }), G]
  it('aynı satırdaki iki makaranın arasında yürünür, yenisi eskisini söker', () => {
    const w = mk(map)
    put(w, 5, 7)
    expect(play(w, 0.05)).toEqual(['bobbin'])
    put(w, 13, 7)
    expect(play(w, 0.05)).toEqual(['lace'])
    put(w, 9, 5)
    play(w, 0.6)
    expect(w.player.grounded).toBe(true)
    expect(feet(w)).toBeCloseTo(6, 1)
    // arada taş var: ip gerilmez, eldeki durur
    put(w, 13, 13)
    expect(play(w, 0.05)).toEqual(['bobbin'])
    expect(w.marvel!.lace).toEqual([0, 1])
  })
})

describe('taş yılan (Mérida)', () => {
  const map = [...blank(9), row({ 1: 'P', 38: 'E' }), row({ 0: '#####Źźźźźźźźźźźźźźź' }), ...blank(3), G]
  it('başına basınca yürür, kuyruğu gider, sonunda başa döner', () => {
    const w = mk(map)
    expect(play(w, 0.75, { right: true })).toContain('snake')
    play(w, 1.2, { right: true })
    expect(w.player.grounded).toBe(true)
    expect(col(w)).toBeGreaterThan(9)
    const got = play(w, 6)
    expect(got).toContain('snakeEnd')
    expect(w.marvel!.snakes[0].head).toBe(-1)
    expect(w.marvel!.snakes[0].cells).toHaveLength(15)
    expect(SERPENT.len).toBeLessThan(15)
  })
})

describe('okçu yayı (Paro)', () => {
  const map = [...blank(8), row({ 4: 'ĵ', 20: '#' }), row({ 1: 'P', 38: 'E' }), G]
  it('Co-op: ok sönünce eşi de bırakır, göğe ışınlamaz', () => {
    const w = mk(map)
    w.enableCoop()
    const pl = w.platforms.find((q) => q.axis === 'a')!
    for (let i = 0; i < 600 && pl.vs !== 2; i++) play(w, 1 / 120)
    const q = w.partner!
    Object.assign(q, { x: pl.x + 6, y: pl.y - q.h, vy: 0, grounded: true, onPlatform: pl })
    for (let i = 0; i < 600 && pl.vs === 2; i++) play(w, 1 / 120)
    w.stepPartner(1 / 120, { left: false, right: false, up: false, down: false, jump: false, jumpPressed: false, dashPressed: false })
    expect(q.onPlatform).toBeNull()
    expect(q.y).toBeGreaterThan(0)
  })
  it('ok yolcuyu taşır, saplanır ve kaybolunca bırakır', () => {
    const w = mk(map)
    const pl = w.platforms.find((q) => q.axis === 'a')!
    put(w, 7, 7)
    // ok yolcunun altına gelince yolcu üstüne iner
    let rode = 0
    for (let i = 0; i < 600; i++) {
      if (!w.player.grounded && w.player.onPlatform !== pl && feet(w) > 8.6) put(w, 7, 7)
      play(w, 1 / 120)
      if (w.player.onPlatform === pl) rode++
    }
    expect(rode).toBeGreaterThan(ARROW.stay * 100)
    expect(col(w)).toBeGreaterThan(7)
    play(w, 5)
    expect(feet(w)).toBeCloseTo(10, 1)
  })
})

describe('vitray (Şiraz)', () => {
  const map = [...blank(4), row({ 5: 'Ř', 30: 'Ř' }), ...blank(4), row({ 1: 'P', 38: 'E' }), row({ 0: '#####', 6: 'řřřřřřřřřřřřřřřřřřřřřřřř', 31: '#########' }), ...blank(2), G]
  it('ışıkla yürüyen geçer, duran düşer', () => {
    const w = mk(map)
    const s = w.marvel!.sweeps[0]
    w.clock = 0.4
    const at = () => sweepX(s, w.clock)
    Object.assign(w.player, { x: at() - 6, y: 10 * T - 14, vy: 0 })
    for (let i = 0; i < 240; i++) play(w, 1 / 120, { right: w.player.x + 6 < at() })
    expect(w.player.grounded).toBe(true)
    expect(col(w)).toBeGreaterThan(5 + (2 * STAINED.speed) / T / 1.3)
    play(w, 1.2)
    expect(feet(w)).toBeGreaterThan(10.5)
  })
})

describe('dublör (Mumbai)', () => {
  const map = [...blank(8).map(() => row({ 24: 'Ś' })), row({ 1: 'P', 6: 'Ď', 14: 'ś', 20: 'ď', 24: 'Ś', 38: 'E' }), G]
  it('yıldız yer değiştirir, ayrılmadan yinelemez; işaretteki dublör kapıyı açık tutar', () => {
    const w = mk(map)
    expect(play(w, 1.2, { right: true })).toContain('swap')
    expect(col(w)).toBeGreaterThan(19)
    expect(w.isSolid(24, 4)).toBe(true)
    // taşınırken takas olan yolcu taşıyandan kopar
    const held = mk(map)
    put(held, 5, 9)
    held.player.ride = 7
    held.player.x = 6 * T + 3
    expect(play(held, 1 / 60)).toContain('swap')
    expect(held.player.ride).toBe(0)
    put(w, 14, 9)
    expect(play(w, 0.2)).toContain('stage')
    expect(w.isSolid(24, 4)).toBe(false)
    const near = mk([...blank(8).map(() => row({ 24: 'Ś' })), row({ 1: 'P', 14: 'ś', 20: 'ď', 24: 'Ś', 38: 'E' }), G].map((r, y) => (y === 7 ? r.slice(0, 14) + 'Ď' + r.slice(15) : r)))
    put(near, 14, 9)
    expect(play(near, 0.3)).toContain('swap')
    play(near, 0.2)
    expect(near.isSolid(24, 4)).toBe(false)
  })
})

it('görüntü geri yüklenince dünya birebir aynı akar', () => {
  const map = [...blank(8), row({ 6: 'ļ', 12: 'ļ', 20: 'ő' }), row({ 1: 'P', 3: 'ū', 38: 'E' }), row({ 0: '######Źźźźźźźźźźźźź' }), ...blank(3), G]
  const w = mk(map)
  play(w, 1.1, { right: true })
  const s = snapshot(w)
  const a = play(w, 1.4, { right: true, jump: true }, true)
  const end = JSON.stringify(snapshot(w))
  restore(w, s)
  expect(play(w, 1.4, { right: true, jump: true }, true)).toEqual(a)
  expect(JSON.stringify(snapshot(w))).toBe(end)
})

it('her harf düzenleyicide ve bir ipucu kartında', () => {
  for (const c of MARVEL_CHARS) {
    expect(SYMBOLS as readonly string[], c).toContain(c)
    expect(MECH_TIPS.some((t) => t.chars.includes(c)), c).toBe(true)
  }
})

it('kurulamayan parça söylenir; parçası olmayan şehirde hiçbiri kurulmaz', () => {
  expect(marvelProblem([row({ 3: 'ļ' }), G])).toMatch(/makara/)
  expect(marvelProblem([row({ 3: 'Źźźź' }), G])).toMatch(/altı karo/)
  expect(marvelProblem([row({ 3: 'ř' }), G])).toMatch(/ışık/)
  expect(marvelProblem([row({ 3: 'ś', 5: 'Ś' }), G])).toMatch(/dublör/)
  for (const l of ALL_LEVELS) expect(marvelProblem(l.map), l.id).toBeNull()
  expect(mk(LEVELS[0].map).marvel).toBeNull()
})

describe('çözücü her mekaniği kendisi bulur', () => {
  const wall = (n: number, x: number, ch = '#') => Array.from({ length: n }, () => row({ [x]: ch }))
  const pit = [`${'#'.repeat(7)}${' '.repeat(19)}${'#'.repeat(14)}`, `${'#'.repeat(7)}${'^'.repeat(19)}${'#'.repeat(14)}`, G]
  const ends: Record<number, string> = { 1: 'P', 38: 'E' }
  const over = (parts: Record<number, Record<number, string>>, rows = 12): string[] => [...Array.from({ length: rows }, (_, y) => row({ ...parts[y], ...(y === rows - 1 ? ends : {}) })), ...pit]
  const cases: Record<string, string[]> = {
    altın: [...wall(9, 24, 'Ņ'), row({ 1: 'P', 4: 'ņ', 14: 'ġ', 20: 'Ġ', 24: 'Ņ', 38: 'E' }), G],
    yılan: over({}, 12).map((r, y) => (y === 12 ? row({ 0: '#######', 7: 'Ź' + 'ź'.repeat(18), 26: '#'.repeat(14) }) : r)),
    dantel: over({ 9: { 6: 'ļ', 12: 'ļ', 18: 'ļ', 24: 'ļ' } }),
    yay: over({ 11: { 6: 'ĵ' }, 10: { 4: '##', 30: '#' } }).map((r, y) => (y === 11 ? r.slice(0, 26) + '#' + r.slice(27) : r)),
    balon: over({ 9: { 6: 'Ő' } }),
    vitray: over({ 6: { 5: 'Ř', 27: 'Ř' } }).map((r, y) => (y === 12 ? row({ 0: '#######', 7: 'ř'.repeat(19), 26: '#'.repeat(14) }) : r)),
    mochi: over({ 8: { 8: 'ń'.repeat(9), 21: 'ńńńń' } }),
    dublör: [...wall(8, 24, 'Ś').map((r, y) => (y === 7 ? r.slice(0, 14) + 'Ď' + r.slice(15) : r)), row({ 1: 'P', 14: 'ś', 20: 'ď', 24: 'Ś', 38: 'E' }), G],
    'kilit taşı': [row({ 0: '###' }), ...blank(3), row({ 1: 'P' }), row({ 0: '########', 24: '#' }), ...wall(5, 24), row({ 0: 'ťťťťťťťťťťťťťťťťťťťťťťťť', 24: '#' }), row({ 24: '#' }), ...blank(2), row({ 38: 'E' }), G],
  }
  it.each(Object.keys(cases))('%s', (name) => {
    expect(solve({ ...LEVELS[0], map: cases[name], wind: 0 }, { exitOnly: true, budget: 6000 }).won).toBe(true)
  }, 40_000)
  it('şemsiye: rüzgârla geniş boşluk', () => {
    const map = over({ 11: { 4: 'ū' } }).map((r, y) => (y > 11 ? '#'.repeat(7) + r.slice(7, 20) + '#'.repeat(20) : r))
    expect(solve({ ...LEVELS[0], map, wind: 45 }, { exitOnly: true, budget: 6000 }).won).toBe(true)
  }, 40_000)
})
