/**
 * Performans (kalıcı kural): tuval her ekranda piksel bütçesini aşmaz. Tam ekran yoğunluğunda çizmek Retina, 4K ve
 * DPR 3 telefonlarda kare kaçırtıyordu. Kare kaçırmanın tarayıcıdaki kanıtı scripts/verify-perf.cjs.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PIXEL_BUDGET, backingDpr } from '../game/render'
import { driftAt } from '../game/atmosphere'
import { DashTrail } from '../game/dashTrail'
import { TerrainHD } from '../game/terrainDraw'
import { LEVELS } from '../game/levels'
import { World } from '../game/sim'

const SCREENS: [string, number, number, number][] = [
  ['MacBook Retina', 1512, 860, 2],
  ['MacBook Pro 16"', 1728, 1117, 2],
  ['4K masaüstü (150%)', 2560, 1440, 1.5],
  ['4K masaüstü (100%)', 3840, 2160, 1],
  ['1080p masaüstü', 1920, 1080, 1],
  ['iPhone dikey', 390, 844, 3],
  ['iPhone yatay', 844, 390, 3],
  ['Android tablet', 1280, 800, 2],
]

it('esinti bir saat sonra bile hızlanmaz ve yapraklar düşmeye devam eder', () => {
  const m = { phase: 0.36, speed: 1.4 }
  for (const kind of ['leaf', 'petal', 'snow', 'mote'] as const) {
    for (const t of [0, 60, 300, 3600]) {
      const a = driftAt(kind, t, m)
      const b = driftAt(kind, t + 1 / 60, m)
      expect(Math.hypot(b.dx - a.dx, b.dy - a.dy)).toBeLessThan(0.8)
      if (kind !== 'mote') expect(b.dy).toBeGreaterThan(a.dy)
    }
  }
})

describe('tuval piksel bütçesi', () => {
  it.each(SCREENS)('%s: kare başına bütçe kadar ya da altında piksel', (_n, w, h, dpr) => {
    const d = backingDpr(w, h, dpr)
    expect(d).toBeGreaterThanOrEqual(1)
    expect(d).toBeLessThanOrEqual(dpr)
    // DPR 1'e inmiş büyük ekran (4K %100) zaten ekranın kendi pikseli: daha azı bulanıklaşır
    if (d > 1) expect(Math.round(w * d) * Math.round(h * d)).toBeLessThanOrEqual(PIXEL_BUDGET * 1.01)
  })

  it('oyun tuvali boyutunu backingDpr ile kurar, ekran yoğunluğunu doğrudan kullanmaz', () => {
    const src = readFileSync('game/render.ts', 'utf8')
    expect(src).toMatch(/const dpr = backingDpr\(cssW, cssH, deviceDpr\)/)
    expect(src).not.toMatch(/canvas\.width = Math\.round\(cssW \* deviceDpr\)/)
  })
})

describe('hareket ve tehlike çizimi', () => {
  it('iki ayrı dash izi duvarda biter, yeni yönü ve ışınlanmayı eski yola bağlamaz', () => {
    const a = new DashTrail()
    const b = new DashTrail()
    const p = { x: 15, y: 60, w: 10, h: 14, dashTime: 0.12, dashDir: [1, 0] as [number, number] }
    expect(a.sample(p, 0)).toBe(true)
    expect(b.active).toBe(false)
    expect(a.sample({ ...p, x: 24 }, 0.03)).toBe(false)
    expect(a.sample({ ...p, x: 24, dashDir: [0, -1] }, 0.04)).toBe(true)
    expect(a.sample({ ...p, x: 900, dashDir: [0, -1] }, 0.05)).toBe(true)
    expect(a.sample({ ...p, dashTime: 0 }, 0.06)).toBe(false)
    expect(a.active).toBe(false)
    expect(b.sample(p, 0.07)).toBe(true)
    b.clear()
    expect(b.active).toBe(false)
  })

  it('çukurun iki dudağı kendi yüksekliğinde kalır ve gizli diken kendini ele vermez', () => {
    const w = new World({ ...LEVELS[0], map: ['      ', '##    ', '##  ##', '##^^##', '######'] })
    const before = w.level.map.slice()
    expect(new TerrainHD(w, 'istanbul', 2, false).pitRuns).toEqual([
      { a: 2, b: 3, top: 1, h: 3, leftTop: 1, rightTop: 2 },
    ])
    expect(new TerrainHD(w, 'istanbul', 2, true).pitRuns).toEqual([])
    expect(w.level.map).toEqual(before)
  })

  it('Ağrı’da Meteor Çukuru ve zirve tellerinin altı, Tomara’da dibi açık iki şelale tehlikelidir', () => {
    const widths = (id: string, symbol: string) => {
      const level = LEVELS.find((l) => l.id === id)!
      const w = new World(level)
      return new TerrainHD(w, level.city, 2).pitRuns
        .filter(({ a, b, h }) => h === w.rows && level.map.some((row) => row.slice(a, b + 1).includes(symbol)))
        .map(({ a, b }) => b - a + 1)
    }
    // İlk iki tel Meteor Çukuru’nda, üçüncüsü zirve kampından önceki sekiz karoluk yarığın üstünde.
    expect(widths('agri', 'R')).toEqual([9, 9, 8])
    expect(widths('gumushane', ';')).toEqual([2, 3])
  })

  it('ağızdaki suyu, köprüyü, platformu ve portalı dışarıda bırakıp bitişik uçurumu işaretler', () => {
    for (const symbol of ['#', 'W', 'A', 'Z', 'V', '=', 'X', ',', '6', '1', '2', '3', '0', '@']) {
      const w = new World({ ...LEVELS[0], map: ['       ', '##' + symbol + '  ##', '##   ##', '##   ##'] })
      expect(new TerrainHD(w, 'istanbul', 2).pitRuns, symbol).toMatchObject([{ a: 3, b: 4, top: 1, h: 4, rightTop: 1 }])
    }
  })
})
