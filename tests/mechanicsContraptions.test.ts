import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { BAR, PILLARS, POOLS, ROPE_BRIDGE, bridgeEnd } from '../game/contraptions'
import { EMPTY, ONEWAY, PHYS, SWIM, World, restore, snapshot } from '../game/sim'
import { emptyInput, type Input } from '../game/types'
import { solve } from '../scripts/solver'
import { mk, step } from './helpers/world'

const T = 16
/** `rows` satır yüksekliğinde boş harita; `put` karoları yazar */
type Put = (x: number, y: number, s: string, down?: number) => void
function draw(cols: number, rows: number, fill: (put: Put) => void) {
  const m = Array.from({ length: rows }, () => Array<string>(cols).fill(' '))
  fill((x, y, s, down = 1) => {
    for (let d = 0; d < down; d++) [...s].forEach((c, i) => (m[y + d][x + i] = c))
  })
  return m.map((r) => r.join(''))
}
const won = (map: string[], budget = 6000) => solve({ ...LEVELS[0], map, wind: 0 }, { exitOnly: true, budget })
/** iki dünya aynı girdiyle aynı yere varır: yarıda alınan anlık görüntü, o andan sonrasını bire bir yeniden üretir */
function replays(map: string[], input: (i: number) => Partial<Input>, cut: number, n: number, setup?: (w: World) => void) {
  const w = mk(map)
  setup?.(w)
  const run = (from: number, to: number) => {
    const out: string[] = []
    for (let i = from; i < to; i++) {
      w.step(1 / 120, { ...emptyInput(), ...input(i) })
      if (i % 10 === 0) out.push(JSON.stringify(snapshot(w)))
    }
    return out
  }
  run(0, cut)
  const s = snapshot(w)
  const first = run(cut, n)
  restore(w, s)
  expect(run(cut, n)).toEqual(first)
}

const BRIDGE = (n: number, tile = 'õ') =>
  draw(n + 14, 12, (put) => {
    put(0, 7, '#'.repeat(n + 14), 5)
    put(6, 7, ' '.repeat(n), 5)
    put(6, 7, tile.repeat(n))
    put(2, 6, 'P')
    put(n + 11, 6, 'E')
  })

describe('çözülen halat köprü', () => {
  it('koşan önde kalır, duran düşer', () => {
    const w = mk(BRIDGE(30))
    step(w, 8, { right: true })
    expect(w.complete).toBe(true)
    const v = mk(BRIDGE(30))
    step(v, 1.2, { right: true })
    expect(v.player.grounded).toBe(true)
    step(v, 3)
    expect(v.deaths).toBe(1)
  })

  it('basılan uçtan çözülür, boşalınca yeniden örülür; ölünce sağlamdır', () => {
    const w = mk(BRIDGE(12))
    w.player.x = 17 * T
    w.player.y = 7 * T - 14
    step(w, ROPE_BRIDGE.warn + T / ROPE_BRIDGE.speed + 0.05, { right: true })
    expect(w.duzenek!.bridges[0].dir).toBe(-1)
    expect([w.tile(17, 7), w.tile(16, 7), w.tile(6, 7)]).toEqual([EMPTY, ONEWAY, ONEWAY])
    step(w, bridgeEnd(w.duzenek!.bridges[0]))
    expect(w.tile(6, 7)).toBe(EMPTY)
    // boş kalma süresi tasarımcıya verilen ölçüdür: 2,5 sn
    step(w, 2.5)
    expect([6, 11, 17].map((x) => w.tile(x, 7))).toEqual([ONEWAY, ONEWAY, ONEWAY])
  })

  it('çözücü geçer, köprüsüz geçemez', () => {
    expect(won(BRIDGE(16)).won).toBe(true)
    expect(won(BRIDGE(16, ' ')).won).toBe(false)
  })
})

/** iki kıyı arasında `gap` karo uçurum, çubuklar `bars` ([sütun, zeminden yukarı satır]) */
const BARS = (gap: number, bars: [number, number][]) =>
  draw(gap + 20, 18, (put) => {
    put(0, 12, '#'.repeat(10), 6)
    put(10 + gap, 12, '#'.repeat(10), 6)
    put(6, 11, 'P')
    put(gap + 16, 11, 'E')
    for (const [x, up] of bars) put(9 + x, 12 - up, '°')
  })

describe('jimnastik çubuğu', () => {
  const hang = (ang: number, spin: 1 | -1) => {
    const w = mk(draw(40, 24, (put) => { put(0, 22, '#'.repeat(40), 2); put(2, 21, 'P'); put(20, 10, '°') }))
    Object.assign(w.player, { hang: 5, bar: 0, barAng: ang, barSpin: spin, x: 20 * T, y: 10 * T, grounded: false })
    return w
  }

  it('havada değen geliş yönünde sabit hızla döner, yerdeki tutmaz', () => {
    const w = mk(BARS(12, [[3, 3]]))
    step(w, 0.33, { right: true })
    step(w, 0.5, { right: true, jump: true }, true)
    const p = w.player
    expect(p.hang).toBe(5)
    // çubuğun üstünden de altından da tutsa ilk an geldiği yöne (sağa) gider
    expect(p.barSpin * Math.cos(p.barAng)).toBeGreaterThan(0)
    const a = p.barAng
    step(w, BAR.period / 4)
    const turned = (((p.barAng - a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
    expect(Math.min(turned, 2 * Math.PI - turned)).toBeCloseTo(Math.PI / 2, 1)
    const g = mk(draw(20, 6, (put) => { put(0, 5, '#'.repeat(20)); put(4, 4, 'P'); put(7, 4, '°') }))
    step(g, 1, { right: true })
    expect(g.player.hang).toBe(0)
  })

  it('zıplayan teğet yönünde fırlar, aşağı basan düz düşer, bıraktığı çubuk kısa süre tutmaz', () => {
    const w = hang(Math.PI / 4, 1)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeGreaterThan(200)
    expect(w.player.vy).toBeLessThan(-200)
    step(w, BAR.lock - 0.1)
    expect(w.player.hang).toBe(0)
    const back = hang(-Math.PI / 4, -1)
    step(back, 1 / 120, { jump: true }, true)
    expect(back.player.vx).toBeLessThan(-200)
    const d = hang(Math.PI / 2, 1)
    step(d, 1 / 120, { down: true })
    expect(d.player.hang).toBe(0)
    expect(Math.abs(d.player.vx)).toBeLessThan(1)
  })

  it('çözücü tek çubukla 11, üç çubukla 21 karoluk uçurumu geçer; çubuksuz geçemez', () => {
    expect(won(BARS(11, [[3, 3]])).won).toBe(true)
    expect(won(BARS(21, [[3, 3], [8, 3], [13, 3]])).won).toBe(true)
    expect(won(BARS(11, [])).won).toBe(false)
  })
})

/** vana solda alçakta, havuz ortada, çıkış sağdaki yüksek kıyıda: yalnız dolu havuzda çıkılır */
const POOL_MAP = (valve = 'ý') =>
  draw(26, 18, (put) => {
    put(0, 6, '#'.repeat(26), 12)
    put(9, 6, 'ù'.repeat(11), 8)
    put(9, 14, 'Ù'.repeat(11), 2)
    put(10, 6, 'ÿÿ')
    // kıyının altı oyuk: kuru havuzun duvarı tırmanılıp çıkılmaz
    put(15, 8, '#####')
    put(0, 6, ' '.repeat(9), 7)
    put(2, 12, 'P')
    put(5, 12, valve)
    put(23, 5, 'E')
  })

describe('vana ve havuz', () => {
  it('her değişte su yumuşakça öbür seviyeye gider, şamandıra suyla taşınır', () => {
    const w = mk(POOL_MAP())
    const q = w.duzenek!.pools[0]
    const buoy = w.platforms.find((p) => p.axis === 'w')!
    expect([q.full, q.y]).toEqual([false, 14 * T])
    expect(w.tile(12, 8)).toBe(EMPTY)
    w.player.x = 5 * T
    step(w, 0.05)
    expect(q.full).toBe(true)
    let last = q.y
    for (let i = 0; i < 600; i++) {
      step(w, 1 / 120)
      expect(last - q.y).toBeLessThanOrEqual(POOLS.fast / 120 + 1e-6)
      last = q.y
    }
    expect(q.y).toBe(6 * T)
    expect(w.tile(12, 8)).toBe(SWIM)
    expect(buoy.y).toBeCloseTo(6 * T, 5)
    w.player.x = 2 * T
    step(w, 0.1)
    w.player.x = 5 * T
    step(w, 0.1)
    expect(q.full).toBe(false)
  })

  it('iki havuz iki vanayla bağımsız çalışır; Ý dolu başlar', () => {
    const w = mk(
      draw(40, 14, (put) => {
        put(0, 6, '#'.repeat(40), 8)
        put(2, 5, 'P')
        put(6, 5, 'ý')
        put(8, 6, 'ùùùù', 3)
        put(8, 9, 'ÙÙÙÙ')
        put(24, 5, 'Ý')
        put(26, 6, 'ùùùù', 4)
      }),
    )
    const [a, b] = w.duzenek!.pools
    expect([a.full, b.full]).toEqual([false, true])
    w.player.x = 6 * T
    step(w, 4)
    expect([a.y, b.y]).toEqual([a.top, b.top])
  })

  it('seviye bayrakla saklanır, bayraksız ölünce başa döner', () => {
    const w = mk(POOL_MAP())
    w.player.x = 5 * T
    step(w, 0.2)
    w.kill()
    step(w, 2)
    expect(w.duzenek!.pools[0].y).toBe(14 * T)
  })

  it('çözücü suyu yükseltip karşıya çıkar', () => {
    // vanasız harita elle ölçüldü (23 Aralık 2026): 825 açılımda bütün durumlar biter, çıkış yok; 23 sn sürdüğü için burada koşmaz
    expect(won(POOL_MAP()).won).toBe(true)
  })
})

/** boyu `n` karo sütun, ardında `gap` karo uçurum */
const PILLAR_MAP = (n: number, gap: number, ch = 'þ') =>
  draw(gap + 24, 18, (put) => {
    put(0, 12, '#'.repeat(gap + 24), 6)
    put(12, 12, ' '.repeat(gap), 6)
    put(3, 11, 'P')
    put(11, 12 - n, ch, n)
    put(gap + 20, 11, 'E')
  })
const dashInto = (w: World) => {
  w.player.x = 9.5 * T
  step(w, 0.05, { right: true })
  w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
}

describe('devrilen sütun', () => {
  it('dash ile devrilir, ucu karşı kıyıya oturunca kalıcı köprü olur; yürüyerek çarpan deviremez', () => {
    const w = mk(PILLAR_MAP(10, 9))
    const q = w.duzenek!.pillars[0]
    w.player.x = 9.5 * T
    step(w, 1, { right: true })
    expect(q.s).toBe(0)
    dashInto(w)
    step(w, PILLARS.crack + PILLARS.fall + 0.2)
    expect(q.rest).toBe(1)
    expect([w.isSolid(12, 11), w.isSolid(21, 11), w.isSolid(11, 8)]).toEqual([true, true, false])
    step(w, 5)
    expect(w.isSolid(16, 11)).toBe(true)
  })

  it('devrilirken koşan yolcu boşluğa düşmez, köprü otururken içinde kalmaz', () => {
    // vuruşun her ânından sonra: hep sağa koşan, zıplayan ve üst üste dash atan yolcu karşıya sağ çıkar
    for (const every of [0, 14, 37, 70])
      for (const jump of [false, true]) {
        const w = mk(PILLAR_MAP(10, 9))
        dashInto(w)
        for (let i = 0; i < 480 && !w.player.dead; i++)
          w.step(1 / 120, { ...emptyInput(), right: true, jump: jump && i % 60 > 39, jumpPressed: jump && i % 60 === 40, dashPressed: every > 0 && i % every === 0 })
        expect([w.player.dead, w.player.x > 21 * T], `${every} ${jump}`).toEqual([false, true])
      }
    // köprü tam üstüne inen yolcu üstüne çıkar
    const w = mk(PILLAR_MAP(10, 9))
    dashInto(w)
    step(w, PILLARS.crack + PILLARS.fall - 0.02)
    Object.assign(w.player, { x: 15 * T, y: 11 * T + 1, vy: 60 })
    step(w, 0.1)
    expect(w.player.y + w.player.h).toBeCloseTo(11 * T, 1)
  })

  it('dash değmeden az önce bitse de vuruş sayılır, duvar sekmesinin hızı sayılmaz', () => {
    let late = 0
    for (let from = 5; from < 9.5; from += 0.25) {
      const w = mk(PILLAR_MAP(10, 9))
      w.player.x = from * T
      step(w, 0.05, { right: true })
      w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
      let fast = false
      for (let i = 0; i < 60 && !w.duzenek!.pillars[0].s; i++) {
        fast = w.player.dashTime > 0 || Math.abs(w.player.vx) > PHYS.run * 1.15
        w.step(1 / 120, { ...emptyInput(), right: true })
      }
      if (!fast) continue
      if (w.player.dashTime <= 0) late++
      expect(w.duzenek!.pillars[0].s, String(from)).toBeGreaterThan(0)
    }
    expect(late).toBeGreaterThan(0)
    const w = mk(PILLAR_MAP(10, 9))
    Object.assign(w.player, { x: 9.8 * T, y: 9 * T, vx: 150 })
    step(w, 0.1, { right: true })
    expect(w.duzenek!.pillars[0].s).toBe(0)
  })

  it('ayaklı sütuna alttan zıplayıp vurunca da vurulur; yalnız öbür yandan devrilecekse bunu söyler (Napoli)', () => {
    const napoli = ALL_LEVELS.find((l) => l.id === 'napoli')!
    for (const side of [1, -1] as const)
      for (const under of [-6, 0, 6, 12]) {
        const w = new World(napoli)
        const q = w.duzenek!.pillars.find((c) => c.tx === 117)!
        const id = `${side}, tabandan ${under}`
        const input = { ...emptyInput(), right: side > 0, left: side < 0 }
        Object.assign(w.player, { x: (q.tx - side * 2) * T, y: (q.ty + 1) * T + under, vx: 0, vy: 0, grounded: false })
        w.step(1 / 120, { ...input, dashPressed: true })
        const seen: Array<boolean | undefined> = []
        for (let i = 0; i < 120 && !q.rest; i++) {
          w.step(1 / 120, i < 18 ? input : emptyInput())
          for (const e of w.events) if (e.type === 'pillarStuck') seen.push(e.other)
          w.events.length = 0
        }
        expect([q.rest, seen], id).toEqual(side > 0 ? [0, [true]] : [-1, []])
      }
  })

  it('cilalı yüzünde duvar gibi kayılmaz, ters yerçekiminde de', () => {
    for (const inv of [false, true]) {
      const w = mk(PILLAR_MAP(10, 9))
      Object.assign(w.player, { x: 11 * T - w.player.w, y: 4 * T, inv, grounded: false })
      let wall = 0
      for (let i = 0; i < 24; i++) {
        w.step(1 / 120, { ...emptyInput(), right: true })
        if (w.player.wallDir) wall++
      }
      expect(w.player.x).toBeLessThan(11 * T)
      expect(w.player.grounded).toBe(false)
      expect(wall, String(inv)).toBe(0)
    }
  })

  it('ucu boşta kalırsa iki saniyede doğrulur; taşa çarparsa devrilmez', () => {
    const w = mk(PILLAR_MAP(6, 9))
    dashInto(w)
    step(w, PILLARS.crack + PILLARS.fall + 0.2)
    expect(w.isSolid(14, 11)).toBe(true)
    // yatık bekleme de ölçüdür: 2 sn
    step(w, 2 + PILLARS.rise)
    expect([w.isSolid(14, 11), w.isSolid(11, 8), w.duzenek!.pillars[0].s]).toEqual([false, true, 0])
    const m = PILLAR_MAP(10, 9)
    m[6] = m[6].slice(0, 15) + '#' + m[6].slice(16)
    const v = mk(m)
    dashInto(v)
    step(v, 2)
    expect([v.duzenek!.pillars[0].rest, v.isSolid(11, 8)]).toEqual([0, true])
  })

  it('köprü yalnız bayraktan sonra kalıcıdır: bayraksız ölünce sütun yeniden ayaktadır', () => {
    const w = mk(PILLAR_MAP(10, 9))
    dashInto(w)
    step(w, 1)
    w.kill()
    step(w, 2)
    expect([w.duzenek!.pillars[0].rest, w.isSolid(11, 8)]).toEqual([0, true])
  })

  it('çözücü dash ile devirip geçer, sütunsuz geçemez', () => {
    expect(won(PILLAR_MAP(10, 9)).won).toBe(true)
    expect(won(PILLAR_MAP(10, 9, ' ')).won).toBe(false)
  })
})

describe('düzeneklerin ortak kuralları', () => {
  const wiggle = (i: number): Partial<Input> => ({ right: i % 240 < 190, jump: i % 90 < 30, jumpPressed: i % 90 === 0, dashPressed: i % 130 === 60 })

  it('anlık görüntü yarım kalan hâli taşır, aynı girdi aynı sonucu verir', () => {
    // koşup duran yolcunun altı, kayıttan dönünce de aynı anda kopar
    replays(BRIDGE(30), (i) => ({ right: i < 230 }), 200, 600)
    replays(BARS(21, [[3, 3], [8, 3], [13, 3]]), wiggle, 130, 500)
    replays(POOL_MAP(), wiggle, 200, 700)
    replays(PILLAR_MAP(10, 9), wiggle, 100, 600)
  })

  it('co-op: eş de köprüyü çözer, çubuğa tutunur, vanayı çevirir, sütunu devirir', () => {
    const on = (map: string[], x: number, y: number) => {
      const w = mk(map)
      w.enableCoop()
      Object.assign(w.partner!, { x, y })
      return w
    }
    const go = (w: World, secs: number, inp: Partial<Input> = {}) => {
      for (let i = 0; i < secs * 120; i++) {
        w.step(1 / 120, emptyInput())
        w.stepPartner(1 / 120, { ...emptyInput(), ...inp, dashPressed: !!inp.dashPressed && i === 0 })
      }
    }
    const a = on(BRIDGE(12), 8 * T, 7 * T - 14)
    go(a, 0.1)
    expect(a.duzenek!.bridges[0].dir).toBe(1)
    const b = on(BARS(12, [[3, 3]]), 12 * T, 8.5 * T)
    go(b, 0.2)
    expect(b.partner!.hang).toBe(5)
    const c = on(POOL_MAP(), 5 * T, 13 * T - 14)
    go(c, 0.1)
    expect(c.duzenek!.pools[0].full).toBe(true)
    const d = on(PILLAR_MAP(10, 9), 9.5 * T, 12 * T - 14)
    go(d, 0.1, { right: true })
    go(d, 0.4, { right: true, dashPressed: true })
    expect(d.duzenek!.pillars[0].s).toBeGreaterThan(0)
  })
})
