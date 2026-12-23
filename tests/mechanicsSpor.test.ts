import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { mirrorLevel } from '../game/mirror'
import { World, restore, snapshot } from '../game/sim'
import { TOP, TURLER, hedefAt, sporProblem } from '../game/spor'
import { emptyInput, type Input } from '../game/types'
import { solve } from '../scripts/solver'
import { mk, step } from './yardim/dunya'

const T = 16
/** zemin 14. satır; pota zeminin `up` satır üstünde, 12. sütunda; kapı 20. sütunda tepeye dek */
const COURT = (o: { up?: number; hoop?: string; ball?: string; more?: [number, number, string][] } = {}) => {
  const m = Array.from({ length: 17 }, (_, y) => Array<string>(26).fill(y >= 14 ? '#' : ' '))
  const put = (x: number, y: number, s: string) => [...s].forEach((c, i) => (m[y][x + i] = c))
  put(2, 13, 'P')
  put(4, 13, o.ball ?? 'å')
  put(6, 5, 'ÅÅÅ')
  put(12, 14 - (o.up ?? 3), o.hoop ?? 'ã')
  for (let y = 0; y < 14; y++) put(20, y, 'Ð')
  put(23, 13, 'E')
  for (const [x, y, s] of o.more ?? []) put(x, y, s)
  return m.map((r) => r.join(''))
}
const ball = (w: World) => w.spor!.toplar[0]
const court = (w: World) => w.spor!.sinavlar[0]
/** topu eline verir, potadan `d` karo öteye koyar ve atar (`lift` sn zıplayarak) */
function shoot(w: World, d: number, lift = 0) {
  Object.assign(w.player, { x: (12.5 - d) * T - 6, facing: 1 })
  Object.assign(ball(w), { s: 1, by: 0 })
  step(w, 0.05)
  if (lift) step(w, lift, { jump: true }, true)
  w.step(1 / 120, { ...emptyInput(), dashPressed: true })
}

describe('basket topu', () => {
  it('değen eline alır; dash tuşu dash atmaz, baktığı yöne kavisle atar', () => {
    const w = mk(COURT())
    step(w, 0.5, { right: true })
    expect(ball(w).s).toBe(1)
    w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
    expect(w.player.dashTime).toBe(0)
    expect([ball(w).s, ball(w).vx > 0, ball(w).vy < 0]).toEqual([2, true, true])
    const v = mk(COURT())
    step(v, 0.5, { right: true })
    step(v, 0.1, { left: true })
    v.step(1 / 120, { ...emptyInput(), dashPressed: true })
    expect(ball(v).vx).toBeLessThan(0)
  })

  it('zıplamanın tepesinden daha uzağa ve yükseğe gider', () => {
    const reach = (lift: number) => {
      const w = mk(COURT({ hoop: ' ', more: [[15, 3, 'ã']] }))
      shoot(w, 12, lift)
      const x = ball(w).x
      let top = 1e9
      while (ball(w).s === 2 && ball(w).vy < 250) {
        step(w, 1 / 120)
        top = Math.min(top, ball(w).y)
      }
      return [ball(w).x - x, 14 * T - top]
    }
    const [near, low] = reach(0)
    const [far, high] = reach(0.3)
    expect(far).toBeGreaterThan(near * 1.3)
    expect(high).toBeGreaterThan(low + 2 * T)
  })

  it('kaçan top seker ve yerine döner; suya düşen hemen döner, ölünce yerindedir', () => {
    const w = mk(COURT())
    shoot(w, 9)
    w.player.x = 1 * T
    step(w, TURLER.basket.life + TOP.back + 0.1)
    expect([ball(w).s, ball(w).x, court(w).done]).toEqual([0, ball(w).hx, false])
    const m = COURT({ more: [[8, 14, 'WWW']] })
    const v = mk(m)
    shoot(v, 9)
    v.player.x = 1 * T
    Object.assign(ball(v), { x: 9.5 * T, y: 13.5 * T, vx: 0, vy: 100 })
    step(v, 0.2)
    expect(ball(v).s).toBe(3)
    const u = mk(COURT())
    step(u, 0.5, { right: true })
    expect(ball(u).s).toBe(1)
    u.kill()
    step(u, 1)
    expect(ball(u).s).toBe(0)
  })
})

describe('pota ve skor tabelası', () => {
  it('yerden 3 satır yükseğe 5 sütundan girer, bütün potalar atılınca kapı kalıcı açılır', () => {
    const w = mk(COURT())
    expect(w.isSolid(20, 5)).toBe(true)
    shoot(w, 5)
    step(w, 2)
    expect(court(w).done).toBe(true)
    expect(w.isSolid(20, 5)).toBe(false)
    w.kill()
    step(w, 2)
    expect(w.isSolid(20, 5)).toBe(false)
  })

  it('iki potadan biri atılınca kapı açılmaz, atılan sayı ölünce de kalır', () => {
    const w = mk(COURT({ more: [[17, 8, 'ã']] }))
    shoot(w, 5)
    step(w, 2)
    expect(court(w).hedefler.map((h) => h.hit)).toEqual([true, false])
    expect(w.isSolid(20, 5)).toBe(true)
    w.kill()
    step(w, 2)
    expect(court(w).hedefler.map((h) => h.hit)).toEqual([true, false])
  })

  it('alttan geçen top sayılmaz; çemberin ucu sektirir', () => {
    const w = mk(COURT())
    const [hx, hy] = hedefAt(court(w).hedefler[0], 0)
    Object.assign(ball(w), { s: 2, x: hx, y: hy + 20, vx: 0, vy: -150 })
    step(w, 0.2)
    expect(court(w).done).toBe(false)
    const v = mk(COURT())
    Object.assign(ball(v), { s: 2, x: hx - 14, y: hy - 12, vx: 0, vy: 80 })
    step(v, 0.25)
    expect(ball(v).x).toBeLessThan(hx - 14)
  })

  it('raylı pota iki ray sonu arasında gidip gelir', () => {
    const w = mk(COURT({ hoop: '|  Ã  |' }))
    const h = court(w).hedefler[0]
    const xs = Array.from({ length: 60 }, (_, i) => hedefAt(h, i / 10)[0])
    expect(Math.min(...xs)).toBeCloseTo(13.5 * T, 0)
    expect(Math.max(...xs)).toBeCloseTo(17.5 * T, 0)
  })

  it('tabelasız top, kapısız tabela yazım hatasıdır', () => {
    expect(sporProblem(COURT())).toBeNull()
    expect(sporProblem(COURT().map((r) => r.replaceAll('Å', ' ')))).toMatch(/tabelası yok/)
    expect(sporProblem(COURT().map((r) => r.replaceAll('Ð', ' ')))).toMatch(/kapısı yok/)
    expect(sporProblem(COURT({ ball: ' ' }))).toMatch(/bir top/)
  })

  it.each([
    ['alçak pota yerden atılır', {}, true],
    ['yüksek pota zıplayarak atılır', { up: 6 }, true],
    ['topsuz geçilemez', { ball: ' ' }, false],
  ])('çözücü kapıya varır: %s', (_, court, won) => {
    expect(solve({ ...LEVELS[0], map: COURT(court), wind: 0 }, { exitOnly: true, budget: 3000 }).won).toBe(won)
  })
})

describe('spor sınavının ortak kuralları', () => {
  const play = (i: number): Partial<Input> => ({ right: i % 200 < 110, left: i % 200 >= 150, jump: i % 110 >= 60 && i % 110 < 100, jumpPressed: i % 110 === 60, dashPressed: i % 170 === 140 })

  it('anlık görüntü havadaki topu ve skoru taşır', () => {
    const w = mk(COURT({ hoop: '|  Ã  |' }))
    const run = (from: number) => {
      for (let i = from; i < 700; i++) w.step(1 / 120, { ...emptyInput(), ...play(i) })
      return JSON.stringify(snapshot(w))
    }
    for (let i = 0; i < 150; i++) w.step(1 / 120, { ...emptyInput(), ...play(i) })
    expect(ball(w).s).toBe(2)
    const s = snapshot(w)
    const first = run(150)
    restore(w, s)
    expect(run(150)).toBe(first)
  })

  it('aynalı haritada top aynı kavisi tersinden çizer', () => {
    const map = COURT({ hoop: '|  Ã  |' })
    const a = mk(map)
    const b = new World(mirrorLevel({ ...LEVELS[0], map, wind: 0 }))
    for (let i = 0; i < 600; i++) {
      const k = play(i)
      a.step(1 / 120, { ...emptyInput(), ...k })
      b.step(1 / 120, { ...emptyInput(), ...k, left: !!k.right, right: !!k.left })
      if (i % 20 === 0) expect(ball(b).x, `adım ${i}`).toBeCloseTo(a.cols * T - ball(a).x, 4)
    }
  })

  it('co-op: eş de topu alır ve atar', () => {
    const w = mk(COURT())
    w.enableCoop()
    Object.assign(w.player, { x: 1 * T })
    Object.assign(w.partner!, { x: 4 * T, y: 14 * T - 14 })
    const go = (inp: Partial<Input>) => {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, { ...emptyInput(), ...inp })
    }
    go({})
    go({})
    expect([ball(w).s, ball(w).by]).toEqual([1, 1])
    go({ dashPressed: true })
    go({})
    expect([ball(w).s, w.partner!.dashTime]).toEqual([2, 0])
  })
})
