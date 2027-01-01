import { describe, expect, it } from 'vitest'
import { BOSS, BOSSES, bossCues, bossPull, bossShadow, bossTwins, bossZone, bounceOrb, popTwin, skipBeats, skipRope, kickMinion, squeezeCurtains, swipeReach, burrowHoles, makeBoss, platePoints, resetBoss, touchBoss, updateBoss, type Boss, type BossDef, type BossHost } from '../game/boss'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { PHYS, World, restore, snapshot, type Projectile } from '../game/sim'
import { emptyInput, type CityKey } from '../game/types'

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

  it('meydan bayrağının üstünden uçan da oradan yeniden başlar; geride kalan bayrak uzaktan alınmaz', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'oslo')!)
    const flag = w.checkpoints[w.checkpoints.length - 1]
    Object.assign(w.player, { x: flag.x + 24, y: flag.y - 60, vx: 0, vy: 0 })
    w.step(DT, emptyInput())
    expect(flag.active).toBe(false)
    Object.assign(w.player, { x: w.boss!.min, y: w.boss!.floor - w.player.h, vx: 0, vy: 0 })
    for (let i = 0; i < 4; i++) w.step(DT, emptyInput())
    expect(w.boss!.state).toBe('intro')
    expect(flag.active).toBe(true)
    expect(w.spawn.x).toBeCloseTo(flag.x, -1)
  })

  it('inişin şok dalgası önce yerinde kabarır: o sırada yakmaz ve yürümez, sonra yola çıkar (elle oynanan Dubai, Hanoi)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'hanoi')!)
    const p = w.player
    const q: Projectile = { x: p.x, y: p.y + p.h - 9, w: 8, h: 7, vx: BOSS.waveSpeed, vy: 0, g: BOSS.waveG, rise: BOSS.waveRise }
    w.projectiles.push(q)
    const x = q.x
    for (let t = 0; t < BOSS.waveRise - 0.02; t += DT) w.step(DT, emptyInput())
    expect(p.dead).toBe(false)
    expect(q.x).toBe(x)
    q.x = p.x - 12
    for (let i = 0; i < 12; i++) w.step(DT, emptyInput())
    expect(p.dead).toBe(true)
  })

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

  it('basılınca uyanan boss yer dalgasını geç yollar: basan yolcu dibindedir (elle oynanan Pisa)', () => {
    const wait = (state: 'hurt' | 'tired') => {
      const b = makeBoss(BOSSES.pisa, 300, 320, 100, 500)
      Object.assign(b, { state, timer: DT / 2, hp: 3, move: 'crush', moveIndex: 0 })
      const h = host(200, 306)
      let t = 0
      for (; t < 4 && !h.projectiles.some((q) => q.kind === 'wave'); t += DT) updateBoss(b, h, DT)
      expect(b.move).toBe('sweep')
      return t
    }
    expect(wait('hurt') - wait('tired')).toBeCloseTo(BOSS.sweepAfterHit, 1)
  })

  it('boş köşe yakmaz; işaret bir kez duyulur; uzakta biten toslamada yorgunluk uzar', () => {
    const b = makeBoss(BOSSES.kocaeli, 300, 320, 100, 400)
    b.state = 'attack'
    // yolcu üst köşeye 3 px girmiş: çizimin boş yeri
    expect(touchBoss(b, host(b.x - 9, b.y - 11))).toBeNull()
    expect(touchBoss(b, host(b.x - 7, b.y + b.h - 14))).toBe('kill')
    // toslama biterken yolcu `far` px uzakta: yakındaysa pencere aynı, uzaktaysa uzar
    const wait = (far: number) => {
      const c = makeBoss(BOSSES.kocaeli, 300, 320, 100, 400)
      const h = host(120, 306)
      let signs = 0
      for (let i = 0; i < 120 * 20 && c.state !== 'tired'; i++) {
        if (c.state === 'attack') h.player.x = c.x + c.w / 2 - 6 + far
        updateBoss(c, h, 1 / 120)
        signs += h.events.filter((e) => e.type === 'bossFx' && e.what.startsWith('warn')).length
        h.events.length = 0
      }
      expect(c.move).toBe('charge')
      expect(signs).toBeGreaterThan(0)
      return c.span ?? 0
    }
    expect(wait(40)).toBeCloseTo(BOSS.tired.charge, 1)
    expect(wait(160)).toBeGreaterThan(BOSS.tired.charge + 0.5)
    expect(wait(900)).toBeLessThanOrEqual(BOSS.tired.charge + BOSS.chargeWait + 0.01)
  })

  it('atıştan uzağa kaçan yolcuya yorgunluk yetişecek kadar uzar; uyanan boss yanındakini hemen yakmaz', () => {
    const span = (px: number) => {
      const c = makeBoss(solo('throw', 2), 400, FLOOR, 100, 420)
      const h = hostAt(px, FLOOR - 14)
      for (let i = 0; i < 120 * 14 && c.state !== 'tired'; i++) updateBoss(c, h, 1 / 120)
      expect(c.state).toBe('tired')
      return c.span ?? 0
    }
    expect(span(110) - span(360)).toBeGreaterThan(0.5)
    const b = makeBoss(solo('lunge', 2), 300, FLOOR, 100, 420)
    const h = hostAt(b.x + 6, b.y + b.h - 14)
    b.state = 'hurt'
    b.timer = 0
    updateBoss(b, h, 1 / 120)
    expect(b.state).toBe('warn')
    expect(touchBoss(b, h)).toBeNull()
    for (let i = 0; i < 120 * BOSS.wakeSoft + 1; i++) updateBoss(b, h, 1 / 120)
    expect(b.state).toBe('warn')
    expect(touchBoss(b, h)).toBe('kill')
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

  it('yorgun boss\'un kutu dışındaki başına inen basış sayılır, saldırırken o pay yakmaz (Bruges, elle oynandı)', () => {
    const at = (out: number, state: Boss['state']) => {
      const b = makeBoss(BOSSES.oslo, 300, FLOOR, 100, 400)
      b.state = state
      const h = host(0, b.y + 24 - 14)
      h.player.x = b.x - h.player.w - out
      h.player.vy = 260
      h.prevFeet = b.y + 22
      return touchBoss(b, h)
    }
    expect([at(10, 'tired'), at(20, 'tired'), at(10, 'attack')]).toEqual(['hit', null, null])
  })

  it('tepesini aşıp kenarından inen basış da sayılır; yandan zıplayıp tepeye varamayan sayılmaz (Oslo, elle oynandı)', () => {
    const drop = (feet: number, vy: number) => {
      const b = makeBoss(BOSSES.oslo, 300, FLOOR, 100, 400)
      b.state = 'tired'
      const h = host(b.x - 9, b.y + feet - 14)
      h.player.vy = vy
      h.prevFeet = b.y + feet - 2
      return touchBoss(b, h)
    }
    expect(BOSS.stompG).toBe(PHYS.gravity)
    expect(drop(22, 251)).toBe('hit')
    expect(drop(25, 249)).toBe('hit')
    expect(drop(25, 150)).toBeNull()
    expect(drop(30, 0)).toBeNull()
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
    // boss motoru (18 Aralık 2026) sonrası da eski sayılar: tek hamleli kademe 1 boss'ların izi birebir aynı (işaret uzaması yalnız yeni hamlelerde)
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

  it('asılı kalkanlı boss\'un gövdesi yakmaz; inişin dalgası kabarma süresiyle doğar', () => {
    const b = makeBoss(BOSSES.isfahan, 300, FLOOR, 100, 420)
    Object.assign(b, { state: 'attack', move: 'shield', shield: true, y: FLOOR - BOSS.shieldHover - b.h })
    const host = hostAt(b.x + b.w / 2 - 6, b.y + b.h - 8)
    expect(touchBoss(b, host)).toBe(null)
    b.shield = false
    expect(touchBoss(b, host)).toBe('kill')
    const d = makeBoss(solo('dive', 3), 300, FLOOR, 100, 420)
    const far = hostAt(120, FLOOR - 14)
    for (let i = 0; i < 120 * 12 && !far.projectiles.length; i++) updateBoss(d, far, DT)
    expect(far.projectiles.map((q) => q.rise)).toEqual([BOSS.waveRise, BOSS.waveRise])
  })

  it('dalıştan kalkarken gövdesi yakmaz, dalarken yakar (Tiflis: dalgayı atlayan yolcu yükselen boss\'a çarpıp ölüyordu)', () => {
    const b = makeBoss(solo('dive', 3), 300, FLOOR, 100, 420)
    const h = hostAt(300, FLOOR - 14)
    const on = (state: Boss['state'], y: number) => {
      Object.assign(b, { state, move: 'dive', y, soft: 0, hidden: false })
      Object.assign(h.player, { x: b.x + b.w / 2 - 6, y: b.y + b.h / 2, vy: -100 })
      return touchBoss(b, h)
    }
    expect(on('move', FLOOR - b.h - 20)).toBeNull()
    expect(on('attack', FLOOR - b.h - 20)).toBe('kill')
    expect(on('move', FLOOR - BOSS.hover - b.h)).toBe('kill')
  })

  it('kademe 2 dalış işaret sırasında oyuncuya hafifçe kayar, dalarken yeri sabittir; kademe 1 kaymaz', () => {
    const drift = (tier: 1 | 2) => {
      const b = makeBoss(solo('dive', tier), 300, FLOOR, 100, 420)
      const host = hostAt(150, FLOOR - 14)
      let x0 = NaN
      let x1 = NaN
      // işaretin son bölümünde yeri kilitlidir: çekilen oyuncunun peşinden kaymaz
      let locked = NaN
      for (let i = 0; i < 120 * 12 && b.state !== 'tired'; i++) {
        const before = b.state
        updateBoss(b, host, DT)
        if (before !== 'warn' && b.state === 'warn') {
          x0 = b.x
          host.player.x += 120
        }
        if (before === 'warn' && b.state === 'attack') x1 = b.x
        if (b.state === 'attack') expect(b.x).toBe(x1)
        if (b.state === 'warn' && b.timer < BOSS.diveLock - DT) {
          if (Number.isNaN(locked)) locked = b.x
          expect(b.x).toBe(locked)
        } else locked = NaN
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

  it('üçlü atışın iniş yerleri mermiler havadayken de gösterilir', () => {
    const b = makeBoss(solo('volley', 3), 300, FLOOR, 100, 420)
    const h = hostAt(160, FLOOR - 14, 0)
    b.move = 'volley'
    b.state = 'attack'
    b.cols = [40, 90, 140]
    expect(bossCues(b, h)).toEqual([40, 90, 140])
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

describe('yeni hamleler (18 Aralık 2026): kalkan, yardımcılar, yer sarsıntısı, ışınlanma, öfke evresi', () => {
  const def = (moves: BossDef['moves'], tier: 1 | 2 | 3, extra: Partial<BossDef> = {}): BossDef => ({ ...BOSSES.istanbul, moves, tier, hp: 4, ...extra })
  const fresh = (moves: BossDef['moves'], tier: 1 | 2 | 3 = 3, extra: Partial<BossDef> = {}) => makeBoss(def(moves, tier, extra), 260, FLOOR, 100, 420)
  /** oyuncuyu sabit tutar; mermileri dünyadaki gibi ilerletir (ömür, yerçekimi); verilen koşul sağlanana dek oynatır */
  function play(b: Boss, host: BossHost, until: (t: number) => boolean, limit = 20) {
    let t = 0
    for (; t < limit && !until(t); t += DT) {
      updateBoss(b, host, DT)
      for (const q of host.projectiles) {
        q.x += q.vx * DT
        q.vy = (q.vy ?? 0) + (q.g ?? 0) * DT
        q.y += q.vy * DT
        if (q.life !== undefined) q.life -= DT
      }
      host.projectiles = host.projectiles.filter((q) => (q.life === undefined || q.life > 0) && q.y + q.h / 2 < FLOOR)
    }
    return t
  }
  const wake = (b: Boss, host: BossHost) => {
    updateBoss(b, host, DT)
    expect(b.state).toBe('intro')
  }

  it('hamle listesi ve öfke: mevcut hiçbir boss yeni hamle ya da öfke evresi almaz', () => {
    const fresh8 = new Set(['charge', 'dive', 'hop', 'burrow', 'throw', 'sweep', 'rain', 'volley'])
    for (const [id, d] of Object.entries(BOSSES)) {
      if (d.fury) continue
      // yeni hamleler yalnız kaydında yazan boss'ta (eski şehirler değişmez); öfke evresi yalnız fury yazılıysa
      const added = d.moves.filter((m) => !fresh8.has(m))
      if (['istanbul', 'kars', 'roma', 'tokyo', 'petra', 'ankara', 'erzurum', 'kayseri'].includes(id)) expect(added, id).toEqual([])
    }
  })

  it('kalkan: işaret, sonra tek plaka oyuncuya uzak uçta yanar; boss onun yanına süzülür; basılınca kırılır, boss plakanın yanına düşer ve yorulur', () => {
    const b = fresh(['shield'], 2)
    const h = hostAt(200, FLOOR - 14)
    wake(b, h)
    // işaret: kalkan kurulurken en az shieldWarn sn
    let warnSecs = 0
    play(b, h, () => {
      if (b.state === 'warn') warnSecs += DT
      return b.state === 'attack'
    })
    expect(b.shield).toBe(true)
    expect(warnSecs).toBeGreaterThanOrEqual(BOSS.shieldWarn - 0.02)
    // oyuncu solda: plaka sağ uçta, tek
    const pts = platePoints(b)
    expect(pts).toHaveLength(1)
    expect(pts[0]).toBeCloseTo(b.max + b.w - BOSS.plateInset)
    // boss havada plakanın yanına (arena ortası tarafına) süzülür ve orada durur; oyuncuyu izlemez
    play(b, h, (t) => t > 2.5, 3)
    expect(b.x + b.w).toBeCloseTo(pts[0] - BOSS.plateBeside, 0)
    h.player.x = 120
    play(b, h, (t) => t > 1, 2)
    expect(b.x + b.w).toBeCloseTo(pts[0] - BOSS.plateBeside, 0)
    expect(b.state).not.toBe('tired')
    // plakaya basış: kalkan kırılır, boss yorulur, olay gelir; düşünce plakadaki oyuncunun yanındadır
    h.player.x = pts[0] - 7
    const n = h.events.length
    play(b, h, () => b.state === 'tired', 2)
    expect(b.state).toBe('tired')
    expect(b.shield).toBe(false)
    expect(h.events.slice(n).some((e) => e.type === 'bossFx' && e.what === 'shieldBreak')).toBe(true)
    play(b, h, () => b.y >= b.floor - b.h, 2)
    const gap = h.player.x - (b.x + b.w)
    expect(gap).toBeGreaterThan(0)
    expect(gap).toBeLessThan(BOSS.plateBeside + 2)
    // kalkan yokken üstüne basış can götürür
    const s = host(b.x + 4, b.y - 10)
    s.player.vy = 120
    expect(touchBoss(b, s)).toBe('hit')
  })

  function host(x: number, y: number): BossHost {
    return hostAt(x, y)
  }

  it('kalkan: plaka oyuncunun öbür yanında; sağdaki oyuncuda sol uçta', () => {
    const b = fresh(['shield'], 3)
    const h = hostAt(400, FLOOR - 14)
    wake(b, h)
    play(b, h, () => b.state === 'attack')
    expect(platePoints(b)[0]).toBeCloseTo(b.min + BOSS.plateInset)
  })

  it('kalkan: plakaya basılmadıkça kalkan hep açık kalır (süre sınırı, sahte yorgunluk yok); yağmur işaretli ve plakadan uzak; kırılınca boss düşerek iner', () => {
    const b = fresh(['shield'], 3)
    const h = hostAt(250, FLOOR - 14)
    wake(b, h)
    const marks: number[][] = []
    let was = ''
    let tired = false
    play(b, h, () => {
      if (b.state === 'warn' && was !== 'warn' && b.cols) marks.push([...b.cols])
      if (b.state === 'tired') tired = true
      was = b.state
      return false
    }, 20)
    // 20 sn boyunca: kalkan açık, boss hiç "yorulmaz"
    expect(tired).toBe(false)
    expect(b.shield).toBe(true)
    expect(b.move).toBe('shield')
    expect(b.y).toBeLessThan(b.floor - b.h - 50)
    expect(marks.length).toBeGreaterThan(5)
    const [pt] = platePoints(b)
    for (const cols of marks) for (const x of cols) expect(Math.abs(x - pt)).toBeGreaterThan(BOSS.plateReach)
    // kalkanlı boss'a basış can götürmez (kalkan saldırı gibi yakar)
    const s = hostAt(b.x + 4, b.y - 10)
    s.player.vy = 120
    expect(touchBoss(b, s)).not.toBe('hit')
    expect(b.hp).toBe(4)
    // plaka kırar: boss havadan düşer, yorgunluk düşüşü de kapsar
    h.player.x = pt - 7
    play(b, h, () => b.state === 'tired', 4)
    expect(b.y).toBeLessThan(b.floor - b.h - 50)
    expect(b.timer).toBeGreaterThan(BOSS.tired.shield)
    let fall = 0
    play(b, h, () => {
      fall += DT
      return b.y >= b.floor - b.h
    }, 2)
    expect(b.state).toBe('tired')
    expect(b.timer).toBeGreaterThanOrEqual(BOSS.tiredMin - 0.05)
    expect(fall).toBeLessThan(0.7)
  })

  it('kalkan: kırılıp düşerken vurulan boss havada asılı kalmaz, yere iner', () => {
    const b = fresh(['shield'], 3)
    const h = hostAt(200, FLOOR - 14)
    wake(b, h)
    play(b, h, () => b.state === 'attack', 3)
    h.player.x = platePoints(b)[0] - 7
    play(b, h, () => b.state === 'tired', 4)
    expect(b.y).toBeLessThan(b.floor - b.h - 20)
    const s = hostAt(b.x + 4, b.y - 10)
    s.player.vy = 120
    expect(touchBoss(b, s)).toBe('hit')
    expect(b.state).toBe('hurt')
    play(b, h, () => b.state !== 'hurt', 3)
    expect(b.y).toBe(b.floor - b.h)
  })

  it('kalkan: işaret sürerken plakada duran oyuncu kalkanı kıramaz; plaka ancak kalkan kurulunca sayılır', () => {
    const b = fresh(['shield'], 3)
    const h = hostAt(200, FLOOR - 14)
    wake(b, h)
    play(b, h, () => b.state === 'warn', 3)
    h.player.x = platePoints(b)[0] - 7
    let early = 0
    play(b, h, () => {
      if (b.y > b.floor - BOSS.shieldHover - b.h + 1) early |= b.plates ?? 0
      return b.y <= b.floor - BOSS.shieldHover - b.h + 1
    }, 4)
    expect(early).toBe(0)
    play(b, h, () => b.state === 'tired', 1)
    expect(b.state).toBe('tired')
  })

  it('yürüyüş: yaratıklar oyuncuya uzak uçta tek halkadan sırayla çıkar, düz yürür (kovalamaz), karşı uçta gömülür; sıra geçince boss yorulur', () => {
    const b = fresh(['summon'], 3)
    const h = hostAt(200, FLOOR - 14)
    wake(b, h)
    let spots: number[] = []
    let warn = 0
    play(b, h, () => {
      if (b.state === 'warn' && b.cols) spots = [...b.cols]
      if (b.state === 'warn' && !h.projectiles.length) warn += DT
      return h.projectiles.some((q) => q.kind === 'minion')
    })
    expect(warn).toBeGreaterThanOrEqual(BOSS.warnMin)
    // tek halka, oyuncuya uzak (sağ) uçta
    expect(spots).toHaveLength(1)
    expect(spots[0]).toBeGreaterThan(300)
    // sıra: kademe 3'te üç yaratık, aynı yerden, aralıkla
    const born: number[] = [0]
    const seen = new Set(h.projectiles)
    play(b, h, (t) => {
      for (const q of h.projectiles) if (q.kind === 'minion' && !seen.has(q)) {
        seen.add(q)
        born.push(t)
        expect(Math.abs(q.x + q.w / 2 - spots[0])).toBeLessThan(2)
      }
      return b.state === 'attack'
    }, 5)
    expect(born).toHaveLength(BOSS.summonCount[2])
    for (let k = 1; k < born.length; k++) expect(born[k] - born[k - 1]).toBeCloseTo(BOSS.summonGap, 1)
    // hepsi aynı yöne (oyuncuya doğru, sola) düz yürür; oyuncu yer değiştirince yön değişmez
    h.player.x = 420
    play(b, h, (t) => t > 0.3, 1)
    for (const q of h.projectiles.filter((q) => q.kind === 'minion')) expect(q.vx).toBeLessThan(0)
    // kimse ezmezse karşı uca varıp gömülürler, boss o anda yorulur
    const t = play(b, h, () => b.state === 'tired', 10)
    expect(b.state).toBe('tired')
    expect(t).toBeLessThan(6)
    expect(h.projectiles.some((q) => q.kind === 'minion' && (q.life ?? 1) > 0)).toBe(false)
  })

  it('yürüyüş: sıradakiler ezilirse boss hemen yorulur; kademe 2 iki yaratık', () => {
    const b = fresh(['summon'], 2)
    const h = hostAt(400, FLOOR - 14)
    wake(b, h)
    play(b, h, () => b.state === 'attack', 5)
    const ms = h.projectiles.filter((q) => q.kind === 'minion')
    expect(ms).toHaveLength(BOSS.summonCount[1])
    // sağdaki oyuncu: sıra soldan çıkıp sağa yürür
    for (const q of ms) expect(q.vx).toBeGreaterThan(0)
    for (const q of ms) q.life = 0
    play(b, h, () => b.state === 'tired', 1)
    expect(b.state).toBe('tired')
  })

  it('yürüyüş: basılan yaratık boss’a fırlar, yolcuyu yakmaz; değince öbürleri kaçar ve boss uzun yorulur', () => {
    const b = fresh(['summon'], 3)
    const h = hostAt(200, FLOOR - 14)
    wake(b, h)
    play(b, h, () => h.projectiles.filter((q) => q.kind === 'minion').length === 2, 5)
    const q = h.projectiles.find((q) => q.kind === 'minion')!
    kickMinion(q, b, h)
    expect(q.kind).toBe('thrown')
    expect(Math.sign(q.vx)).toBe(Math.sign(b.x + b.w / 2 - q.x))
    const t = play(b, h, () => b.state === 'tired', 3)
    expect(b.state).toBe('tired')
    expect(t).toBeLessThan(2)
    expect(b.timer).toBeGreaterThan(BOSS.summonDazed - 0.1)
    expect(h.projectiles.some((q) => q.kind === 'minion' && (q.life ?? 1) > 0)).toBe(false)
  })

  it('yer sarsıntısı: işaret ≥ 0,6 sn, parçalar arası boşluk var, tehlike işaretlenen yere iner; sahanlıktaki oyuncu değmez', () => {
    for (const tier of [1, 2, 3] as const) {
      const b = fresh(['quake'], tier)
      const h = hostAt(250, FLOOR - 14)
      wake(b, h)
      const waves: { cols: number[]; warn: number; seg: Projectile[] }[] = []
      let was = ''
      play(b, h, () => {
        if (b.state === 'warn' && was !== 'warn') waves.push({ cols: [...(b.cols ?? [])], warn: 0, seg: [] })
        if (b.state === 'warn') waves[waves.length - 1].warn += DT
        if (b.state === 'attack' && was === 'warn') waves[waves.length - 1].seg = h.projectiles.filter((q) => q.kind === 'quake').map((q) => ({ ...q }))
        was = b.state
        return b.state === 'tired'
      })
      expect(waves).toHaveLength(BOSS.quakeWaves[tier - 1])
      for (const w of waves) {
        expect(w.warn).toBeGreaterThanOrEqual(BOSS.warnMin)
        // kaymalı dalgada arenanın kıyısına taşan parça düşer: en az iki, en çok kademenin parça sayısı
        expect(w.cols.length).toBeGreaterThanOrEqual(2)
        expect(w.cols.length).toBeLessThanOrEqual(BOSS.quakeZones[tier - 1])
        // parçalar arası en az bir buçuk oyuncu genişliği boşluk (zayıf oyuncu sığar)
        for (let i = 1; i < w.cols.length; i++) expect(w.cols[i] - w.cols[i - 1] - BOSS.quakeW).toBeGreaterThan(40)
        // dikenler işaretlenen yerlerin tam üstünde, arenanın içinde
        const xs = w.seg.map((q) => q.x + q.w / 2)
        for (const c of w.cols) expect(xs.some((x) => Math.abs(x - c) < BOSS.quakeW / 2)).toBe(true)
        for (const q of w.seg) {
          expect(q.x).toBeGreaterThanOrEqual(b.min - 1)
          expect(q.x + q.w).toBeLessThanOrEqual(b.max + b.w + 1)
          // zeminde: sahanlıktaki (2 karo yukarıdaki) oyuncunun ayağı dikenin üstünde kalır
          expect(q.y + q.h).toBe(FLOOR)
          expect(FLOOR - 2 * 16).toBeLessThan(q.y)
        }
      }
      expect(b.state).toBe('tired')
    }
  })

  it('ışınlanma: iniş yeri işarette ve kaybolma sırasında belli; çıkınca tam orada, inişte iki yana şok dalgası; kademe 3 iki kez', () => {
    for (const tier of [2, 3] as const) {
      const b = fresh(['teleport'], tier)
      const h = hostAt(180, FLOOR - 14)
      wake(b, h)
      const cues: number[] = []
      const lands: number[] = []
      let vanished = 0
      let was = false
      play(b, h, () => {
        const c = bossCues(b, h)
        if (c.length && cues[cues.length - 1] !== c[0]) cues.push(c[0])
        if (b.hidden && !was) vanished++
        if (!b.hidden && was) lands.push(b.x + b.w / 2)
        was = b.hidden
        return b.state === 'tired'
      })
      expect(vanished).toBe(tier === 3 ? 2 : 1)
      expect(lands).toHaveLength(vanished)
      for (const l of lands) expect(cues.some((c) => Math.abs(c - l) < 1)).toBe(true)
      // her inişte iki yana şok dalgası (ömürleri kısa: olay ve ilk doğuş sayılır)
      expect(h.events.filter((e) => e.type === 'bossSlam')).toHaveLength(vanished)
    }
    const b = fresh(['teleport'], 2)
    const h = hostAt(180, FLOOR - 14)
    wake(b, h)
    play(b, h, () => b.hidden, 5)
    expect(touchBoss(b, hostAt(b.x + 2, b.y + 4))).toBeNull()
  })

  it('öfke evresi: can yarıya inince bir kez bossFx fury, hızlanır, hamle listesine fury hamlesi eklenir; fury yazmayan boss etkilenmez', () => {
    const d = def(['dive', 'throw'], 3, { hp: 4, fury: 'quake' })
    const b = makeBoss(d, 260, FLOOR, 100, 420)
    const h = hostAt(200, FLOOR - 14)
    const hit = () => {
      b.state = 'tired'
      const s = hostAt(b.x + 4, b.y - 10)
      s.player.vy = 120
      expect(touchBoss(b, s)).toBe('hit')
      return s.events
    }
    const slow = b.def.speed
    expect(hit().some((e) => e.type === 'bossFx')).toBe(false)
    expect(b.furious).toBe(false)
    const ev = hit()
    expect(ev.filter((e) => e.type === 'bossFx' && e.what === 'fury')).toHaveLength(1)
    expect(b.furious).toBe(true)
    // üçüncü vuruş yeniden olay üretmez
    b.hp = 2
    expect(hit().some((e) => e.type === 'bossFx')).toBe(false)
    // öfkede hamle listesine quake eklenir: eski formülle (can gittikçe) üç hamle de sırayla oynanır
    const seen: string[] = []
    for (let i = 0; i < 6; i++) {
      b.hp = 3 - (i % 3)
      b.state = 'hurt'
      b.timer = 0
      updateBoss(b, h, DT)
      seen.push(b.move)
    }
    expect(new Set(seen)).toEqual(new Set(['dive', 'throw', 'quake']))
    expect(slow).toBe(b.def.speed)
    // fury yazmayan boss: hiç öfke evresi yok
    const plain = makeBoss(def(['dive'], 3), 260, FLOOR, 100, 420)
    plain.hp = 2
    plain.state = 'tired'
    const s = hostAt(plain.x + 4, plain.y - 10)
    s.player.vy = 120
    touchBoss(plain, s)
    expect(plain.furious).toBe(false)
    expect(s.events.some((e) => e.type === 'bossFx')).toBe(false)
  })

  it('rastgelelik yok: yeni hamleler aynı girdiyle iki kez aynı izi verir', () => {
    const trace = (move: BossDef['moves'][number]) => {
      const b = fresh([move], 3)
      const h = hostAt(200, FLOOR - 14)
      let hash = 0x811c9dc5
      updateBoss(b, h, DT)
      play(b, h, () => {
        hash = Math.imul(hash ^ (Math.round(b.x * 8) + Math.round(b.y * 8) + h.projectiles.length * 131 + b.state.length), 0x01000193)
        return false
      }, 12)
      return hash
    }
    for (const m of ['shield', 'summon', 'quake', 'teleport'] as const) expect(trace(m)).toBe(trace(m))
  })

  it('arena: quake hamlesi (ya da fury) olan boss için arenaya sahanlık eklenir', async () => {
    const { buildArena } = await import('../game/finales')
    const moves = BOSSES.istanbul.moves
    const row = (city: 'istanbul') => buildArena(city)[17]
    const base = row('istanbul')
    BOSSES.istanbul.moves = ['dive', 'quake']
    try {
      expect(row('istanbul')).not.toBe(base)
      expect(row('istanbul')).toContain('====')
    } finally {
      BOSSES.istanbul.moves = moves
    }
    expect(row('istanbul')).toBe(base)
  })
})

describe('boss motoru (18 Aralık 2026): tohumlu yapay zekâ ve mermisiz hamleler', () => {
  const mk = (moves: BossDef['moves'], tier: 1 | 2 | 3 = 3, rot = 0, extra: Partial<BossDef> = {}) => makeBoss({ ...BOSSES.istanbul, moves, tier, hp: 40, ...extra }, 260, FLOOR, 100, 420, rot)
  /** oyuncu `px`te sabit; boss işaret → saldırı → yorgunluk → vuruş döngüsünü tamamlar, her hamlenin adı sırayla döner */
  function rounds(b: Boss, px: number, n: number) {
    const h = hostAt(px, FLOOR - 14)
    const names: string[] = []
    let guard = 0
    let last = ''
    while (names.length < n && guard++ < 400 * 120) {
      h.player.x = px
      updateBoss(b, h, DT)
      for (const q of h.projectiles) {
        q.x += q.vx * DT
        q.vy = (q.vy ?? 0) + (q.g ?? 0) * DT
        q.y += q.vy * DT
        if (q.life !== undefined) q.life -= DT
      }
      h.projectiles = h.projectiles.filter((q) => (q.life === undefined || q.life > 0) && q.y < FLOOR)
      if (b.state === 'tired' && b.timer < (b.span ?? 0) - 0.3) {
        names.push(b.move)
        touchBoss(b, { ...h, player: { ...h.player, x: b.x + 4, y: b.y - 10, vy: 120 } })
      }
      last = b.state
    }
    void last
    return names
  }

  it('hamle sırası her denemede aynıdır: her can için sıradaki hamle; uzakta duran ya da kıpırdamayan oyuncu sırayı bozmaz', () => {
    const list: BossDef['moves'] = ['charge', 'hop', 'throw', 'sweep', 'rain']
    const want = ['charge', 'hop', 'throw', 'sweep', 'rain']
    for (const rot of [0, 1, 5]) for (const px of [120, 250, 400]) expect(rounds(mk(list, 3, rot), px, 5), `deneme ${rot}, x ${px}`).toEqual(want)
  })

  it('kaçırılan vuruşta aynı hamle yinelenir; öfkelenen boss önce yeni hamlesini oynar', () => {
    const b = mk(['charge', 'hop', 'sweep'], 3)
    b.def = { ...b.def, hp: 4, fury: 'rain' }
    const next = (hp: number, furious: boolean) => {
      b.hp = hp
      b.furious = furious
      b.state = 'hurt'
      b.timer = 0
      updateBoss(b, hostAt(250, FLOOR - 14), DT)
      return b.move
    }
    expect([next(4, false), next(4, false), next(3, false), next(2, true), next(2, true), next(1, true)]).toEqual(['charge', 'charge', 'hop', 'rain', 'rain', 'sweep'])
  })

  it('hiçbir boss kayıttaki bir hamlesini atlamaz (can 3 ve dörtten çok hamle dışında)', () => {
    for (const [id, d] of Object.entries(BOSSES)) {
      if (!d.fury || d.moves.length + 1 > 4) continue
      const b = mk(d.moves, d.tier)
      b.def = d
      const seen = new Set<string>()
      for (let hp = d.hp; hp > 0; hp--) {
        b.hp = hp
        b.furious = hp <= Math.ceil(d.hp / 2)
        b.state = 'hurt'
        b.timer = 0
        updateBoss(b, hostAt(250, FLOOR - 14), DT)
        seen.add(b.move)
      }
      expect([...new Set([...d.moves, d.fury])].filter((m) => !seen.has(m)), id).toEqual([])
    }
  })

  it('dibinde sağa sola oynayan yolcuda yüz çevirip titremez', () => {
    const b = mk(['sweep'], 3)
    const h = hostAt(b.x + b.w / 2, FLOOR - 80)
    updateBoss(b, h, DT)
    const was = b.dir
    for (let i = 0; i < 60; i++) {
      h.player.x = b.x + b.w / 2 - h.player.w / 2 + (i % 2 ? 6 : -6)
      updateBoss(b, h, DT)
      expect(b.dir).toBe(was)
    }
  })

  it('işaret hiçbir zaman kısalmaz ve yorgunluk alt sınırı korunur (yeni hamleler dahil)', () => {
    for (const move of ['lunge', 'pull', 'swipe', 'crush', 'sweep', 'rain', 'quake', 'teleport', 'decoy', 'squeeze', 'skip', 'shadow', 'snare'] as const) {
      for (let r = 0; r < 5; r++) {
        const b = mk([move], 3, r)
        const h = hostAt(250, FLOOR - 14)
        updateBoss(b, h, DT)
        let warn = 0
        let was = ''
        for (let i = 0; i < 30 * 120 && b.state !== 'tired'; i++) {
          updateBoss(b, h, DT)
          if (b.state === 'warn') warn = warn || 0
          if (b.state === 'warn' && was !== 'warn' && !warn) warn = b.timer
          was = b.state
        }
        expect(warn, move).toBeGreaterThanOrEqual(BOSS.warnMin - 1e-6)
        expect(b.span!, move).toBeGreaterThanOrEqual(BOSS.tiredMin)
      }
    }
  })

  it('atılma (lunge): iniş yeri işarette bellidir ve kilitlenir, boss tam oraya iner, uçarken gövdesi yakar, altından geçilir', () => {
    const b = mk(['lunge'], 2)
    const h = hostAt(400, FLOOR - 14)
    updateBoss(b, h, DT)
    let warn = 0
    let locked = NaN
    let cue = NaN
    let t = 0
    while (b.state !== 'attack' && t < 5) {
      updateBoss(b, h, DT)
      if (b.state === 'warn') {
        warn += DT
        const c = bossCues(b, h)
        expect(c).toHaveLength(1)
        if (b.timer < BOSS.lungeLock) {
          if (Number.isNaN(locked)) locked = c[0]
          h.player.x = 130
          expect(bossCues(b, h)[0]).toBe(locked)
        }
        cue = bossCues(b, h)[0]
      }
      t += DT
    }
    expect(warn).toBeGreaterThan(0.95)
    let low = 0
    for (let i = 0; i < 400 && b.state === 'attack'; i++) {
      updateBoss(b, h, DT)
      if (b.state === 'attack') {
        low = Math.max(low, FLOOR - b.h - b.y)
        const up = FLOOR - b.h - b.y
        const under = { ...h, player: { ...h.player, x: b.x + b.w / 2 - 6, y: FLOOR - 14 } }
        if (up > 20) expect(touchBoss(b, under)).toBeNull()
      }
    }
    expect(low).toBeGreaterThan(BOSS.lungeArc - 4)
    expect(b.state).toBe('tired')
    expect(b.x + b.w / 2).toBeCloseTo(cue, 0)
    b.state = 'attack'
    expect(touchBoss(b, { ...h, player: { ...h.player, x: b.x + 2, y: FLOOR - 14 } })).toBe('kill')
  })

  it('çekim (pull): menzildeki oyuncu boss’a sürüklenir (yumuşak başlar, yakında güçlenir, koşudan yavaş), dash bağışık; sonu işaretli ısırık', () => {
    for (const tier of [2, 3] as const) {
      const b = mk(['pull'], tier)
      const h = hostAt(150, FLOOR - 14)
      updateBoss(b, h, DT)
      let t = 0
      while (b.state !== 'attack' && t < 5) {
        expect(bossPull(b, h.player, true)).toBe(0)
        updateBoss(b, h, DT)
        t += DT
      }
      expect(t).toBeGreaterThanOrEqual(BOSS.pullWarn - 0.02)
      // ilk an yumuşak: tam güce `pullRamp` sn'de varır
      const v0 = Math.abs(bossPull(b, h.player, true))
      expect(v0).toBeLessThan(BOSS.pullSpeed[tier - 1] * 0.2)
      for (let i = 0; i < BOSS.pullRamp * 120 + 2; i++) updateBoss(b, h, DT)
      const far = { ...h.player, x: b.x + b.w / 2 - BOSS.pullReach + 4 }
      const near = { ...h.player, x: b.x + b.w + 6 }
      const vf = bossPull(b, far, true)
      const vn = bossPull(b, near, true)
      expect(vf).toBeGreaterThan(BOSS.pullSpeed[tier - 1] * 0.95)
      expect(Math.abs(vn)).toBeGreaterThan(vf)
      expect(Math.abs(vn)).toBeLessThan(80)
      expect(bossPull(b, far, false)).toBeCloseTo(vf * BOSS.pullAir)
      expect(bossPull(b, { ...far, dashTime: 0.1 }, true)).toBe(0)
      expect(bossPull(b, { ...h.player, x: b.x - BOSS.pullReach - 20 }, true)).toBe(0)
      expect(vn).toBeLessThan(0)
      // çekiş biter, ısırık işareti: sürükleme durur, iki yan yerde belli
      for (let i = 0; i < 10 * 120 && b.state === 'attack'; i++) updateBoss(b, h, DT)
      expect(b.state).toBe('warn')
      expect(bossPull(b, near, true)).toBe(0)
      expect(bossCues(b, h)).toHaveLength(2)
      expect(bossZone(b)).toBeNull()
      for (let i = 0; i < 2 * 120 && b.state === 'warn'; i++) updateBoss(b, h, DT)
      expect(b.state).toBe('attack')
      const z = bossZone(b)!
      expect(touchBoss(b, { ...h, player: { ...near, y: FLOOR - 14 } })).toBe('kill')
      expect(touchBoss(b, { ...h, player: { ...near, x: z.x - 4 - near.w, y: FLOOR - 14 } })).toBeNull()
      expect(touchBoss(b, { ...h, player: { ...near, y: FLOOR - 14 - 2 * BOSS.swipeH } })).toBeNull()
      for (let i = 0; i < 2 * 120 && b.state === 'attack'; i++) updateBoss(b, h, DT)
      expect(b.state).toBe('tired')
      expect(bossPull(b, h.player, true)).toBe(0)
      expect(bossZone(b)).toBeNull()
    }
  })

  it('savurma (swipe): hep oyuncuya vurur, bir adım yaklaşır; vuracağı yer işarette bellidir; kademe 3 son vuruşta o yana tek dalga yollar', () => {
    for (const tier of [2, 3] as const) {
      const b = mk(['swipe'], tier)
      const h = hostAt(150, FLOOR - 14)
      updateBoss(b, h, DT)
      let was = ''
      let hits = 0
      let cue = 0
      let waves = 0
      for (let i = 0; i < 20 * 120 && b.state !== 'tired'; i++) {
        updateBoss(b, h, DT)
        if (b.state === 'warn' && was !== 'warn') cue = bossCues(b, h)[0]
        if (b.state === 'warn') expect(bossCues(b, h)).toEqual([cue])
        if (b.state === 'attack' && was !== 'attack') {
          hits++
          const z = bossZone(b)!
          expect(z.w).toBe(swipeReach(b))
          expect(z.x + z.w / 2).toBeCloseTo(cue, 3)
          // vuruş oyuncunun yanındadır, boş yana gitmez
          expect(b.dir).toBe(Math.sign(h.player.x + h.player.w / 2 - (b.x + b.w / 2)))
          expect(touchBoss(b, { ...h, player: { ...h.player, x: z.x + 8, y: FLOOR - 14 } })).toBe('kill')
          expect(touchBoss(b, { ...h, player: { ...h.player, x: z.x + 8, y: FLOOR - 14 - 2 * BOSS.swipeH } })).toBeNull()
          expect(touchBoss(b, { ...h, player: { ...h.player, x: b.dir > 0 ? z.x + z.w + 4 : z.x - 18, y: FLOOR - 14 } })).toBeNull()
          const live = h.projectiles.filter((q) => q.kind === 'wave')
          waves = live.length
          for (const q of live) expect(Math.sign(q.vx)).toBe(b.dir)
          // yolcu boss'un üstünden aşıp öbür yana geçer: sıradaki vuruş oraya döner
          h.player.x = b.dir > 0 ? b.x - 60 : b.x + b.w + 50
        }
        was = b.state
      }
      expect(hits).toBe(BOSS.swipeCount[tier - 1])
      expect(waves).toBe(tier === 3 ? 1 : 0)
      expect(bossZone(b)).toBeNull()
    }
  })

  it('ezme (crush): çatlak şeritleri işaretli yerlerde, aralarında durulacak boşluk var, sırayla açılır, sonunda yorulur', () => {
    for (const tier of [2, 3] as const) {
      const b = mk(['crush'], tier)
      const h = hostAt(150, FLOOR - 14)
      updateBoss(b, h, DT)
      let cues: number[] = []
      const born: { t: number; xs: number[] }[] = []
      const seen = new Set<number>()
      let t = 0
      for (let i = 0; i < 20 * 120 && b.state !== 'tired'; i++) {
        updateBoss(b, h, DT)
        t += DT
        if (b.state === 'warn') cues = [...bossCues(b, h)]
        // açılmamış şeridin işareti dikeni çıkana dek durur: her an işaretli + açılmış = bütün şeritler
        if (b.state === 'attack') for (const c of cues) expect(bossCues(b, h).includes(c) || [...seen, ...h.projectiles.map((q) => q.x)].some((x) => Math.abs(x - (c - BOSS.crushW / 2)) < 1)).toBe(true)
        const fresh = h.projectiles.filter((q) => q.kind === 'quake' && !seen.has(q.x))
        fresh.forEach((q) => seen.add(q.x))
        if (fresh.length) born.push({ t, xs: fresh.map((q) => q.x) })
        for (const q of h.projectiles) if (q.life !== undefined) q.life -= DT
        h.projectiles = h.projectiles.filter((q) => q.life === undefined || q.life > 0)
      }
      expect(cues.length).toBeGreaterThanOrEqual(2)
      const cx = b.x + b.w / 2
      const offs = [...new Set(cues.map((c) => Math.round(Math.abs(c - cx))))].sort((x, y) => x - y)
      expect(offs[0] - BOSS.crushW / 2 - b.w / 2).toBeGreaterThan(24)
      for (let i = 1; i < offs.length; i++) expect(offs[i] - offs[i - 1] - BOSS.crushW).toBeGreaterThan(40)
      for (const c of cues) {
        expect(c - BOSS.crushW / 2).toBeGreaterThanOrEqual(b.min)
        expect(c + BOSS.crushW / 2).toBeLessThanOrEqual(b.max + b.w)
      }
      expect(born.length).toBe(offs.length)
      for (let i = 1; i < born.length; i++) expect(born[i].t - born[i - 1].t).toBeGreaterThan(BOSS.crushStep - 0.05)
      expect(b.state).toBe('tired')
    }
  })

  it('deneme sayısı ölünce artar ve tohuma karışır (İkizler)', () => {
    const b = mk(['hop', 'charge', 'sweep'], 3, 0)
    const s0 = b.seed
    resetBoss(b)
    expect(b.rot).toBe(1)
    expect(b.seed).not.toBe(s0)
  })

  it('ikizler sahanlığın altına inmez: iki yanına iner, tepeleri açık kalır', () => {
    const worlds = ALL_LEVELS.filter((l) => [...BOSSES[l.city].moves, BOSSES[l.city].fury].includes('decoy')).map((l) => new World(l).boss!)
    const decked = worlds.filter((b) => b.perch)
    expect(decked.length).toBeGreaterThan(2)
    for (const real of decked)
      for (let rot = 0; rot < 6; rot++) {
        const b: Boss = { ...makeBoss({ ...real.def, moves: ['decoy'], fury: undefined }, real.x, real.floor, real.min, real.max, rot), perch: real.perch }
        const h = hostAt(real.min + 10, real.floor - 14)
        for (let i = 0; i < 600 && b.state !== 'warn'; i++) updateBoss(b, h, DT)
        const spots = bossCues(b, h).map((c) => c - b.w / 2)
        expect(spots).toHaveLength(3)
        for (const x of spots) {
          expect(x + b.w <= b.perch![0] || x >= b.perch![1], real.def.name).toBe(true)
          expect(x >= b.min && x <= b.max, real.def.name).toBe(true)
        }
      }
  })

  it('ikizler geniş sahanlıkta da kaybolmaz: boss hep arenada kalır (düzenleyici haritası)', () => {
    for (const wide of [4, 6, 8])
      for (let rot = 0; rot < 20; rot++) {
        const def: BossDef = { ...BOSSES.valensiya, moves: ['decoy'], fury: undefined }
        const b = makeBoss(def, 300, FLOOR, 0, 352 - def.w, rot)
        const mid = (b.min + b.max + b.w) / 2
        b.perch = [mid - wide * 8, mid + wide * 8]
        const h = hostAt(b.min + 10, FLOOR - 14)
        for (let i = 0; i < 2400; i++) updateBoss(b, h, DT)
        expect(b.x >= b.min && b.x <= b.max, `${wide} karo, ${rot}: ${b.x}`).toBe(true)
      }
  })

  it('ikizler: iniş yerleri baştan belli ve sabit, gerçek tek; sahte zararsızca dağılır, gerçeğe basınca can gider', () => {
    for (const tier of [2, 3] as const)
      for (let rot = 0; rot < 6; rot++) {
        const b = mk(['decoy'], tier, rot)
        const h = hostAt(110, FLOOR - 14)
        for (let i = 0; i < 400 && (b.state as string) !== 'warn'; i++) updateBoss(b, h, DT)
        const spots = [...bossCues(b, h)]
        expect(spots).toHaveLength(3)
        for (let i = 1; i < 3; i++) expect(spots[i] - spots[i - 1]).toBeGreaterThan(b.w + 24)
        expect(b.timer).toBeGreaterThanOrEqual(BOSS.warnMin)
        for (let i = 0; i < 900 && (b.state as string) !== 'tired'; i++) {
          expect(bossCues(b, h)).toEqual(spots)
          updateBoss(b, h, DT)
        }
        expect(b.state).toBe('tired')
        expect(b.y).toBeCloseTo(FLOOR - b.h)
        const fakes = bossTwins(b)
        expect(fakes).toHaveLength(2)
        // üç eş üç ayrı işaretli yerde
        expect([b.x, ...fakes.map((q) => q.x)].map((x) => Math.round(x + b.w / 2)).sort((p, q) => p - q)).toEqual(spots.map(Math.round))
        const above = (x: number) => ({ ...h, prevFeet: b.y, player: { ...h.player, x: x + b.w / 2 - 6, y: b.y - 10, vy: 120 } })
        const hp = b.hp
        const s0 = above(fakes[0].x)
        expect(touchBoss(b, s0)).toBeNull()
        expect(popTwin(b, s0)).toBe(true)
        expect(b.hp).toBe(hp)
        expect(bossTwins(b)).toHaveLength(1)
        // dağılan sahte bir daha sayılmaz; yandan değmek hiçbir şey yapmaz
        expect(popTwin(b, s0)).toBe(false)
        const side = { ...h, prevFeet: FLOOR, player: { ...h.player, x: fakes[1].x - 6, y: FLOOR - 14, vy: 0 } }
        expect(popTwin(b, side)).toBe(false)
        expect(popTwin(b, above(b.x))).toBe(false)
        expect(touchBoss(b, above(b.x))).toBe('hit')
        expect(bossTwins(b)).toHaveLength(0)
      }
  })

  it('kıskaç: önce yakın uçtan, sonra öbür uçtan; duran oyuncuya iki perde aynı anda varmaz, sıra 2. turda ters', () => {
    for (const tier of [2, 3] as const)
      for (const px of [104, 200, 262, 330, 420]) {
        const b = mk(['squeeze'], tier)
        const h = hostAt(px, FLOOR - 14)
        const seen = new Map<object, { low: boolean; at: number }>()
        const reach: { t: number; low: boolean; n: number }[] = []
        const lowFirst: boolean[] = []
        for (let i = 0; i < 30 * 120 && (b.state as string) !== 'tired'; i++) {
          const was = b.state
          const cues = squeezeCurtains(b)
          updateBoss(b, h, DT)
          if (b.state === 'warn' && was !== 'warn') {
            const [first, second] = squeezeCurtains(b)
            expect(first.low).toBe(!second.low)
            expect(first.dir).toBe(-second.dir)
            // ilk perde oyuncuya yakın uçtan
            expect(Math.abs(first.x - px - 6)).toBeLessThanOrEqual(Math.abs(second.x - px - 6))
            lowFirst.push(first.low)
          }
          for (const q of h.projectiles) {
            const was2 = seen.get(q)
            if (!was2) {
              const k = q.kind === 'low'
              expect(k || q.kind === 'high').toBe(true)
              // ekranda işaretlenen uçtan ve işaretlenen türden çıkar
              expect(cues.some((c) => c.low === k && Math.abs(c.x - (q.x + q.w / 2)) < 0.01)).toBe(true)
              // yüksek perdenin altında ayakta durulur; alçak perde zıplamayla aşılır
              if (k) expect(q.h).toBeLessThanOrEqual(BOSS.swipeH)
              else expect(FLOOR - (q.y + q.h)).toBeGreaterThanOrEqual(14 + 8)
              seen.set(q, { low: k, at: q.x })
            }
            const x0 = q.x
            q.x += q.vx * DT
            q.life! -= DT
            if ((x0 + 4 - px - 6) * (q.x + 4 - px - 6) <= 0) reach.push({ t: i * DT, low: q.kind === 'low', n: b.n })
          }
          h.projectiles = h.projectiles.filter((q) => q.life! > 0)
        }
        expect(b.state).toBe('tired')
        expect(lowFirst).toEqual(tier === 3 ? [true, false] : [true])
        expect(reach.length).toBeGreaterThanOrEqual(tier === 3 ? 3 : 1)
        for (let i = 1; i < reach.length; i++) expect(reach[i].t - reach[i - 1].t, `${px}`).toBeGreaterThan(0.8)
      }
  })

  it('gövdenin görünüm saatleri süreyi değiştirmez: iniş ve öfkelenme anı işlenir', () => {
    const b = mk(['hop'], 3)
    const h = hostAt(300, FLOOR - 14)
    for (let i = 0; i < 900 && b.landT === undefined; i++) updateBoss(b, h, DT)
    expect(b.landT).toBe(0)
    expect(b.y).toBeCloseTo(FLOOR - b.h)
    const f = mk(['hop'], 3, 0, { hp: 4, fury: 'swipe' })
    f.state = 'tired'
    f.hp = 3
    f.timer = 1
    expect(touchBoss(f, { ...h, prevFeet: f.y, player: { ...h.player, x: f.x + 4, y: f.y - 10, vy: 120 } })).toBe('hit')
    expect(f.rageT).toBe(0)
    updateBoss(f, h, DT)
    expect(f.rageT).toBeCloseTo(DT)
    resetBoss(f)
    expect(f.rageT).toBeUndefined()
  })
})

describe('arenayı kullanan hamleler: halat, gölge, kapan, ralli', () => {
  type Move = BossDef['moves'][number]
  const NEW: Move[] = ['skip', 'shadow', 'snare', 'rally']
  const make = (move: Move, tier: 2 | 3): Boss => {
    const b = makeBoss({ ...BOSSES.kocaeli, moves: [move], tier, hp: 4 }, 250, FLOOR, 100, 410)
    b.state = 'intro'
    b.timer = 0
    return b
  }
  /** bir adım: boss, sonra mermiler (dünyadaki gibi) */
  const tick = (b: Boss, h: BossHost) => {
    updateBoss(b, h, DT)
    for (const q of h.projectiles) {
      q.x += q.vx * DT
      if (q.life !== undefined) q.life -= DT
    }
    h.projectiles = h.projectiles.filter((q) => (q.life ?? 1) > 0)
  }
  const until = (b: Boss, h: BossHost, ok: () => boolean, secs = 15) => {
    let t = 0
    for (; t < secs && !ok(); t += DT) tick(b, h)
    expect(ok()).toBe(true)
    return t
  }

  it('halat (skip): bütün arena yalnız vuruş anında yanar, aralıklar zıplamadan uzun, zıplayan geçer, eş düşünce ritim donmaz', () => {
    for (const tier of [2, 3] as const) {
      const b = make('skip', tier)
      const h = hostAt(150, FLOOR - 14)
      tick(b, h)
      expect(b.timer).toBeGreaterThanOrEqual(BOSS.skipWarn - DT)
      const beats = skipBeats(b)
      expect(beats).toHaveLength(tier + 1)
      for (let i = 1; i < beats.length; i++) expect(beats[i] - beats[i - 1] - 2 * BOSS.skipHalf).toBeGreaterThan(0.7)
      until(b, h, () => b.state === 'attack')
      h.player.dead = tier === 3
      let hot = 0
      while (b.state === 'attack') {
        const z = bossZone(b)
        const near = beats.some((x) => Math.abs(x - b.aux!) < BOSS.skipHalf - DT)
        if (near) expect(z).not.toBeNull()
        if (z) {
          hot += DT
          expect(skipRope(b)!.up).toBeLessThan(0.15)
          for (const x of [b.min + 2, b.max + b.w - 14]) {
            expect(touchBoss(b, { ...h, player: { ...h.player, x, y: FLOOR - 14 } })).toBe('kill')
            expect(touchBoss(b, { ...h, player: { ...h.player, x, y: FLOOR - 14 - 12 } })).toBeNull()
          }
        }
        tick(b, h)
      }
      expect(hot).toBeCloseTo(beats.length * 2 * BOSS.skipHalf, 1)
      expect(b.state).toBe('tired')
    }
  })

  it('gölge (shadow): işarette zararsız, sonra oyuncunun izini aynı gecikmeyle yürür; duran yanar, koşan yanmaz; boss havada, sonunda iner', () => {
    for (const tier of [2, 3] as const) {
      const b = make('shadow', tier)
      const h = hostAt(120, FLOOR - 14)
      const path: number[] = []
      const move = () => {
        h.player.x += 60 * DT
        tick(b, h)
        path.push(h.player.x + 6)
      }
      while (b.state !== 'attack') {
        expect(bossZone(b)).toBeNull()
        move()
      }
      expect(b.y).toBeCloseTo(FLOOR - BOSS.shadowHover - b.h)
      for (let i = 0; i < 120; i++) {
        move()
        const want = path[Math.max(0, path.length - 1 - Math.round(BOSS.shadowDelay[tier - 1] / DT))]
        expect(Math.abs(bossShadow(b)!.x - want)).toBeLessThan(3)
        expect(touchBoss(b, h)).toBeNull()
      }
      // asılı gövde zararsız: altında zıplayıp yukarı dash atan yanmaz
      expect(touchBoss(b, { ...h, player: { ...h.player, x: b.x + 4, y: b.y + b.h - 6 } })).toBeNull()
      // durunca gölge yetişir
      const t = until(b, h, () => touchBoss(b, h) === 'kill', 2)
      expect(t).toBeGreaterThan(BOSS.shadowDelay[tier - 1] * 0.6)
      until(b, h, () => b.state === 'tired')
      expect(bossZone(b)).toBeNull()
      expect(b.span!).toBeGreaterThan(BOSS.tired.shadow * 0.8)
      until(b, h, () => b.y >= FLOOR - b.h - 0.01, 1)
    }
  })

  it('kapan (snare): kapanlar işaretli yere kurulur; kapanın yanına çekilen boss uzun yorulur, çekilmeyen birkaç sıçrayıştan sonra kısa', () => {
    for (const tier of [2, 3] as const) {
      const b = make('snare', tier)
      const h = hostAt(150, FLOOR - 14)
      tick(b, h)
      const spots = [...bossCues(b, h)]
      expect(spots).toHaveLength(2)
      until(b, h, () => b.n === 1)
      const traps = h.projectiles.filter((q) => q.kind === 'trap')
      expect(traps.map((q) => q.x + q.w / 2)).toEqual(spots)
      // kapanın yanında durulacak güvenli ve boss'u yakalatan yer: her iki yanda en az 24 px
      const safe = BOSS.snareW / 2 + 6
      expect(BOSS.snareReach - safe).toBeGreaterThan(24)
      h.player.x = spots[0] + 36 - 6
      until(b, h, () => b.timer < BOSS.snareLock - DT)
      const ring = bossCues(b, h)[0]
      h.player.x = spots[1] - 60
      until(b, h, () => b.state === 'attack')
      until(b, h, () => b.state === 'tired')
      expect(b.x + b.w / 2).toBeCloseTo(ring, 3)
      expect(b.n).toBe(1)
      expect(b.span!).toBeGreaterThanOrEqual(BOSS.snareHeld)
      tick(b, h)
      expect(h.projectiles.some((q) => q.kind === 'trap')).toBe(false)
      // kapandan uzakta (arenanın ortasında) duran oyuncu boss'u yakalatamaz: yine de kilitlenmez, yorulur
      const f = make('snare', tier)
      const mid = hostAt((spots[0] + spots[1]) / 2 - 6, FLOOR - 14)
      until(f, mid, () => f.state === 'tired', 20)
      expect(f.n).toBe(BOSS.snareLeaps[tier - 1])
      expect(f.span!).toBeGreaterThanOrEqual(BOSS.tiredMin)
      expect(f.span!).toBeLessThan(BOSS.snareHeld - 1)
      tick(f, mid)
      expect(mid.projectiles.some((q) => q.kind === 'trap')).toBe(false)
    }
  })

  it('ralli (rally): aynı anda tek top; sektirilen top boss’u hemen yorar, kademe 3 ilkini tutup hızlı atar; sektirmeyen de bitirir', () => {
    for (const tier of [2, 3] as const) {
      const b = make('rally', tier)
      const h = hostAt(110, FLOOR - 14)
      const speeds: number[] = []
      for (let back = 0; back < (tier === 3 ? 2 : 1); back++) {
        until(b, h, () => h.projectiles.some((q) => q.kind === 'orb'))
        const orb = h.projectiles.find((q) => q.kind === 'orb')!
        speeds.push(Math.abs(orb.vx))
        until(b, h, () => orb.x < h.player.x + 30)
        bounceOrb(orb, h)
        expect(b.state).toBe('attack')
        until(b, h, () => b.state !== 'attack')
        expect(h.projectiles.some((q) => q.kind === 'orb')).toBe(false)
        if (back === 0 && tier === 3) {
          expect(b.state).toBe('warn')
          expect(b.timer).toBeGreaterThanOrEqual(BOSS.warnMin)
        }
      }
      expect(b.state).toBe('tired')
      expect(b.n).toBe(1)
      expect(b.span!).toBeGreaterThanOrEqual(BOSS.rallyDazed)
      if (tier === 3) expect(speeds[1]).toBeGreaterThan(speeds[0])
      const f = make('rally', tier)
      const j = hostAt(110, FLOOR - 14)
      let most = 0
      until(f, j, () => {
        most = Math.max(most, j.projectiles.filter((q) => q.kind === 'orb' && q.x + q.w > j.player.x).length)
        return f.state === 'tired'
      })
      expect(most).toBe(1)
      expect(f.n).toBe(BOSS.rallyCount[tier - 1])
    }
  })

  const arena = (move: Move) => {
    const w = new World(LEVELS.find((l) => l.id === 'ankara')!)
    w.enemies.length = 0
    w.turrets.length = 0
    const o = w.boss!
    w.boss = makeBoss({ ...o.def, moves: [move], tier: 3, hp: 4 }, o.x, o.floor, o.min, o.max)
    Object.assign(w.player, { x: o.min + 60, y: o.floor - w.player.h })
    return w
  }

  it('dünyada dash topu geri sektirir, dash’siz değmek yakar', () => {
    for (const dash of [true, false]) {
      const w = arena('rally')
      const p = w.player
      w.step(DT, emptyInput())
      p.facing = 1
      w.projectiles.push({ x: p.x + p.w + 8, y: w.boss!.floor - 13, w: 10, h: 10, vx: -140, kind: 'orb', life: 3 })
      for (let i = 0; i < 24; i++) w.step(DT, { ...emptyInput(), dashPressed: dash && i === 0 })
      expect(p.dead).toBe(!dash)
      expect(w.projectiles.some((q) => q.kind === 'back' && q.vx > 0)).toBe(dash)
      expect(w.events.some((e) => e.type === 'bossFx' && e.what === 'rallyBack')).toBe(dash)
    }
  })

  it('anlık görüntü: her yeni hamlenin ortasından geri yüklenen dövüş aynı sürer', () => {
    for (const move of NEW) {
      const w = arena(move)
      const run = (n: number, from: number) => {
        for (let i = from; i < from + n; i++) w.step(DT, { ...emptyInput(), right: i % 200 < 100, left: i % 200 >= 100, jump: i % 90 < 30, jumpPressed: i % 90 === 0 })
        const b = w.boss!
        return JSON.stringify([b.state, b.move, b.x, b.y, b.timer, b.aux, b.n, b.trail, b.cols, w.projectiles, w.player.x, w.player.y, w.deaths])
      }
      run(360, 0)
      expect(w.boss!.move).toBe(move)
      const s = snapshot(w)
      const a = run(400, 360)
      restore(w, s)
      expect(run(400, 360), move).toBe(a)
    }
  })
})
