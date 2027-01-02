import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS, bossLevel } from '../game/levels'
import { AIR, AUNT, BELT, CHASE, CHIMNEY, EMPTY, FALLS, FAST_RUN, FLIGHT, GLIDE, FROST_CYCLE, SINK, WING, auntFacing, NITRO, PHYS, RHYTHM, SWIM, TIDE_CYCLE, World, restore, snapshot, tideFill, tidePhase } from '../game/sim'
import { solve } from '../scripts/solver'
import { ALL_CHALLENGES } from '../game/challenges'
import { T, emptyInput, type Input } from '../game/types'
import { mk, step } from './helpers/world'

/** Mekanik testleri (ortak ve Türkiye defterlerinin mekanikleri: halat, su, gelgit, kapılar, güçler, baca). Dosyalar süreye göre bölünmüştür: vitest dosyaları paralel koşar, çözücü testi olan yeni mekanik en kısa dosyaya ya da kendi dosyasına yazılır. */
/** İkinci defterin mekanikleri: halat (L), teleferik halatı (R), derin su (W). */

describe('geri doğuş', () => {
  it('yürüyen düşman doğuş yerinin dibine girmez: kıpırdamayan yolcu bayrakta döngüye düşmez, düşman gezmeyi sürdürür', () => {
    // [şehir, bayrak]: 23 ve 24 Aralık 2026 taramasında doğar doğmaz ölünen yerler
    for (const [id, flag] of [['atina', 1], ['isfahan', 0], ['dubrovnik', 16]] as const) {
      const w = new World(ALL_LEVELS.find((l) => l.id === id)!)
      w.started = true
      w.boss = null
      const c = w.checkpoints.find((q) => q.index === flag)!
      w.spawn = { x: c.x + (T - 12) / 2, y: c.y + T * 2 - 14 }
      w.respawn()
      const near = w.enemies.filter((e) => (e.kind === 'ground' || e.kind === 'spiky') && Math.abs(e.y - w.spawn.y) < 40 && Math.abs(e.x - w.spawn.x) < 20 * T)
      expect(near.length, id).toBeGreaterThan(0)
      const flips = near.map((e) => ({ dir: e.dir, n: 0 }))
      for (let i = 0; i < 20 * 120; i++) {
        w.step(1 / 120, emptyInput())
        w.events.length = 0
        near.forEach((e, k) => {
          if (e.dir !== flips[k].dir) flips[k] = { dir: e.dir, n: flips[k].n + 1 }
        })
        if (w.player.dead) break
      }
      expect(w.player.dead, `${id} ${flag}. bayrak`).toBe(false)
      for (const f of flips) expect(f.n, `${id}: titreme`).toBeLessThan(20 * 4)
    }
  })
})

describe('halat', () => {
  it('halatın alt ucuna ucu ucuna tutunan da yukarı tırmanır (elle oynanan Siem Reap: tuşa basılıyken asılı kalıyordu)', () => {
    const short = ['          ', '    L     ', '    L     ', '    L     ', '          ', ' P        ', '##########']
    let held = 0
    for (let y = 4 * T - 4; y < 4 * T; y += 0.25) {
      const w = mk(short)
      Object.assign(w.player, { x: 4 * T + 2, y, vx: 0, vy: 0, grounded: false })
      step(w, 1 / 60)
      if (w.player.hang !== 1) continue
      held++
      const y0 = w.player.y
      step(w, 0.4, { up: true })
      expect(y0 - w.player.y, `y ${y}`).toBeGreaterThan(8)
    }
    expect(held).toBeGreaterThan(4)
  })
  const map = ['          ', '    L     ', '    L     ', '    L     ', '    L     ', ' P  L     ', '##########']
  it('havadayken değince tutunulur, yukarı tırmanılır, zıplayınca bırakılır', () => {
    const w = mk(map)
    step(w, 0.5)
    step(w, 0.75, { right: true, jump: true }, true)
    expect(w.player.hang).toBe(1)
    // halatın ortasına çekildi
    expect(w.player.x + w.player.w / 2).toBeCloseTo(4 * T + T / 2, 0)
    const y0 = w.player.y
    step(w, 0.4, { up: true })
    expect(w.player.y).toBeLessThan(y0 - 20)
    // halatın tepesinden yukarı çıkılmaz
    step(w, 2, { up: true })
    expect(w.player.y).toBeGreaterThanOrEqual(T - 4)
    step(w, 0.05, { jump: true }, true)
    expect(w.player.hang).toBe(0)
    expect(w.player.vy).toBeLessThan(0)
    // halatın üstüne ya da yanına zıplayarak çıkılabilir
  })

  it('tutunmadan zıplayıp yeniden yakalayarak da tırmanılır (çözücü "yukarı" basmaz)', () => {
    const tall = ['          ', ...Array.from({ length: 12 }, () => '    L     '), ' P  L     ', '##########']
    const w = mk(tall)
    step(w, 0.5)
    step(w, 0.75, { right: true, jump: true }, true)
    const y0 = w.player.y
    for (let k = 0; k < 4; k++) step(w, 0.32, { jump: true }, true)
    expect(w.player.hang).toBe(1)
    expect(w.player.y).toBeLessThan(y0 - 16)
  })

  it('aşağı inerken halat biterse bırakır; dash halattan atılır', () => {
    const w = mk(map)
    step(w, 0.5)
    step(w, 0.75, { right: true, jump: true }, true)
    step(w, 2, { down: true })
    expect(w.player.hang).toBe(0)
    const w2 = mk(map)
    step(w2, 0.5)
    step(w2, 0.75, { right: true, jump: true }, true)
    w2.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
    expect(w2.player.hang).toBe(0)
    expect(w2.player.dashTime).toBeGreaterThan(0)
  })

  it('anlık görüntüyle geri yüklenir (çözücü)', () => {
    const w = mk(map)
    step(w, 0.5)
    step(w, 0.75, { right: true, jump: true }, true)
    const s = snapshot(w)
    step(w, 1, { down: true })
    restore(w, s)
    expect(w.player.hang).toBe(1)
  })
})

describe('teleferik halatı', () => {
  const map = ['            ', '            ', '  RRRRRRRR  ', '            ', '            ', ' P          ', '############']
  it('altından zıplayınca asılınır, elle ilerlenir, zıplayınca bırakılır', () => {
    const w = mk(map)
    step(w, 0.5)
    step(w, 0.5, { right: true, jump: true }, true)
    expect(w.player.hang).toBe(2)
    const x0 = w.player.x
    step(w, 1, { right: true })
    expect(w.player.x).toBeGreaterThan(x0 + PHYS.cableMove * 0.8)
    expect(w.player.hang).toBe(2)
    // halatın bittiği yerde durur
    step(w, 3, { right: true })
    expect(w.player.x + w.player.w / 2).toBeLessThan(10 * T)
    step(w, 0.05, { jump: true }, true)
    expect(w.player.hang).toBe(0)
    step(w, 1)
    expect(w.player.grounded).toBe(true)
  })
})

describe('derin su', () => {
  const map = ['            ', ' P          ', '###WWWWW####', '###WWWWW####', '###WWWWW####', '############']
  it('suya giren boğulmaz, yavaş batar, kulaçla yükselir ve karşı kıyıya çıkar', () => {
    const w = mk(map)
    step(w, 0.3)
    step(w, 0.6, { right: true })
    step(w, 0.5)
    expect(w.player.dead).toBe(false)
    expect(w.player.swim).toBe(true)
    expect(w.player.vy).toBeLessThanOrEqual(PHYS.swimSink)
    const y = w.player.y
    step(w, 0.1, { jump: true }, true)
    expect(w.player.y).toBeLessThan(y)
    // kulaç kulaç sağa yüz, kıyıya çık
    for (let k = 0; k < 20 && !(w.player.grounded && !w.player.swim && w.player.x > 8 * T); k++) step(w, 0.25, { right: true, jump: true }, true)
    expect(w.player.dead).toBe(false)
    expect(w.player.x).toBeGreaterThan(8 * T)
    expect(w.player.swim).toBe(false)
    expect(w.deaths).toBe(0)
  })

  it('suda zıplanmaz: açık suyun ortasında yüzeyden en çok bir karo kalkılır, kıyının dibinde kenara tırmanılır', () => {
    const lake = ['                    ', ' P                  ', '###WWWWWWWWWWWWWW###', '###WWWWWWWWWWWWWW###', '###WWWWWWWWWWWWWW###', '####################']
    const w = mk(lake)
    w.player.x = 10 * T
    w.player.y = 2 * T
    step(w, 0.5)
    expect(w.player.swim).toBe(true)
    let top = w.player.y
    for (let k = 0; k < 12; k++) {
      step(w, 0.25, { jump: true }, true)
      top = Math.min(top, w.player.y)
    }
    // yüzey 2. satırın tepesi: gövdenin üstü bir karodan fazla çıkmaz (eskiden ~3 karo sıçrıyordu)
    expect(top).toBeGreaterThan(2 * T - w.player.h - T)
    expect(w.player.dead).toBe(false)
  })

  it('aşağı basan dalar (batmaktan hızlı); yan yüze takılan geçidin ağzına kayar', () => {
    const deep = ['            ', ' P          ', ...Array.from({ length: 8 }, () => '###WWWWW####'), '############']
    const sink = mk(deep)
    const dive = mk(deep)
    for (const w of [sink, dive]) {
      step(w, 0.3)
      step(w, 0.6, { right: true })
      step(w, 0.3)
      expect(w.player.swim).toBe(true)
    }
    step(sink, 0.4)
    step(dive, 0.4, { down: true })
    expect(dive.player.vy).toBeGreaterThan(PHYS.swimSink)
    expect(dive.player.vy).toBeLessThanOrEqual(PHYS.swimDive)
    expect(dive.player.y).toBeGreaterThan(sink.player.y + 10)
    // su altı geçidi: havuzun sağ duvarında iki karo yüksek ağız; oyuncunun başı ağzın tavanından birkaç piksel yukarıda
    const tunnel = ['            ', ' P          ', '###WWWW#####', '###WWWW#####', '###WWWWWWWW#', '###WWWWWWWW#', '############']
    const g = mk(tunnel)
    g.player.x = 5 * T
    g.player.y = 4 * T - PHYS.swimAssist + 1
    g.player.vx = 0
    g.player.vy = 0
    g.step(1 / 120, emptyInput())
    expect(g.player.swim).toBe(true)
    step(g, 0.6, { right: true })
    expect(g.player.x).toBeGreaterThan(7 * T)
  })
  it('öldüren su (~) öldürmeye devam eder', () => {
    const w = mk(['            ', ' P          ', '###~~~~~####', '############'])
    step(w, 0.3)
    step(w, 1, { right: true })
    expect(w.deaths + (w.player.dead ? 1 : 0)).toBeGreaterThan(0)
  })
})

describe('co-op eşi', () => {
  const two = (w: World, secs: number, a: Partial<Input> = {}, b: Partial<Input> = {}, pressB = false) => {
    for (let i = 0; i < Math.round(secs * 120); i++) {
      w.step(1 / 120, { ...emptyInput(), ...a })
      w.stepPartner(1 / 120, { ...emptyInput(), ...b, jumpPressed: pressB && i === 0 })
    }
  }
  it('eş aynı dünyada yürür ve hatırayı toplar (ortak)', () => {
    const w = mk(['            ', ' P     C    ', '############'])
    w.enableCoop()
    w.started = true
    const x0 = w.player.x
    two(w, 1.2, {}, { right: true })
    expect(w.partner!.x).toBeGreaterThan(x0 + 60)
    expect(w.player.x).toBeCloseTo(x0, 0)
    expect(w.pickups[0].taken).toBe(true)
  })

  // co-op'ta Coop.tsx 'respawn' olayında eşi getirir (world.bringPartner): testte de aynısı
  const twoLoop = (w: World, secs: number, a: Partial<Input> = {}, b: Partial<Input> = {}) => {
    for (let i = 0; i < Math.round(secs * 120); i++) {
      w.step(1 / 120, { ...emptyInput(), ...a })
      w.stepPartner(1 / 120, { ...emptyInput(), ...b })
      if (w.events.some((e) => e.type === 'respawn')) w.bringPartner()
      w.events.length = 0
    }
  }
  it('eş düşerse ikisi birden son bayraktan doğar', () => {
    const w = mk(['             ', ' P   C       ', '#####^^^#####', '#############'])
    w.enableCoop()
    w.started = true
    const sx = w.spawn.x
    twoLoop(w, 0.6, { right: true })
    expect(w.pickups[0].taken).toBe(true)
    twoLoop(w, 1.2, {}, { right: true })
    expect(w.deaths).toBe(1)
    twoLoop(w, 1)
    expect(w.partner!.dead).toBe(false)
    expect(w.player.dead).toBe(false)
    // ikisi de başlangıç (bayrak) noktasında
    expect(Math.abs(w.player.x - sx)).toBeLessThan(4)
    expect(Math.abs(w.partner!.x - w.player.x)).toBeLessThan(16)
  })

  it('oyuncu düşerse de ikisi birden son bayraktan doğar', () => {
    const w = mk(['             ', ' P  C        ', '######^^^####', '#############'])
    w.enableCoop()
    w.started = true
    const sx = w.spawn.x
    twoLoop(w, 1.6, { right: true })
    expect(w.deaths).toBe(1)
    twoLoop(w, 1)
    expect(w.player.dead).toBe(false)
    expect(Math.abs(w.player.x - sx)).toBeLessThan(4)
    expect(Math.abs(w.partner!.x - w.player.x)).toBeLessThan(16)
  })

  it('ikisi birden düşerse bölüm bayraktan kurulur ve ikisi birlikte doğar', () => {
    const w = mk(['             ', ' P           ', '###^^^^^^^^^#', '#############'])
    w.enableCoop()
    w.started = true
    two(w, 0.8, { right: true }, { right: true })
    expect(w.player.dead || w.partner!.dead).toBe(true)
    let respawned = false
    for (let i = 0; i < 240; i++) {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, emptyInput())
      if (w.events.some((e) => e.type === 'respawn')) {
        respawned = true
        w.bringPartner()
      }
      w.events.length = 0
    }
    expect(respawned).toBe(true)
    expect(w.player.dead).toBe(false)
    expect(w.partner!.dead).toBe(false)
    expect(Math.abs(w.player.x - w.partner!.x)).toBeLessThan(16)
  })

  it('omuz sekmesi: eşin başına inerken zıplayan tek zıplamadan yükseğe çıkar', () => {
    const tall = ['            ', '            ', '            ', '            ', '            ', '            ', '            ', ' P          ', '############']
    // tek başına zıplamanın tepesi
    const solo = mk(tall)
    solo.started = true
    step(solo, 0.3)
    const floor = solo.player.y
    let soloTop = floor
    for (let i = 0; i < 120; i++) {
      solo.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i === 0 })
      soloTop = Math.min(soloTop, solo.player.y)
    }
    // co-op: eş yerde durur, oyuncu zıplayıp eşin başına iner ve inerken yeniden zıplamaya basar
    const w = mk(tall)
    w.enableCoop()
    w.started = true
    two(w, 0.3)
    w.player.x = w.partner!.x
    w.player.y = w.partner!.y - 30
    w.player.vy = 60
    let top = w.player.y
    let bounced = false
    for (let i = 0; i < 180; i++) {
      w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i % 10 === 0 })
      w.stepPartner(1 / 120, emptyInput())
      const sh = w.events.find((e) => e.type === 'shoulder')
      if (sh) {
        bounced = true
        // seken 1. oyuncu: olay onu söyler (Kim Ne Yaptı tablosu buna göre yazılır)
        expect(sh.type === 'shoulder' && sh.partner).toBe(false)
      }
      w.events.length = 0
      top = Math.min(top, w.player.y)
    }
    expect(bounced).toBe(true)
    expect(floor - top).toBeGreaterThan((floor - soloTop) * 1.2)
  })

  it('omuzda sekmeyen kısa hop yapar, başta takılı kalmaz', () => {
    const w = mk(['            ', '            ', '            ', ' P          ', '############'])
    w.enableCoop()
    w.started = true
    two(w, 0.3)
    w.player.x = w.partner!.x
    w.player.y = w.partner!.y - 20
    w.player.vy = 40
    let hops = 0
    for (let i = 0; i < 240; i++) {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, emptyInput())
      hops += w.events.filter((e) => e.type === 'shoulder').length
      w.events.length = 0
    }
    expect(hops).toBeGreaterThan(0)
    // hop'lar söner: ikisi sonunda yan yana yerde (biri ötekinin başında sonsuza dek sekmez)
    expect(hops).toBeLessThanOrEqual(2)
    expect(Math.abs(w.player.y - w.partner!.y)).toBeLessThan(2)
  })

  it('eş çıkışa varınca bölüm biter', () => {
    const w = mk(['            ', ' P      E   ', '############'])
    w.enableCoop()
    w.started = true
    two(w, 1.5, {}, { right: true })
    expect(w.complete).toBe(true)
  })
})

describe('zehirli su', () => {
  const map = ['            ', '            ', ' P      ^^  ', '###  #######', '###^^#######', '############']
  it('yalnız kapalı çukurun dibindeki diken zehirli suya döner; düz yoldaki diken kalır', () => {
    const w = new World({ ...LEVELS[0], map, wind: 0, poison: true })
    expect([...w.poison].sort((a, b) => a - b)).toEqual([4 * w.cols + 3, 4 * w.cols + 4])
    // zeminin üstündeki diken çukur değil (yanları boş): diken kalır
    expect(w.poison.has(2 * w.cols + 8)).toBe(false)
    expect(new World({ ...LEVELS[0], map, wind: 0 }).poison.size).toBe(0)
  })
  it('zehirli suya düşen ölür', () => {
    const w = new World({ ...LEVELS[0], map, wind: 0, poison: true })
    step(w, 0.3)
    step(w, 0.6, { right: true })
    expect(w.deaths).toBeGreaterThan(0)
  })
})

describe('nitro tüpü', () => {
  const map = ['                              ', '                              ', ' P  T                         ', '##############################']
  it('alınınca koşu hızlanır, süresi bitince normale döner, tüp yeniden dolar', () => {
    const w = mk(map)
    step(w, 0.3)
    step(w, 0.6, { right: true })
    expect(w.player.nitro).toBeGreaterThan(0)
    expect(w.nitros[0].active).toBe(false)
    step(w, 0.5, { right: true })
    expect(w.player.vx).toBeGreaterThan(PHYS.run * 1.3)
    step(w, NITRO.time, { right: true })
    expect(w.player.nitro).toBe(0)
    expect(Math.abs(w.player.vx)).toBeLessThanOrEqual(PHYS.run + 1)
    step(w, NITRO.recharge)
    expect(w.nitros[0].active).toBe(true)
  })
  it('anlık görüntü nitroyu ve tüpü taşır (çözücü geri sarar)', () => {
    const w = mk(map)
    step(w, 0.3)
    const s0 = snapshot(w)
    step(w, 0.6, { right: true })
    expect(w.player.nitro).toBeGreaterThan(0)
    restore(w, s0)
    expect(w.player.nitro).toBe(0)
    expect(w.nitros[0].active).toBe(true)
  })
})

describe('zor mod fiziği', () => {
  const map = ['                    ', '                    ', ' P                  ', '####################', '####################']
  it('Kaygan Dünya: bırakınca buzdaki gibi uzun kayar', () => {
    const slide = (slippery: boolean) => {
      const w = new World({ ...LEVELS[0], map, wind: 0, slippery })
      step(w, 0.3)
      step(w, 0.8, { right: true })
      const x = w.player.x
      step(w, 1)
      return w.player.x - x
    }
    expect(slide(true)).toBeGreaterThan(slide(false) + 8)
  })
  it('Çöken Dünya: yüzeyler çatlak taşa döner, başlangıcın çevresi sağlam kalır', () => {
    const w = new World({ ...LEVELS[0], map, wind: 0, crumbleAll: true })
    expect(w.tile(1, 3)).toBe(1)
    expect(w.tile(12, 3)).toBe(5)
    expect(w.tile(12, 4)).toBe(1)
  })
})

describe('zamanlama mekanikleri', () => {
  it('ritim blokları saatle sırayla katılaşır; içindeyken belirecek blok oyuncu çıkana dek boş kalır', () => {
    const map = ['            ', '            ', ' P   {}     ', '############']
    const w = mk(map)
    expect(w.isSolid(5, 2)).toBe(true)
    expect(w.isSolid(6, 2)).toBe(false)
    w.clock = RHYTHM.half + 0.01
    expect(w.isSolid(5, 2)).toBe(false)
    expect(w.isSolid(6, 2)).toBe(true)
    // oyuncu `}` karosunun içindeyken takım değişir: sıkışmaz
    const v = mk(map)
    step(v, 0.2)
    v.player.x = 6 * T + 1
    v.player.y = 2 * T + 1
    v.clock = RHYTHM.half - 0.005
    step(v, 0.02)
    expect(v.rhythmHold.size).toBeGreaterThan(0)
    expect(v.isSolid(6, 2)).toBe(false)
    // kayıt bu hâli taşır: çözücü başka bir daldan dönünce blok oyundaki gibi boş kalır, dışarıda çekilen kayıtta ise katıdır
    const inside = snapshot(v)
    v.player.x = T
    step(v, 0.02)
    const outside = snapshot(v)
    expect(v.isSolid(6, 2)).toBe(true)
    restore(v, inside)
    expect(v.isSolid(6, 2)).toBe(false)
    restore(v, outside)
    expect(v.isSolid(6, 2)).toBe(true)
  })
  it('yaya inerken zıplama basılıysa daha yükseğe seker', () => {
    const map = ['          ', '          ', '          ', '          ', ' P        ', '          ', '          ', ' S        ', '##########']
    const peak = (perfect: boolean) => {
      const w = mk(map)
      let top = Infinity
      for (let i = 0; i < 240; i++) {
        const nearSpring = w.player.vy > 0 && w.player.y > 6 * T - 4
        w.step(1 / 120, { ...emptyInput(), jump: perfect && nearSpring, jumpPressed: perfect && nearSpring })
        top = Math.min(top, w.player.y)
      }
      return top
    }
    expect(peak(false) - peak(true)).toBeGreaterThan(T)
  })
})

describe('Co-op Boss Kapışması: iki boss', () => {
  const van = LEVELS.find((l) => l.id === 'van')!
  const lvl = { ...bossLevel(van), bossOf: van.city, bossOf2: 'kocaeli' as const, bossBoost: { tier: 3 as const, speed: 1.3 } }
  it('ikinci boss kurulur, zorluk kademeyi ve hızı artırır', () => {
    const w = new World(lvl)
    expect(w.boss2).not.toBeNull()
    expect(w.boss2!.def.tier).toBe(3)
    expect(w.boss!.def.speed).toBeGreaterThan(1.3)
    expect(w.boss2!.x).not.toBe(w.boss!.x)
  })
  it('kapı (G) yalnız iki boss da düşünce açılır', () => {
    const w = new World(lvl)
    let gx = -1
    let gy = -1
    w.level.map.forEach((row, y) => {
      const x = row.indexOf('G')
      if (x >= 0 && gx < 0) [gx, gy] = [x, y]
    })
    expect(w.isSolid(gx, gy)).toBe(true)
    w.boss!.state = 'down'
    expect(w.isSolid(gx, gy)).toBe(true)
    w.boss2!.state = 'down'
    expect(w.isSolid(gx, gy)).toBe(false)
  })
})

describe('derin suda nefes', () => {
  // 6 karo derin havuz: dipte durulursa nefes biter, yüzeye çıkınca dolar
  const pool = ['           ', ' P         ', '##WWWWWWW##', '##WWWWWWW##', '##WWWWWWW##', '##WWWWWWW##', '##WWWWWWW##', '###########']
  it('başı su altında kalan nefes bitince boğulur', () => {
    const w = mk(pool)
    w.started = true
    w.player.x = 5 * 16
    w.player.y = 5 * 16
    let drown = false
    for (let i = 0; i < 120 * (AIR.max + 1); i++) {
      w.step(1 / 120, emptyInput())
      if (w.events.some((e) => e.type === 'drown')) drown = true
      w.events.length = 0
      if (w.player.dead) break
    }
    expect(drown).toBe(true)
    expect(w.deaths).toBe(1)
  })
  it('yüzeye çıkan nefesini doldurur', () => {
    const w = mk(pool)
    w.started = true
    w.player.x = 5 * 16
    w.player.y = 5 * 16
    for (let i = 0; i < 120 * 3; i++) w.step(1 / 120, emptyInput())
    expect(w.player.air).toBeLessThan(AIR.max)
    // kulaç kulaç yüzeye
    for (let i = 0; i < 120 * 3; i++) w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i % 20 === 0 })
    expect(w.player.dead).toBe(false)
    expect(w.player.air).toBe(AIR.max)
  })
})

describe('Kovalamaca: hareketli şeylerin başında', () => {
  it('raylı platformu bekleyen oyuncuyu köpek ısırmaz; ayrılınca yeniden sürer', () => {
    // solda yol, ortada raylı platform (M) ve çukur: oyuncu kıyıda bekler
    const map = ['                              ', ' P                            ', '#########   MMM      ##########', '#########~~~~~~~~~~~~##########']
    const w = new World({ ...LEVELS[0], map, wind: 0, chaser: true })
    w.started = true
    // kıyıya yürü (platformun yoluna 3 karo yakın)
    for (let i = 0; i < 120 * 3 && w.player.x < 7 * 16; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    let bit = false
    for (let i = 0; i < 120 * 8 && !bit; i++) {
      w.step(1 / 120, emptyInput())
      bit = w.events.some((e) => e.type === 'bite')
      w.events.length = 0
    }
    expect(bit).toBe(false)
    expect(w.chaser!.calm).toBe(true)
    // geri, platformdan uzağa dönüp durunca köpek yeniden yetişir
    for (let i = 0; i < 120 && w.player.x > 2 * 16; i++) w.step(1 / 120, { ...emptyInput(), left: true })
    for (let i = 0; i < 120 * 8 && !bit; i++) {
      w.step(1 / 120, emptyInput())
      bit = w.events.some((e) => e.type === 'bite')
      w.events.length = 0
    }
    expect(bit).toBe(true)
  })
})

describe('Kovalamaca', () => {
  const long = ['                                                                                                    ', ' P                                                                                                  ', '####################################################################################################']
  const chase = () => new World({ ...LEVELS[0], map: long, wind: 0, chaser: true })
  it('duran oyuncuya köpek yetişir ve ısırır', () => {
    const w = chase()
    w.started = true
    step(w, 0.6, { right: true })
    let bit = false
    let growlAt = -1
    let i = 0
    for (; i < 120 * 5 && !bit; i++) {
      w.step(1 / 120, emptyInput())
      bit = w.events.some((e) => e.type === 'bite')
      if (growlAt < 0 && w.events.some((e) => e.type === 'growl')) growlAt = i
      w.events.length = 0
    }
    expect(bit).toBe(true)
    // ısırmadan önce hırlar (uyarı), en az yarım saniye önce
    expect(growlAt).toBeGreaterThanOrEqual(0)
    expect(i - growlAt).toBeGreaterThan(60)
    expect(w.deaths).toBe(1)
  })
  it('koşmaya devam eden oyuncuya yetişemez; düşünce köpek doğuşta bekler', () => {
    const w = chase()
    w.started = true
    let bit = false
    for (let i = 0; i < 120 * 12 && !bit; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true })
      bit = w.events.some((e) => e.type === 'bite')
      w.events.length = 0
      if (w.player.x > 95 * 16) break
    }
    expect(bit).toBe(false)
    expect(w.chaser!.state).toBe('run')
    w.kill()
    step(w, 1)
    expect(w.chaser!.state).toBe('wait')
    expect(Math.abs(w.chaser!.x - (w.spawn.x + w.player.w / 2))).toBeLessThan(2)
    expect(CHASE.top).toBeLessThan(PHYS.run)
  })
})

describe('gelgit uyarısı', () => {
  it('değişimden önce havuzun yakınındaki oyuncuya bir kez tideUp ve tideDown', () => {
    const w = new World({ ...LEVELS[0], map: ['            ', ' P          ', '####AAAA####', '####AAAA####', '############'], wind: 0 })
    w.started = true
    const seen: string[] = []
    for (let i = 0; i < Math.round(TIDE_CYCLE.period * 120); i++) {
      w.step(1 / 120, emptyInput())
      for (const e of w.events) if (e.type === 'tideUp' || e.type === 'tideDown') seen.push(e.type)
      w.events.length = 0
    }
    expect(seen.sort()).toEqual(['tideDown', 'tideUp'])
  })
})

describe('gelgit (Mersin)', () => {
  const { hold, move, period } = TIDE_CYCLE
  // 3 karo derin gelgit havuzu, altı taş; havuzun dibi 5. satırın üstü
  const bay = ['            ', ' P          ', '####AAAA####', '####AAAA####', '####AAAA####', '############']
  const HIGH = 0.5
  const LOW = hold + move + 0.5

  it('saate bağlı döngü: yüksekte durur, iner, alçakta durur, yükselir', () => {
    expect(tideFill(0)).toBe(1)
    expect(tideFill(hold - 0.01)).toBe(1)
    expect(tideFill(hold + move / 2)).toBeCloseTo(0.5, 5)
    expect(tideFill(LOW)).toBe(0)
    expect(tideFill(period - 0.01)).toBeGreaterThan(0.99)
    expect(tideFill(period + 0.5)).toBe(tideFill(0.5))
    expect(tidePhase(hold + 0.1).phase).toBe('ebb')
    expect(tidePhase(LOW).phase).toBe('low')
    expect(tidePhase(period - 0.1).phase).toBe('flood')
  })

  it('yüksek suda kareler derin su, alçak suda boş hava; ham karo gelgit kalır', () => {
    const w = mk(bay)
    expect(w.hasTide).toBe(true)
    expect(w.tidePools.length).toBe(1)
    w.clock = HIGH
    for (let ty = 2; ty <= 4; ty++) expect(w.tile(5, ty)).toBe(SWIM)
    w.clock = LOW
    for (let ty = 2; ty <= 4; ty++) expect(w.tile(5, ty)).toBe(EMPTY)
    expect(w.isTide(5, 3)).toBe(true)
    // inerken su yüzü yukarıdan aşağı çekilir: üst kare önce açılır
    w.clock = hold + move * 0.45
    expect(w.tile(5, 2)).toBe(EMPTY)
    expect(w.tile(5, 4)).toBe(SWIM)
  })

  it('yüksek suda havuza giren yüzer; alçak suda dipte yürür; su yükselince yine yüzer', () => {
    const w = mk(bay)
    w.started = true
    w.clock = HIGH
    w.player.x = 5 * T
    w.player.y = 2 * T
    step(w, 0.4)
    expect(w.player.swim).toBe(true)
    // kulaçla yüzeye çıkıp kıyıya sıçrar
    for (let i = 0; i < 120; i++) w.step(1 / 120, { ...emptyInput(), right: true, jump: true, jumpPressed: i % 20 === 0 })
    expect(w.player.dead).toBe(false)
    expect(w.player.x).toBeGreaterThan(8 * T)
    expect(w.player.y).toBeLessThan(2 * T)

    const v = mk(bay)
    v.started = true
    v.clock = LOW
    v.player.x = 5 * T
    v.player.y = 3 * T
    step(v, 0.6)
    expect(v.player.swim).toBe(false)
    expect(v.player.grounded).toBe(true)
    expect(v.player.y + v.player.h).toBe(5 * T)
    // alçak su biter, su yükselir: dipte duran yüzmeye başlar ve boğulmaz (su altı süresi nefesten kısa)
    let drown = false
    for (let i = 0; i < 120 * period; i++) {
      v.step(1 / 120, emptyInput())
      if (v.events.some((e) => e.type === 'drown')) drown = true
      v.events.length = 0
    }
    expect(drown).toBe(false)
    expect(v.player.dead).toBe(false)
    expect(v.player.air).toBeLessThanOrEqual(AIR.max)
  })

  it('anlık görüntü gelgiti saatle taşır (çözücü geri sarar)', () => {
    const w = mk(bay)
    w.clock = LOW
    const s = snapshot(w)
    w.clock = HIGH
    expect(w.tile(5, 3)).toBe(SWIM)
    restore(w, s)
    expect(w.tile(5, 3)).toBe(EMPTY)
  })

  it('co-op eşi de aynı kuralı taşır: yüksek suda yüzer, nefesi azalır; alçak suda yürür', () => {
    const w = mk(bay)
    w.enableCoop()
    w.started = true
    w.clock = HIGH
    const q = w.partner!
    q.x = 5 * T
    q.y = 3 * T
    for (let i = 0; i < 60; i++) {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, emptyInput())
    }
    expect(q.swim).toBe(true)
    expect(q.air).toBeLessThan(AIR.max)
    w.clock = LOW
    for (let i = 0; i < 90; i++) {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, emptyInput())
    }
    expect(q.swim).toBe(false)
    expect(q.grounded).toBe(true)
    expect(q.air).toBe(AIR.max)
  })

  it('gelgitin içindeki hatıra havuzun parçası olur (kuru kalmaz)', () => {
    const w = mk(['            ', ' P          ', '####AAAA####', '####ACAA####', '####AAAA####', '############'])
    w.clock = HIGH
    expect(w.tile(5, 3)).toBe(SWIM)
    w.clock = LOW
    expect(w.tile(5, 3)).toBe(EMPTY)
  })
})

describe('co-op: Kurtarma, Fırlatma, işaret', () => {
  const tick = (w: World, secs: number, a: Partial<Input> = {}, b: Partial<Input> = {}, hook?: () => void) => {
    for (let i = 0; i < Math.round(secs * 120); i++) {
      w.step(1 / 120, { ...emptyInput(), ...a })
      w.stepPartner(1 / 120, { ...emptyInput(), ...b })
      hook?.()
      if (w.events.some((e) => e.type === 'respawn')) w.bringPartner()
    }
  }
  const pit = ['               ', ' P             ', '######^^^#######', '###############']

  it('Kurtarma kapalıyken düşen eş eskisi gibi bayrağa döner (balon yok)', () => {
    const w = mk(pit)
    w.enableCoop()
    w.started = true
    tick(w, 1.2, {}, { right: true })
    expect(w.partner!.dead).toBe(true)
    expect(w.downed).toBeNull()
  })

  it('Kurtarma açıkken düşen eş balonda bekler; öbürü değince kalkar, bayrağa dönülmez, düşüş sayılır', () => {
    const w = mk(pit)
    w.rescue = true
    w.enableCoop()
    w.started = true
    // oyuncu çukurun solunda durur, eş çukura yürür
    tick(w, 1.2, {}, { right: true })
    expect(w.partner!.dead).toBe(true)
    expect(w.downed?.who).toBe(1)
    expect(w.deaths + 1).toBeGreaterThan(0)
    // balon son sağlam yerde, oyuncunun yanında (uzak değil): oyuncu bekler ama değmez, süre dolmadan kalkış olmaz
    const spot = w.downed!.x
    const sx = w.spawn.x
    // oyuncuyu balonun yanına götür
    w.player.x = spot - 40
    let at: { dead: boolean; downed: unknown; gap: number } | null = null
    tick(w, 1, { right: true }, {}, () => {
      if (!at && w.events.some((e) => e.type === 'rescue')) at = { dead: w.partner!.dead, downed: w.downed, gap: Math.abs(w.partner!.x - w.player.x) }
      w.events.length = 0
    })
    expect(at).not.toBeNull()
    // kalkış anında: eş ayakta, balon yok, bayrağa dönülmedi (eş kurtarıcının yanında)
    expect(at!.dead).toBe(false)
    expect(at!.downed).toBeNull()
    expect(at!.gap).toBeLessThan(24)
    expect(sx).toBeLessThan(spot)
  })

  it('Kurtarma: süre dolarsa (3 sn) eskisi gibi bayraktan kurulur', () => {
    const w = mk(pit)
    w.rescue = true
    w.enableCoop()
    w.started = true
    tick(w, 1.2, {}, { right: true })
    expect(w.downed).not.toBeNull()
    // oyuncu uzakta kalır (kıpırdamaz: balona 60 px'ten yakın değil)
    w.player.x = 20 * T
    const x0 = w.player.x
    void x0
    let respawned = false
    tick(w, 3.4, {}, {}, () => {
      if (w.events.some((e) => e.type === 'respawn')) respawned = true
    })
    expect(respawned).toBe(true)
    expect(w.partner!.dead).toBe(false)
  })

  it('Kurtarma: oyuncu (1.) düşünce eş kurtarabilir', () => {
    const w = mk(pit)
    w.rescue = true
    w.enableCoop()
    w.started = true
    tick(w, 1.2, { right: true })
    expect(w.player.dead).toBe(true)
    expect(w.downed?.who).toBe(0)
    w.partner!.x = w.downed!.x - 40
    w.partner!.y = w.downed!.y - 6
    let rescued = false
    tick(w, 1, {}, { right: true }, () => {
      if (w.events.some((e) => e.type === 'rescue' && !e.partner)) rescued = true
      w.events.length = 0
    })
    expect(rescued).toBe(true)
    expect(w.player.dead).toBe(false)
  })

  it('ikisi de düşerse balon yok, bölüm bayraktan kurulur', () => {
    const w = mk(['             ', ' P           ', '###^^^^^^^^^#', '#############'])
    w.rescue = true
    w.enableCoop()
    w.started = true
    tick(w, 0.8, { right: true }, { right: true })
    expect(w.player.dead && w.partner!.dead).toBe(true)
    expect(w.downed).toBeNull()
  })

  it('Eşi Fırlat: alttaki de zıplıyorsa üsttekinin sekişi omuz sekmesinden yüksek', () => {
    const tall = ['            ', '            ', '            ', '            ', '            ', '            ', '            ', ' P          ', '############']
    const run = (baseJumps: boolean) => {
      const w = mk(tall)
      w.enableCoop()
      w.started = true
      tick(w, 0.3)
      w.player.x = w.partner!.x
      w.player.y = w.partner!.y - 30
      w.player.vy = 60
      let top = w.player.y
      let thrown = false
      for (let i = 0; i < 180; i++) {
        w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i % 10 === 0 })
        // alttaki, üsttekinin başına inmesine bir iki adım kala zıplar
        const near = w.player.vy > 0 && w.partner!.y - (w.player.y + w.player.h) < 5
        w.stepPartner(1 / 120, { ...emptyInput(), jump: baseJumps && near, jumpPressed: baseJumps && near })
        if (w.events.some((e) => e.type === 'shoulder' && e.thrown)) thrown = true
        w.events.length = 0
        top = Math.min(top, w.player.y)
      }
      return { top, thrown }
    }
    const plain = run(false)
    const thrown = run(true)
    expect(plain.thrown).toBe(false)
    expect(thrown.thrown).toBe(true)
    expect(thrown.top).toBeLessThan(plain.top - 6)
  })

  it('işaret: oyuncu başına bir tane, önceki yerini alır, 2,5 sn sonra söner', () => {
    const w = mk(['            ', ' P          ', '############'])
    w.enableCoop()
    w.started = true
    w.ping(0, 'here')
    w.ping(0, 'danger')
    w.ping(1, 'nice')
    expect(w.pings.map((x) => `${x.who}${x.kind}`).sort()).toEqual(['0danger', '1nice'])
    expect(w.events.filter((e) => e.type === 'ping')).toHaveLength(3)
    tick(w, 2.6)
    expect(w.pings).toHaveLength(0)
  })
})

describe('yükselen hava (Balıkesir)', () => {
  // dört karo genişliğinde, sekiz karo yüksek termal; sağında, termalin tepesinden iki karo aşağıda yüksek bir taş
  const map = [
    '               ',
    '               ',
    '   VVVV        ',
    '   VVVV        ',
    '   VVVV ##     ',
    '   VVVV        ',
    '   VVVV        ',
    '   VVVV        ',
    '   VVVV        ',
    ' P VVVV        ',
    '###############',
  ]
  it('içine giren yukarı taşınır, tepede asılı kalır; aşağı basan süzülüp iner', () => {
    const w = mk(map)
    step(w, 0.3)
    step(w, 0.32, { right: true })
    step(w, 1.6)
    expect(w.player.lift || w.player.y < 3 * T).toBe(true)
    // termalin tepesine (2. satır) dek çıktı, oradan uçmadı
    expect(w.player.y).toBeLessThan(3 * T)
    expect(w.player.y).toBeGreaterThan(T - 8)
    step(w, 1.5)
    expect(w.player.y).toBeLessThan(3.5 * T)
    // aşağı basınca itiş kesilir, yere iner
    step(w, 1.5, { down: true })
    expect(w.player.grounded).toBe(true)
    expect(w.tile(4, 5)).toBe(EMPTY)
  })
  it('tepeden yana uçup yüksek taşa iner', () => {
    const w = mk(map)
    step(w, 0.3)
    step(w, 0.32, { right: true })
    step(w, 1.6)
    step(w, 0.8, { right: true })
    expect(w.player.grounded).toBe(true)
    expect(w.player.y + w.player.h).toBe(4 * T)
  })
})

describe('şelale (Kastamonu)', () => {
  // dört karo genişliğinde, yirmi karo yüksek şelale; oyuncu tepesinde, sağında duvar
  const tall = (fill: string) => [`   ${fill.slice(0, 3)}P#`, ...Array.from({ length: 20 }, () => `   ${fill}#`), '########']
  /** w karo şelale, altı öldüren boşluk; iki yanda zemin. Çıkış (E) sağda */
  const pit = (width: number, exit = false) => {
    const mid = ';'.repeat(width)
    const rows = Array.from({ length: 8 }, () => '          ' + mid + '          ')
    rows[6] = ' P        ' + mid + (exit ? '      E   ' : '          ')
    rows.push('##########' + ' '.repeat(width) + '##########', '##########' + ' '.repeat(width) + '##########')
    return rows
  }
  /** kenara gelince zıplar; dash verilirse zıplamadan o kadar sonra sağa dash atar */
  const leap = (w: World, dash?: number) => {
    step(w, 0.5)
    let jt = -1
    for (let i = 0; i < 400 && w.deaths === 0; i++) {
      const edge = jt < 0 && w.player.x + w.player.w >= 10 * T - 1
      if (edge) jt = i
      w.step(1 / 120, { ...emptyInput(), right: true, jump: jt >= 0, jumpPressed: edge, dashPressed: dash !== undefined && jt >= 0 && i === jt + Math.round(dash * 120) })
    }
  }

  it('fizikte boşluktur; içine gireni aşağı iter (düşüş hızı serbest düşüşü aşar), girişte bir kez su sıçrar', () => {
    const w = mk(tall(';;;;'))
    const free = mk(tall('    '))
    expect(w.hasFalls).toBe(true)
    expect(w.tile(5, 6)).toBe(EMPTY)
    expect(w.isFalls(5, 6)).toBe(true)
    let splash = 0
    for (let i = 0; i < 60; i++) {
      for (const x of [w, free]) x.step(1 / 120, emptyInput())
      splash += w.events.filter((e) => e.type === 'splash').length
      w.events.length = 0
    }
    expect(w.player.falls).toBe(true)
    expect(splash).toBe(1)
    expect(w.player.y).toBeGreaterThan(free.player.y + 4)
    step(w, 0.1)
    expect(w.player.vy).toBeGreaterThan(PHYS.fallMax + 20)
    expect(w.player.vy).toBeLessThanOrEqual(PHYS.fallMax * FALLS.fallMax + 1)
  })

  it('içeride zıplama yarıya iner', () => {
    const height = (fill: string) => {
      const w = mk([...Array.from({ length: 5 }, () => `   ${fill}  `), `  P${fill}  `, '########'])
      step(w, 0.3)
      step(w, 0.3, { right: true })
      step(w, 0.1)
      expect(w.player.grounded).toBe(true)
      const y0 = w.player.y
      let top = y0
      for (let i = 0; i < 90; i++) {
        w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i === 0 })
        top = Math.min(top, w.player.y)
      }
      return y0 - top
    }
    const out = height('   ')
    const inside = height(';;;')
    expect(out).toBeGreaterThan(40)
    expect(inside / out).toBeGreaterThan(0.35)
    expect(inside / out).toBeLessThan(0.6)
  })

  it('ıslak kaya: şelalede duvarda kayılmaz, duvardan sekilmez (dışarıda sekilir)', () => {
    const jumps = (fill: string) => {
      const w = mk(tall(fill))
      let n = 0
      let walled = 0
      for (let i = 0; i < 100; i++) {
        w.step(1 / 120, { ...emptyInput(), right: true, jump: i % 12 < 6, jumpPressed: i > 20 && i % 12 === 0 })
        n += w.events.filter((e) => e.type === 'walljump').length
        if (i > 20 && w.player.wallDir !== 0) walled++
        w.events.length = 0
      }
      return { n, walled }
    }
    const inFalls = jumps(';;;;')
    expect(inFalls.n).toBe(0)
    expect(inFalls.walled).toBe(0)
    const dry = jumps('    ')
    expect(dry.n).toBeGreaterThan(0)
    expect(dry.walled).toBeGreaterThan(0)
  })

  it('altı öldüren boşlukta: iki karoluk şelale koşarak atlanır, üç karoluk düşürür, zıplayıp yatay dash ile geçilir', () => {
    const two = mk(pit(2))
    leap(two)
    expect(two.deaths).toBe(0)
    const three = mk(pit(3))
    leap(three)
    expect(three.deaths).toBe(1)
    for (const d of [0.05, 0.12, 0.2, 0.28]) {
      const w = mk(pit(3))
      leap(w, d)
      expect(w.deaths).toBe(0)
    }
  })

  it('çözücü şelaleyi geçer (zıpla + dash dalı) ve anlık görüntü şelale durumunu taşır', () => {
    const level = { ...LEVELS[0], map: pit(3, true), wind: 0 }
    expect(solve(level, { exitOnly: true, budget: 6000 }).won).toBe(true)
    const w = mk(tall(';;;;'))
    step(w, 0.3)
    expect(w.player.falls).toBe(true)
    const s = snapshot(w)
    const w2 = mk(tall(';;;;'))
    restore(w2, s)
    expect(w2.player.falls).toBe(true)
    step(w, 0.2)
    step(w2, 0.2)
    expect(w2.player.y).toBeCloseTo(w.player.y, 5)
  })
})

describe('donan su (Elazığ)', () => {
  // iki karo derin donan su; buzken üstünde yürünür, suyken yüzülür
  const map = ['            ', '            ', ' P          ', '###ZZZZZ####', '###ZZZZZ####', '############']
  it('saate bağlı: buzken katı (kaygan), suyken derin su; ham karo donan su kalır', () => {
    const w = mk(map)
    expect(w.frozen).toBe(true)
    expect(w.isSolid(4, 3)).toBe(true)
    expect(w.isFrost(4, 3)).toBe(true)
    step(w, FROST_CYCLE.half + 0.05)
    expect(w.frozen).toBe(false)
    expect(w.tile(4, 3)).toBe(SWIM)
    expect(w.isSolid(4, 3)).toBe(false)
  })
  it('buzun üstünden yürünür; eriyince oyuncu suya düşer ve yüzer; donunca içindeki karo çıkana dek su kalır', () => {
    const w = mk(map)
    step(w, 0.3)
    step(w, 0.28, { right: true })
    step(w, 0.6)
    expect(w.player.grounded).toBe(true)
    expect(w.player.x).toBeGreaterThan(3 * T)
    step(w, FROST_CYCLE.half - 1.18 + 0.4)
    expect(w.player.swim).toBe(true)
    step(w, FROST_CYCLE.half)
    expect(w.frozen).toBe(true)
    // içinde yüzdüğü karo buz olmadı: kimse buzun içinde sıkışmaz
    const p = w.player
    expect(w.isSolid(Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h / 2) / T))).toBe(false)
  })

  it('yüzeyde yüzen, su donunca buzun üstünde kalır; altı boş ince şeritten düşmez', () => {
    // yüzeye göre yükseklik: kulacın tepesi (yalnız ayak suda) ile suya batmış gövde arası; son sütun şeridin ucundan taşan gövde
    for (const x of [5, 7.6])
      for (const y of [-12, -10, -8, -4, 1, 6]) {
        const w = mk(['            ', '            ', ' P          ', '####ZZZZ    ', '####        ', '####        ', '####^^^^^^^^'])
        step(w, FROST_CYCLE.half * 2 - 0.02)
        Object.assign(w.player, { x: x * T, y: 3 * T + y, vx: 0, vy: 0 })
        step(w, 0.4)
        expect(w.frozen).toBe(true)
        expect([x, y, w.player.dead, w.player.grounded]).toEqual([x, y, false, true])
        expect(w.player.y + w.player.h).toBeCloseTo(3 * T, 1)
      }
  })

  it('anlık görüntü donarken içinde kalınan karoları taşır: başka bir dalda kirlenen dünya aynı sonucu verir', () => {
    const map = ['            ', '            ', ' P          ', '####ZZZZ####', '####ZZZZ####', '####ZZZZ####', '############']
    const w = mk(map)
    const clean = mk(map)
    step(w, FROST_CYCLE.half + 0.05)
    Object.assign(w.player, { x: 5 * T, y: 3 * T, vx: 0, vy: 0 })
    step(w, FROST_CYCLE.half)
    expect(w.frozen).toBe(true)
    expect(w.frostHold.size).toBeGreaterThan(0)
    const s = snapshot(w)
    // w kıyıya çıkınca tuttuğu karoları bırakır; geri yüklenince ikisi de aynı karoları tutmalı
    Object.assign(w.player, { x: T, y: 2 * T })
    step(w, 0.1)
    expect(w.frostHold.size).toBe(0)
    for (const q of [w, clean]) restore(q, s)
    expect([...w.frostHold]).toEqual(s.frostHold)
    expect([...clean.frostHold]).toEqual(s.frostHold)
    for (const q of [w, clean]) step(q, 0.5)
    expect([w.player.x, w.player.y]).toEqual([clean.player.x, clean.player.y])
  })
})

describe('havuz teyzesi (Afyon)', () => {
  // sığ sıcak havuz; teyze ortada, oyuncu soldan gelir
  const map = ['                    ', '                    ', ' P                  ', '####WWWW"WWWWW######', '####WWWWWWWWWW######', '####################']
  it('saatle sağa sola bakar, dönmeden önce işaret verir', () => {
    const a = auntFacing(0, 0)
    expect(a.dir).toBe(1)
    expect(auntFacing(AUNT.turn + 0.01, 0).dir).toBe(-1)
    expect(auntFacing(AUNT.turn - AUNT.warn / 2, 0).left).toBeLessThan(AUNT.warn)
  })
  it('baktığı yönde görünce bağırıp havlu fırlatır; duran oyuncuyu havlu vurur', () => {
    const w = mk(map)
    const e = w.enemies.find((x) => x.kind === 'aunt')!
    expect(e).toBeTruthy()
    // teyzeyi oyuncuya döndür: oyuncu solda, kenarda bekliyor
    const off = e.phase0 ?? 0
    let clock = 0
    while (auntFacing(clock, off).dir !== -1 || auntFacing(clock, off).left < 2.4) clock += 0.05
    w.clock = clock
    // havuzun kenarına dek yürü (teyzeye 5 karo), orada dur
    step(w, 0.38, { right: true })
    expect(w.player.grounded).toBe(true)
    let shrieks = 0
    let towels = 0
    for (let i = 0; i < 240 && !w.player.dead; i++) {
      w.step(1 / 120, emptyInput())
      for (const ev of w.events) if (ev.type === 'shriek') shrieks++
      towels = Math.max(towels, w.projectiles.filter((q) => q.towel).length)
      w.events.length = 0
    }
    expect(shrieks).toBeGreaterThanOrEqual(1)
    expect(towels).toBeGreaterThanOrEqual(1)
    expect(w.player.dead).toBe(true)
  })
  it('havlu suya değince söner: başı su altındaki oyuncuya ulaşmaz', () => {
    const w = mk(map)
    w.player.x = 5 * T
    w.player.y = 4 * T
    w.projectiles.push({ x: 5 * T, y: 1 * T, w: AUNT.towel.w, h: AUNT.towel.h, vx: 0, vy: 0, g: AUNT.towel.g, towel: true })
    for (let i = 0; i < 120; i++) w.step(1 / 120, emptyInput())
    expect(w.projectiles.some((q) => q.towel)).toBe(false)
  })
  it('sırtı dönükken ya da arada duvar varken görmez', () => {
    const w = mk(map)
    const e = w.enemies.find((x) => x.kind === 'aunt')!
    const off = e.phase0 ?? 0
    let clock = 0
    while (auntFacing(clock, off).dir !== 1 || auntFacing(clock, off).left < 2.5) clock += 0.05
    w.clock = clock
    step(w, 0.8, { right: true })
    expect(w.player.dead).toBe(false)
    const wall = mk(map.map((r, y) => (y === 2 ? r.slice(0, 6) + '#' + r.slice(7) : r)))
    const e2 = wall.enemies.find((x) => x.kind === 'aunt')!
    let c2 = 0
    while (auntFacing(c2, e2.phase0 ?? 0).dir !== -1 || auntFacing(c2, e2.phase0 ?? 0).left < 2.5) c2 += 0.05
    wall.clock = c2
    step(wall, 1.2)
    expect(wall.player.dead).toBe(false)
  })
})

describe('yüzen ada (Bingöl)', () => {
  // su üstünde üç karoluk yüzen ada; solda kıyı
  const map = ['            ', '            ', ' P          ', '###+++  ####', '###WWWWWW###', '###WWWWWW###', '############']
  it('üstünde durana batar, gömülünce suyun altında kalır, sonra yüzeye çıkar', () => {
    const w = mk(map)
    const isl = w.platforms.find((q) => q.axis === 'f')!
    expect(isl).toBeTruthy()
    const top = isl.y
    step(w, 0.3)
    step(w, 0.42, { right: true })
    step(w, 0.15)
    expect(w.player.onPlatform).toBe(isl)
    step(w, 0.5)
    expect(isl.y).toBeGreaterThan(top + 3)
    // bir saniyeden biraz uzun durunca gömülür, oyuncu suya düşer
    step(w, SINK.depth / SINK.rate)
    expect(isl.under).toBeGreaterThan(0)
    step(w, 0.4)
    expect(w.player.onPlatform).toBe(null)
    expect(w.player.swim).toBe(true)
    // gömülü süre bitince çıkar
    step(w, SINK.under + SINK.depth / SINK.rise + 0.2)
    expect(isl.under).toBe(0)
    expect(isl.y).toBeCloseTo(top, 0)
  })
  it('üstünden geçen batırmaz: kısa basış adayı gömmez', () => {
    const w = mk(map)
    const isl = w.platforms.find((q) => q.axis === 'f')!
    step(w, 0.3)
    step(w, 0.6, { right: true })
    expect(isl.under).toBe(0)
  })
})

describe('haritanın tepesi', () => {
  it('tepeye dayanan blok sütunu o an katıysa göğe dek katıdır: üstünden tırmanıp aşılmaz (Manisa)', () => {
    const map = ['    [  ]    ', '    [  ]    ', '    [  ]    ', '    [  ]    ', ' P  [  ] _  ', '############']
    const w = mk(map)
    // altın blok ([) başta katı, gümüş (]) hayalet
    expect(w.isSolid(4, -1)).toBe(true)
    expect(w.isSolid(4, -4)).toBe(true)
    expect(w.isSolid(7, -1)).toBe(false)
    // duvardan duvara sekerek tırmanan oyuncu haritanın tepesini aşamaz
    for (let k = 0; k < 40; k++) step(w, 0.12, { right: k % 2 === 0, left: k % 2 === 1, jump: true }, true)
    expect(w.player.x + w.player.w).toBeLessThanOrEqual(4 * T + 0.5)
  })
})

describe('ışınlanma kapısı (1 2 3)', () => {
  const map = ['                    ', '                    ', ' P  1        1      ', '####################']
  it('gövde ortası kapıya girince çiftine ışınlanır, hız korunur, çıkmadan geri ışınlanmaz', () => {
    const w = mk(map)
    step(w, 0.3)
    let warps = 0
    let vx = 0
    for (let i = 0; i < 120 && !warps; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true })
      if (w.events.some((e) => e.type === 'portal')) {
        warps++
        vx = w.player.vx
      }
      w.events.length = 0
    }
    expect(warps).toBe(1)
    expect(Math.floor((w.player.x + w.player.w / 2) / T)).toBe(13)
    expect(vx).toBeGreaterThan(PHYS.run * 0.8)
    expect(w.player.warpLock).toBe(w.portals[1].pair === 1 ? 1 : 0)
    // varılan kapıda dururken (çıkmadan) yeniden ışınlanmaz: sonsuz döngü yok
    step(w, 1)
    expect(Math.floor((w.player.x + w.player.w / 2) / T)).toBe(13)
    // sağa çıkıp sola dönen öbür kapıya ışınlanır
    step(w, 0.4, { right: true })
    expect(w.player.warpLock).toBe(-1)
    step(w, 1.2, { left: true })
    expect(w.player.x).toBeLessThan(5 * T)
  })
  it('çiftsiz kapı ışınlamaz; düşerken de hız korunur', () => {
    const w = mk(['                    ', ' P  2               ', '####################'])
    step(w, 0.3)
    step(w, 0.8, { right: true })
    expect(w.player.x).toBeGreaterThan(5 * T)
    expect(w.portals[0].to).toBe(-1)
    const fall = mk(['            ', '   3        ', '            ', '            ', '        3   ', ' P          ', '############'])
    fall.player.x = 3 * T + 2
    fall.player.y = 0
    let vy = 0
    for (let i = 0; i < 120; i++) {
      fall.step(1 / 120, emptyInput())
      if (fall.events.some((e) => e.type === 'portal')) vy = fall.player.vy
      fall.events.length = 0
    }
    expect(vy).toBeGreaterThan(0)
    expect(Math.floor((fall.player.x + fall.player.w / 2) / T)).toBe(8)
  })
  it('suyun dibindeki tek karoluk kapıya aşağı basan, hizasız da olsa iner (Tunceli)', () => {
    const pool = ['                ', '                ', '                ', '#####WWW####   1', '######1#########', '################']
    for (const off of [-12, -6, 0, 6, 12]) {
      const w = mk(pool)
      w.player.x = 6 * T + (T - w.player.w) / 2 + off
      w.player.y = 1 * T
      let warped = false
      for (let i = 0; i < 360 && !warped; i++) {
        w.step(1 / 120, { ...emptyInput(), down: true })
        warped = w.events.some((e) => e.type === 'portal')
        w.events.length = 0
      }
      expect(warped).toBe(true)
    }
  })
  it("co-op'ta eş de ışınlanır; anlık görüntü kilidi taşır", () => {
    const w = mk(map)
    w.enableCoop()
    step(w, 0.3)
    for (let i = 0; i < 160; i++) {
      w.step(1 / 120, emptyInput())
      w.stepPartner(1 / 120, { ...emptyInput(), right: true })
    }
    expect(w.partner!.x).toBeGreaterThan(12 * T)
    const s = snapshot(w)
    expect(s.player.warpLock).toBe(-1)
  })
})

describe('uçuş tüyü (4)', () => {
  const map = [...Array.from({ length: 22 }, () => '                              '), ' P 4                          ', '##############################']
  it('uçuş haritanın tepesinin bir karo üstünde itmeyi keser (Şırnak)', () => {
    const tall = [...Array.from({ length: 6 }, () => '                              '), ' P 4                          ', '##############################']
    const w = mk(tall)
    step(w, 0.3)
    step(w, 0.5, { right: true })
    let top = Infinity
    for (let i = 0; i < 300; i++) {
      w.step(1 / 120, { ...emptyInput(), jump: true })
      top = Math.min(top, w.player.y)
    }
    expect(top).toBeGreaterThan(FLIGHT.ceil - 16)
  })
  it('alınır alınmaz zıplamaya basılmasa da kalkar: ilk FLIGHT.kick saniye kendiliğinden yükselir', () => {
    const w = mk(map)
    step(w, 0.3)
    const y0 = w.player.y
    let picked = false
    for (let i = 0; i < 240 && !picked; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true })
      picked = w.player.fly > 0
    }
    expect(picked).toBe(true)
    step(w, FLIGHT.kick)
    // zıplamasız da en az ~3 karo yükselmiş olur; sonra süzülür
    expect(y0 - w.player.y).toBeGreaterThan(40)
    step(w, 0.4)
    expect(w.player.vy).toBeGreaterThan(0)
  })
  it('alınınca zıplama basılıyken yükselir, bırakınca süzülür, süresi biter ve tüy yeniden dolar', () => {
    const w = mk(map)
    step(w, 0.3)
    step(w, 0.5, { right: true })
    expect(w.player.fly).toBeGreaterThan(0)
    expect(w.feathers[0].active).toBe(false)
    const y0 = w.player.y
    step(w, 1.4, { jump: true }, true)
    // yalnız zıplama ~50 px; uçuşla çok daha yükseğe
    expect(y0 - w.player.y).toBeGreaterThan(100)
    expect(w.player.vy).toBeCloseTo(-FLIGHT.rise, 0)
    step(w, 0.3)
    expect(w.player.vy).toBeLessThanOrEqual(FLIGHT.glide + 0.01)
    expect(w.player.vy).toBeGreaterThan(0)
    let warned = false
    for (let i = 0; i < 120 && w.player.fly > 0; i++) {
      w.step(1 / 120, emptyInput())
      if (w.events.some((e) => e.type === 'flyWarn')) warned = true
      w.events.length = 0
    }
    expect(warned).toBe(true)
    expect(w.player.fly).toBe(0)
    step(w, FLIGHT.recharge)
    expect(w.feathers[0].active).toBe(true)
  })
  it('alınınca hemen havalanır: zıplamaya basmadan yerden kalkar, bırakılınca süzülerek iner', () => {
    const w = mk(map)
    step(w, 0.3)
    expect(w.player.grounded).toBe(true)
    let at = -1
    for (let i = 0; i < 60 && at < 0; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true })
      if (w.player.fly > 0) at = i
    }
    expect(at).toBeGreaterThanOrEqual(0)
    expect(w.player.vy).toBeCloseTo(-FLIGHT.rise, 0)
    const y0 = w.player.y
    step(w, 0.1)
    expect(w.player.grounded).toBe(false)
    expect(w.player.y).toBeLessThan(y0)
    step(w, 1)
    expect(w.player.vy).toBeLessThanOrEqual(FLIGHT.glide + 0.01)
  })
  it('uçuşta dash çalışır; anlık görüntü uçuşu ve tüyü taşır', () => {
    const w = mk(map)
    step(w, 0.3)
    const s0 = snapshot(w)
    step(w, 0.5, { right: true })
    step(w, 0.3, { jump: true }, true)
    w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
    expect(w.player.dashTime).toBeGreaterThan(0)
    restore(w, s0)
    expect(w.player.fly).toBe(0)
    expect(w.feathers[0].active).toBe(true)
  })
})

describe('yürüyen bant (7 8)', () => {
  const map = (belt: string) => ['                              ', '                              ', ' P                            ', belt.padEnd(30, '#')]
  it('üstünde durana bandın yönünde taşır; banda karşı yavaş, bantla hızlı yürünür', () => {
    const r = mk(map('7777777777777777777777'))
    step(r, 0.4)
    const x0 = r.player.x
    step(r, 1)
    expect(r.player.x - x0).toBeCloseTo(BELT.speed, -1)
    const l = mk(map('8888888888888888888888'))
    step(l, 0.2)
    step(l, 0.6, { right: true })
    const a = l.player.x
    step(l, 1, { right: true })
    expect(l.player.x - a).toBeCloseTo(PHYS.run - BELT.speed, -1)
    // bant karosu taş gibi katıdır: üstünde durulur
    expect(l.player.grounded).toBe(true)
  })
  it('banttan zıplayan bandın hızını yanına alır; havada bant etkisizdir', () => {
    const w = mk(map('7777777777777777777777'))
    step(w, 0.4)
    expect(w.player.belt).toBe(1)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeCloseTo(BELT.speed * BELT.carry, 0)
    expect(w.player.belt).toBe(0)
  })
})

describe('kanat halkası (9)', () => {
  const map = [
    '                    ',
    '                    ',
    '                    ',
    '                E   ',
    '            ########',
    '            ########',
    '          9 ########',
    '            ########',
    ' P          ########',
    '####################',
  ]
  it('içinden geçene havada bir zıplama verir; harcanır, yere inince söner, halka yeniden dolar', () => {
    const w = mk(map)
    step(w, 0.3)
    // halkanın altına yürü, zıpla: halkadan geçince hak gelir
    while (w.player.x + w.player.w / 2 < 10 * T + 8) w.step(1 / 120, { ...emptyInput(), right: true })
    let got = false
    for (let i = 0; i < 60 && !got; i++) {
      w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i === 0 })
      got = w.player.wing
    }
    expect(got).toBe(true)
    expect(w.wings[0].active).toBe(false)
    // havada zıpla: dikey hız zıplama hızına çıkar, hak harcanır
    step(w, 0.05)
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    expect(w.events.some((e) => e.type === 'wingJump')).toBe(true)
    expect(w.player.wing).toBe(false)
    expect(w.player.vy).toBeLessThan(-PHYS.jumpV * 0.9)
    step(w, WING.recharge)
    expect(w.wings[0].active).toBe(true)
  })
  it('hak yerde söner; anlık görüntü hakkı ve halkayı taşır', () => {
    const w = mk(map)
    step(w, 0.3)
    const s0 = snapshot(w)
    while (w.player.x + w.player.w / 2 < 10 * T + 8) w.step(1 / 120, { ...emptyInput(), right: true })
    step(w, 0.2, { jump: true }, true)
    expect(w.player.wing).toBe(true)
    const s1 = snapshot(w)
    step(w, 1)
    expect(w.player.grounded).toBe(true)
    expect(w.player.wing).toBe(false)
    restore(w, s1)
    expect(w.player.wing).toBe(true)
    expect(w.wings[0].active).toBe(false)
    restore(w, s0)
    expect(w.wings[0].active).toBe(true)
  })
  it('çözücü halkayla beş karoluk duvarı aşar, halkasız aşamaz (yalnız yürü + zıpla)', () => {
    const lv = (m: string[]) => ({ ...LEVELS[0], map: m, wind: 0 })
    expect(solve(lv(map), { moves: 'basic', exitOnly: true, budget: 4000 }).won).toBe(true)
    expect(solve(lv(map.map((r) => r.replace('9', ' '))), { moves: 'basic', exitOnly: true, budget: 4000 }).won).toBe(false)
  })
})

describe('evren kapısı (0) ve evren taşları ( )', () => {
  it('evren kapısı tek karodur: üst üste iki kapı yok (21 Aralık 2026, kullanıcı: "üst üste gece gündüz çeviren küre tekli olsun")', () => {
    const maps = [...ALL_LEVELS.map((l) => [l.id, l.map] as const), ...ALL_CHALLENGES.filter((c) => c.map).map((c) => [c.id, c.map!] as const)]
    for (const [id, m] of maps)
      for (let y = 1; y < m.length; y++)
        for (let x = 0; x < m[y].length; x++) if (m[y][x] === '0') expect(m[y - 1][x], `${id} (${x}, ${y})`).not.toBe('0')
  })
  // gölge taşından köprü: Gün Evreni'nde çukurun üstü boş, kapıdan geçince köprü belirir; güneş taşı duvarı kaybolur
  const map = [
    '                 (            ',
    '                 (            ',
    '                 (            ',
    '                 (            ',
    ' P   0           (        E   ',
    '#########)))))))######(########',
  ].map((r) => r.slice(0, 30))
  it('kapıdan geçince evren döner, taşlar yer değiştirir; kapıdan çıkmadan yeniden dönmez', () => {
    const w = mk(map)
    step(w, 0.3)
    expect(w.realm).toBe(0)
    expect(w.isSolid(9, 5)).toBe(false)
    expect(w.isSolid(17, 4)).toBe(true)
    while (w.player.x + w.player.w / 2 < 5 * T + 8) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.realm).toBe(1)
    expect(w.isSolid(9, 5)).toBe(true)
    expect(w.isSolid(17, 4)).toBe(false)
    // kapının içinde ileri geri: yeniden dönmez
    step(w, 0.05, { left: true })
    expect(w.realm).toBe(1)
  })
  it('içine taş gelecekse evren dönmez; ölünce bayraktaki evrende doğulur; anlık görüntü evreni taşır', () => {
    const w = mk(map)
    step(w, 0.3)
    const s0 = snapshot(w)
    while (w.player.x + w.player.w / 2 < 5 * T + 8) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.realm).toBe(1)
    restore(w, s0)
    expect(w.realm).toBe(0)
    w.realm = 1
    w.kill()
    step(w, 1)
    expect(w.realm).toBe(0)
    // oyuncunun gövdesi bir gölge taşının içindeyken kapı çevirmez
    const blocked = mk(['                    ', ' P  0)              ', '####################'])
    step(blocked, 0.2)
    // gövde ortası kapıda, sağ kenarı gölge taşının karesinde: dönerse taşın içinde kalırdı
    blocked.player.x = 4 * T + 13 - blocked.player.w / 2
    const r0 = blocked.realm
    blocked.step(1 / 120, emptyInput())
    expect(blocked.events.some((e) => e.type === 'realm' && e.blocked)).toBe(true)
    expect(blocked.realm).toBe(r0)
  })
  it('çözücü iki evreni kullanarak çıkışa varır, kapısız varamaz', () => {
    const lv = (m: string[]) => ({ ...LEVELS[0], map: m, wind: 0 })
    expect(solve(lv(map), { moves: 'basic', exitOnly: true, budget: 6000 }).won).toBe(true)
    expect(solve(lv(map.map((r) => r.replace('0', ' '))), { moves: 'basic', exitOnly: true, budget: 6000 }).won).toBe(false)
  })
})

describe('hazine sandığı (5) ve gizli köprü taşı (6)', () => {
  const row = (s: string) => s.padEnd(30, ' ')
  const map = (top: string) => [row(''), row(''), row(top), row('##########666##########').replace(/ /g, '#').slice(0, 23).padEnd(30, ' ')]
  it('anahtarsız sandık açılmaz, köprü taşları boşluktur', () => {
    const w = mk(map(' P   5            E'))
    step(w, 0.3)
    step(w, 1.2, { right: true })
    expect(w.chestOpen).toBe(false)
    expect(w.isSolid(10, 3)).toBe(false)
  })
  it('anahtarla dokununca açılır, anahtar harcanır, bütün 6 katılaşır ve yol açılır', () => {
    const w = mk(map(' P K 5            E'))
    step(w, 0.3)
    let opened = false
    for (let i = 0; i < 400 && !w.complete; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true })
      if (w.events.some((e) => e.type === 'chest')) opened = true
      w.events.length = 0
    }
    expect(opened).toBe(true)
    expect(w.chestOpen).toBe(true)
    expect(w.hasKey).toBe(false)
    for (const x of [10, 11, 12]) expect(w.isSolid(x, 3)).toBe(true)
    expect(w.complete).toBe(true)
    // harcanan anahtar yerine dönmez, yeniden alınmaz
    w.complete = false
    w.player.x = w.keyBox!.x
    w.player.y = w.keyBox!.y
    w.step(1 / 120, emptyInput())
    expect(w.hasKey).toBe(false)
    // anlık görüntü sandığı taşır
    const s = snapshot(w)
    const fresh = mk(map(' P K 5            E'))
    restore(fresh, s)
    expect(fresh.chestOpen).toBe(true)
  })
  it('belirecek taş oyuncunun içindeyse oyuncu çıkana dek boş kalır', () => {
    const w = mk([row(''), row(''), row(' P   56'), row('#####################')])
    step(w, 0.3)
    w.hasKey = true
    w.player.x = 5 * T + 10
    w.player.y = 2 * T + 2
    w.step(1 / 120, emptyInput())
    expect(w.chestOpen).toBe(true)
    expect(w.isSolid(6, 2)).toBe(false)
    w.player.x = 2 * T
    w.step(1 / 120, emptyInput())
    expect(w.isSolid(6, 2)).toBe(true)
  })
  it('anahtar kapıya önce dokunursa kapıda harcanır, sandık açılmaz (sandıksız haritada kapı eskisi gibi)', () => {
    const w = mk([row('    D'), row('    D'), row(' PK D     5'), row('#####################')])
    step(w, 0.3)
    step(w, 1.5, { right: true })
    expect(w.doorOpen).toBe(true)
    expect(w.hasKey).toBe(false)
    expect(w.chestOpen).toBe(false)
    expect(w.player.x).toBeGreaterThan(10 * T)
    const plain = mk([row('    D'), row('    D'), row(' PK D      '), row('#####################')])
    step(plain, 0.3)
    step(plain, 1.5, { right: true })
    expect(plain.hasKey).toBe(true)
    expect(plain.doorOpen).toBe(false)
  })
})

describe('güç kuralları (Kanatlı, Hızlı Koşu, Süzülüş)', () => {
  const flat = ['                    ', '                    ', '                    ', '                    ', '                    ', ' P                  ', '####################']
  const rule = (extra: Record<string, boolean>) => new World({ ...LEVELS[0], map: flat, wind: 0, ...extra })
  /** zıpla, basılı tut; `again` saniyede bir kez daha bas: en yüksek nokta (px) ve havada kalma süresi (sn) */
  const jump = (w: World, again = -1) => {
    step(w, 0.3)
    const y0 = w.player.y
    let top = y0
    let air = 0
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    for (let i = 1; i < 600; i++) {
      w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: i === Math.round(again * 120) })
      top = Math.min(top, w.player.y)
      if (w.player.grounded) break
      air++
    }
    return { h: y0 - top, air: air / 120 }
  }
  it('Kanatlı: havada bir kez daha zıplanır (yerdekiyle aynı hız), ikinci kez zıplanmaz; yere inince hak dolar', () => {
    const plain = jump(rule({}), 0.3)
    const w = rule({ wingAlways: true })
    step(w, 0.3)
    expect(w.player.airJump).toBe(true)
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    step(w, 0.3, { jump: true })
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    expect(w.events.some((e) => e.type === 'wingJump')).toBe(true)
    expect(w.player.vy).toBeLessThan(-PHYS.jumpV * 0.9)
    expect(w.player.airJump).toBe(false)
    // üçüncü basış bir şey yapmaz
    step(w, 0.15, { jump: true })
    const vy = w.player.vy
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    expect(w.player.vy).toBeGreaterThanOrEqual(vy)
    step(w, 2)
    expect(w.player.grounded).toBe(true)
    expect(w.player.airJump).toBe(true)
    // ikinci zıplamayla tepe normalin ~iki katı
    expect(jump(rule({ wingAlways: true }), 0.3).h).toBeGreaterThan(plain.h * 1.6)
  })
  it('Hızlı Koşu: koşu hızı FAST_RUN katı, nitro ondan hızlı; ikisi de dash hızının (hile önleme VMAX_X) altında, bant eklense de', () => {
    const top = (w: World) => {
      step(w, 0.3)
      let v = 0
      for (let i = 0; i < 240; i++) {
        w.step(1 / 120, { ...emptyInput(), right: true })
        v = Math.max(v, w.player.vx)
      }
      return v
    }
    expect(top(rule({}))).toBeCloseTo(PHYS.run, 0)
    expect(top(rule({ fastRun: true }))).toBeCloseTo(PHYS.run * FAST_RUN.speed, 0)
    expect(FAST_RUN.speed).toBeLessThan(NITRO.speed)
    expect(PHYS.run * FAST_RUN.speed + BELT.speed).toBeLessThan(PHYS.dashSpeed)
    // dash bitince hız koşu hızına iner (dash hızında kalmaz)
    const w = rule({ fastRun: true })
    step(w, 0.3)
    step(w, 0.3, { right: true })
    w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
    step(w, 0.3, { right: true })
    expect(Math.abs(w.player.vx)).toBeLessThanOrEqual(PHYS.run * FAST_RUN.speed + 0.01)
  })
  it('Süzülüş: basılı zıplama tepeyi biraz yükseltir, düşüşü GLIDE.fall ile sınırlar; güç biter, yere inince dolar', () => {
    const plain = jump(rule({}))
    const w = rule({ glide: true })
    const g = jump(w)
    expect(g.h).toBeGreaterThan(plain.h + 8)
    expect(g.h).toBeLessThan(plain.h + 40)
    expect(g.air).toBeGreaterThan(plain.air + 0.6)
    expect(w.player.glide).toBe(GLIDE.time)
    // süzülürken düşüş hızı sınırda; bırakınca normal yerçekimi
    const v = rule({ glide: true })
    step(v, 0.3)
    v.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    step(v, 0.6, { jump: true })
    expect(v.player.gliding).toBe(true)
    expect(v.player.vy).toBeLessThanOrEqual(GLIDE.fall + 0.01)
    step(v, 0.1)
    expect(v.player.gliding).toBe(false)
    expect(v.player.vy).toBeGreaterThan(GLIDE.fall)
    // güç tükenince süzülüş biter: havada kalış en çok güç süresi kadar uzar
    expect(g.air).toBeLessThan(plain.air + GLIDE.time + 0.2)
  })
})

describe('baca sekmesi (yan yana duvarlar)', () => {
  // asılı sol duvar ile yüksek sağ duvar arasında 3 karo baca (Pekin'deki gibi); yön tuşu yok, yalnız zıplama
  const chimney = (left: boolean) => {
    const rows: string[] = []
    for (let r = 0; r < 16; r++) rows.push(r < 13 ? (left ? '   ##   ##   ' : '        ##   ') : r === 13 ? '        ##   ' : r === 14 ? '      P ##   ' : '#############')
    return rows
  }
  const climb = (map: string[], every: number) => {
    const w = mk(map)
    step(w, 0.5)
    const y0 = w.player.y
    let top = y0
    const n = Math.round(every * 120)
    for (let i = 0; i < 600; i++) {
      w.step(1 / 120, { ...emptyInput(), jumpPressed: i % n === 0, jump: i % n < n * 0.7 })
      top = Math.min(top, w.player.y)
    }
    return { rise: (y0 - top) / T, hops: w.player.hop }
  }
  it('üst üste basınca duvardan duvara sekip çıkar, yön tuşu gerekmez', () => {
    for (const every of [0.18, 0.25]) {
      const r = climb(chimney(true), every)
      expect(r.rise).toBeGreaterThan(10)
      expect(r.hops).toBeGreaterThan(4)
    }
  })
  it('tek duvarın dibinde havada zıplama hakkı vermez', () => {
    const r = climb(chimney(false), 0.25)
    expect(r.rise).toBeLessThan(4)
    expect(r.hops).toBe(0)
  })
  it('ağızda yön basılıyken son sekme o duvarın üstüne taşır, geri düşürmez', () => {
    for (const gap of [3, 4]) for (const dir of [1, -1]) for (const every of [0.26, 0.32, 0.38, 0.44]) for (const high of [6, 7, 8, 9]) {
      const wall = '#'.repeat(10)
      const w = mk(Array.from({ length: 16 }, (_, y) => (y === 15 ? '#'.repeat(20 + gap) : y < 15 - high ? ' '.repeat(20 + gap) : wall + (y === 14 ? 'P' : ' ').padEnd(gap) + wall)))
      const top = (15 - high) * T
      const n = Math.round(every * 120)
      let out = false
      let fell = false
      for (let i = 0; i < 1000 && !(w.player.grounded && out); i++) {
        w.step(1 / 120, { ...emptyInput(), right: dir > 0, left: dir < 0, jumpPressed: i % n === 20, jump: (i + n - 20) % n < 24 })
        const feet = w.player.y + w.player.h
        if (feet < top) out = true
        if (out && feet > top + 8) fell = true
      }
      expect({ out, fell, side: w.player.x > 10 * T ? 1 : -1 }, `boşluk ${gap} yön ${dir} aralık ${every} boy ${high}`).toEqual({ out: true, fell: false, side: dir })
    }
  })
  it('altın yüklüyken ağızda da karşıya sekilir: alçalan sekme o duvarın üstüne yetmez (Bogotá)', () => {
    const vx = (load: boolean) => {
      const w = mk(['          ', '          ', '          ', '          ', '###   ####', '###   ####', '###   ####', '###   ####', '###P  ####', '##########'])
      step(w, 0.1)
      Object.assign(w.player, { x: 6 * T - w.player.w - 1, y: 4 * T + 4, vx: 0, vy: 0, grounded: false, coyote: 0, load })
      step(w, 1 / 120, { right: true, jump: true }, true)
      return w.player.vx
    }
    expect(vx(true)).toBeLessThan(vx(false) - 30)
  })
  it('bacanın genişliği ve uzanma payı fizik sınırları içinde', () => {
    expect(CHIMNEY.gap).toBeLessThanOrEqual(4 * T)
  })
  it('bacanın ortasında da basış yutulmaz: her basış karşı duvara sektirir (4 karo geniş baca dahil)', () => {
    for (const gap of [2, 3, 4]) {
      const rows: string[] = []
      for (let r = 0; r < 60; r++) rows.push(r < 56 ? '#####' + ' '.repeat(gap) + '#####' : r === 56 ? '#####P' + ' '.repeat(gap - 1) + '#####' : '#'.repeat(10 + gap))
      const w = mk(rows)
      step(w, 0.5)
      const y0 = w.player.y
      // her 0,5 sn'de bir, yön tuşu yok ve duvardan uzak anlarda da basılır; hiçbir basış boşa gitmesin
      let lost = 0
      for (let k = 0; k < 10; k++) {
        const before = w.events.length
        for (let i = 0; i < 60; i++) w.step(1 / 120, { ...emptyInput(), jumpPressed: i === 0 || i === 30, jump: i < 20 })
        if (!w.events.slice(before).some((e) => e.type === 'walljump' || e.type === 'jump')) lost++
      }
      expect(lost, `gap ${gap}`).toBe(0)
      expect((y0 - w.player.y) / T, `gap ${gap}`).toBeGreaterThan(8)
    }
  })
  // 21 Aralık 2026, kullanıcı: "sağ solda üst üste zıplama daha akıcı olsun, bazen saçmalıyor". Duvara değerek ve değmeden sekiş
  // aynı itişi verir: eskiden 292 / 300 px/sn, aynı ritimde sekişler 2,4 ve 2,5 karo arasında sırayla değişiyordu
  it('bacada her sekiş aynı yükseltir: duvara değsin değmesin, yön tuşu ne olursa olsun', () => {
    for (const gap of [2, 3]) {
      const rows: string[] = []
      for (let r = 0; r < 80; r++) rows.push(r < 76 ? '#####' + ' '.repeat(gap) + '#####' : r === 76 ? '#####P' + ' '.repeat(gap - 1) + '#####' : '#'.repeat(10 + gap))
      for (const hold of [{}, { right: true }, { left: true }]) {
        const w = mk(rows)
        step(w, 0.5)
        const ys: number[] = []
        const kinds = new Set<string>()
        for (let i = 0; i < 360; i++) {
          const wall = w.player.wallDir
          w.step(1 / 120, { ...emptyInput(), ...hold, jumpPressed: i % 30 === 0 && i > 0, jump: i % 30 < 18 })
          if (w.events.some((e) => e.type === 'walljump')) {
            ys.push(w.player.y)
            kinds.add(wall !== 0 ? 'duvar' : 'baca')
          }
          w.events.length = 0
        }
        const rise = ys.slice(2).map((y, i) => ys[i + 1] - y)
        expect(rise.length, `gap ${gap}`).toBeGreaterThan(6)
        expect(Math.max(...rise) - Math.min(...rise), `gap ${gap} ${JSON.stringify(hold)} ${[...kinds]}`).toBeLessThan(1)
      }
    }
  })
})

describe('aynı adımda iki düşman', () => {
  /** iki yürüyen yan yana; oyuncu ikisinin ortasına yukarıdan iner */
  const drop = (gap: number) => {
    const w = mk(['            ', '            ', '            ', ' P   ee     ', '############'])
    w.started = true
    const [a, b] = w.enemies
    for (const e of [a, b]) Object.assign(e, { vx: 0, speed: 0 })
    Object.assign(b, { x: a.x + gap })
    Object.assign(w.player, { x: a.x + gap / 2, y: a.y - w.player.h - 2, vy: 160, grounded: false })
    for (let i = 0; i < 12; i++) w.step(1 / 120, emptyInput())
    return w
  }
  it('üst üste gelenlere basan ikisini de ezer, ölmez', () => {
    for (const gap of [0, 4, 8]) {
      const w = drop(gap)
      expect(w.player.dead, `ara ${gap}`).toBe(false)
      expect(w.enemies.map((e) => e.alive), `ara ${gap}`).toEqual([false, false])
      expect(w.events.filter((e) => e.type === 'stomp')).toHaveLength(2)
    }
  })
  it('yandan değen yine yanar', () => {
    const w = mk(['            ', ' P   e      ', '############'])
    w.started = true
    step(w, 0.2)
    Object.assign(w.player, { x: w.enemies[0].x - 6 })
    step(w, 0.05)
    expect(w.player.dead).toBe(true)
  })
})

describe('toslayan düşman', () => {
  it('duvara çarpınca ezilmiş sayılmaz: tok ses çıkar, düşman yaşar', () => {
    const w = mk(['                    ', '                    ', '      ##            ', ' P       c       #  ', '####################'])
    w.started = true
    const e = w.enemies[0]
    e.dir = 1
    Object.assign(w.player, { x: e.x + 70, y: 4 * T - 14 })
    const seen: string[] = []
    for (let i = 0; i < 360; i++) {
      // hamle başlayınca oyuncu yüksek taşa alınır: düşmana hiç değmez
      if (e.state === 'charge') Object.assign(w.player, { x: 6 * T, y: 2 * T - 14, vx: 0, vy: 0 })
      w.step(1 / 120, emptyInput())
      seen.push(...w.events.map((v) => v.type))
      w.events.length = 0
    }
    expect(e.alive).toBe(true)
    expect(seen).toContain('thud')
    expect(seen).not.toContain('stomp')
  })
})

describe('yer dash’ini kesen zıplama', () => {
  const lane = (edge: number) => mk([...Array.from({ length: 8 }, () => ' '.repeat(40)), ` P${' '.repeat(38)}`, ...Array.from({ length: 12 }, () => '#'.repeat(edge).padEnd(40))])
  /** `at` px kenara kala dash, `after` adım sonra zıplama: zıplamanın geldiği adım ve olaylar */
  const run = (w: World, at: number, after: number, steps = 40, edge = 14) => {
    w.started = true
    step(w, 0.1)
    Object.assign(w.player, { x: edge * T - at - w.player.w, vx: 100 })
    let jumped = -1
    for (let i = 0; i < steps; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true, jump: i >= after, dashPressed: i === 0, jumpPressed: i === after })
      if (jumped < 0 && w.events.some((e) => e.type === 'jump')) jumped = i
      w.events.length = 0
    }
    return jumped
  }
  it('basıldığı adımda zıplatır; hız dash sonu sınırına iner, dash hakkı yenilenmez', () => {
    const w = lane(30)
    expect(run(w, 200, 4, 5, 30)).toBe(4)
    expect(w.player.vy).toBeLessThan(-280)
    expect(w.player.vx).toBeLessThanOrEqual(PHYS.run * 1.15 + 0.01)
    expect(w.player.dashTime).toBe(0)
    expect(w.player.canDash).toBe(false)
  })
  it('kenara yakın dash’te de kaybolmaz; dash’le birlikte basılan kenarda keser', () => {
    expect(run(lane(14), 20, 4)).toBe(4)
    const both = run(lane(14), 20, 0)
    expect(both).toBeGreaterThan(10)
    expect(both).toBeLessThan(16)
  })
  it('koşanın coyote yolundan fazla taşan zıplayamaz: bugünkünden uzağa atlanmaz', () => {
    // 4 px kala dash: gövde 7. adımda kenardan çıkar, 10. adımda ~10, 14. adımda ~20 px ötede
    expect(run(lane(14), 4, 10)).toBe(10)
    expect(run(lane(14), 4, 14)).toBe(-1)
  })
  it('havadaki dash kesilmez', () => {
    const w = lane(30)
    w.started = true
    step(w, 0.1)
    step(w, 0.2, { jump: true }, true)
    w.events.length = 0
    w.step(1 / 120, { ...emptyInput(), right: true, dashPressed: true })
    step(w, 0.03, { right: true })
    step(w, 0.03, { right: true, jump: true }, true)
    expect(w.player.dashTime).toBeGreaterThan(0)
    expect(w.events.some((e) => e.type === 'jump')).toBe(false)
  })
  it('Kanatlı kuralında yer dash’inden sonra zıplamak havadaki hakkı yemez', () => {
    for (const after of [0, 2, 8, 16]) {
      const w = new World({ ...LEVELS[0], map: lane(30).level.map, wind: 0, wingAlways: true })
      w.started = true
      step(w, 0.1)
      const seen: string[] = []
      for (let i = 0; i < 24; i++) {
        w.step(1 / 120, { ...emptyInput(), right: true, jump: i >= after, dashPressed: i === 0, jumpPressed: i === after })
        seen.push(...w.events.map((e) => e.type))
        w.events.length = 0
      }
      expect(seen, `${after}. adım`).toContain('jump')
      expect(seen).not.toContain('wingJump')
      expect(w.player.airJump).toBe(true)
    }
  })
})

describe('duvar coyote’si', () => {
  /** sol duvara yaslı düşen oyuncu sağa ayrılır, `after` adım sonra zıplamaya basar */
  const leave = (after: number, level: Partial<World['level']> = {}, top = 0) => {
    const map = Array.from({ length: 30 }, (_, y) => (y >= top ? '####' : '    ') + (y === 1 && !top ? ' P' : '').padEnd(26))
    if (top) map[0] = '     P'.padEnd(30)
    const w = new World({ ...LEVELS[0], map, wind: 0, ...level })
    w.started = true
    Object.assign(w.player, { x: 4 * T, y: 10 * T, vx: 0, vy: 20, grounded: false, coyote: 0 })
    step(w, 0.05)
    for (let i = 0; i <= after; i++) w.step(1 / 120, { ...emptyInput(), right: true, jump: i === after, jumpPressed: i === after })
    return w
  }
  it('ayrıldıktan ~90 ms sonra da seker, duvardan sekilmiş gibi başlar', () => {
    for (const after of [2, 6, 10]) {
      const w = leave(after)
      expect(w.events.some((e) => e.type === 'walljump'), `${after} adım`).toBe(true)
      expect(w.player.x).toBeLessThan(4 * T + 3)
    }
  })
  it('pay bitince ve Affı Yok kuralında sekmez', () => {
    expect(leave(18).events.some((e) => e.type === 'walljump')).toBe(false)
    expect(leave(10, { noMercy: true }).events.some((e) => e.type === 'walljump')).toBe(false)
  })
})
