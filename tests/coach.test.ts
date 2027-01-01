import { describe, expect, it } from 'vitest'
import { Coach } from '../game/coach'
import { emptyInput } from '../game/types'
import { isTipId, nextTip } from '../game/tips'
import { ALL_LEVELS } from '../game/levels'
import { BOSS } from '../game/boss'
import { BREATH, CRUMBLE, EMPTY, GUARD_A, RHYTHM, World } from '../game/sim'

const T = 16
const stokholm = ALL_LEVELS.find((l) => l.id === 'stokholm')!
const world = () => {
  const w = new World(stokholm)
  w.started = true
  return w
}
/** oyuncunun ortasını verilen karoya koyar */
const put = (w: World, x: number, y: number) => {
  w.player.x = x * T
  w.player.y = y * T
}
/** çiftin istenen hâline (kapalı/açık) dek saati kaydırır */
const until = (w: World, x: number, y: number, shut: boolean) => {
  for (let i = 0; i < 40 && w.breathShut(x, y) !== shut; i++) w.clock += BREATH.half / 10
  expect(w.breathShut(x, y)).toBe(shut)
}
const none = new Set<string>()

/** haritada ilk/ son `û…Û` çifti: tırmanılan baca ya da üstü kapalı perde */
const pairs = (() => {
  const out: Array<{ x: number; y: number; roof: boolean }> = []
  stokholm.map.forEach((row, y) => {
    for (const m of row.matchAll(/û   Û/g)) {
      const above = stokholm.map[y - 1]
      if (above && /[ûÛ]/.test(above.slice(m.index, m.index + 5))) continue
      out.push({ x: m.index, y, roof: above?.[m.index + 2] === '#' })
    }
  })
  return out.sort((a, b) => a.x - b.x)
})()

describe('tuş işareti (game/coach.ts)', () => {
  it('nefes bacasında kapanınca "üst üste zıpla", açıkken kalan süreyle "bekle" der; dört sekişte öğrenilir', () => {
    const s = pairs.find((q) => !q.roof)!
    const w = world()
    const c = new Coach()
    put(w, s.x + 2, s.y + 3)
    until(w, s.x, s.y, true)
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'shaft', act: 'mash' })
    until(w, s.x, s.y, false)
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'shaft', act: 'wait' })
    w.player.hop += 4
    c.step(w, 0.1, none)
    expect(c.learned).toBe('shaft')
    expect(c.step(w, 0.1, new Set(['do:shaft']))).toBeNull()
  })

  it('Bern: altı boş bacaya açıkken gir der, duran saatte bekletmez, tırmanılmış bacaya geri çağırmaz (elle oynandı)', () => {
    const bern = ALL_LEVELS.find((l) => l.id === 'bern')!
    const w = new World(bern)
    w.started = true
    // Münster'in iki bacası: ilki dipten, ikincisi havada asılı
    const tops = bern.map.flatMap((row, y) => [...row.matchAll(/û   Û/g)].filter((m) => bern.map[y - 1]?.[m.index] !== 'û').map((m) => ({ x: m.index, y }))).sort((a, b) => a.x - b.x)
    const [low, hung] = tops
    const at = (x: number, y: number) => {
      put(w, x, y)
      return new Coach().step(w, 0.1, none)
    }
    let foot = hung.y
    while (bern.map[foot + 1][hung.x] === 'û') foot++
    until(w, hung.x, hung.y, false)
    expect(at(hung.x - 3, foot + 1)).toMatchObject({ act: 'go', dir: 1, text: 'Şimdi İçine Gir' })
    until(w, hung.x, hung.y, true)
    expect(at(hung.x - 3, foot + 1)).toMatchObject({ act: 'mash', text: 'Yerinde Zıpla, Zaman Aksın' })
    // ilk bacanın tepesini aşan yolcu
    expect(at(low.x + 5, low.y - 1)?.dir).not.toBe(-1)
  })

  it('bacada dipteyken "üst üste zıpla" der, kuyuya yukarıdan düşerken susar (San José, elle oynandı)', () => {
    const row = '  ##   ##' + ' '.repeat(40)
    const w = new World({ ...ALL_LEVELS[0], wind: 0, map: ['  P' + ' '.repeat(46), ...Array.from({ length: 20 }, () => row), '#'.repeat(49), '#'.repeat(49)] })
    w.started = true
    const at = (y: number, vy: number, grounded: boolean) => {
      put(w, 5, y)
      Object.assign(w.player, { vy, grounded, wallDir: 0 })
      return new Coach().step(w, 0.1, none)
    }
    expect(at(19, 0, true)).toMatchObject({ id: 'chimney', act: 'mash' })
    expect(at(10, 280, false)).toBeNull()
    // çatlak taşın üstündeki de aşağı inecektir (Siem Reap)
    w.set(5, 20, CRUMBLE)
    expect(at(19, 0, true)).toBeNull()
    w.set(5, 20, EMPTY)
    // dibinde ışınlanma kapısı olan kuyunun yolu kapıdır (Toronto)
    w.portals.push({ x: 4 * 16, y: 19 * 16, w: 16, h: 16, to: -1, pair: 3 })
    expect(at(19, 0, true)).toBeNull()
    // duvarın ardındaki kapı sayılmaz
    w.portals[0].x = 2 * 16
    expect(at(19, 0, true)).toMatchObject({ id: 'chimney' })
    w.portals.length = 0
    // the wall slide down is still the way down; from the floor the hint returns
    const c = new Coach()
    put(w, 5, 8)
    Object.assign(w.player, { vy: 60, grounded: false, wallDir: 1 })
    expect(c.step(w, 0.1, none)).toBeNull()
    put(w, 5, 19)
    Object.assign(w.player, { vy: 0, grounded: true, wallDir: 0 })
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'chimney' })
  })

  it('bacadan iki uzun sekişle yukarı çıkan da öğrenmiştir, dipten geri çıkan öğrenmemiştir (Hong Kong, elle oynandı)', () => {
    const w = new World({ ...ALL_LEVELS[0], wind: 0, map: ['  P' + ' '.repeat(46), ...Array.from({ length: 4 }, () => ' '.repeat(49)), ...Array.from({ length: 16 }, () => '  ##   ##' + ' '.repeat(40)), '#'.repeat(49), '#'.repeat(49)] })
    w.started = true
    const climb = (to: number, hops: number) => {
      const c = new Coach()
      put(w, 5, 18)
      Object.assign(w.player, { vy: 0, grounded: true, wallDir: 0 })
      expect(c.step(w, 0.1, none)).toMatchObject({ id: 'chimney' })
      w.player.hop += hops
      put(w, to === 18 ? 20 : 5, to)
      w.player.grounded = false
      c.step(w, 0.1, none)
      return c.learned
    }
    expect(climb(2, 2)).toBe('chimney')
    expect(climb(2, 1)).toBeNull()
    expect(climb(18, 2)).toBeNull()
    // nefes bacasından çıkan nefes bacasını öğrenir
    const s = pairs.find((q) => !q.roof)!
    const b = world()
    const c = new Coach()
    put(b, s.x + 2, s.y + 5)
    c.step(b, 0.1, none)
    b.player.hop += 3
    put(b, s.x + 8, s.y - 3)
    c.step(b, 0.1, none)
    expect(c.learned).toBe('shaft')
  })

  it('nöbet taşından kapaklı kuyuya yukarıdan giren aşağı iner: kapağın üstünde "tırman" denmez (Quito, elle oynandı)', () => {
    const w = new World({ ...ALL_LEVELS[0], wind: 0, map: ['  P' + ' '.repeat(46), ...Array.from({ length: 20 }, () => '  ##   ##' + ' '.repeat(40)), '#'.repeat(49), '#'.repeat(49)] })
    w.started = true
    for (let x = 4; x <= 6; x++) w.set(x, 12, GUARD_A)
    const c = new Coach()
    const at = (y: number, vy: number, grounded: boolean) => {
      put(w, 5, y)
      Object.assign(w.player, { vy, grounded, wallDir: 0 })
      return c.step(w, 0.1, none)
    }
    put(w, 20, 0)
    w.player.grounded = true
    c.step(w, 0.1, none)
    expect(at(11, 0, true)).toBeNull()
    w.player.hop++
    expect(at(10, -100, false)).toBeNull()
    expect(at(19, 0, true)).toMatchObject({ id: 'chimney' })
    // aşağıdan giren için kapaklı baca tırmanıştır
    expect(at(11, 0, true)).toMatchObject({ id: 'chimney' })
  })

  it('üstü kapalı perdede tırman demez: kapalıyken bekle, açılınca geç; geçince öğrenilir', () => {
    const g = pairs.find((q) => q.roof)!
    const w = world()
    const c = new Coach()
    let floor = g.y
    while (/[ûÛ]/.test(stokholm.map[floor + 1][g.x])) floor++
    put(w, g.x - 2, floor)
    until(w, g.x, g.y, true)
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'gate', act: 'wait' })
    until(w, g.x, g.y, false)
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'gate', act: 'go', dir: 1 })
    put(w, g.x + 6, floor)
    c.step(w, 0.1, none)
    expect(c.learned).toBe('gate')
  })

  it('kıskaç perdesinde alçağa zıpla, yükseğe zıplama der', () => {
    const w = world()
    const c = new Coach()
    Object.assign(w, { boss: { state: 'attack', move: 'squeeze' } })
    const veil = (kind: string) => {
      w.projectiles.length = 0
      w.projectiles.push({ x: w.player.x - 40, y: 0, w: 8, h: 12, vx: 145, kind } as never)
    }
    veil('low')
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'curtain', act: 'jump' })
    veil('high')
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'curtain', act: 'stay' })
    w.projectiles[0].x = w.player.x + 200
    expect(c.step(w, 0.1, none)).toBeNull()
  })

  it('alçak perdede söze normal tepkiyle (0,15-0,35 sn) kısa basan sağ geçer', () => {
    for (const wait of [0.15, 0.25, 0.35]) {
      const w = world()
      const run = (patch = {}) => w.step(1 / 120, { ...emptyInput(), ...patch })
      for (let i = 0; i < 60; i++) run()
      const p = w.player
      const q = { x: p.x + 130, y: p.y + p.h - BOSS.curtainLow, w: BOSS.curtainW, h: BOSS.curtainLow, vx: -145, kind: 'low', life: 9 }
      w.projectiles.push({ vy: 0, ...q } as never)
      const c = new Coach()
      const fight = Object.create(w, { boss: { value: { state: 'attack', move: 'squeeze' } } }) as World
      let at = -1
      for (let i = 0; i < 240; i++) {
        if (at < 0 && i % 12 === 0 && c.step(fight, 0.1, none)) at = i + Math.round(wait * 120)
        run(at >= 0 && i >= at && i < at + 12 ? { jump: true, jumpPressed: i === at } : {})
        expect(p.dead, `tepki ${wait} sn`).toBe(false)
      }
      expect(at).toBeGreaterThan(0)
      expect(w.projectiles.some((q) => q.kind === 'low' && q.x > p.x)).toBe(false)
    }
  })

  it('halat: yukarı tuşu zıplama ise basılı tut der, tutununca yeni basış önermez', () => {
    const w = world()
    const c = new Coach()
    w.player.hang = 1
    expect(c.step(w, 0.1, none, true)).toBeNull()
    expect(c.step(w, 0.1, none, false)).toMatchObject({ id: 'rope', act: 'climb' })
  })

  it('kart uzaktan değil, yolcu yaklaşınca çıkar (Stokholm doğuşunda nefes kartı harcanmaz)', () => {
    const w = world()
    const view = { x: 0, y: 0, w: w.cols * T, h: w.rows * T }
    expect(nextTip(w, view, none)?.id).not.toBe('breath')
    const s = pairs.find((q) => !q.roof)!
    put(w, s.x - 4, s.y + 8)
    expect(nextTip(w, view, none)?.id).toBe('breath')
  })

  it('sarkaçta düşmek "bıraktı" sayılmaz', () => {
    const w = world()
    const c = new Coach()
    w.player.hang = 4
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'swing' })
    w.player.dead = true
    c.step(w, 0.1, none)
    w.player.dead = false
    w.player.hang = 0
    c.step(w, 0.1, none)
    expect(c.learned).toBeNull()
  })

  it('halat yakınken halka etiketi onun ucunu örtmez (Varanasi, elle oynandı)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'varanasi')!)
    const k = w.crystals.find((q) => w.swings.some((s) => Math.abs(s.x - q.x) < 5 * 16))!
    Object.assign(w, { started: true })
    Object.assign(w.player, { x: k.x - 16, y: k.y, grounded: false })
    expect(new Coach().step(w, 0.1, none)?.id).not.toBe('ring')
    w.swings.length = 0
    expect(new Coach().step(w, 0.1, none)?.id).toBe('ring')
  })

  it('halka arkada kaldıysa etiketi çıkmaz (Shanghai, elle oynandı)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'sanghay')!)
    w.swings.length = 0
    const k = w.crystals[0]
    Object.assign(w, { started: true })
    Object.assign(w.player, { x: k.x + 40, y: k.y, grounded: false, facing: 1 })
    expect(new Coach().step(w, 0.1, none)?.id).not.toBe('ring')
    w.player.facing = -1
    expect(new Coach().step(w, 0.1, none)?.id).toBe('ring')
  })

  it('namludaki yolcuya zıpla denmez: basış topu ateşler', () => {
    const w = world()
    Object.assign(w.player, { wing: true, grounded: false })
    expect(new Coach().step(w, 0.1, none)).toMatchObject({ id: 'wing' })
    w.player.ride = 2
    expect(new Coach().step(w, 0.1, none)).toBeNull()
  })

  it('öğrenilen işaret kayda girer', () => {
    expect(isTipId('do:shaft')).toBe(true)
    expect(isTipId('do:yok')).toBe(false)
  })

  it('Cenevre: alçak duvarın üstündeki sahanlığa çıkan yolcuyu bacaya geri çağırmaz (elle oynandı)', () => {
    const lv = ALL_LEVELS.find((l) => l.id === 'cenevre')!
    const y = lv.map.findIndex((r) => /û   Û#/.test(r))
    const x = lv.map[y].search(/û   Û#/)
    expect(lv.map[y - 1][x]).toBe('û')
    const w = new World(lv)
    w.started = true
    for (const shut of [false, true]) {
      until(w, x, y, shut)
      put(w, x + 6, y - 1)
      expect(new Coach().step(w, 0.1, none)).toBeNull()
    }
  })

  it('Bern: saatli kapıda bekletmez, "yerinde zıpla" der; açılınca "geç" der, iki kapıda öğrenilir (oyuncu kapının nasıl açıldığını anlamadı)', () => {
    const bern = ALL_LEVELS.find((l) => l.id === 'bern')!
    const w = new World(bern)
    w.started = true
    const y = bern.map.findIndex((row) => row.includes('P ? n s'))
    const [a, b] = [bern.map[y].indexOf('{{'), bern.map[y].indexOf('}}')]
    const c = new Coach()
    const at = (x: number, shut: boolean, gate: number) => {
      put(w, x, y)
      for (let i = 0; i < 40 && w.rhythmOn(w.raw(gate, y)) !== shut; i++) w.clock += RHYTHM.half / 10
      expect(w.rhythmOn(w.raw(gate, y))).toBe(shut)
      return c.step(w, 0.1, none)
    }
    expect(at(a - 2, true, a)).toMatchObject({ id: 'clock', act: 'mash' })
    expect(at(a - 2, false, a)).toMatchObject({ id: 'clock', act: 'go', dir: 1 })
    expect(at(b - 2, true, b)).toMatchObject({ id: 'clock', act: 'mash' })
    // kapıların içinden sütun sütun yürünür: ikincisi geçilince öğrenilir
    const d = new Coach()
    const learned: number[] = []
    for (let x = a - 2; x <= b + 3; x++) {
      put(w, x, y)
      d.step(w, 0.1, none)
      if (d.learned) learned.push(x)
    }
    expect(learned).toEqual([b + 2])
  })

  it('Chiang Mai: ateşi sönen yolcu ateşin yanına çağrılır; yanan fener varken ve yeniden alınca susar', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'chiangmai')!)
    w.started = true
    const fire = w.harika!.fires[0]
    put(w, Math.floor(fire.x / 16) + 6, Math.floor(fire.y / 16))
    const c = new Coach()
    expect(c.step(w, 0.1, none)?.id).not.toBe('flame')
    w.player.flame = 3
    c.step(w, 0.1, none)
    w.player.flame = 0
    expect(c.step(w, 0.1, none)).toMatchObject({ id: 'flame', act: 'go', dir: -1 })
    const lamp = w.platforms.find((q) => q.axis === 'l')!
    lamp.vs = 1
    expect(c.step(w, 0.1, none)?.id).not.toBe('flame')
    lamp.vs = 0
    w.player.flame = 3
    c.step(w, 0.1, none)
    w.player.flame = 0
    c.step(w, 0.1, none)
    w.player.flame = 7
    c.step(w, 0.1, none)
    expect(c.learned).toBe('flame')
  })
})
