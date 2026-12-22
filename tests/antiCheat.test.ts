import { SOLVER_TIME } from '../game/medals'
import { describe, expect, it } from 'vitest'
import { CHALLENGES, challengeLevel } from '../game/challenges'
import { record } from '../game/ghost'
import { LEVELS } from '../game/levels'
import { BELT, FAST_RUN, NITRO, PHYS, World, restore, snapshot } from '../game/sim'
import { mirrorLevel } from '../game/mirror'
import { BOSS_FLOOR_MS, VMAX_X, ghostProblem, minScoreMs, minTimeMs, pickupsOf } from '../lib/antiCheat'
import { dailyRun, tournamentIds } from '../lib/extras'
import { ALL_LEVELS } from '../game/levels'
import { GAUNTLET_SIZE, harvestCity, mirrorDaily } from '../lib/dailyPlus'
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
    expect(minScoreMs('istanbul@s')).toBe(minTimeMs(ist))
    const day = '2026-11-15'
    expect(minScoreMs(`gunluk:${day}`)).toBe(minTimeMs(LEVELS.find((l) => l.id === dailyRun(day, LEVELS).levelId)!))
    expect(minScoreMs('yok@s')).toBe(0)
    expect(minScoreMs('mucadele:yok')).toBe(0)
  })

  it('Turnuva 2.0: aşama tam şehirdir, sınır şehrin kendi yolu; eski hafta kesit kimliğiyle kalır', () => {
    const week = '2026-H52'
    for (const id of tournamentIds(week)) {
      expect(minScoreMs(`turnuva:${week}:${id}`), id).toBe(minTimeMs(ALL_LEVELS.find((l) => l.id === id)!))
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

  it('Ayna Yolu aynı mesafeyi ister', () => {
    for (const l of LEVELS.slice(0, 5)) expect(Math.abs(minTimeMs(mirrorLevel(l)) - minTimeMs(l)), l.id).toBeLessThan(200)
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

/** Günün Çeşitleri'nin alt sınırları (lib/dailyPlus.ts): her çeşidin kendi tablosu, kendi şehri */
describe('Günün Çeşitleri alt sınırı', () => {
  const day = '2026-12-23'
  const lv = (id: string) => ALL_LEVELS.find((l) => l.id === id)!

  it('Ayna aynalı haritanın, Çeşni günün şehrinin, Hasat kendi şehrinin yolundan kısa kabul etmez', () => {
    const mirror = mirrorDaily(day, ALL_LEVELS)!
    expect(minScoreMs(`gunluk-a:${day}`)).toBe(minTimeMs(mirrorLevel(lv(mirror))))
    expect(minScoreMs(`gunluk-a:${day}`)).toBeGreaterThan(3000)
    expect(minScoreMs(`gunluk-x:${day}`)).toBe(minTimeMs(lv(dailyRun(day, ALL_LEVELS).levelId)))
    expect(minScoreMs(`gunluk-t:${day}`)).toBe(minTimeMs(lv(harvestCity(day, ALL_LEVELS))))
    expect(minScoreMs(`gunluk-t:${day}`)).toBeGreaterThan(3000)
  })

  it('Boss Üçlüsü üç arena için sabit alt sınır: tek arenanın üç katı', () => {
    expect(minScoreMs(`gunluk-r:${day}`)).toBe(BOSS_FLOOR_MS * GAUNTLET_SIZE)
    expect(minScoreMs(`gunluk-r:${day}`)).toBeGreaterThan(minScoreMs(`gunluk-b:${day}`))
  })

  it('çeşit açılmadan önceki günde hiçbir süre kabul edilmez (Infinity)', () => {
    for (const head of ['gunluk-a', 'gunluk-r', 'gunluk-x', 'gunluk-t', 'gunluk-p1', 'gunluk-p2', 'gunluk-p3']) {
      expect(minScoreMs(`${head}:2026-12-20`)).toBe(Infinity)
      expect(Number.isFinite(minScoreMs(`${head}:2026-12-21`))).toBe(true)
    }
  })
})
