import { FLOOR_TIME, SOLVER_TIME } from '../game/medals'
import { describe, expect, it } from 'vitest'
import { CHALLENGES, challengeLevel } from '../game/challenges'
import { record } from '../game/ghost'
import { ALL_LEVELS, FIRST_BOOK, LEVELS } from '../game/levels'
import { BELT, FAST_RUN, NITRO, PHYS, World, restore, snapshot } from '../game/sim'
import { T } from '../game/types'
import { GHOST_HZ } from '../game/ghost'
import { BOSS_FLOOR_MS, VMAX_X, cityFloorMs, ghostProblem, minScoreMs, minTimeMs, pickupsOf } from '../lib/antiCheat'
import { dailyRun, tournamentIds } from '../lib/extras'
import { GAUNTLET_SIZE, harvestCity } from '../lib/dailyPlus'
import { holdPlates, runMacro, solve } from '../scripts/solver'

/**
 * Hile önlemenin alt sınırı gerçek oyuncuyu asla reddetmemeli: her şehrin çözücü süresi (verify-levels çözücüsü,
 * düşmansız ve boss'suz, çıkışa en kısa aramayla) sınırın rahatça üstünde. Çözücü kusursuz koşmaz; bir speedrun'cı
 * ondan hızlı olabilir, bu yüzden sınır fiziğe dayanır (dash hızıyla kesintisiz koşu × 0,6) ve burada payı ölçülür.
 */
/** çözücünün çıkışa vardığı süre (sn): `npx tsx` ile solve(level, { exitOnly: true, trace: true }) yolunu oynatarak */
const SOLVER = SOLVER_TIME

describe('hile önleme: alt süre sınırı', () => {
  it('her şehrin çözücü süresi alt sınırın en az iki katı', () => {
    for (const l of LEVELS) {
      expect(SOLVER[l.id], l.id).toBeGreaterThan(0)
      expect(minTimeMs(l), l.id).toBeGreaterThan(5000)
      expect(minTimeMs(l) * 2, l.id).toBeLessThan(SOLVER[l.id] * 1000)
    }
  })

  it('kuralsız tam şehirde sınır çözücü süresinin yarısı: şehir, %100, haftanın ve ayın şehri, Turnuva 2.0, tam tur', () => {
    for (const l of ALL_LEVELS) {
      const floor = minScoreMs(`${l.id}@s`)
      expect(floor, l.id).toBe(Math.max(minTimeMs(l), Math.floor((FLOOR_TIME[l.id] ?? SOLVER[l.id]) * 500)))
      expect(floor, l.id).toBeLessThan(SOLVER[l.id] * 1000 * 0.6)
      for (const key of [`yuzde:${l.id}`, `haftasehir:2026-H52:${l.id}`, `ayin:2026-12:${l.id}`, `turnuva:2026-H52:${l.id}`]) expect(minScoreMs(key), key).toBe(floor)
    }
    expect(minScoreMs('tur')).toBe(LEVELS.slice(0, FIRST_BOOK).reduce((a, l) => a + minScoreMs(`${l.id}@s`), 0))
  })

  it('kural fiziği yolu kısaltabilir: kurallı ve günlük tablolar dash sınırında kalır', () => {
    for (const l of LEVELS) expect(minScoreMs(`etkinlik:2026-H52:${l.id}`), l.id).toBe(minTimeMs(l))
  })

  it('mücadele ve turnuva kesitleri: çözücünün en hızlı süresi (par) sınırın üstünde', () => {
    for (const c of CHALLENGES) {
      const floor = minTimeMs(challengeLevel(c))
      expect(floor, c.id).toBeGreaterThan(0)
      expect(floor * 1.5, c.id).toBeLessThan(c.par * 1000)
      expect(minScoreMs(`mucadele:${c.id}`)).toBe(floor)
      expect(minScoreMs(`turnuva:2026-H46:${c.id}`)).toBe(floor)
    }
  })

  it('anahtardan sınır: şehir, günlük (o günün şehri), bilinmeyen anahtar', () => {
    const ist = LEVELS.find((l) => l.id === 'istanbul')!
    expect(minScoreMs('istanbul@s')).toBe(cityFloorMs(ist))
    const day = '2026-11-15'
    expect(minScoreMs(`gunluk:${day}`)).toBe(minTimeMs(LEVELS.find((l) => l.id === dailyRun(day, LEVELS).levelId)!))
    expect(minScoreMs('yok@s')).toBe(0)
    expect(minScoreMs('mucadele:yok')).toBe(0)
  })

  it('Turnuva 2.0: aşama tam şehirdir, sınır şehir tablosununki; eski hafta kesit kimliğiyle kalır', () => {
    const week = '2026-H52'
    for (const id of tournamentIds(week)) {
      expect(minScoreMs(`turnuva:${week}:${id}`), id).toBe(cityFloorMs(ALL_LEVELS.find((l) => l.id === id)!))
    }
    expect(minScoreMs(`turnuva:${week}:${CHALLENGES[0].id}`)).toBe(0)
  })

  it('toplananlar haritadan sayılır: en çok üç hatıra, pul ve nazar varsa', () => {
    for (const id of tournamentIds('2026-H52')) {
      const p = pickupsOf(ALL_LEVELS.find((l) => l.id === id)!)
      expect(p.items, id).toBeGreaterThan(0)
      expect(p.items, id).toBeLessThanOrEqual(3)
      expect(typeof p.stamp).toBe('boolean')
    }
  })

})

describe('hile önleme: güç kuralları', () => {
  it('Hızlı Koşu dash hızını geçmez (bant eklense de): kurallı koşu ve günlükte de alt sınır geçerli', () => {
    expect(PHYS.run * FAST_RUN.speed + BELT.speed).toBeLessThan(VMAX_X)
    expect(PHYS.run * NITRO.speed + BELT.speed).toBeLessThan(VMAX_X)
    const lv = LEVELS[0]
    for (const r of ['kanatli', 'hizlikosu', 'suzulus']) expect(minScoreMs(`kural:${lv.id}:${r}`)).toBe(minTimeMs(lv))
  })
})

describe('hile önleme: hayalet', () => {
  // çözücünün gerçek fizikle koştuğu yol, oyundaki gibi kaydedilir
  const c = CHALLENGES.find((x) => x.id === 'corum-leblebi-2')!
  const level = challengeLevel(c)
  const real = (() => {
    const r = solve(level, { exitOnly: true, budget: 12000, trace: true })
    const w = new World(level)
    w.enemies.length = 0
    w.turrets.length = 0
    w.boss = null
    const rec: number[] = []
    for (const m of r.path) {
      restore(w, snapshot(w))
      holdPlates(w)
      runMacro(w, m, () => {
        w.events.length = 0
        if (w.started && !w.complete) record(rec, w)
      })
    }
    expect(w.complete).toBe(true)
    return rec
  })()

  it('gerçek koşunun hayaleti geçer', () => {
    expect(ghostProblem(level, real, 0)).toBeNull()
  })

  it('hızlandırılmış, ışınlanan ya da yarım kalan hayalet reddedilir', () => {
    // dört örnekten birini tutmak: aynı yol dörtte bir sürede (yürüyüş 400 px/sn, dash hızının üstünde)
    const fast = real.filter((_, i) => Math.floor(i / 3) % 4 === 0)
    expect(ghostProblem(level, fast, 0)).toMatch(/hızlı/)
    // ortada doğuş yeri olmayan bir yere sıçrama
    const jump = [...real]
    const mid = Math.floor(jump.length / 6) * 3
    for (let i = mid; i < jump.length; i += 3) jump[i] += 200
    expect(ghostProblem(level, jump, 5)).toMatch(/hızlı/)
    // çıkışa varmadan biten
    expect(ghostProblem(level, real.slice(0, Math.floor(real.length / 6) * 3), 0)).toMatch(/çıkış/)
    // başka yerden başlayan
    const moved = [...real]
    for (let i = 0; i < moved.length; i += 3) moved[i] += 600
    expect(ghostProblem(level, moved, 0)).toMatch(/başlangıç/)
    expect(ghostProblem(level, [1, 2, 3], 0)).toMatch(/kısa/)
  })

  it('ölüp bayrakta doğmak ışınlanma sayılır ama düşüş sayısını geçemez', () => {
    // koşunun ortasında başlangıca dönüp yeniden koşmak (başlangıç bir doğuş yeri)
    const half = real.slice(0, Math.floor(real.length / 6) * 3)
    const twice = [...half, ...real]
    expect(ghostProblem(level, twice, 1)).toBeNull()
    expect(ghostProblem(level, twice, 0)).toMatch(/düşüş/)
  })
})

/** Bütün defterlerde hayalet yarışı (24 Aralık 2026): yurt dışının ve ışınlanma kapılı illerin gerçek koşusu reddedilmez */
describe('hile önleme: hayalet, bütün şehirler', () => {
  const lv = (id: string) => ALL_LEVELS.find((l) => l.id === id)!

  it('Paris: çözücünün başlangıçtan çıkışa gerçek yolu geçer', () => {
    // uzun şehir bayrak bayrak çözülür; dünya hiç yeniden kurulmaz, kayıt tek koşudur
    const level = lv('paris')
    const w = new World(level)
    w.enemies.length = 0
    w.turrets.length = 0
    w.boss = null
    const rec: number[] = []
    for (let leg = 0; leg < 40 && !w.complete; leg++) {
      const from = w.spawn.x
      const last = !w.checkpoints.some((c) => c.x > from + T)
      holdPlates(w)
      const r = solve(level, { exitOnly: true, trace: true, budget: 6000, start: snapshot(w), ...(last ? {} : { goal: { x: 0, y: 0, aim: false, reached: (q: World) => q.spawn.x > from + T } }) })
      expect(r.won, `${leg}. bayraktan sonra`).toBe(true)
      for (const m of r.path) {
        restore(w, snapshot(w))
        holdPlates(w)
        runMacro(w, m, () => {
          w.events.length = 0
          if (w.started && !w.complete) record(rec, w)
        })
      }
    }
    expect(w.complete).toBe(true)
    expect(ghostProblem(level, rec, 0)).toBeNull()
  }, 60_000)

  it('top, kanca ve raylı şehirde hayalet dash hızını aşabilir; ötekilerde ve daha hızlısı reddedilir', () => {
    const run = (id: string, v: number) => {
      const level = lv(id)
      const w = new World(level)
      const line = (a: { x: number; y: number }, b: { x: number; y: number }) => {
        const n = Math.ceil((Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / v) * GHOST_HZ)
        return Array.from({ length: n + 1 }, (_, k) => [Math.round(a.x + ((b.x - a.x) * k) / n), Math.round(a.y + ((b.y - a.y) * k) / n), 1]).flat()
      }
      return ghostProblem(level, [...line(w.player, w.warp!), ...line(w.arrival!, w.exit)], 0)
    }
    expect(run('valletta', 370)).toBeNull()
    expect(run('sanjose', 390)).toBeNull()
    expect(run('oslo', 340)).toBeNull()
    // açık şemsiyeyi rüzgâr gülü iter
    expect(run('selanik', 335)).toBeNull()
    expect(run('selanik', 420)).toMatch(/hızlı/)
    expect(run('guanajuato', 370)).toMatch(/hızlı/)
    expect(run('valletta', 520)).toMatch(/hızlı/)
  })

  it('ışınlanma kapısı: çiftinden çiftine geçiş serbest, kapıdan başka yere sıçrama değil', () => {
    for (const id of ['tunceli', 'londra']) {
      const level = lv(id)
      const w = new World(level)
      const a = w.portals.find((q) => q.to >= 0)!
      const b = w.portals[a.to]
      type P = { x: number; y: number }
      /** noktalar arası saniyede 150 px'lik düz yol; dizinin her öğesi bir ayak, ayaklar arası sıçramadır */
      const path = (...legs: P[][]) =>
        legs.flatMap((ps) => ps.slice(1).flatMap((q, i) => {
          const n = Math.ceil(Math.max(Math.abs(q.x - ps[i].x), Math.abs(q.y - ps[i].y)) / 10)
          return Array.from({ length: n + 1 }, (_, k) => [Math.round(ps[i].x + ((q.x - ps[i].x) * k) / n), Math.round(ps[i].y + ((q.y - ps[i].y) * k) / n), 1]).flat()
        }))
      const start = { x: w.player.x, y: w.player.y }
      const end = [w.arrival!, w.exit]
      expect(ghostProblem(level, path([start, a], [b, w.warp!], end), 0), id).toBeNull()
      expect(ghostProblem(level, path([start, a], [b, a], [b, w.warp!], end), 0), `${id} iki kez`).toBeNull()
      expect(ghostProblem(level, path([start, a], [{ x: b.x + 200, y: b.y }, w.warp!], end), 0), `${id} başka yere`).toMatch(/hızlı|düşüş/)
    }
  })

  it('takas yıldızı: dublörün yerine geçiş serbest, başka yere sıçrama değil', () => {
    const level = lv('mumbai')
    const w = new World(level)
    const line = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const n = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / 10)
      return Array.from({ length: n + 1 }, (_, k) => [Math.round(a.x + ((b.x - a.x) * k) / n), Math.round(a.y + ((b.y - a.y) * k) / n), 1]).flat()
    }
    const pairs = w.marvel!.stunts.flatMap((d) => d.stars.flatMap((k) => d.spots.map((to) => ({ star: w.marvel!.stars[k], far: to }))))
    const { star, far } = pairs.find((q) => Math.hypot(q.far.x - q.star.x, q.far.y - q.star.y) > 6 * T)!
    const run = (to: { x: number; y: number }) => ghostProblem(level, [...line(w.player, star), ...line(to, w.warp!), ...line(w.arrival!, w.exit)], 0)
    expect(run(far)).toBeNull()
    expect(run({ x: far.x + 200, y: far.y })).toMatch(/hızlı|düşüş/)
  })
})

/** Günün Çeşitleri'nin alt sınırları (lib/dailyPlus.ts): her çeşidin kendi tablosu, kendi şehri */
describe('Günün Çeşitleri alt sınırı', () => {
  const day = '2026-12-23'
  const lv = (id: string) => ALL_LEVELS.find((l) => l.id === id)!

  it('Çeşni günün şehrinin, Hasat kendi şehrinin yolundan kısa kabul etmez', () => {
    expect(minScoreMs(`gunluk-x:${day}`)).toBe(minTimeMs(lv(dailyRun(day, ALL_LEVELS).levelId)))
    expect(minScoreMs(`gunluk-t:${day}`)).toBe(minTimeMs(lv(harvestCity(day, ALL_LEVELS))))
    expect(minScoreMs(`gunluk-t:${day}`)).toBeGreaterThan(3000)
  })

  it('Boss Üçlüsü üç arena için sabit alt sınır: tek arenanın üç katı', () => {
    expect(minScoreMs(`gunluk-r:${day}`)).toBe(BOSS_FLOOR_MS * GAUNTLET_SIZE)
    expect(minScoreMs(`gunluk-r:${day}`)).toBeGreaterThan(minScoreMs(`gunluk-b:${day}`))
  })

  it('çeşit açılmadan önceki günde hiçbir süre kabul edilmez (Infinity)', () => {
    for (const head of ['gunluk-r', 'gunluk-x', 'gunluk-t', 'gunluk-p1', 'gunluk-p2', 'gunluk-p3']) {
      expect(minScoreMs(`${head}:2026-12-20`)).toBe(Infinity)
      expect(Number.isFinite(minScoreMs(`${head}:2026-12-21`))).toBe(true)
    }
  })
})
