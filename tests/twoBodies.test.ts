import { describe, expect, it } from 'vitest'
import { BOSS, BOSSES, bossZone, platePoints } from '../game/boss'
import { LEVELS } from '../game/levels'
import { World, type Player } from '../game/sim'
import { emptyInput, type Input } from '../game/types'
import { mk } from './helpers/world'

const T = 16
const DT = 1 / 120
type Who = 1 | 2
const body = (w: World, who: Who): Player => (who === 1 ? w.player : w.partner!)

/** İki oyunculu dünya; `kim`in adımında çıkan olaylar ayrı döner (Coop.tsx puanı adımına göre yazar) */
function coop(map: string[]) {
  const w = mk(map)
  w.enableCoop()
  w.started = true
  return w
}
function both(w: World, secs: number, a: Partial<Input> = {}, b: Partial<Input> = {}, each?: () => void) {
  const seen: Record<Who, string[]> = { 1: [], 2: [] }
  for (let i = 0; i < Math.round(secs * 120); i++) {
    w.step(DT, { ...emptyInput(), ...a })
    seen[1].push(...w.events.map((e) => e.type))
    w.events.length = 0
    w.stepPartner(DT, { ...emptyInput(), ...b })
    seen[2].push(...w.events.map((e) => e.type))
    w.events.length = 0
    each?.()
  }
  return seen
}
/** gövdenin ayağını (sütun, satır) karosunun altına koyar */
const put = (b: Player, tx: number, ty: number) => Object.assign(b, { x: tx * T + 2, y: (ty + 1) * T - b.h, vx: 0, vy: 0 })

const AIR = ' '.repeat(24)
const FLOOR = '#'.repeat(24)
/** `ch` nesnesi 14. sütunda, zeminin bir üstünde; oyuncular solda doğar */
const yard = (ch: string, below = FLOOR) => [AIR, AIR, AIR, AIR, ` P${' '.repeat(12)}${ch}`.padEnd(24), below, FLOOR]

/** her nesne: dokunan gövde kim olursa olsun aynı sonuç. `ready` dokunmadan önceki hazırlık, `ok` beklenen sonuç */
const THINGS: { ad: string; map: string[]; secs?: number; event?: string; ready?: (w: World, b: Player) => void; ok: (w: World, b: Player) => boolean }[] = [
  { ad: 'hatıra', map: yard('C'), event: 'collect', ok: (w) => w.pickups[0].taken },
  { ad: 'bayrak', map: yard('F'), event: 'checkpoint', ok: (w) => w.spawn.x > 10 * T },
  { ad: 'dash halkası', map: yard('*'), event: 'crystal', ready: (_, b) => Object.assign(b, { canDash: false, grounded: false, y: b.y - 6, dashCool: 0.2 }), ok: (w, b) => !w.crystals[0].active && b.canDash },
  { ad: 'nitro', map: yard('T'), event: 'nitro', ok: (w, b) => !w.nitros[0].active && b.nitro > 0 },
  { ad: 'anahtar', map: yard('K'), event: 'key', ok: (w) => w.hasKey },
  { ad: 'gizli pul', map: yard('$'), event: 'stamp', ok: (w) => w.stampTaken },
  { ad: 'nazar boncuğu', map: yard('!'), event: 'charm', ok: (w) => w.charmTaken },
  { ad: 'düğme plakası', map: yard('_'), ok: (w) => w.switchOn },
  { ad: 'kum saati', map: yard('ô'), ok: (w) => w.freeze > 0 },
  { ad: 'uçuş tüyü', map: yard('4'), ok: (_, b) => b.fly > 0 },
  { ad: 'kanat halkası', map: yard('9'), ready: (_, b) => Object.assign(b, { grounded: false, y: b.y - 8 }), secs: 0.02, ok: (_, b) => b.wing },
  { ad: 'hazine sandığı', map: yard('5'), ready: (w) => Object.assign(w, { hasKey: true }), ok: (w) => w.chestOpen },
  { ad: 'evren kapısı', map: yard('0'), ok: (w) => w.realm === 1 },
  { ad: 'balon', map: yard('B'), secs: 1.5, ready: (w, b) => Object.assign(b, { x: w.platforms[0].x + 4, y: w.platforms[0].y - b.h - 2 }), ok: (w) => w.platforms[0].y < w.platforms[0].max - 8 },
  { ad: 'yüzen ada', map: [AIR, AIR, AIR, ' P'.padEnd(24), '####      +++      #####', '####WWWWWWWWWWWWWWW#####', FLOOR], secs: 2, ready: (_, b) => put(b, 11, 3), ok: (w) => w.platforms[0].under! > 0 },
  { ad: 'çatlak taş', map: [AIR, AIR, ' P'.padEnd(24), '############XXX#########', AIR, AIR, FLOOR], secs: 1.2, ready: (_, b) => put(b, 13, 2), ok: (w, b) => b.y > 4 * T && !w.isSolid(13, 3) },
]

describe('iki gövdeyle her nesne', () => {
  for (const t of THINGS)
    for (const who of [1, 2] as const)
      it(`${t.ad}: ${who}. oyuncu`, () => {
        const w = coop(t.map)
        both(w, 0.3)
        const b = body(w, who)
        put(b, 14, 4)
        t.ready?.(w, b)
        const seen = both(w, t.secs ?? 0.1)
        expect(t.ok(w, b)).toBe(true)
        // toplayanın kendi adımında bildirilir: puan ona yazılır
        if (t.event) {
          expect(seen[who]).toContain(t.event)
          expect(seen[who === 1 ? 2 : 1]).not.toContain(t.event)
        }
      })

  it('dolum sayacı eş varken de bir kez akar', () => {
    const wait = (two: boolean) => {
      const w = two ? coop(yard('T')) : mk(yard('T'))
      w.started = true
      Object.assign(w.nitros[0], { active: false, timer: 1 })
      let n = 0
      for (; n < 600 && !w.nitros[0].active; n++) {
        w.step(DT, emptyInput())
        if (two) w.stepPartner(DT, emptyInput())
      }
      return n
    }
    expect(wait(true)).toBe(wait(false))
  })

  it('plaka iki gövdeden biri bastıkça basılıdır: ikincisi üstüne gelince yeniden dönmez', () => {
    const w = coop(yard('_'))
    both(w, 0.3)
    put(w.partner!, 14, 4)
    both(w, 0.2)
    put(w.player, 14, 4)
    both(w, 0.2)
    expect(w.switchOn).toBe(true)
    put(w.partner!, 2, 4)
    both(w, 0.2)
    expect(w.switchOn).toBe(true)
    // ikisi de inip biri yeniden basınca döner
    put(w.player, 4, 4)
    both(w, 0.2)
    put(w.player, 14, 4)
    both(w, 0.2)
    expect(w.switchOn).toBe(false)
  })
})

describe('taş kimsenin içinde katılaşmaz', () => {
  it('çatlak taş eş içindeyken geri gelmez, çıkınca gelir', () => {
    for (const who of [1, 2] as const) {
      const w = coop([AIR, AIR, ' P'.padEnd(24), '############XXX#########', '############   #########', FLOOR])
      both(w, 0.3)
      const b = body(w, who)
      put(b, 13, 2)
      both(w, 1)
      expect(w.isSolid(13, 3)).toBe(false)
      both(w, 5, {}, {}, () => put(b, 13, 3))
      expect(w.isSolid(13, 3), `${who}. oyuncu`).toBe(false)
      put(b, 2, 2)
      both(w, 0.2)
      expect(w.isSolid(13, 3)).toBe(true)
    }
  })

  it('renkli blok eşin içine katılaşmaz; eş çekilince basılı plaka döner', () => {
    for (const block of ['[', ']'])
      for (const who of [1, 2] as const) {
        const w = coop([AIR, AIR, AIR, AIR, ` P    _     ${block}`.padEnd(24), FLOOR])
        both(w, 0.3)
        // blok boş hâldeyken içine girilir
        if (w.isSolid(12, 4)) w.switchOn = !w.switchOn
        const was = w.switchOn
        const other = body(w, who === 1 ? 2 : 1)
        put(other, 12, 4)
        put(body(w, who), 6, 4)
        both(w, 0.3)
        expect(w.switchOn, `${block} ${who}`).toBe(was)
        put(other, 18, 4)
        both(w, 0.1)
        expect(w.switchOn, `${block} ${who}`).toBe(!was)
      }
  })
})

describe('1. oyuncu balondayken dünya sürer', () => {
  it('eş plakaya basar ve halka dolar', () => {
    const w = coop(yard('_*'))
    w.rescue = true
    both(w, 0.3)
    Object.assign(w.crystals[0], { active: false, timer: 0.3 })
    Object.assign(w.player, { dead: true, deadTimer: 5 })
    put(w.partner!, 14, 4)
    both(w, 0.5)
    expect(w.player.dead).toBe(true)
    expect(w.switchOn).toBe(true)
    expect(w.crystals[0].active).toBe(true)
  })

  it('eşin çevirdiği ayna yeni açısına oturur, yarıda donuk kalmaz', () => {
    const w = coop(yard('ñ'))
    w.rescue = true
    Object.assign(w.player, { dead: true, deadTimer: 5 })
    w.turnMirror(0)
    both(w, 0.5)
    expect(w.player.dead).toBe(true)
    expect(w.mirrors[0].turn).toBe(0)
  })
})

describe('tabela ve kişi', () => {
  it('eşin adımı 1. oyuncunun yanındaki tabelayı ve kişiyi silmez; eşin bulduğu da görünür', () => {
    const w = new World({ ...LEVELS[0], map: [AIR, AIR, ` P ?    n${' '.repeat(14)}`.slice(0, 24), FLOOR], wind: 0 })
    w.enableCoop()
    w.started = true
    both(w, 0.3)
    put(w.partner!, 20, 2)
    put(w.player, 3, 2)
    both(w, 0.05)
    expect(w.nearSign).toBe(0)
    put(w.player, 8, 2)
    both(w, 0.05)
    expect([w.nearSign, w.nearNpc]).toEqual([-1, 0])
    put(w.player, 20, 2)
    put(w.partner!, 3, 2)
    both(w, 0.05)
    expect([w.nearSign, w.nearNpc]).toEqual([0, -1])
    put(w.partner!, 20, 2)
    both(w, 0.05)
    expect([w.nearSign, w.nearNpc]).toEqual([-1, -1])
  })
})

describe('tabela ile kişi yan yana', () => {
  it('yakın olan konuşur: kişi, önünde durulan tabelayı susturmaz (elle oynanan Bakü)', () => {
    const w = new World({ ...LEVELS[0], map: [AIR, AIR, ` P ? n${' '.repeat(18)}`, FLOOR], wind: 0 })
    w.started = true
    const at = (x: number) => {
      put(w.player, x, 2)
      w.step(1 / 120, emptyInput())
      return [w.nearSign, w.nearNpc]
    }
    expect(at(3.4)).toEqual([0, -1])
    expect(at(4.4)).toEqual([-1, 0])
  })
})

describe('boss iki oyuncuyu da görür', () => {
  /** şehrin arenası: iki oyuncu meydanda, boss uyanık */
  const arena = (id: string) => {
    const w = new World(LEVELS.find((l) => l.id === id) ?? LEVELS[0])
    w.enableCoop()
    w.started = true
    return w
  }
  const city = LEVELS.find((l) => BOSSES[l.city].moves.includes('charge'))!.id

  it('1. oyuncu balondayken boss saldırının ortasında donmaz, ayaktaki eşi hedefler', () => {
    const w = arena(city)
    const b = w.boss!
    const q = w.partner!
    const near = () => Object.assign(q, { x: b.min + 4, y: b.floor - q.h, vx: 0, vy: 0, dead: false })
    near()
    Object.assign(b, { state: 'move', move: 'charge', timer: 0, x: b.max, dir: 1 })
    Object.assign(w.player, { dead: true, deadTimer: 9, x: b.max + 60, y: b.floor - 14 })
    const seen = new Set<string>()
    for (let i = 0; i < 120 * 6 && b.state !== 'tired'; i++) {
      w.step(DT, emptyInput())
      w.events.length = 0
      near()
      seen.add(b.state)
      // yalnız eş solda: boss ona döner
      if (b.state === 'warn') expect(b.dir).toBe(-1)
    }
    expect([...seen]).toEqual(expect.arrayContaining(['warn', 'attack', 'tired']))
    expect(bossZone(b)).toBeNull()
  })

  it('ikisi de düşünce boss eskisi gibi bekler', () => {
    const w = arena(city)
    const b = w.boss!
    Object.assign(b, { state: 'move', move: 'charge', timer: 0 })
    Object.assign(w.player, { dead: true, deadTimer: 9 })
    Object.assign(w.partner!, { dead: true })
    for (let i = 0; i < 60; i++) w.step(DT, emptyInput())
    expect(b.timer).toBe(0)
  })

  it('kalkanın plakasını iki oyuncudan biri kırar; düşen kırmaz', () => {
    const shielded = LEVELS.find((l) => BOSSES[l.city].moves.includes('shield') || BOSSES[l.city].fury === 'shield')?.id
    for (const who of [1, 2, 0] as const) {
      const w = arena(shielded ?? city)
      const b = w.boss!
      Object.assign(b, { state: 'attack', move: 'shield', shield: true, plates: 0, timer: 9, y: b.floor - BOSS.shieldHover - b.h })
      const [px] = platePoints(b)
      const far = px > (b.min + b.max + b.w) / 2 ? b.min + 4 : b.max + b.w - 20
      const place = (p: Player, x: number) => Object.assign(p, { x: x - p.w / 2, y: b.floor - p.h, vx: 0, vy: 0, grounded: true })
      place(w.player, who === 1 ? px : far)
      place(w.partner!, who === 1 ? far : px)
      if (who === 0) w.partner!.dead = true
      w.step(DT, emptyInput())
      expect(b.shield, `basan ${who}`).toBe(who === 0)
    }
  })
})
