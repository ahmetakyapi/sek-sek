import { describe, expect, it } from 'vitest'
import { BOSS, BOSSES, bossCues, burrowHoles, makeBoss, touchBoss, updateBoss, type Boss, type BossDef, type BossHost } from '../game/boss'
import { LEVELS } from '../game/levels'
import type { Projectile } from '../game/sim'
import type { CityKey } from '../game/types'

const DT = 1 / 120
const FLOOR = 320
/** mermiyi dünyadaki gibi yere düşene dek uçurur: yere değdiği orta nokta ve uçuş süresi */
function landAt(q: Projectile) {
  let x = q.x
  let y = q.y
  let vy = q.vy ?? 0
  let t = 0
  for (; t < 3 && y + q.h < FLOOR; t += DT) {
    x += q.vx * DT
    vy += (q.g ?? 0) * DT
    y += vy * DT
  }
  return { x: x + q.w / 2, t }
}
const hostAt = (x: number, y: number, vx = 0): BossHost => ({ player: { x, y, w: 12, h: 14, vx, vy: 0, dead: false, dashTime: 0 }, projectiles: [], events: [] })

describe('boss kuralları', () => {
  const host = hostAt

  it('uyur; oyuncu meydana girince uyanır, işaret vermeden saldırmaz', () => {
    const b = makeBoss(BOSSES.kocaeli, 300, 320, 100, 400)
    const far = host(-200, 306)
    for (let i = 0; i < 240; i++) updateBoss(b, far, 1 / 120)
    expect(b.state).toBe('sleep')
    const h = host(120, 306)
    updateBoss(b, h, 1 / 120)
    expect(b.state).toBe('intro')
    const seen: string[] = []
    for (let i = 0; i < 120 * 6 && b.state !== 'tired'; i++) {
      updateBoss(b, h, 1 / 120)
      if (seen[seen.length - 1] !== b.state) seen.push(b.state)
    }
    expect(seen.indexOf('warn')).toBeGreaterThanOrEqual(0)
    expect(seen.indexOf('warn')).toBeLessThan(seen.indexOf('attack'))
    expect(b.state).toBe('tired')
  })

  it('saldırırken dokunmak yakar; yorgunken yandan zararsız, üstüne basış can götürür', () => {
    const b = makeBoss(BOSSES.kocaeli, 300, 320, 100, 400)
    b.state = 'attack'
    expect(touchBoss(b, host(b.x + 4, b.y + 6))).toBe('kill')
    b.state = 'tired'
    expect(touchBoss(b, host(b.x + 4, b.y + 6))).toBeNull()
    const h = host(b.x + 4, b.y - 10)
    h.player.vy = 120
    expect(touchBoss(b, h)).toBe('hit')
    expect(b.hp).toBe(BOSSES.kocaeli.hp - 1)
    expect(b.state).toBe('hurt')
  })

  it('her şehrin boss’u tanımlı: en az 3 can, her can için bir hareket sırası', () => {
    for (const l of LEVELS) {
      const d = BOSSES[l.city]
      expect(d.hp).toBeGreaterThanOrEqual(3)
      expect(d.moves.length).toBeGreaterThan(0)
      expect(d.taunt.length).toBeGreaterThan(20)
      expect(d.tauntEn.length).toBeGreaterThan(20)
    }
  })
})

/**
 * Senaryolu dövüş: oyuncu arenada sabit bir salınımla gezer (ya da `still` ile yerinde durur), boss 0,6 sn yorgun kalınca
 * basılır. Mermiler dünyadaki gibi ilerler. Her adımın özeti tek bir sayıya karılır: aynı girdi aynı izi verir.
 */
function duel(def: BossDef, opts: { secs?: number; still?: number; see?: (b: Boss, host: BossHost, t: number) => void } = {}) {
  const b = makeBoss(def, 300, FLOOR, 100, 420)
  const host = hostAt(opts.still ?? 0, FLOOR - 14)
  let hash = 0x811c9dc5
  const mix = (v: number) => {
    hash = Math.imul(hash ^ (Math.round(v * 64) | 0), 0x01000193)
  }
  let tired = 0
  for (let i = 0; i < (opts.secs ?? 90) * 120 && b.state !== 'down'; i++) {
    const t = i * DT
    if (opts.still === undefined) {
      host.player.x = 266 + 150 * Math.sin(t * 0.9)
      host.player.vx = 135 * Math.cos(t * 0.9)
    }
    updateBoss(b, host, DT)
    for (const q of host.projectiles) {
      q.x += q.vx * DT
      if (q.g !== undefined) {
        q.vy = (q.vy ?? 0) + q.g * DT
        q.y += q.vy * DT
      }
    }
    host.projectiles = host.projectiles.filter((q) => q.y < FLOOR && q.x > 60 && q.x < 480)
    tired = b.state === 'tired' ? tired + DT : 0
    if (tired > 0.6) touchBoss(b, { ...host, player: { ...host.player, x: b.x + 4, y: b.y - 10, vy: 120 } })
    for (const v of [b.x, b.y, b.state.length * 7 + b.move.length, b.hidden ? 1 : 0, b.hp]) mix(v)
    for (const q of host.projectiles) {
      mix(q.x)
      mix(q.y)
    }
    opts.see?.(b, host, t)
  }
  return { hash: hash >>> 0, state: b.state }
}

/** tek hareketli deneme boss'u: kademe davranışını yalın görmek için */
const solo = (move: BossDef['moves'][number], tier: 1 | 2 | 3): BossDef => ({ ...BOSSES.bayburt, hp: 3, moves: [move], speed: 1.1, tier })

describe('boss kademeleri', () => {
  it('kademe şehrin zorluğuna uyar: Kolay 1, Orta 2, Zor ve Çok Zor 3', () => {
    const want: Record<string, number> = { Kolay: 1, Orta: 2, Zor: 3, 'Çok Zor': 3 }
    for (const l of LEVELS) expect(BOSSES[l.city].tier, l.name).toBe(want[l.difficulty])
  })

  it('kademe 1 boss’ların davranışı sabit: senaryolu dövüşün izi değişmez (değişirse bilerek güncelle)', () => {
    // sayılar kademeler eklenmeden önceki game/boss.ts ile aynı senaryoda üretildi (yorgunluk kısalınca da senaryo aynı kalır)
    const golden: Partial<Record<CityKey, number>> = { istanbul: 3689980124, kocaeli: 1766769506, izmir: 2448761843 }
    for (const [city, hash] of Object.entries(golden)) {
      expect(BOSSES[city as CityKey].tier).toBe(1)
      expect(duel(BOSSES[city as CityKey]).hash, city).toBe(hash)
    }
  })

  it('rastgelelik yok: aynı girdi iki kez aynı izi verir (kademe 2 ve 3)', () => {
    for (const city of ['sinop', 'van', 'erzurum', 'amasya', 'mugla', 'bayburt'] as const) {
      const a = duel(BOSSES[city])
      expect(a.state, city).toBe('down')
      expect(duel(BOSSES[city]).hash, city).toBe(a.hash)
    }
  })

  it('işaret ve yorgunluk alt sınırların altına inmez', () => {
    for (const l of LEVELS) {
      const def = BOSSES[l.city]
      let was = ''
      let since = 0
      let chained = false
      let warns = 0
      const see = (b: Boss) => {
        if (b.state !== was) {
          if (was === 'warn') {
            warns++
            // ilk işaret herkeste en az 0,6 sn; zincirin sonraki işareti kademe 2-3'te en az 0,45 sn
            // (kademe 1'de zincir içi işaret eskisi gibi hızla kısalır: 0,3 sn'nin altına inmez)
            const min = !chained ? BOSS.warnMin : def.tier > 1 ? BOSS.chainMin : 0.3
            expect(since, `${l.name} ${b.move} işaret ${since.toFixed(3)} sn`).toBeGreaterThanOrEqual(min - 1e-6)
          }
          if (was === 'attack') chained = true
          if (b.state === 'tired' || b.state === 'hurt') chained = false
          if (b.state === 'tired' && def.tier > 1) expect(b.span, l.name).toBeGreaterThanOrEqual(BOSS.tiredMin)
          was = b.state
          since = 0
        }
        since += DT
      }
      // iki senaryo: arenada gezen oyuncu ve yerinde duran oyuncu
      for (const still of [undefined, 150]) {
        was = ''
        duel(def, { still, see })
      }
      expect(warns, l.name).toBeGreaterThan(2)
    }
  })

  it('öngörülü nişan: duran oyuncuda atış eski yere düşer, koşanda varacağı yere', () => {
    const first = (tier: 1 | 2, vx: number) => {
      const b = makeBoss(solo('throw', tier), 300, FLOOR, 100, 420)
      const host = hostAt(280, FLOOR - 14, vx)
      for (let i = 0; i < 120 * 12 && !host.projectiles.length; i++) updateBoss(b, host, DT)
      // yere değdiği andaki orta noktası ve uçuş süresi
      return landAt(host.projectiles[0])
    }
    expect(first(2, 0).x).toBeCloseTo(first(1, 0).x, 6)
    expect(Math.abs(first(1, 0).x - 286)).toBeLessThan(1.5)
    expect(first(1, -100).x).toBeCloseTo(first(1, 0).x, 6)
    // koşana uçuş süresi boyunca koşacağı kadar önüne atar (uzak hedefte uçuş uzar, öngörü onunla birlikte)
    const run = first(2, -100)
    expect(Math.abs(run.x - first(2, 0).x - -100 * run.t)).toBeLessThan(2)
    // dash hızı sayılmaz: en çok koşu hızı kadar öne nişan alır
    expect(first(2, -285).x).toBeCloseTo(run.x, 6)
  })

  it('kademe 3 fırlatma: dört salvo, sırayla yüksek ve alçak; koşana iki mermi, durana tek', () => {
    const salvos: number[][] = []
    let n = 0
    const see = (b: Boss, host: BossHost) => {
      if (b.hp === 3 && host.projectiles.length > n) salvos.push(host.projectiles.slice(n).map((q) => q.g ?? 0))
      n = host.projectiles.length
    }
    duel(solo('throw', 3), { secs: 12, still: 150, see })
    expect(salvos).toEqual([[BOSS.lobG], [BOSS.lowG], [BOSS.lobG], [BOSS.lowG]])
    const b = makeBoss(solo('throw', 3), 300, FLOOR, 100, 420)
    const host = hostAt(280, FLOOR - 14, -100)
    for (let i = 0; i < 120 * 12 && !host.projectiles.length; i++) updateBoss(b, host, DT)
    expect(host.projectiles.length).toBe(2)
  })

  it('kademe 3 toslama duvardan seker: iki çarpış, arada işaret, sonra yorulur; kademe 2 tek çarpışta yorulur', () => {
    const run = (tier: 2 | 3) => {
      const seen: string[] = []
      const b = makeBoss(solo('charge', tier), 300, FLOOR, 100, 420)
      const host = hostAt(120, FLOOR - 60)
      for (let i = 0; i < 120 * 10 && b.state !== 'tired'; i++) {
        updateBoss(b, host, DT)
        if (seen[seen.length - 1] !== b.state) seen.push(b.state)
      }
      return { seen: seen.join(' '), slams: host.events.filter((e) => e.type === 'bossSlam').length }
    }
    expect(run(2)).toEqual({ seen: 'intro move warn attack tired', slams: 1 })
    expect(run(3)).toEqual({ seen: 'intro move warn attack warn attack tired', slams: 2 })
  })

  it('kademe 3 sıçrama: dört iniş, her inişte iki yana kısa ömürlü şok dalgası', () => {
    const born = new Map<Projectile, number>()
    let longest = 0
    let landings = 0
    let was = ''
    const see = (b: Boss, host: BossHost, t: number) => {
      if (b.hp < 3) return
      if (was === 'attack' && b.state !== 'attack') landings++
      was = b.state
      for (const q of host.projectiles) {
        if (!born.has(q)) {
          born.set(q, t)
          expect(q.g).toBe(BOSS.waveG)
          expect(q.y + q.h).toBeGreaterThan(FLOOR - 4)
        }
        // dünyada mermi, ortası yere girince söner
        if (q.y + q.h / 2 < FLOOR) longest = Math.max(longest, t - born.get(q)!)
      }
    }
    duel(solo('hop', 3), { secs: 9, see })
    expect(landings).toBe(4)
    expect(born.size).toBe(8)
    // bir sonraki inişten (işaret 0,5 sn + havada 0,95 sn) çok önce söner: aynı anda hem dalgadan atlayıp hem inişten kaçmak gerekmez
    expect(longest).toBeLessThan(0.7)
  })

  it('kademe 3 dalış: iki kez dalar (ikincisinden önce yine işaret), sonra yorulur', () => {
    const seen: string[] = []
    duel(solo('dive', 3), { secs: 9, still: 150, see: (b) => void (b.hp === 3 && seen[seen.length - 1] !== b.state && seen.push(b.state)) })
    expect(seen.join(' ')).toBe('intro move warn attack move warn attack tired')
  })

  it('kademe 2 dalış işaret sırasında oyuncuya hafifçe kayar, dalarken yeri sabittir; kademe 1 kaymaz', () => {
    const drift = (tier: 1 | 2) => {
      const b = makeBoss(solo('dive', tier), 300, FLOOR, 100, 420)
      const host = hostAt(150, FLOOR - 14)
      let x0 = NaN
      let x1 = NaN
      for (let i = 0; i < 120 * 12 && b.state !== 'tired'; i++) {
        const before = b.state
        updateBoss(b, host, DT)
        if (before !== 'warn' && b.state === 'warn') {
          x0 = b.x
          host.player.x += 120
        }
        if (before === 'warn' && b.state === 'attack') x1 = b.x
        if (b.state === 'attack') expect(b.x).toBe(x1)
      }
      return x1 - x0
    }
    expect(drift(1)).toBe(0)
    expect(drift(2)).toBeGreaterThan(8)
    expect(drift(2)).toBeLessThan(30)
  })

  it('yerden çıkma: kademe 2 iki yana savurur; kademe 3 önce sahte kabarır, başka delikten çıkar', () => {
    const run = (tier: 1 | 2 | 3) => {
      const b = makeBoss(solo('burrow', tier), 300, FLOOR, 100, 420)
      const host = hostAt(150, FLOOR - 14)
      const mounds: number[] = []
      let warn = 0
      for (let i = 0; i < 120 * 10 && b.state !== 'attack'; i++) {
        updateBoss(b, host, DT)
        if (b.state === 'warn') {
          warn += DT
          if (mounds[mounds.length - 1] !== b.x) mounds.push(b.x)
        }
      }
      expect(b.hidden).toBe(false)
      for (const m of mounds) expect(burrowHoles(b)).toContain(m)
      return { mounds: mounds.length, out: b.x === mounds[mounds.length - 1], flings: host.projectiles.length, warn }
    }
    expect(run(1)).toMatchObject({ mounds: 1, out: true, flings: 1 })
    expect(run(2)).toMatchObject({ mounds: 1, out: true, flings: 2 })
    const three = run(3)
    expect(three).toMatchObject({ mounds: 2, out: true, flings: 2 })
    // sahte kabarma da gerçek işaret de kendi alt sınırını tutar
    expect(three.warn).toBeGreaterThanOrEqual(BOSS.warnMin * 2)
  })

  it('son can öfkesi (kademe 2-3): hamleler arası bekleme kısalır, işaret kısalmaz', () => {
    const phases = (hp: number) => {
      const b = makeBoss(solo('charge', 2), 300, FLOOR, 100, 420)
      const host = hostAt(120, FLOOR - 60)
      const secs: Record<string, number> = {}
      for (let i = 0; i < 120 * 10 && b.state !== 'attack'; i++) {
        // can, uyanış bittikten sonra düşürülür: hareket sırası aynı kalsın diye yalnız bekleme ölçülür
        if (b.state === 'move') b.hp = hp
        updateBoss(b, host, DT)
        secs[b.state] = (secs[b.state] ?? 0) + DT
      }
      return secs
    }
    const calm = phases(3)
    const rage = phases(1)
    expect(rage.move).toBeLessThan(calm.move * 0.85)
    expect(rage.warn).toBeCloseTo(calm.warn, 2)
    expect(rage.warn).toBeGreaterThanOrEqual(BOSS.warnMin)
  })
})

describe('yeni saldırılar (5 Aralık 2026): yer dalgası, gök yağmuru, üçlü atış', () => {
  /** tek hareketli boss'u bir can boyunca oynatır: işaret süreleri, doğan mermiler, son durum */
  function run(move: 'sweep' | 'rain' | 'volley', tier: 1 | 2 | 3, x = 160, vx = 0) {
    const b = makeBoss(solo(move, tier), 300, FLOOR, 100, 420)
    const host = hostAt(x, FLOOR - 14, vx)
    const warns: { secs: number; cols: number[]; airborne: number }[] = []
    const born: { q: Projectile; t: number }[] = []
    let t = 0
    let was = ''
    for (let i = 0; i < 120 * 14 && b.state !== 'tired'; i++, t += DT) {
      const n = host.projectiles.length
      updateBoss(b, host, DT)
      // doğduğu andaki kopyası (dizideki nesne sonra ilerler)
      for (const q of host.projectiles.slice(n)) born.push({ q: { ...q }, t })
      if (b.state === 'warn' && was !== 'warn') warns.push({ secs: 0, cols: [...(b.cols ?? [])], airborne: host.projectiles.filter((q) => q.y + q.h < FLOOR - 1).length })
      if (b.state === 'warn') warns[warns.length - 1].secs += DT
      was = b.state
      for (const q of host.projectiles) {
        q.x += q.vx * DT
        q.vy = (q.vy ?? 0) + (q.g ?? 0) * DT
        q.y += q.vy * DT
      }
      host.projectiles = host.projectiles.filter((q) => q.y + q.h / 2 < FLOOR)
    }
    return { b, warns, born }
  }

  it('yer dalgası: kademe 1-2 iki, kademe 3 üç dalga; iki yana, alçak (üstünden atlanır), aralarında işaret, sonunda yorulur', () => {
    for (const tier of [1, 2, 3] as const) {
      const { b, warns, born } = run('sweep', tier)
      expect(b.state).toBe('tired')
      expect(b.span!).toBeGreaterThanOrEqual(BOSS.tiredMin)
      expect(warns.length, `kademe ${tier}`).toBe(BOSS.sweepWaves[tier - 1])
      expect(warns[0].secs).toBeGreaterThanOrEqual(BOSS.warnMin)
      for (const w of warns.slice(1)) expect(w.secs).toBeGreaterThanOrEqual(BOSS.chainMin)
      expect(born.length).toBe(2 * warns.length)
      for (const { q } of born) {
        expect(q.kind).toBe('wave')
        expect(q.h).toBeLessThanOrEqual(10)
        expect(q.y + q.h).toBeCloseTo(FLOOR, 6)
      }
      expect(new Set(born.map(({ q }) => Math.sign(q.vx))).size).toBe(2)
      // dalgalar arası zıplamanın havada kaldığı süreden (~0,64 sn) uzun: inip yeniden zıplanır
      const times = [...new Set(born.map((x) => x.t))]
      for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeGreaterThan(0.8)
    }
  })

  it('yer dalgası arena kadar yol alıp söner (yol boyunca sonsuza dek kaymaz)', () => {
    const { born } = run('sweep', 2)
    const { q } = born[0]
    const life = Math.sqrt(q.h / q.g!)
    // arenanın genişliği (gövdenin gezdiği aralık + gövde) ve iki karo pay
    expect(Math.abs(q.vx) * life).toBeLessThan(420 - 100 + solo('sweep', 2).w + 2 * 16 + 1)
    expect(Math.abs(q.vx) * life).toBeGreaterThan(300)
  })

  it('gök yağmuru: sütunlar işaretten önce bellidir, nesne tam sütuna düşer, sütunlar arası oyuncuya geniş, yağmur inmeden yenisi işaretlenmez', () => {
    for (const tier of [1, 2, 3] as const) {
      const { b, warns, born } = run('rain', tier)
      expect(b.state).toBe('tired')
      expect(warns.length, `kademe ${tier}`).toBe(BOSS.rainVolleys[tier - 1])
      expect(warns[0].secs).toBeGreaterThanOrEqual(BOSS.warnMin)
      for (const w of warns) {
        expect(w.airborne).toBe(0)
        const xs = [...w.cols].sort((p, q) => p - q)
        for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(48)
      }
      // işaret + düşüş en az 1,2 sn: koşan oyuncu (100 px/sn) iki sütun aralığı yol alır
      const fall = landAt(born[0].q).t
      expect(warns[0].secs + fall).toBeGreaterThan(1.2)
      const all = warns.flatMap((w) => w.cols)
      expect(born.length).toBe(all.length)
      born.forEach(({ q }, i) => {
        expect(q.kind).toBe('rain')
        expect(Math.abs(landAt(q).x - all[i])).toBeLessThan(0.5)
      })
    }
  })

  it('gök yağmuru ve üçlü atış: sonraki salvo yarım aralık kayar (bir önceki boşluğa düşer)', () => {
    for (const move of ['rain', 'volley'] as const) {
      const { warns } = run(move, 3)
      expect(warns.length).toBe(3)
      const near = (xs: number[], x: number) => Math.min(...xs.map((v) => Math.abs(v - x)))
      for (const x of warns[1].cols) expect(near(warns[0].cols, x), move).toBeGreaterThan(20)
    }
  })

  it('üçlü atış: üç mermi aynı anda, işarette gösterilen yerlere düşer; salvo inmeden yenisi işaretlenmez', () => {
    for (const tier of [1, 2, 3] as const) {
      const { b, warns, born } = run('volley', tier, 140)
      expect(b.state).toBe('tired')
      expect(warns.length, `kademe ${tier}`).toBe(BOSS.volleys[tier - 1])
      expect(warns[0].secs).toBeGreaterThanOrEqual(BOSS.warnMin)
      for (const w of warns) expect(w.airborne).toBe(0)
      const all = warns.flatMap((w) => w.cols)
      expect(born.length).toBe(all.length)
      born.forEach(({ q }, i) => expect(Math.abs(landAt(q).x - all[i])).toBeLessThan(1.5))
      // aynı salvonun mermileri aynı adımda doğar
      expect(new Set(born.slice(0, warns[0].cols.length).map((x) => x.t)).size).toBe(1)
    }
  })

  it('duvarın dibindeki oyuncuya da boşluk kalır: noktalar arenanın içinde ve ortaya doğru uzar', () => {
    for (const move of ['rain', 'volley'] as const) {
      const { warns } = run(move, 3, 101)
      for (const w of warns) {
        // duvar dibinde de aynı sayıda nokta: taşan yerine öbür yandaki gelir
        expect(w.cols.length).toBe(move === 'rain' ? BOSS.rainCols[2] : 3)
        for (const x of w.cols) {
          expect(x).toBeGreaterThanOrEqual(100)
          expect(x).toBeLessThanOrEqual(420 + 24)
        }
      }
    }
  })

  it('işaretteki hedef göstergesi atışın düşeceği yeri söyler (bossCues)', () => {
    for (const tier of [1, 2, 3] as const) {
      const b = makeBoss({ ...BOSSES.ankara, moves: ['throw'], tier }, 400, FLOOR, 100, 420)
      const host = hostAt(180, FLOOR - 14, -60)
      let cue: number[] = []
      for (let i = 0; i < 120 * 12 && !host.projectiles.length; i++) {
        cue = bossCues(b, host)
        updateBoss(b, host, DT)
      }
      expect(cue.length).toBe(host.projectiles.length)
      host.projectiles.forEach((q, i) => expect(Math.abs(landAt(q).x - cue[i]), `kademe ${tier}`).toBeLessThan(1.5))
    }
  })
})

// her şehrin boss botları ayrı dört dosyada (tests/bossbots-*.test.ts): ayrı çekirdeklerde paralel koşar

describe('boss atışı (30 Kasım 2026: kısa kalıyor, atmayı unutuyor)', () => {
  const def = (tier: 1 | 2 | 3): BossDef => ({ ...BOSSES.ankara, moves: ['throw'], tier })
  const landX = (q: Projectile) => landAt(q).x

  it('arenanın öbür ucundaki oyuncuya varır: her kademede, yüksek ve alçak atışta', () => {
    for (const tier of [1, 2, 3] as const) {
      // boss sağ köşede, oyuncu sol duvarın dibinde (~310 px): eskiden mermi 190 px'te yere iniyordu
      const b = makeBoss(def(tier), 410, FLOOR, 100, 410)
      const host = hostAt(102, FLOOR - 14)
      for (let i = 0; i < 120 * 14 && host.projectiles.length < 4; i++) updateBoss(b, host, DT)
      expect(host.projectiles.length, `kademe ${tier}`).toBeGreaterThanOrEqual(2)
      for (const q of host.projectiles) expect(Math.abs(landX(q) - 108), `kademe ${tier}`).toBeLessThan(3)
    }
  })

  it('arenanın ortasında gidip gelen oyuncu boss’u takmaz: atışa en geç ~2,5 sn içinde geçer', () => {
    for (const tier of [1, 2, 3] as const) {
      const b = makeBoss(def(tier), 250, FLOOR, 100, 410)
      b.state = 'tired'
      b.timer = 0
      let t = 0
      const host = hostAt(255, FLOOR - 14)
      while (t < 6 && !host.projectiles.length) {
        // orta çizginin iki yanında saniyede iki kez yön değiştirir
        host.player.x = 255 + Math.sin(t * Math.PI * 2) * 40
        host.player.vx = Math.cos(t * Math.PI * 2) * 40 * Math.PI * 2
        updateBoss(b, host, DT)
        t += DT
      }
      expect(host.projectiles.length, `kademe ${tier}`).toBeGreaterThan(0)
      expect(t, `kademe ${tier}`).toBeLessThan(3)
    }
  })
})

describe('saldırıyı okuma ve kaçış', () => {
  it('son anda yön değiştirince orta kademe kilidi korur, zor kademe izlemeyi sürdürür', () => {
    for (const tier of [2, 3] as const) {
      const b = makeBoss(solo('throw', tier), 300, FLOOR, 100, 420)
      const h = hostAt(160, FLOOR - 14, 70)
      for (let i = 0; i < 1200 && !(b.state === 'warn' && b.timer <= BOSS.aimLock); i++) updateBoss(b, h, DT)
      const marked = [...bossCues(b, h)]
      expect(marked.length).toBe(tier === 2 ? 1 : 2)
      h.player.x += 10
      h.player.vx = -90
      const final = [...bossCues(b, h)]
      if (tier === 2) expect(final).toEqual(marked)
      else expect(final).not.toEqual(marked)
      for (let i = 0; i < 40 && !h.projectiles.length; i++) updateBoss(b, h, DT)
      expect(h.projectiles.map((q) => q.land)).toEqual(final)
      for (let i = 0; i < 240 && b.state !== 'warn'; i++) updateBoss(b, h, DT)
      expect(bossCues(b, h).length).toBeGreaterThan(0)
      expect(bossCues(b, h)).not.toEqual(marked)
    }
  })

  it('aynı noktaya iki taraftan kaçan yolcuda yalnız zor kademe son kaçışı hesaba katar', () => {
    for (const move of ['volley', 'rain'] as const) {
      const read = (start: number, tier: 2 | 3) => {
        const b = makeBoss(solo(move, tier), 300, FLOOR, 0, 640)
        const h = hostAt(start, FLOOR - 14)
        for (let i = 0; i < 900; i++) {
          updateBoss(b, h, DT)
          if (b.state === 'attack') h.player.x = 230
          if (b.n === 1 && b.state === 'warn') {
            const xs = [...bossCues(b, h)]
            h.player.x = 90
            updateBoss(b, h, DT)
            expect(bossCues(b, h)).toEqual(xs)
            return xs
          }
        }
        throw Error('İkinci işaret gelmedi')
      }
      expect(read(140, 2)).toEqual(read(320, 2))
      const right = read(140, 3)
      const left = read(320, 3)
      expect(right[0] - left[0]).toBeCloseTo(11.2)
      expect(right[1] - right[0]).toBeCloseTo(56)
    }
  })
})
