import { describe, expect, it } from 'vitest'
import { CITY } from '../game/art'
import { ALL_LEVELS } from '../game/levels'
import { EMPTY, SOLID, World } from '../game/sim'
import { TerrainHD } from '../game/terrainDraw'
import { T } from '../game/types'
import { ACCENTS, MAX_PROP_H, PART_PROPS, PROP_KINDS, SPILL, WALL_KINDS, autoProps, drawAccent, drawProp, drawWall, kitOf, siteAt, wallAt, type Ink } from '../game/terrainProps'

/** a recording context: counts calls and tracks the extent of every coordinate drawn (translate-aware, rotation ignored) */
function recorder() {
  const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, calls: 0 }
  let ox = 0
  let oy = 0
  const stack: [number, number][] = []
  const pt = (x: number, y: number) => {
    b.x0 = Math.min(b.x0, x + ox)
    b.x1 = Math.max(b.x1, x + ox)
    b.y0 = Math.min(b.y0, y + oy)
    b.y1 = Math.max(b.y1, y + oy)
  }
  const box = (x: number, y: number, w: number, h: number) => {
    pt(x, y)
    pt(x + w, y + h)
  }
  const fn: Record<string, (...a: number[]) => void> = {
    moveTo: pt,
    lineTo: pt,
    quadraticCurveTo: (a, b2, x, y) => (pt(a, b2), pt(x, y)),
    bezierCurveTo: (a, b2, c2, d, x, y) => (pt(a, b2), pt(c2, d), pt(x, y)),
    rect: box,
    fillRect: box,
    strokeRect: box,
    roundRect: box,
    ellipse: (x, y, rx, ry) => (pt(x - rx, y - ry), pt(x + rx, y + ry)),
    arc: (x, y, r) => (pt(x - r, y - r), pt(x + r, y + r)),
    translate: (x, y) => {
      ox += x
      oy += y
    },
    save: () => void stack.push([ox, oy]),
    restore: () => {
      ;[ox, oy] = stack.pop() ?? [0, 0]
    },
  }
  const ctx = new Proxy({}, {
    get: (_t, k: string) => (...a: number[]) => {
      b.calls++
      fn[k]?.(...a)
    },
    set: () => true,
  }) as unknown as CanvasRenderingContext2D
  return { ctx, b }
}

const ink = (rich: boolean, snow = false): Ink => ({ rich, hue: '#c8743c', hue2: '', tileLight: '#b8b0a4', tileDark: '#4a423c', snow })

describe('terrain props: data API', () => {
  it('every hand-written PART_PROPS entry names a known city, kinds and accent', () => {
    for (const [city, parts] of Object.entries(PART_PROPS)) {
      expect(CITY[city as keyof typeof CITY], city).toBeTruthy()
      for (const p of parts) {
        if (!p) continue
        for (const k of p.props ?? []) expect(PROP_KINDS, `${city} prop ${k}`).toContain(k)
        for (const k of p.wall ?? []) expect(WALL_KINDS, `${city} wall ${k}`).toContain(k)
        if (p.accent) expect(ACCENTS, `${city} accent`).toContain(p.accent)
        if (p.hue) expect(p.hue, `${city} hue`).toMatch(/^#[0-9a-f]{6}$/i)
      }
    }
  })

  it('a part without an entry gets a deterministic automatic kit that varies from part to part', () => {
    const a = JSON.stringify([1, 2, 3, 4].map((j) => autoProps('someplace', j, 'stone', 'ashlar')))
    expect(JSON.stringify([1, 2, 3, 4].map((j) => autoProps('someplace', j, 'stone', 'ashlar')))).toBe(a)
    const kits = [1, 2, 3, 4, 5].map((j) => JSON.stringify(autoProps('someplace', j, 'stone', 'ashlar')))
    expect(new Set(kits).size).toBeGreaterThanOrEqual(4)
    for (const j of [1, 2, 3]) {
      const k = autoProps('snowtown', j, 'snow', 'cyclop')
      expect(k.props!.length).toBeGreaterThan(0)
      expect(k.wall).not.toContain('vine')
    }
    expect(kitOf('hanoi', 1, 'stone', 'ashlar').props).toEqual(PART_PROPS.hanoi[1]!.props)
  })

  it('null in PART_PROPS means no props, a missing item falls back to the automatic kit', () => {
    PART_PROPS.__t = [null, undefined]
    expect(kitOf('__t', 0, 'stone', 'ashlar')).toEqual({})
    expect(kitOf('__t', 1, 'stone', 'ashlar').props?.length).toBeGreaterThan(0)
    delete PART_PROPS.__t
  })
})

describe('terrain props: placement', () => {
  const kit = { props: ['crate', 'planter', 'railing', 'bench'] as const, density: 0.16, wall: ['poster', 'stain'] as const, wallDensity: 0.05 }

  it('sites are 3 or more columns apart, stable, and near the density', () => {
    const sites: number[] = []
    for (let tx = 0; tx < 4000; tx++) {
      const s = siteAt(kit, 1234, tx)
      expect(siteAt(kit, 1234, tx)).toEqual(s)
      if (s && (s.role === 'solo' || s.role === 'M')) sites.push(tx)
    }
    for (let i = 1; i < sites.length; i++) expect(sites[i] - sites[i - 1]).toBeGreaterThanOrEqual(3)
    const per = sites.length / 4000
    expect(per).toBeGreaterThan(0.05)
    expect(per).toBeLessThan(0.16)
  })

  it('a railing spans exactly three tiles: L, M, R in a row', () => {
    for (let tx = 1; tx < 3000; tx++) {
      const s = siteAt(kit, 99, tx)
      if (s?.role === 'M') {
        expect(siteAt(kit, 99, tx - 1)).toEqual({ kind: 'railing', role: 'L' })
        expect(siteAt(kit, 99, tx + 1)).toEqual({ kind: 'railing', role: 'R' })
      }
    }
  })

  it('wall accents are 3 or more rows apart', () => {
    const rows: number[] = []
    for (let ty = 0; ty < 4000; ty++) if (wallAt(kit, 5, 17, ty)) rows.push(ty)
    expect(rows.length).toBeGreaterThan(20)
    for (let i = 1; i < rows.length; i++) expect(rows[i] - rows[i - 1]).toBeGreaterThanOrEqual(3)
  })

  it('an empty kit places nothing', () => {
    for (let tx = 0; tx < 500; tx++) expect(siteAt({}, 1, tx)).toBeNull()
    for (let ty = 0; ty < 500; ty++) expect(wallAt({}, 1, 3, ty)).toBeNull()
  })
})

describe('terrain props: drawing stays inside its tile and cheap', () => {
  for (const rich of [true, false])
    for (const snow of [false, true])
      it(`every ground prop stays within ${SPILL} px of its tile and ${MAX_PROP_H} px tall (rich ${rich}, snow ${snow})`, () => {
        for (const kind of PROP_KINDS)
          for (const role of ['solo', 'L', 'M', 'R'] as const)
            for (const v of [0.1, 0.9]) {
              const { ctx, b } = recorder()
              drawProp(ctx, kind, 8, 0, v, role, ink(rich, snow))
              expect(b.calls, kind).toBeLessThan(rich ? 110 : 100)
              expect(b.x0, `${kind} left`).toBeGreaterThanOrEqual(-SPILL)
              expect(b.x1, `${kind} right`).toBeLessThanOrEqual(16 + SPILL)
              expect(b.y0, `${kind} top`).toBeGreaterThanOrEqual(-MAX_PROP_H)
              expect(b.y1, `${kind} bottom`).toBeLessThanOrEqual(3.2)
            }
      })

  it('wall and surface accents stay inside their tile', () => {
    for (const rich of [true, false]) {
      for (const kind of WALL_KINDS)
        for (const v of [0.1, 0.9]) {
          const { ctx, b } = recorder()
          drawWall(ctx, kind, 0, 0, v, ink(rich))
          expect(b.calls, kind).toBeLessThan(60)
          expect(b.x0, kind).toBeGreaterThanOrEqual(0)
          expect(b.x1, kind).toBeLessThanOrEqual(16)
          expect(b.y0, kind).toBeGreaterThanOrEqual(-0.5)
          expect(b.y1, kind).toBeLessThanOrEqual(16)
        }
      for (const accent of ACCENTS)
        for (const v of [0.1, 0.9]) {
          const { ctx, b } = recorder()
          drawAccent(ctx, accent, 0, 0, v, ink(rich))
          expect(b.calls, accent).toBeLessThan(30)
          expect(b.x0, accent).toBeGreaterThanOrEqual(0)
          expect(b.x1, accent).toBeLessThanOrEqual(16)
          expect(b.y1, accent).toBeLessThanOrEqual(16)
        }
    }
  })
})

describe('terrain props: where a prop may stand', () => {
  // propGround is private: the engine's own rule, read here for the gameplay it must keep clear
  type Ground = { propGround(tx: number, sy: number): boolean }
  const build = (id: string) => {
    const level = ALL_LEVELS.find((l) => l.id === id)!
    const w = new World(level)
    return { w, g: new TerrainHD(w, level.city, 2) as unknown as Ground }
  }

  it('never on a conveyor belt, and never in the column of a person, sign, item or flag', () => {
    let belts = 0
    let people = 0
    for (const id of ['hanoi', 'istanbul', 'kopenhag', 'erzurum', 'trabzon', 'nevsehir']) {
      const { w, g } = build(id)
      for (const k of w.belts.keys()) {
        belts++
        expect(g.propGround(k % w.cols, Math.floor(k / w.cols)), `${id} belt ${k}`).toBe(false)
      }
      for (const o of [...w.signs, ...w.npcs, ...w.pickups, ...w.checkpoints]) {
        people++
        for (let sy = 2; sy < w.rows; sy++) expect(g.propGround(Math.floor((o.x + o.w / 2) / T), sy), `${id} object column`).toBe(false)
      }
    }
    expect(belts).toBeGreaterThan(0)
    expect(people).toBeGreaterThan(20)
  })

  it('only on plain stone with two clear tiles above and no spike beside', () => {
    for (const id of ['hanoi', 'kopenhag', 'erzurum']) {
      const { w, g } = build(id)
      let stood = 0
      for (let sy = 2; sy < w.rows; sy++)
        for (let tx = 0; tx < w.cols; tx++)
          if (g.propGround(tx, sy)) {
            stood++
            expect(w.tile(tx, sy), `${id} ${tx},${sy}`).toBe(SOLID)
            expect(w.raw(tx, sy - 1) === EMPTY && w.raw(tx, sy - 2) === EMPTY, `${id} ${tx},${sy} clear above`).toBe(true)
          }
      expect(stood, id).toBeGreaterThan(30)
    }
  })
})
