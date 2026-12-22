import { describe, expect, it } from 'vitest'
import { CHIME_ORDERS, chimeGroups, chimeProblem } from '../game/chimes'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { mirrorLevel } from '../game/mirror'
import { World, restore, snapshot } from '../game/sim'
import { T, emptyInput } from '../game/types'
import { key, runMacro, solve } from '../scripts/solver'
import { step } from './yardim/dunya'

/** Çan Sırası (`ß` çan, `Š` kapı, `ø` pano; chimes.ts): çanlara panonun gösterdiği sırayla dokununca kapı açılır. */
const FLOOR = 13
const level = (opts: { bells?: number[]; board?: string; row?: number } = {}) => {
  const { bells = [12, 18, 24], board = 'ø', row = FLOOR - 4 } = opts
  const rows = Array.from({ length: 15 }, () => Array.from({ length: 44 }, () => ' '))
  for (let x = 0; x < 44; x++) for (let y = FLOOR; y < 15; y++) rows[y][x] = '#'
  for (let y = 0; y < FLOOR; y++) rows[y][32] = 'Š'
  for (const x of bells) rows[row][x] = 'ß'
  ;[...board].forEach((c, i) => (rows[FLOOR - 3][5 + i] = c))
  rows[FLOOR - 1][2] = 'P'
  rows[FLOOR - 1][40] = 'E'
  return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
}
/** oyuncuyu çanın içine koyup bir adım atar, sonra çanlardan uzağa alır */
const touch = (w: World, i: number, steps = 1) => {
  const b = w.chimeBells[i]
  Object.assign(w.player, { x: b.tx * T + 2, y: b.ty * T, vx: 0, vy: 0 })
  for (let n = 0; n < steps; n++) w.step(1 / 120, emptyInput())
  Object.assign(w.player, { x: 2 * T, y: FLOOR * T - w.player.h, vx: 0, vy: 0 })
  w.step(1 / 120, emptyInput())
}

describe('çan sırası', () => {
  it('sıra haritadan: pano genişliği seçer; hiçbir dizi düz soldan sağa ya da sağdan sola değildir', () => {
    for (const n of [3, 4]) {
      const seen = new Set<string>()
      for (const o of CHIME_ORDERS[n]) {
        expect([...o].sort()).toEqual([...Array(n).keys()])
        expect(o.every((v, i) => v === i) || o.every((v, i) => v === n - 1 - i)).toBe(false)
        seen.add(o.join(''))
      }
      expect(seen.size).toBe(4)
    }
    expect(new World(level({ board: 'ø' })).chimes[0].order).toEqual([2, 0, 1])
    expect(new World(level({ board: 'øøø' })).chimes[0].order).toEqual([1, 0, 2])
    expect(new World(level({ bells: [12, 17, 22, 27], board: 'øø' })).chimes[0].order).toEqual([2, 0, 3, 1])
  })

  it('doğru sıra kapıyı açar; yanlış çan sıfırlar ve öldürmez', () => {
    const w = new World(level())
    expect(w.isSolid(32, 5)).toBe(true)
    // soldan sağa dokunmak açmaz
    for (const i of [0, 1, 2]) touch(w, i)
    expect(w.chimes[0].solved).toBe(false)
    expect(w.chimes[0].progress).toBe(1)
    w.respawn()
    expect(w.chimes[0].progress).toBe(0)
    touch(w, 2)
    touch(w, 0)
    expect(w.chimes[0].progress).toBe(2)
    w.events = []
    touch(w, 1)
    expect(w.chimes[0].solved).toBe(true)
    expect(w.events.map((e) => e.type)).toContain('chimeOpen')
    expect(w.isSolid(32, 5)).toBe(false)
    expect(w.isSolid(32, -2)).toBe(false)
    expect(w.player.dead).toBe(false)
  })

  it('sıra dışı çan ilerlemeyi siler (tık olayı), baştan başlanır', () => {
    const w = new World(level({ bells: [12, 17, 22, 27] }))
    // dizi 1 3 0 2
    touch(w, 1)
    touch(w, 3)
    w.events = []
    touch(w, 2)
    expect(w.chimes[0].progress).toBe(0)
    expect(w.events.map((e) => e.type)).toContain('chimeWrong')
    for (const i of [1, 3, 0, 2]) touch(w, i)
    expect(w.chimes[0].solved).toBe(true)
  })

  it('çanın içinde durmak yeniden saymaz; yanan çana yeniden dokunmak (altından zıplayıp düşmek) sırayı bozmaz', () => {
    const w = new World(level())
    let rings = 0
    Object.assign(w.player, { x: 24 * T + 2, y: (FLOOR - 4) * T })
    for (let i = 0; i < 200; i++) {
      // havada asılı tut
      Object.assign(w.player, { x: 24 * T + 2, y: (FLOOR - 4) * T, vx: 0, vy: 0 })
      w.step(1 / 120, emptyInput())
      rings += w.events.filter((e) => e.type === 'chimeHit').length
      w.events = []
    }
    expect(rings).toBe(1)
    touch(w, 2)
    expect(w.chimes[0].progress).toBe(1)
    // gerçek zıplayış: çanın altından yukarı ve geri aşağı
    const v = new World(level())
    Object.assign(v.player, { x: 24 * T + 2, y: FLOOR * T - v.player.h })
    step(v, 0.1)
    expect(v.chimes[0].progress).toBe(0)
    step(v, 1, { jump: true }, true)
    expect(v.chimes[0].progress).toBe(1)
  })

  it('yürüyen oyuncu üç karo yukarıdaki çana değmez, yürüme satırındaki çana değer', () => {
    const walk = (row: number) => {
      const w = new World(level({ row }))
      let n = 0
      for (let i = 0; i < 120 * 4; i++) {
        w.step(1 / 120, { ...emptyInput(), right: true })
        n += w.events.filter((e) => e.type === 'chimeHit' || e.type === 'chimeWrong').length
        w.events = []
      }
      return n
    }
    expect(walk(FLOOR - 4)).toBe(0)
    expect(walk(FLOOR - 3)).toBe(0)
    expect(walk(FLOOR - 1)).toBe(3)
  })

  it('çözülen kapı ölünce de açık kalır; yarım dizi sıfırlanır; anlık görüntü ikisini de taşır', () => {
    const w = new World(level())
    touch(w, 2)
    const half = snapshot(w)
    for (const i of [0, 1]) touch(w, i)
    const full = snapshot(w)
    w.respawn()
    expect(w.isSolid(32, 5)).toBe(false)
    restore(w, half)
    expect([w.chimes[0].progress, w.isSolid(32, 5)]).toEqual([1, true])
    restore(w, full)
    expect(w.isSolid(32, 5)).toBe(false)
  })

  it('iki pano: her çan ve kapı en yakın panonundur; aynalı haritada kimlik ve dizi aynı kalır', () => {
    const l = level()
    const map = l.map.map((r) => r.padEnd(100, ' '))
    const put = (x: number, y: number, c: string) => (map[y] = map[y].slice(0, x) + c + map[y].slice(x + c.length))
    for (const x of [70, 75, 80, 85]) put(x, 9, 'ß')
    put(64, 9, 'øøø')
    for (let y = 4; y < 9; y++) put(92, y, 'Š')
    const g = chimeGroups(map)
    expect(g.map((q) => [q.bells.map((b) => b.tx), q.gates.length, q.order])).toEqual([
      [[12, 18, 24], 13, [2, 0, 1]],
      [[70, 75, 80, 85], 5, [3, 1, 0, 2]],
    ])
    const m = mirrorLevel({ ...l, map })
    const f = chimeGroups(m.map, true)
    expect(f.map((q) => [q.bells.map((b) => 99 - b.tx), q.gates.length, q.order])).toEqual(g.map((q) => [q.bells.map((b) => b.tx), q.gates.length, q.order]))
    expect(chimeProblem(map)).toBeNull()
  })

  it('eksik bulmaca adıyla söylenir; oyundaki her haritada bulmacalar tamdır', () => {
    expect(chimeProblem(level({ bells: [12, 18] }).map)).toMatch(/üç ya da dört çan/)
    expect(chimeProblem(level({ board: 'øøøøø' }).map)).toMatch(/dört karo/)
    expect(chimeProblem(level({ board: '' }).map)).toMatch(/pano/)
    expect(chimeProblem(level().map.map((r) => r.replaceAll('Š', ' ')))).toMatch(/kapısı yok/)
    for (const l of ALL_LEVELS) expect(chimeProblem(l.map), l.id).toBeNull()
  })

  /** küçük oda; `box`: ortadaki çan taş kutunun içinde, ona dokunulamaz */
  const room = (box: boolean) => {
    const rows = Array.from({ length: 11 }, () => Array.from({ length: 27 }, () => ' '))
    for (let x = 0; x < 27; x++) rows[9][x] = rows[10][x] = '#'
    for (let y = 0; y < 9; y++) rows[y][21] = 'Š'
    for (const x of [8, 13, 18]) rows[5][x] = 'ß'
    if (box) for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) rows[5 + dy][13 + dx] = '#'
    rows[6][4] = 'ø'
    rows[8][1] = 'P'
    rows[8][24] = 'E'
    return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
  }

  it('çözücü sırayı çözer (yolun çanları panonun dizisiyle biter); bir çana ulaşılamıyorsa geçemez', () => {
    const l = room(false)
    const r = solve(l, { exitOnly: true, trace: true, budget: 3000 })
    expect(r.won).toBe(true)
    const w = new World(l)
    const rung: number[] = []
    for (const m of r.path)
      runMacro(w, m, () => {
        for (const e of w.events) {
          if (e.type === 'chimeWrong') rung.length = 0
          if (e.type === 'chimeHit' && !e.again) rung.push(e.kind)
        }
        w.events = []
      })
    expect(rung).toEqual([2, 0, 1])
    const stuck = solve(room(true), { exitOnly: true, moves: 'basic', budget: 3000 })
    expect(stuck.won).toBe(false)
    expect(stuck.expanded).toBeLessThan(3000)
  }, 60000)

  it('çözücünün anahtarı: ilerleme ve açık kapı ayrı durumlar', () => {
    const w = new World(level())
    const at = () => key(snapshot(w), w).split('|t')[1]
    expect(at()).toBe('0')
    touch(w, 2)
    expect(at()).toBe('1')
    for (const i of [0, 1]) touch(w, i)
    expect(at()).toBe('*')
  })
})
