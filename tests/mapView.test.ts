import { describe, expect, it } from 'vitest'
import { BOOK_MAPS } from '../components/bookMaps'
import { MAX_ZOOM, clampView, fitView, placeLabels, zoomView, type LabelPin, type Pt } from '../components/mapView'
import { WORLD_BOOKS } from '../game/levels'

const SIZES = { masaustu: [580, 508], dik: [330, 264], yatay: [320, 230] } as const

describe('defter haritası', () => {
  for (const book of WORLD_BOOKS) {
    const map = BOOK_MAPS[book.id]
    if (!map) continue
    const pts = book.plan.map((p) => [map.pin[p.id][0], map.pin[p.id][1]] as Pt)
    for (const [ad, [pw, ph]] of Object.entries(SIZES)) {
      const base = fitView([...pts, map.origin.at], pw / ph, map.w, map.h, 60, map.slack)
      const pinsAt = (view: typeof base, open: string): LabelPin[] => {
        const u = view.w / pw
        return book.plan.map((p, i) => ({ id: p.id, name: p.name, x: map.pin[p.id][0], y: map.pin[p.id][1], r: 7 * u, tall: 0, rank: p.id === open ? 0 : i + 1 }))
      }
      it(`${book.id} ${ad}: her durak kadrajda, oran kutununki`, () => {
        expect(base.w / base.h).toBeCloseTo(pw / ph, 5)
        for (const [x, y] of pts) {
          expect(x).toBeGreaterThanOrEqual(base.x)
          expect(x).toBeLessThanOrEqual(base.x + base.w)
          expect(y).toBeGreaterThanOrEqual(base.y)
          expect(y).toBeLessThanOrEqual(base.y + base.h)
        }
      })
      it(`${book.id} ${ad}: hangi şehir seçilirse seçilsin adı yazılır, adlar çakışmaz`, () => {
        for (const p of book.plan) {
          const labels = placeLabels(pinsAt(base, p.id), 12 * (base.w / pw), base)
          expect(labels.has(p.id), p.id).toBe(true)
          const boxes = [...labels.values()].map((l) => l.box)
          boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0, p.id).toBe(false)))
        }
      })
      it(`${book.id} ${ad}: en yakında her şehrin adı okunur`, () => {
        for (const p of book.plan) {
          const [x, y] = map.pin[p.id]
          const near = zoomView(base, base, MAX_ZOOM)
          const view = clampView(base, { ...near, x: x - near.w / 2, y: y - near.h / 2 })
          expect(placeLabels(pinsAt(view, ''), 12 * (view.w / pw), view).has(p.id), p.id).toBe(true)
        }
      })
    }
  }

  it('yakınlaşma imlecin altındaki noktayı yerinde tutar ve sınırdan çıkmaz', () => {
    const base = { x: 0, y: 0, w: 1000, h: 800 }
    const v = zoomView(base, base, 2, [0.25, 0.75])
    expect(v.x + 0.25 * v.w).toBeCloseTo(250)
    expect(v.y + 0.75 * v.h).toBeCloseTo(600)
    expect(zoomView(base, base, 99).w).toBe(1000 / MAX_ZOOM)
    expect(zoomView(base, v, 0.2)).toEqual(base)
    expect(clampView(base, { x: 900, y: -50, w: 500, h: 400 })).toEqual({ x: 500, y: 0, w: 500, h: 400 })
  })
})
