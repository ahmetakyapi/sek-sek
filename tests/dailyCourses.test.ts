import { describe, expect, it } from 'vitest'
import { challengeLevel } from '@/game/challenges'
import { PARKUR_KINDS, PARKUR_PLAN, dik, gunlukParkur, parkurParcalari } from '@/game/dailyCourses'
import type { Parca } from '@/game/dailyCourses'
import { GUNLUK_PARCALAR } from '@/game/dailyParts'
import { ALL_LEVELS } from '@/game/levels'
import { World } from '@/game/sim'
import { minScoreMs } from '@/lib/antiCheat'
import { shiftDay } from '@/lib/extras'
import { solve } from '../scripts/solver'

const FROM = '2026-12-21'
const days = Array.from({ length: 60 }, (_, i) => shiftDay(FROM, i))

describe('Günün Parkurları', () => {
  it('parça havuzu: kimlik tekil, satırlar eşit boyda, iki ucunda basılacak zemin var, şehir gerçek', () => {
    expect(new Set(GUNLUK_PARCALAR.map((p) => p.id)).size).toBe(GUNLUK_PARCALAR.length)
    for (const p of GUNLUK_PARCALAR) {
      const w = p.rows[0].length
      expect(p.rows.every((r) => r.length === w), p.id).toBe(true)
      expect(p.rows[p.a + 1][0], p.id).toBe('#')
      expect(p.rows.join(''), p.id).not.toMatch(/[PEFC$!n?@&KD_]/)
      expect(ALL_LEVELS.some((l) => l.id === p.city), p.id).toBe(true)
    }
  })

  it('60 gün: plan kadar parça, gün içinde yinelenen parça yok, havuz dolaşılır', () => {
    const seen = new Map<string, number>()
    days.forEach((d, i) => {
      const got = parkurParcalari(d)
      const ids = PARKUR_KINDS.flatMap((k) => got[k].map((p) => p.id))
      expect(new Set(ids).size, d).toBe(ids.length)
      for (const k of PARKUR_KINDS) expect(got[k].map((p) => p.tier)).toEqual(PARKUR_PLAN[k])
      for (const id of ids) seen.set(id, i)
    })
    // havuzun neredeyse hepsi iki ayda en az bir kez oynanır
    expect(seen.size).toBeGreaterThan(GUNLUK_PARCALAR.length * 0.95)
  })

  it('dipsiz çukur dikişten sonra da dipsizdir, tavana dek süren ritim duvarı üstten açılmaz', () => {
    const deep: Parca = { ...GUNLUK_PARCALAR[0], id: 'x-0', a: 1, b: 1, rows: ['{   ', '    ', '## #'] }
    const low: Parca = { ...deep, id: 'x-1', rows: ['    ', '    ', '####', '####', '####'] }
    const high: Parca = { ...deep, id: 'x-2', a: 3, b: 3, rows: ['    ', '    ', '    ', '    ', '####'] }
    const map = dik([low, deep, high])
    const col = map[0].length - 6 - 8
    const at = (x: number) => map.map((r) => r[x]).join('')
    expect(at(col + 2).trim()).toBe('')
    expect(at(col + 3)).toMatch(/#+$/)
    expect(at(col).startsWith('{{')).toBe(true)
  })

  it('harita kurulur: tek başlangıç, tek çıkış, parça sayısı − 1 bayrak, oyuncu ve bayraklar yerde; aynı gün hep aynı harita', () => {
    for (const d of days)
      for (const k of PARKUR_KINDS) {
        const c = gunlukParkur(k, d)
        const map = c.map!
        expect(map.every((r) => r.length === map[0].length), `${d} ${k}`).toBe(true)
        const w = new World(challengeLevel(c))
        expect(w.checkpoints.length, `${d} ${k}`).toBe(PARKUR_PLAN[k].length - 1)
        map.forEach((r, y) => [...r].forEach((ch, x) => ch === 'P' || ch === 'F' || ch === 'E' ? expect(map[y + 1][x], `${d} ${k} ${ch}`).toBe('#') : 0))
        expect(dik(parkurParcalari(d)[k])).toEqual(map)
      }
  })

  it('uçurtma başka parçaların ardında da ileri uçar (9 Ocak 2027 gecesi geriye uçuyor, parkur bitmiyordu)', () => {
    let kites = 0
    for (let d = 0; d < 60; d++) {
      const day = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10)
      for (const k of PARKUR_KINDS) {
        const c = gunlukParkur(k, day)
        if (!c.map!.some((r) => r.includes('ü'))) continue
        for (const q of new World(challengeLevel(c)).kites) {
          kites++
          expect(q.dir, `${day} ${k}`).toBe(1)
        }
      }
    }
    expect(kites).toBeGreaterThan(5)
  })
  it('geçmiş gün kaymaz: ilk günün parçaları sabit (havuza ekleme yaparken PARCA_POOL satırı yaz)', () => {
    expect(PARKUR_KINDS.map((k) => parkurParcalari(FROM)[k].map((p) => p.id).join())).toMatchInlineSnapshot(`
      [
        "kutahya-2,kilis-5,cankiri-1",
        "erzincan-2,hanoi-10,corum-1,bolu-3",
        "kopenhag-5,cartagena-7,canakkale-0,valparaiso-0,karabuk-4",
      ]
    `)
  })

  it('hile önleme: her parkurun kendi haritasından bir alt sınırı var ve altın süre onun üstünde', () => {
    for (const d of days.slice(0, 14))
      PARKUR_KINDS.forEach((k, i) => {
        const floor = minScoreMs(`gunluk-p${i + 1}:${d}`)
        expect(floor, `${d} ${k}`).toBeGreaterThan(2000)
        expect(gunlukParkur(k, d).gold! * 1000, `${d} ${k}`).toBeGreaterThan(floor * 1.3)
      })
  })

  // bütün günlerin kanıtı `npx tsx scripts/daily-parts.ts --gun <gün> --n=16`; burada bir parkur baştan sona çözülür
  it('çözücü bir sabah parkurunu baştan sona bitirir', () => {
    expect(solve(challengeLevel(gunlukParkur('sabah', '2026-12-23')), { exitOnly: true, budget: 12000 }).won).toBe(true)
  })
})
