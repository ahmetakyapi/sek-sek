import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { mirrorLevel } from '../game/mirror'
import { World, restore, snapshot } from '../game/sim'
import { BOWLING, SEK, TENIS, TOP, TURLER, hedefAt, score, sekOrder, sporProblem, tableEnd, tasAt } from '../game/spor'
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
    ['alçak pota yerden atılır', {}],
    ['yüksek pota zıplayarak atılır', { up: 6 }],
  ])('çözücü kapıya varır: %s', (_, court) => {
    expect(solve({ ...LEVELS[0], map: COURT(court), wind: 0 }, { exitOnly: true, budget: 300 }).won).toBe(true)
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

/** 24 sütunluk saha: tabela üstte, oyun satırı `row`, zemin `floor`; `up`: oyun satırının üç ve bir üstü; kapı 20. sütunda tepeye dek */
const FIELD = (board: string, row: string, o: { up?: [string, string]; floor?: string } = {}) => {
  const pad = (r: string) => r.padEnd(20).slice(0, 20) + 'Ð   '
  const g = '#'.repeat(24)
  return [...Array.from({ length: 9 }, () => pad('')), pad('   ' + board), pad(o.up?.[0] ?? ''), pad(''), pad(o.up?.[1] ?? ''), row.padEnd(20) + 'Ð  E', o.floor ?? g, g, g]
}
const KEEPER: [string, string] = ['            :', '            ķ']
const GAMES = {
  bowling: FIELD('ÆÆÆ', 'P   æ       : ł ł ł', { up: KEEPER }),
  hokey: FIELD('ĦĦĦ', 'P    ħ      :    Ł', { up: KEEPER }),
  tenis: FIELD('ŦŦŦ', 'P                 ŧ'),
  sek: FIELD('ŒŒŒ', 'P', { floor: '####œœ#œ#œ#œ#œ#œœ#######' }),
}
const dash = (w: World, inp: Partial<Input> = {}) => w.step(1 / 120, { ...emptyInput(), dashPressed: true, ...inp })
/** engelin ortasının zemindeki yerinden en az `up` px yukarıda olduğu ana dek bekler */
const waitKeeper = (w: World, up: number) => {
  for (let i = 0; i < 900 && hedefAt(court(w).engeller[0], w.clock)[1] > 13.5 * T - up; i++) step(w, 1 / 120)
}

describe('bowling', () => {
  const roll = (w: World) => {
    Object.assign(w.player, { x: 5 * T, facing: 1 })
    Object.assign(ball(w), { s: 1, by: 0 })
    dash(w)
  }

  it('top yerde yuvarlanır, lobutları bir atışta sırayla devirir; inik takozdan geri seker', () => {
    const w = mk(GAMES.bowling)
    waitKeeper(w, 40)
    roll(w)
    step(w, 0.5)
    expect(ball(w).y).toBeCloseTo(14 * T - TURLER.bowling.r, 0)
    step(w, 1.5)
    expect(court(w).done).toBe(true)
    const v = mk(GAMES.bowling)
    v.clock = court(v).engeller[0].a0 = 0
    Object.assign(court(v).engeller[0], { my: 13.5 * T, amp: 0 })
    roll(v)
    step(v, 0.7)
    expect([score(court(v)), ball(v).vx < 0]).toEqual([0, true])
  })

  it('devrilen lobutlar atışlar arasında ve ölünce birikir', () => {
    const w = mk(FIELD('ÆÆÆ', 'P   æ   łłłłłł łłł'))
    roll(w)
    step(w, TURLER.bowling.life + TOP.back + 0.2)
    const first = score(court(w))
    expect(first).toBeGreaterThan(2)
    expect(first).toBeLessThan(9)
    w.kill()
    step(w, 1.5)
    expect(score(court(w))).toBe(first)
    for (let i = 0; i < 3 && !court(w).done; i++) {
      roll(w)
      step(w, TURLER.bowling.life + TOP.back + 0.2)
    }
    expect(court(w).done).toBe(true)
  })

  it('faul çizgisini geçen yolcunun elinden top yuvasına döner', () => {
    const w = mk(GAMES.bowling)
    step(w, 0.6, { right: true })
    expect(ball(w).s).toBe(1)
    step(w, (BOWLING.line * T) / 100 + 0.4, { right: true })
    expect(w.events.some((e) => e.type === 'ballFoul')).toBe(true)
    expect(ball(w).s).not.toBe(1)
  })
})

describe('hokey', () => {
  /** pakın solundan dash; `up` yukarı çapraz */
  const shot = (w: World, up = false) => {
    Object.assign(w.player, { x: 4 * T, facing: 1 })
    step(w, 0.05)
    dash(w, { right: true, up })
    step(w, 1.6)
  }

  it('dash paka vurur, kaleci yukarıdayken gol olur, aşağıdayken seker ve pak yerine döner', () => {
    const w = mk(GAMES.hokey)
    waitKeeper(w, 40)
    shot(w)
    expect(court(w).done).toBe(true)
    const v = mk(GAMES.hokey)
    Object.assign(court(v).engeller[0], { my: 13.5 * T, amp: 0 })
    shot(v)
    expect(court(v).done).toBe(false)
    step(v, 3)
    expect([ball(v).s, ball(v).x]).toEqual([0, ball(v).hx])
  })

  it('yürüyen yolcu pakı oynatmaz; yukarı çapraz dash pakı yerdeki kalecinin üstünden aşırır', () => {
    const w = mk(GAMES.hokey)
    step(w, 1.2, { right: true })
    expect(ball(w).s).toBe(0)
    const map = FIELD('ĦĦĦ', 'P    ħ    |ķ  |  Ł')
    const flat = mk(map)
    shot(flat)
    expect(court(flat).done).toBe(false)
    const lift = mk(map)
    shot(lift, true)
    expect(court(lift).done).toBe(true)
  })

  it('kalenin arkasından giren pak gol sayılmaz', () => {
    const w = mk(GAMES.hokey)
    const [x, y] = [court(w).hedefler[0].mx, 14 * T - 4]
    Object.assign(ball(w), { s: 2, x: x + 20, y, vx: -200, vy: 0 })
    step(w, 0.3)
    expect([court(w).done, ball(w).x > x]).toEqual([false, true])
  })
})

describe('masa tenisi', () => {
  /** halkanın üstünde bekler, top `front` px kalınca vurur; sayı değişti mi */
  const rally = (w: World, front: number) => {
    const r = court(w).robot!
    const before = score(court(w))
    Object.assign(w.player, { x: tableEnd(r) + r.dir * TENIS.stand - 6, facing: -r.dir })
    // yarıda kalan top değil, yeni servis
    for (const cycle = Math.floor(w.clock / TENIS.period); Math.floor(w.clock / TENIS.period) === cycle; ) step(w, 1 / 120)
    for (let i = 0; i < 700; i++) {
      step(w, 1 / 120)
      const b = ball(w)
      if (b.s !== 2 || b.in || (w.player.x + 6 - b.x) * r.dir > front) continue
      dash(w)
      break
    }
    step(w, 0.2)
    return score(court(w)) > before
  }

  it('doğru anda dash karşılar ve dash harcanmaz; üç karşılık kapıyı açar', () => {
    const w = mk(GAMES.tenis)
    for (let i = 0; i < 3; i++) {
      expect(rally(w, 18), `${i + 1}. servis`).toBe(true)
      // karşılayan basış dash atmaz: yerinden oynamaz
      expect(w.player.x).toBeCloseTo(tableEnd(court(w).robot!) - TENIS.stand - 6, 0)
    }
    expect(w.isSolid(20, 5)).toBe(false)
  })

  it('kaçan top sayıyı düşürmez, öldürmez; erken basış karşılamaz', () => {
    const w = mk(GAMES.tenis)
    expect(rally(w, 18)).toBe(true)
    step(w, TENIS.period * 2)
    expect([score(court(w)), w.deaths]).toEqual([1, 0])
    expect(rally(w, 100)).toBe(false)
  })

  it('vuruş penceresi her hızda 0,2 saniyeden uzun', () => {
    const w = mk(GAMES.tenis)
    for (let i = 0; i < 3; i++) {
      const r = court(w).robot!
      Object.assign(w.player, { x: tableEnd(r) + r.dir * TENIS.stand - 6 })
      let open = 0
      const cycle = Math.floor(w.clock / TENIS.period) + 1
      while (Math.floor(w.clock / TENIS.period) <= cycle) {
        step(w, 1 / 120)
        const s = snapshot(w)
        dash(w, { left: true })
        if (score(court(w)) > i) open++
        restore(w, s)
      }
      expect(open / 120, `${i}. hız`).toBeGreaterThan(0.2)
      rally(w, 18)
    }
  })
})

describe('sek sek', () => {
  /** yolcuyu `i`. karenin (haritadaki soldan sırası) üstüne indirir */
  const land = (w: World, i: number) => {
    const q = court(w).sek!.kareler[i]
    Object.assign(w.player, { x: ((q.x0 + q.x1 + 1) / 2) * T - 6, y: 14 * T - 15, vx: 0, vy: 0, grounded: false })
    step(w, 0.1)
  }
  const round = (w: World) => sekOrder(court(w).sek!, score(court(w)))

  it('kareler sırayla basılır, taşlı kare atlanır, turlar gidip gelir ve üçüncüsü kapıyı açar', () => {
    const w = mk(GAMES.sek)
    const k = court(w).sek!
    const stones = [0, 1, 2].map((r) => tasAt(k, r))
    expect(new Set(stones).size).toBe(3)
    for (let r = 0; r < 3; r++) {
      expect(round(w)).not.toContain(stones[r])
      for (const i of round(w)) land(w, i)
      expect(score(court(w))).toBe(r + 1)
    }
    expect(w.isSolid(20, 5)).toBe(false)
  })

  it.each([
    ['taşlı kare', (w: World) => land(w, tasAt(court(w).sek!, 1))],
    ['sırası gelmemiş kare', (w: World) => land(w, 0)],
    ['çizginin dışı', (w: World) => step(w, 0.2, { right: true })],
    ['tek ayakta uzun durmak', (w: World) => step(w, SEK.balance + 0.1)],
  ])('turu başa döndürür, biten turu silmez: %s', (_, foul) => {
    const w = mk(GAMES.sek)
    court(w).hedefler[2].hit = true
    const [a, b] = round(w)
    land(w, a)
    land(w, b)
    expect(court(w).sek!.step).toBe(2)
    foul(w)
    expect([court(w).sek!.step, score(court(w)), w.deaths]).toEqual([0, 1, 0])
  })

  it('havadaki kare tek yönlü tahta, yerdeki taştır', () => {
    const w = mk(FIELD('ŒŒŒ', 'P', { up: ['', '      œœ œ œ œ œœ'] }))
    expect(w.isSolid(6, 12)).toBe(false)
    expect(mk(GAMES.sek).isSolid(4, 14)).toBe(true)
  })
})

describe('dört sporun ortak kuralları', () => {
  const games = Object.entries(GAMES)
  const swap = (map: string[], re: RegExp, to = ' ') => map.map((r) => r.replace(re, to))

  it.each(games)('çözücü %s sınavını geçer, aynasını da', (_, map) => {
    const l = { ...LEVELS[0], map, wind: 0 }
    expect(sporProblem(map)).toBeNull()
    for (const x of [l, mirrorLevel(l)]) expect(solve(x, { exitOnly: true, budget: 200 }).won).toBe(true)
  })

  it('kapı sınavsız geçilmez', () => {
    // dar oda: çözücü bütün durumları gezer
    const map = GAMES.bowling.map((r) => r.slice(14)).map((r, y) => (y === 13 ? 'P ł   Ð  E' : r.replace(/[^#Ð]/g, y === 9 ? 'Æ' : ' ')))
    expect(solve({ ...LEVELS[0], map, wind: 0 }, { exitOnly: true, budget: 300 }).won).toBe(false)
  })

  it.each(games)('%s: anlık görüntü sınavın her hâlini taşır, ayna aynı işler', (id, map) => {
    const play = (i: number): Partial<Input> => ({ right: i % 230 < 120, left: i % 230 >= 190, jump: i % 90 >= 60, jumpPressed: i % 90 === 60, dashPressed: i % 45 === 20 })
    const a = mk(map)
    const b = new World(mirrorLevel({ ...LEVELS[0], map, wind: 0 }))
    const W = a.cols * T
    let mid = null as ReturnType<typeof snapshot> | null
    let used = false
    for (let i = 0; i < 1200; i++) {
      if (i === 400) mid = snapshot(a)
      const k = play(i)
      a.step(1 / 120, { ...emptyInput(), ...k })
      b.step(1 / 120, { ...emptyInput(), ...k, left: !!k.right, right: !!k.left })
      used ||= !!ball(a)?.s || (court(a).sek?.step ?? 0) > 0
      if (i % 20) continue
      if (ball(a)) expect(ball(b).x, `${id} adım ${i}`).toBeCloseTo(W - ball(a).x, 3)
      expect([court(b).sek?.step, score(court(b))], `${id} adım ${i}`).toEqual([court(a).sek?.step, score(court(a))])
    }
    expect(used, 'oyun sınava değmeli').toBe(true)
    const end = JSON.stringify(snapshot(a))
    restore(a, mid!)
    for (let i = 400; i < 1200; i++) a.step(1 / 120, { ...emptyInput(), ...play(i) })
    expect(JSON.stringify(snapshot(a))).toBe(end)
  })

  it.each([
    ['bowling', /ł/g, /lobut/],
    ['hokey', /ħ/g, /pak/],
    ['tenis', /ŧ/g, /robot/],
    ['sek', /œ#œ#œ/g, /beş kare|en az iki kare/],
    ['bowling', /:/g, /ray sonu/],
    ['hokey', /Ħ/g, /tabelası yok/],
    ['sek', /Ð/g, /kapısı yok/],
  ] as const)('yazım hatası yakalanır: %s', (id, re, msg) => {
    expect(sporProblem(swap(GAMES[id], re, re.source.startsWith('œ') ? '#####' : ' '))).toMatch(msg)
  })

  it('co-op: eş de paka vurur ve sek sek oynar', () => {
    const w = mk(GAMES.hokey)
    w.enableCoop()
    w.player.x = 1 * T
    Object.assign(w.partner!, { x: 4 * T, y: 14 * T - 14 })
    const go = (inp: Partial<Input> = {}) => {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, { ...emptyInput(), ...inp })
    }
    for (let i = 0; i < 5; i++) go()
    go({ dashPressed: true, right: true })
    for (let i = 0; i < 10; i++) go({ right: true })
    expect([ball(w).s, ball(w).vx > 0]).toEqual([2, true])
    const v = mk(GAMES.sek)
    v.enableCoop()
    Object.assign(v.partner!, { x: 5 * T - 6, y: 14 * T - 14 })
    for (let i = 0; i < 10; i++) {
      v.step(1 / 120, emptyInput())
      v.stepPartner(1 / 120, emptyInput())
    }
    expect([court(v).sek!.step, court(v).sek!.by]).toEqual([1, 1])
  })
})
