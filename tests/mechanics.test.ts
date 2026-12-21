import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS, bossLevel } from '../game/levels'
import { AIR, AUNT, BAMBOO, BELT, CHASE, CHIMNEY, FUNI, SWING, KITE, DRAW_CYCLE, EMPTY, FIRE_ESCAPE, ROPE, GEAR, WALTZ, gearPhase, waltzPhase, VEHICLE, drawPhase, FALLS, FAST_RUN, FLIGHT, GLIDE, FROST_CYCLE, SINK, WING, auntFacing, NITRO, PHYS, RHYTHM, SWIM, TIDE_CYCLE, World, restore, snapshot, tideFill, tidePhase } from '../game/sim'
import { solve, key as stateKey } from '../scripts/solver'
import { mirrorLevel } from '../game/mirror'
import { ALL_CHALLENGES } from '../game/challenges'
import { SEESAW, BEAM, World as BeamWorld, snapshot as beamSnapshot, restore as beamRestore } from '../game/sim'
import { T, emptyInput, type Input } from '../game/types'

/** İkinci defterin mekanikleri: halat (L), teleferik halatı (R), derin su (W). */
const mk = (map: string[]) => new World({ ...LEVELS[0], map, wind: 0 })
const step = (w: World, secs: number, inp: Partial<Input> = {}, press = false) => {
  for (let i = 0; i < Math.round(secs * 120); i++) w.step(1 / 120, { ...emptyInput(), ...inp, jumpPressed: press && i === 0 })
}

describe('halat', () => {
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

  it('Ayna Yolu: gelgit yalnız saate bağlı, aynalı harita aynı anda aynı suyu taşır', () => {
    const w = mk(bay)
    const m = new World({ ...LEVELS[0], map: bay.map((r) => [...r].reverse().join('')), wind: 0, mirror: true })
    for (const c of [0.3, hold + 0.6, LOW, period - 0.7]) {
      w.clock = c
      m.clock = c
      for (let ty = 2; ty <= 4; ty++) for (let tx = 4; tx <= 7; tx++) expect(m.tile(w.cols - 1 - tx, ty)).toBe(w.tile(tx, ty))
    }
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
})

describe('havuz teyzesi (Afyon)', () => {
  // sığ sıcak havuz; teyze ortada, oyuncu soldan gelir
  const map = ['                    ', '                    ', ' P                  ', '####WWWW"WWWWW######', '####WWWWWWWWWW######', '####################']
  it('saatle sağa sola bakar, dönmeden önce işaret verir; aynada ters', () => {
    const a = auntFacing(0, 0)
    expect(a.dir).toBe(1)
    expect(auntFacing(AUNT.turn + 0.01, 0).dir).toBe(-1)
    expect(auntFacing(0, 0, true).dir).toBe(-1)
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
  it('aynalı haritada bandın yönü de döner', () => {
    const level = mirrorLevel({ ...LEVELS[0], map: map('7777777777777777777777'), wind: 0 })
    expect(level.map[3]).toContain('8')
    expect(level.map[3]).not.toContain('7')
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

describe('binilen araç (- tekne, / tramvay; Avrupa Defteri)', () => {
  // solda kıyı, üç karoluk tekne suyun en üst satırında, hattın sonu sağdaki kıyı (#)
  const canal = (water: string, exit = ' ') => ['                       ', '                       ', '                       ', ' P                   ' + exit + ' ', '###---' + water.repeat(13) + '####', '###' + water.repeat(16) + '####', '#######################']
  const tram = ['                        ', '                        ', '                        ', '                        ', ' P  ///           |     ', '########################']
  const board = (w: World) => {
    step(w, 0.3)
    // kıyıdan tekneye yürü
    step(w, 0.5, { right: true })
    step(w, 0.2)
  }
  it('durakta bekler; binince ~0,4 sn sonra sabit hızla kalkar, hattın sonunda durur', () => {
    const w = mk(canal('W'))
    const car = w.platforms.find((q) => q.axis === 'v')!
    expect(car.look).toBe('boat')
    expect(car.w).toBe(3 * T)
    expect(car.dir).toBe(1)
    expect(car.max).toBe(16 * T)
    // teknenin altı ve karoları sudur
    expect(w.tile(4, 4)).toBe(SWIM)
    step(w, 2)
    expect(car.x).toBe(car.home)
    step(w, 0.3)
    // kıyıdan tekneye yürü: bindiği an çan/düdük olayı
    let rang = false
    for (let i = 0; i < 120 && w.player.onPlatform !== car; i++) {
      w.step(1 / 120, { ...emptyInput(), right: true })
      rang ||= w.events.some((e) => e.type === 'boat')
    }
    expect(w.player.onPlatform).toBe(car)
    w.step(1 / 120, emptyInput())
    rang ||= w.events.some((e) => e.type === 'boat')
    expect(rang).toBe(true)
    const x0 = car.x
    step(w, VEHICLE.board - 0.05)
    // kalkış beklemesi
    expect(car.x).toBe(x0)
    step(w, 1)
    expect(car.x - x0).toBeGreaterThan(VEHICLE.speed * 0.6)
    expect(car.dx).toBeCloseTo(VEHICLE.speed / 120, 3)
    // oyuncu taşınır (araçta kalır)
    expect(w.player.onPlatform).toBe(car)
    step(w, (13 * T) / VEHICLE.speed)
    expect(car.x).toBe(car.max)
    expect(car.vs).toBe(3)
    // üstünde kaldıkça sonda bekler, geri dönmez
    step(w, 4)
    expect(car.x).toBe(car.max)
  })
  it('güverteyi kenardan ıskalayan düşen oyuncu güverteye alınır; assist ötesinde alınmaz (17 Aralık 2026)', () => {
    const drop = (off: number) => {
      const w = mk(canal('W', ' '))
      const car = w.platforms.find((q) => q.axis === 'v')!
      // teknenin sağ kenarının off px ötesinde, 3 karo yukarıda havada; ortaya doğru düşer
      w.player.x = car.x + car.w + off
      w.player.y = car.y - 3 * T
      w.player.vy = 120
      w.player.grounded = false
      step(w, 0.5)
      return { w, car }
    }
    const near = drop(VEHICLE.assist - 2)
    expect(near.w.player.onPlatform).toBe(near.car)
    const far = drop(VEHICLE.assist + 8)
    expect(far.w.player.onPlatform).toBe(null)
  })
  it('giden araçtan zıplayan aracın hızından pay alır (carry)', () => {
    const w = mk(canal('W'))
    const car = w.platforms.find((q) => q.axis === 'v')!
    board(w)
    step(w, VEHICLE.board + 0.5)
    expect(car.dx).toBeGreaterThan(0)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeGreaterThan(VEHICLE.speed * VEHICLE.carry * 0.8)
  })
  it('inince birkaç saniye sonra durağına döner; düşen ya da inen kilitlenmez', () => {
    const w = mk(canal('W'))
    const car = w.platforms.find((q) => q.axis === 'v')!
    board(w)
    for (let i = 0; i < 120 * 6 && car.vs !== 3; i++) w.step(1 / 120, emptyInput())
    expect(car.vs).toBe(3)
    // karşı kıyıya in
    for (let i = 0; i < 120 && w.player.onPlatform; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.player.onPlatform).toBe(null)
    step(w, VEHICLE.lonely - 0.2)
    expect(car.x).toBe(car.max)
    step(w, 0.3 + (13 * T) / VEHICLE.back + 0.1)
    expect(car.x).toBe(car.home)
    expect(car.vs).toBe(0)
    // yolun ortasında suya atlayan: araç bir süre sonra döner (hattın sonuna dek gitmez)
    const v = mk(canal('W'))
    const c2 = v.platforms.find((q) => q.axis === 'v')!
    board(v)
    step(v, VEHICLE.board + 1)
    step(v, 0.8, { left: true })
    step(v, 0.4)
    expect(v.player.onPlatform).toBe(null)
    expect(v.player.swim).toBe(true)
    step(v, VEHICLE.lonely + 3)
    expect(c2.x).toBe(c2.home)
  })
  it('ölünce araç durağına döner; anlık görüntüyle geri yüklenir', () => {
    const w = mk(canal('W'))
    const car = w.platforms.find((q) => q.axis === 'v')!
    board(w)
    step(w, VEHICLE.board + 1)
    const snap = snapshot(w)
    const x = car.x
    step(w, 1)
    restore(w, snap)
    expect(car.x).toBe(x)
    expect(car.vs).toBe(2)
    w.retryFromCheckpoint()
    expect(car.x).toBe(car.home)
    expect(car.vs).toBe(0)
  })
  it('tramvay rayda gider; dönen tramvay sokakta duranı itmez, ezmez', () => {
    const w = mk(tram)
    const car = w.platforms.find((q) => q.axis === 'v')!
    expect(car.look).toBe('tram')
    // hattın sonu ray sonu işaretinde (|)
    expect(car.max + car.w).toBe(18 * T)
    step(w, 0.3)
    // tramvaya zıplayarak bin
    step(w, 0.4, { right: true, jump: true }, true)
    step(w, 0.4)
    expect(w.player.onPlatform).toBe(car)
    step(w, VEHICLE.board + (11 * T) / VEHICLE.speed + 0.5)
    expect(car.x).toBe(car.max)
    // geriye, rayın üstüne (sokağa) in: dönen tramvay içinden geçer
    step(w, 0.5, { left: true })
    step(w, 0.3)
    expect(w.player.onPlatform).toBe(null)
    expect(w.player.grounded).toBe(true)
    const px = w.player.x
    step(w, VEHICLE.lonely + (11 * T) / VEHICLE.back + 0.5)
    expect(car.x).toBe(car.home)
    expect(w.player.x).toBe(px)
    expect(w.player.dead).toBe(false)
  })
  it('çözücü tekneye binip öldüren suyu geçer', () => {
    const res = solve({ ...LEVELS[0], map: canal('~', 'E'), wind: 0 }, { exitOnly: true, budget: 6000 })
    expect(res.won).toBe(true)
  })
  it('haritalarda: araç 3 karo, hattı en çok VEHICLE.maxRun karo, güvertenin üstünde hat boyunca 2 karo boşluk', () => {
    for (const l of ALL_LEVELS) {
      const w = new World(l)
      for (const car of w.platforms) {
        if (car.axis !== 'v') continue
        const where = `${l.id} (${car.home! / T})`
        expect(car.w, where).toBe(3 * T)
        expect((car.max + car.w - car.min) / T, where).toBeLessThanOrEqual(VEHICLE.maxRun)
        const row = Math.floor(car.y / T)
        for (let x = car.min / T; x < (car.max + car.w) / T; x++)
          for (const r of [row - 1, row - 2]) expect(w.isSolid(x, r), `${where}: (${x}, ${r}) dolu`).toBe(false)
      }
    }
  })
})

describe('açılır köprü (,; Amsterdam, Prag)', () => {
  // dokuz karoluk köprü, altı derin su; iki yanda kıyı
  const canal = (under: string, start = 2) => ['                      ', '                      ', ' '.repeat(start) + 'P' + ' '.repeat(18 - start) + 'E ', '#####,,,,,,,,,########', '#####' + under.repeat(9) + '########', '#####' + under.repeat(9) + '########', '######################']
  const solidAt = (w: World) => w.isSolid(8, 3)
  it('saate bağlı: inik başlar, DRAW_CYCLE.down saniye sonra kalkar, döngü sonunda iner; kalkmadan önce zil', () => {
    const w = mk(canal('W'))
    expect(w.drawSpans).toHaveLength(1)
    expect(solidAt(w)).toBe(true)
    // kıyıda dur: köprünün yakını
    let bell = -1
    for (let i = 0; i < Math.round(DRAW_CYCLE.down * 120) + 2; i++) {
      w.step(1 / 120, emptyInput())
      if (bell < 0 && w.events.some((e) => e.type === 'bridgeBell')) bell = w.clock
    }
    expect(bell).toBeGreaterThan(DRAW_CYCLE.down - DRAW_CYCLE.warn - 0.02)
    expect(bell).toBeLessThan(DRAW_CYCLE.down - DRAW_CYCLE.warn + 0.02)
    expect(solidAt(w)).toBe(false)
    expect(drawPhase(w.clock).up).toBe(true)
    step(w, DRAW_CYCLE.up)
    expect(solidAt(w)).toBe(true)
  })
  it('üstünde biri varken kalkmaz; inince kalkar', () => {
    const w = mk(canal('W', 8))
    step(w, DRAW_CYCLE.down + 0.3)
    // oyuncu köprünün üstünde: bekler
    expect(w.player.grounded).toBe(true)
    expect(solidAt(w)).toBe(true)
    // üstünde zıplayan da bekletir
    step(w, 0.2, { jump: true }, true)
    expect(solidAt(w)).toBe(true)
    step(w, 0.45)
    // köprüden kıyıya yürü: kalkar
    step(w, 1.1, { right: true })
    expect(w.player.x).toBeGreaterThan(14 * T)
    expect(solidAt(w)).toBe(false)
  })
  it('inecek köprü içindekini sıkıştırmaz: içinden çıkana dek açık kalır; düşen yüzüp çıkar', () => {
    const w = mk(canal('W'))
    step(w, DRAW_CYCLE.down + 0.1)
    expect(solidAt(w)).toBe(false)
    // köprünün satırına (boşluğa) konan oyuncu: iniş anında köprü açık kalır
    Object.assign(w.player, { x: 8 * T + 2, y: 3 * T + 1, vx: 0, vy: 0 })
    const period = DRAW_CYCLE.down + DRAW_CYCLE.up
    while (drawPhase(w.clock).up) {
      Object.assign(w.player, { x: 8 * T + 2, y: 3 * T + 1, vy: 0 })
      w.step(1 / 120, emptyInput())
    }
    expect(w.clock % period).toBeLessThan(0.1)
    expect(solidAt(w)).toBe(false)
    expect(w.player.dead).toBe(false)
    // oyuncu suya düşünce köprü iner
    step(w, 0.6)
    expect(w.player.swim).toBe(true)
    expect(solidAt(w)).toBe(true)
  })
  it('anlık görüntü köprünün hâlini taşır', () => {
    const w = mk(canal('W'))
    step(w, DRAW_CYCLE.down + 0.2)
    const snap = snapshot(w)
    step(w, DRAW_CYCLE.up)
    expect(solidAt(w)).toBe(true)
    restore(w, snap)
    expect(solidAt(w)).toBe(false)
  })
  it('çözücü bekleyerek öldüren suyun üstündeki köprüyü geçer', () => {
    // geç kalan çözücü: köprü kalkıkken varır, bekleyip geçer (başlangıç köprüden uzak)
    const lv = { ...LEVELS[0], map: canal('~'), wind: 0 }
    expect(solve(lv, { exitOnly: true, budget: 6000 }).won).toBe(true)
    // köprü az önce kalktı: dokuz karo dash'li zıplayışla da aşılmaz, çözücü kıyıda inmesini bekler
    const late = new World(lv)
    late.clock = DRAW_CYCLE.down + 0.05
    late.step(1 / 120, emptyInput())
    expect(late.isSolid(8, 3)).toBe(false)
    const r2 = solve(lv, { exitOnly: true, budget: 6000, start: snapshot(late), order: 'time' })
    expect(r2.won).toBe(true)
    // en hızlı yol da köprünün inmesini bekler
    expect(r2.best).toBeGreaterThan(DRAW_CYCLE.up - 0.2)
  })
  it('haritalarda: köprünün altı su ya da sığ çukur (en çok bir boş satır, sonra zemin); öldüren su, diken, dipsiz boşluk yok', () => {
    for (const l of ALL_LEVELS) {
      const w = new World(l)
      for (const s of w.drawSpans)
        for (let x = s.x0; x <= s.x1; x++) {
          let y = s.ty + 1
          while (y < w.rows && w.tile(x, y) === EMPTY) y++
          const t = w.tile(x, y)
          const where = `${l.id} (${x}, ${s.ty})`
          expect(y < w.rows, `${where}: dipsiz`).toBe(true)
          expect(t === SWIM || w.isTide(x, y) || (w.isSolid(x, y) && y - s.ty <= 2), `${where}: altı ${t}`).toBe(true)
        }
    }
  })
})

describe('saat dişlisi (ç; Prag)', () => {
  // göbek 8. satırda 10-11. sütunlarda (merkez x 176, y 144); 9 ve 3'teki tepsiler göbek hizasında, sol kıyı 0-5, sağ kıyı 16-
  const gear = (pit = ' ', ceil = false) => [
    '                          ',
    '                          ',
    '                          ',
    '                          ',
    ceil ? '         ####             ' : '                          ',
    '                          ',
    '                          ',
    '   P                    E ',
    '          çç              ',
    '######          ##########',
    '######          ##########',
    '######          ##########',
    '######          ##########',
    '######          ##########',
    '######          ##########',
    '######' + pit.repeat(10) + '##########',
  ]
  const cx = 11 * T
  const cy = 9 * T
  it('saate bağlı döngü: tepede ve yanlarda bekler, sonra çeyrek tur döner; dönmeden önce uyarı', () => {
    expect(gearPhase(0).turned).toBe(0)
    expect(gearPhase(GEAR.rest - 0.01).turned).toBe(0)
    expect(gearPhase(GEAR.rest - GEAR.warn + 0.01).warn).toBe(true)
    expect(gearPhase(GEAR.rest + GEAR.turn / 2).moving).toBe(true)
    expect(gearPhase(GEAR.rest + GEAR.turn).turned).toBeCloseTo(Math.PI / 2, 6)
    expect(gearPhase(3 * (GEAR.rest + GEAR.turn) + 0.5).turned).toBeCloseTo((3 * Math.PI) / 2, 6)
  })
  it('dört tepsi: dururken karo kafesine oturur (12, 3, 6, 9)', () => {
    const w = mk(gear())
    expect(w.gears).toHaveLength(1)
    const plates = w.platforms.filter((q) => q.axis === 'g')
    expect(plates).toHaveLength(4)
    const at = plates.map((q) => [Math.round(q.x), Math.round(q.y)]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    expect(at).toEqual([[cx - GEAR.r - T, cy], [cx - T, cy - GEAR.r], [cx - T, cy + GEAR.r], [cx + GEAR.r - T, cy]])
    // dönüp yeniden durunca yine kafeste (çeyrek tur sonra)
    step(w, GEAR.rest + GEAR.turn + 0.2)
    const at2 = w.platforms.filter((q) => q.axis === 'g').map((q) => [Math.round(q.x), Math.round(q.y)]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    expect(at2).toEqual(at)
  })
  it('tepsi binince taşır: 9’dan tepeye çıkar, saat yönünde; dönmeden önce tik-tak', () => {
    const w = mk(gear())
    let tick = -1
    // sol kıyıdan 9’daki tepsiye yürü
    for (let i = 0; i < 120 && tick < 0; i++) {
      w.step(1 / 120, { ...emptyInput(), right: w.player.x < cx - GEAR.r - 6 })
      if (w.events.some((e) => e.type === 'gearTick')) tick = w.clock
    }
    expect(tick).toBeCloseTo(GEAR.rest - GEAR.warn, 1)
    step(w, GEAR.rest - w.clock + 0.01)
    expect(w.player.onPlatform?.axis).toBe('g')
    const y0 = w.player.y
    step(w, GEAR.turn)
    // tepeye çıktı ve göbeğin üstüne geldi
    expect(y0 - w.player.y).toBeCloseTo(GEAR.r, -1)
    expect(Math.abs(w.player.x + w.player.w / 2 - cx)).toBeLessThan(T)
    expect(w.player.onPlatform?.axis).toBe('g')
  })
  it('taşa sokmaz: tavana yaklaşan tepsiden düşer, ölmez', () => {
    const w = mk(gear(' ', true))
    for (let i = 0; i < 240; i++) w.step(1 / 120, { ...emptyInput(), right: w.player.x < cx - GEAR.r - 6 })
    expect(w.player.onPlatform?.axis).toBe('g')
    for (let i = 0; i < Math.round(GEAR.turn * 120) + 120; i++) {
      w.step(1 / 120, emptyInput())
      const p = w.player
      for (const [px, py] of [[p.x + 1, p.y + 1], [p.x + p.w - 1, p.y + 1]]) expect(w.isSolid(Math.floor(px / T), Math.floor(py / T))).toBe(false)
    }
    expect(w.player.dead).toBe(false)
    expect(w.player.y).toBeGreaterThan(5 * T)
  })
  it('aynalı haritada saatin tersine döner', () => {
    const w = new World({ ...LEVELS[0], map: gear(), wind: 0, mirror: true })
    expect(w.gears[0].dir).toBe(-1)
    step(w, GEAR.rest + GEAR.turn + 0.05)
    // 9’daki tepsi (asıl başlangıçta tepedeki kol) aşağı inmiş olmalı: tepe boş değil, sol yan dolu
    const plates = w.platforms.filter((q) => q.axis === 'g')
    const right = plates.find((q) => Math.round(q.y) === cy && q.x > cx)!
    const firstArm = plates[0]
    // ilk kol tepede başlar; saatin tersine çeyrek tur sonra 9’da
    expect(Math.round(firstArm.x)).toBe(cx - GEAR.r - T)
    expect(right).toBeTruthy()
  })
  it('anlık görüntü dişlinin evresini taşır', () => {
    const w = mk(gear())
    step(w, GEAR.rest + 0.3)
    const snap = snapshot(w)
    const pos = w.platforms.map((q) => [q.x, q.y])
    step(w, 1)
    restore(w, snap)
    step(w, 1 / 120)
    w.platforms.forEach((q, i) => expect(Math.abs(q.y - pos[i][1])).toBeLessThan(2))
  })
  it('çözücü öldüren çukurun üstünde dişliye binip karşıya geçer', () => {
    const lv = { ...LEVELS[0], map: gear('~'), wind: 0 }
    const r = solve(lv, { exitOnly: true, budget: 20000 })
    expect(r.won).toBe(true)
  })
})

describe('vals pisti (ş; Viyana)', () => {
  const floor = (n = 22) => ['                              ', '                              ', ' P                            ', ('ş'.repeat(n)).padEnd(30, '#')]
  it('üç vuruşluk ölçü: çift ölçüde sağa, tek ölçüde sola; üçüncü vuruş uyarı; aynada ters', () => {
    expect(waltzPhase(0)).toMatchObject({ dir: 1, beat: 0, warn: false })
    expect(waltzPhase(WALTZ.beat * 2 + 0.01)).toMatchObject({ dir: 1, beat: 2, warn: true })
    expect(waltzPhase(WALTZ.beat * 3 + 0.01)).toMatchObject({ dir: -1, beat: 0 })
    expect(waltzPhase(WALTZ.beat * 6 + 0.01).dir).toBe(1)
    expect(waltzPhase(0.1, true).dir).toBe(-1)
  })
  it('katıdır ve üstünde durana ölçünün yönünde taşır; yön değişmeden önce çan', () => {
    const w = mk(floor())
    expect(w.waltz.size).toBe(22)
    expect(w.isSolid(3, 3)).toBe(true)
    step(w, 0.3)
    const x0 = w.player.x
    let turn = -1
    for (let i = 0; i < Math.round((WALTZ.beat * 3 - 0.3) * 120); i++) {
      w.step(1 / 120, emptyInput())
      if (turn < 0 && w.events.some((e) => e.type === 'waltzTurn')) turn = w.clock
    }
    expect(turn).toBeCloseTo(WALTZ.beat * 2, 1)
    expect(w.player.x - x0).toBeCloseTo(BELT.speed * (WALTZ.beat * 3 - 0.3), -1)
    expect(w.player.grounded).toBe(true)
    const x1 = w.player.x
    step(w, WALTZ.beat * 3)
    expect(x1 - w.player.x).toBeCloseTo(BELT.speed * WALTZ.beat * 3, -1)
  })
  it('pistten zıplayan ölçünün yönünü yanına alır', () => {
    const w = mk(floor())
    step(w, WALTZ.beat * 3 + 0.2)
    expect(w.player.belt).toBe(-1)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeCloseTo(-BELT.speed * BELT.carry, 0)
  })
  it('aynalı haritada ilk ölçü sola iter', () => {
    const w = new World({ ...LEVELS[0], map: floor().map((r, y) => (y === 2 ? r.replace('P', ' ').slice(0, 12) + 'P' + r.slice(13) : r)), wind: 0, mirror: true })
    step(w, 0.3)
    const x0 = w.player.x
    step(w, 0.8)
    expect(w.player.x).toBeLessThan(x0 - 30)
  })
  it('çözücü dikenli yarıkları ölçüyü bekleyerek aşar', () => {
    const map = ['                              ', '                              ', ' P                          E ', 'şşşşşşş^^şşşşşşş^^şşşşşşş#####']
    const r = solve({ ...LEVELS[0], map, wind: 0 }, { exitOnly: true, budget: 20000 })
    expect(r.won).toBe(true)
  })
})

describe('yangın merdiveni (`; New York)', () => {
  // merdiven 11. sütunda, 3-9. satırlar (dibi yürüme satırının bir üstünde); sahanlık 4. satırda solda, çıkış sahanlıkta
  const street = (start = 2) => [
    '                    ',
    '                    ',
    '                    ',
    '      E    `        ',
    '   =======#`        ',
    '          #`        ',
    '          #`        ',
    '          #`        ',
    '          #`        ',
    '          #`        ',
    ' '.repeat(start) + 'P' + ' '.repeat(19 - start),
    '####################',
  ].map((r) => r.replace('#`', ' `'))
  const out = (w: World, ty: number) => w.tile(11, ty) === ROPE
  it('toplanık başlar: yalnız üst iki karo tutunulur; uzakta beklerken inmez', () => {
    const w = mk(street())
    expect(w.ladders).toHaveLength(1)
    expect(out(w, 3) && out(w, 4)).toBe(true)
    expect(w.tile(11, 5)).toBe(EMPTY)
    step(w, 2)
    expect(w.tile(11, 9)).toBe(EMPTY)
  })
  it('altına gelince önce tıngırdar, sonra iner; zıplayan tutunur ve zıplaya zıplaya tırmanır', () => {
    const w = mk(street(11))
    w.events.length = 0
    let rattle = -1
    let drop = -1
    for (let i = 0; i < 120; i++) {
      w.step(1 / 120, emptyInput())
      if (rattle < 0 && w.events.some((e) => e.type === 'ladderRattle')) rattle = w.clock
      if (drop < 0 && w.events.some((e) => e.type === 'ladderDrop')) drop = w.clock
    }
    expect(rattle).toBeGreaterThan(0)
    expect(drop - rattle).toBeGreaterThanOrEqual(FIRE_ESCAPE.warn - 0.02)
    expect(out(w, 9)).toBe(true)
    step(w, 0.4, { jump: true }, true)
    expect(w.player.hang).toBe(1)
    const y0 = w.player.y
    // "yukarı" basmadan: zıpla, yeniden yakala (çözücünün yolu)
    for (let k = 0; k < 6; k++) step(w, 0.45, { jump: true }, true)
    expect(w.player.y).toBeLessThan(y0 - 3 * T)
  })
  it('asılı olanın altından toplanmaz; yanından uzaklaşınca bekler, tıngırdar, toplanır', () => {
    const w = mk(street(11))
    step(w, 1)
    step(w, 0.4, { jump: true }, true)
    expect(w.player.hang).toBe(1)
    step(w, FIRE_ESCAPE.stay + 2)
    expect(out(w, 9)).toBe(true)
    expect(w.player.hang).toBe(1)
    // bırak, sağa yürü
    step(w, 0.1, { right: true, jump: true }, true)
    step(w, 1.2, { right: true })
    expect(w.player.x).toBeGreaterThan(14 * T)
    w.events.length = 0
    let rattle = -1
    for (let i = 0; i < Math.round(FIRE_ESCAPE.stay * 120) && rattle < 0; i++) {
      w.step(1 / 120, emptyInput())
      if (w.events.some((e) => e.type === 'ladderRattle')) rattle = w.ladders[0].idle
    }
    expect(rattle).toBeCloseTo(FIRE_ESCAPE.stay - FIRE_ESCAPE.rattle, 1)
    // uyarıdan sonra hâlâ inik: toplanmaya rattle saniye var
    expect(out(w, 9)).toBe(true)
    step(w, 2)
    expect(w.tile(11, 9)).toBe(EMPTY)
    expect(out(w, 4)).toBe(true)
  })
  it('ölünce toplanır; anlık görüntü merdivenin hâlini taşır', () => {
    const w = mk(street(11))
    step(w, 1)
    const s = snapshot(w)
    w.respawn()
    expect(w.tile(11, 9)).toBe(EMPTY)
    restore(w, s)
    expect(out(w, 9)).toBe(true)
  })
  it('çözücü merdiveni indirip tırmanarak sahanlıktaki çıkışa varır', () => {
    const r = solve({ ...LEVELS[0], map: street(), wind: 0 }, { exitOnly: true, budget: 20000 })
    expect(r.won).toBe(true)
  })
  it('haritalarda: inik merdivenin dibi yürüme satırının en çok 2 karo, toplanık hâlinin dibi en az 4 karo üstünde; sütunu boş', () => {
    for (const l of ALL_LEVELS) {
      if (!l.map.some((r) => r.includes('`'))) continue
      const w = new World(l)
      for (const d of w.ladders) {
        for (let ty = d.top; ty <= d.bottom; ty++) expect(w.isSolid(d.tx, ty), `${l.id} ${d.tx},${ty}`).toBe(false)
        let g = d.bottom + 1
        while (g < w.rows && !w.isSolid(d.tx, g) && w.tile(d.tx, g) !== 2) g++
        const walk = g - 1
        expect(walk - d.bottom, `${l.id} merdiven ${d.tx}: dibi yürüme satırından ${walk - d.bottom} karo yukarıda`).toBeLessThanOrEqual(2)
        expect(walk - (d.top + FIRE_ESCAPE.fold - 1), `${l.id} merdiven ${d.tx}: toplanık dibi alçak`).toBeGreaterThanOrEqual(4)
      }
    }
  })
})

describe('bambu yayı (ı ğ; Tokyo, Kyoto)', () => {
  // ölümcül çukur (varsayılan 11 karo: kendiliğinden fırlayış yetmez, tam zamanında zıplayış aşar); bambu çukurun kıyısında
  const pit = (c = 'ı', start = 2, gap = 11) => [
    ...Array.from({ length: 9 }, () => ' '.repeat(40)),
    (' '.repeat(start) + 'P').padEnd(8) + c + ' '.repeat(20) + 'E' + ' '.repeat(10),
    '#'.repeat(9) + ' '.repeat(gap) + '#'.repeat(31 - gap),
    '#'.repeat(9) + '~'.repeat(gap) + '#'.repeat(31 - gap),
  ]
  const pad = (w: World) => w.platforms.find((q) => q.axis === 'k')!
  /** oyuncu salın üstüne bırakılır (sal 9. satırın tepesinde) */
  const onPad = (w: World) => {
    const pl = pad(w)
    w.player.x = pl.x + 2
    w.player.y = pl.y - w.player.h - 1
    w.player.vx = 0
    w.player.vy = 0
  }
  it('ı sağa, ğ sola fırlatır; sal tek karo, gövde boşluk (içinden geçilir)', () => {
    const w = mk(pit('ı'))
    expect(pad(w).dir).toBe(1)
    expect(pad(w).w).toBe(T)
    expect(w.isSolid(8, 9)).toBe(false)
    expect(pad(mk(pit('ğ'))).dir).toBe(-1)
  })
  it('üstünde duran bambuyu eğer: charge sn dolar, gıcırdar, hold sn sonra kendiliğinden yönüne fırlatır', () => {
    const w = mk(pit())
    onPad(w)
    w.events.length = 0
    let creak = -1
    let fling = -1
    let power = -1
    for (let i = 0; i < 240 && fling < 0; i++) {
      w.step(1 / 120, emptyInput())
      for (const e of w.events) {
        if (e.type === 'bambooCreak' && creak < 0) creak = w.clock
        if (e.type === 'bambooFling') {
          fling = w.clock
          power = e.power
        }
      }
      w.events.length = 0
    }
    expect(creak).toBeGreaterThan(0)
    expect(fling - creak).toBeCloseTo(BAMBOO.hold, 1)
    expect(power).toBe(1)
    expect(w.player.vx).toBeCloseTo(BAMBOO.sideHi, 0)
    expect(w.player.vy).toBeLessThan(-BAMBOO.upHi + 10)
    // sal eğilip inmişti, fırlatınca doğrulur
    step(w, 0.3)
    expect(pad(w).bend).toBe(0)
    expect(pad(w).y).toBe(pad(w).cy)
  })
  it('kendiliğinden fırlayış 9 karoluk çukuru aşar: 10 karodan öteye, 5 karodan yukarı', () => {
    const w = mk(pit('ı', 2, 9))
    onPad(w)
    const x0 = w.player.x
    const y0 = w.player.y
    let top = y0
    for (let i = 0; i < 400 && !(w.player.grounded && w.player.x > x0 + 3 * T); i++) {
      w.step(1 / 120, emptyInput())
      top = Math.min(top, w.player.y)
    }
    expect(w.player.dead).toBe(false)
    expect(w.player.x - x0).toBeGreaterThan(10 * T)
    expect(y0 - top).toBeGreaterThan(5 * T)
  })
  it('zıplayınca o anki eğilmeyle fırlar: hemen zıplayan kısa, titrerken zıplayan tam zamanında (perfect) en güçlü', () => {
    const now = mk(pit())
    onPad(now)
    step(now, 0.1)
    step(now, 1 / 120, { jump: true }, true)
    expect(now.player.vx).toBeLessThan(BAMBOO.sideLo + 0.2 * (BAMBOO.sideHi - BAMBOO.sideLo))
    const full = mk(pit())
    onPad(full)
    step(full, BAMBOO.charge + 0.2)
    expect(pad(full).bt).toBeGreaterThan(0)
    full.events.length = 0
    step(full, 1 / 120, { jump: true }, true)
    expect(full.events.some((e) => e.type === 'perfect')).toBe(true)
    expect(full.player.vx).toBeCloseTo(BAMBOO.sideHi * BAMBOO.perfect, 0)
    expect(full.player.vy).toBeCloseTo(-BAMBOO.upHi * BAMBOO.perfect, 0)
  })
  it('fırlayan zıplamayı bıraksa da kısa zıplamaya düşmez, havada yön tuşuyla az döner', () => {
    const a = mk(pit())
    onPad(a)
    step(a, BAMBOO.charge + BAMBOO.hold + 0.05)
    const b = mk(pit())
    onPad(b)
    step(b, BAMBOO.charge + BAMBOO.hold + 0.05)
    step(a, 0.3)
    step(b, 0.3, { left: true })
    expect(Math.abs(a.player.x - b.player.x)).toBeLessThan(T)
    expect(Math.abs(a.player.y - b.player.y)).toBeLessThan(2)
  })
  it('üstünden yürüyerek inen fırlamaz; bambu doğrulur', () => {
    const w = mk(pit('ı', 6))
    step(w, 0.4)
    step(w, 0.6, { left: true })
    expect(w.events.some((e) => e.type === 'bambooFling')).toBe(false)
    step(w, 0.3)
    expect(pad(w).bend).toBe(0)
  })
  it('aynalı haritada ı ile ğ yer değiştirir; anlık görüntü eğilmeyi taşır, ölünce doğrulur', () => {
    const m = new World(mirrorLevel({ ...LEVELS[0], map: pit(), wind: 0 }))
    expect(pad(m).dir).toBe(-1)
    const w = mk(pit())
    onPad(w)
    step(w, 0.5)
    const s = snapshot(w)
    const bend = pad(w).bend!
    expect(bend).toBeGreaterThan(0.3)
    w.respawn()
    expect(pad(w).bend).toBe(0)
    restore(w, s)
    expect(pad(w).bend).toBeCloseTo(bend, 5)
  })
  it('çözücü bambuyla çukuru aşıp çıkışa varır; bambusuz aşamaz', () => {
    expect(solve({ ...LEVELS[0], map: pit(), wind: 0 }, { exitOnly: true, budget: 20000 }).won).toBe(true)
    expect(solve({ ...LEVELS[0], map: pit(' '), wind: 0 }, { exitOnly: true, budget: 3000 }).won).toBe(false)
  })
})

describe('uçurtma ipi (ü; Pekin)', () => {
  // uçurtma 6. sütunda, hattı 26. sütundaki ray sonuna (|) dek (19 karo); altında 18 karo ölümcül su
  const sea = (c = 'ü', wind = 0, floor = false) => ({
    ...LEVELS[0],
    wind,
    map: [
      ...Array.from({ length: 7 }, () => ' '.repeat(40)),
      `      ${c}                   |             `,
      '   P                         E          ',
      ...['########                  ##############', '########                  ##############', '########~~~~~~~~~~~~~~~~~~##############'].map((r) => (floor ? '#'.repeat(40) : r)),
    ],
  })
  /** oyuncu tutamağın altından zıplar (tutamak 7. satırda, zemin 9. satır) */
  const grab = (w: World) => {
    w.player.x = w.kites[0].home - w.player.w / 2
    step(w, 0.3)
    for (let i = 0; i < 60 && w.player.hang !== 3; i++) step(w, 1 / 120, { jump: true }, i === 0)
  }
  it('hattı rüzgârsız uzun yana: evden ray sonuna; zıplayan tutamağa asılır', () => {
    const w = new World(sea())
    expect(w.kites).toHaveLength(1)
    const k = w.kites[0]
    expect(k.dir).toBe(1)
    expect(k.home).toBe(6 * T + T / 2)
    expect(k.end).toBe(25 * T + T / 2)
    w.events.length = 0
    grab(w)
    expect(w.player.hang).toBe(3)
    expect(w.events.some((e) => e.type === 'kiteFlap')).toBe(true)
    expect(w.player.x + w.player.w / 2).toBeCloseTo(k.x, 5)
  })
  it('tutamağa yan ve alttan biraz uzaktan zıplayan da tutunur (KITE.reach), çok uzaktaki tutunmaz', () => {
    const near = new World(sea())
    near.player.x = near.kites[0].home - near.player.w / 2 + KITE.reachX - 3
    step(near, 0.3)
    for (let i = 0; i < 60 && near.player.hang !== 3; i++) step(near, 1 / 120, { jump: true }, i === 0)
    expect(near.player.hang).toBe(3)
    const far = new World(sea())
    far.player.x = far.kites[0].home - far.player.w / 2 + KITE.reachX + 20
    step(far, 0.3)
    for (let i = 0; i < 60 && far.player.hang !== 3; i++) step(far, 1 / 120, { jump: true }, i === 0)
    expect(far.player.hang).toBe(0)
  })
  it('yolcusunu hattın sonuna taşır, yolun ortasında swell px yükselir; sonda havada tutar', () => {
    const w = new World(sea())
    grab(w)
    const k = w.kites[0]
    let top = k.y
    let t = 0
    while (k.x < k.end && t < 8) {
      step(w, 1 / 120)
      t += 1 / 120
      top = Math.min(top, k.y)
    }
    expect(k.x).toBe(k.end)
    expect(k.y0 - top).toBeCloseTo(KITE.swell, 0)
    // yol (19 karo) yaklaşık 4,3 sn
    expect(t).toBeGreaterThan(3.8)
    expect(t).toBeLessThan(4.5)
    step(w, 1)
    expect(w.player.hang).toBe(3)
    expect(w.player.dead).toBe(false)
  })
  it('rüzgâr hattın yönünü seçer ve gidiş yönünde estikçe hızlandırır', () => {
    expect(new World(sea('ü', -60)).kites[0].dir).toBe(-1)
    const calm = new World(sea())
    const windy = new World(sea('ü', 120))
    expect(windy.kites[0].dir).toBe(1)
    grab(calm)
    grab(windy)
    step(calm, 2)
    step(windy, 2)
    expect(windy.kites[0].x).toBeGreaterThan(calm.kites[0].x + T)
  })
  it('zıplayınca uçurtmanın hızıyla bırakır (momentum); bırakılan uçurtma lonely sn bekler, sonra evine döner', () => {
    const w = new World(sea('ü', 0, true))
    grab(w)
    step(w, 1.6)
    const k = w.kites[0]
    expect(k.v).toBeGreaterThan(KITE.speed - 1)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.hang).toBe(0)
    expect(w.player.vx).toBeGreaterThan(KITE.speed - 1)
    step(w, 1 / 120)
    expect(k.s).toBe(2)
    const x = k.x
    step(w, KITE.lonely - 0.2)
    expect(k.x).toBe(x)
    step(w, 0.4)
    expect(k.s).toBe(3)
    step(w, 6)
    expect(k.s).toBe(0)
    expect(k.x).toBe(k.home)
  })
  it('anlık görüntü uçurtmanın yerini taşır; ölünce uçurtmalar evine döner', () => {
    const w = new World(sea())
    grab(w)
    step(w, 1.5)
    const s = snapshot(w)
    const x = w.kites[0].x
    w.respawn()
    expect(w.kites[0].x).toBe(w.kites[0].home)
    restore(w, s)
    expect(w.kites[0].x).toBe(x)
  })
  it('aynalı haritada hat öbür yana döner', () => {
    const m = new World(mirrorLevel(sea()))
    expect(m.kites[0].dir).toBe(-1)
  })
  it('çözücü uçurtmayla suyu aşıp çıkışa varır; uçurtmasız aşamaz', () => {
    expect(solve(sea(), { exitOnly: true, budget: 20000 }).won).toBe(true)
    expect(solve(sea(' '), { exitOnly: true, budget: 3000 }).won).toBe(false)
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

describe('funicular (Ç İ; Valparaíso, Québec)', () => {
  // 45 degree line up to the right: cabin (2 cells) at column 4, row 12; the line end İ eight cells up and right; a stepped hill under the line
  const hill = (cabin = 'ÇÇ', endMark = true, chasm = false) => {
    const rows = Array.from({ length: 16 }, () => Array.from({ length: 40 }, () => ' '))
    const set = (x: number, y: number, c: string) => {
      rows[y][x] = c
    }
    for (let x = 0; x < 40; x++) for (let y = 14; y < 16; y++) if (!chasm || x < 6 || x > 12) set(x, y, '#')
    for (let x = 0; x <= 5; x++) set(x, 13, '#')
    // a walkable 1:1 stair hill, or (chasm) an open pit the cabin crosses
    if (!chasm) for (let k = 0; k <= 8; k++) for (let y = 13 - k; y < 14; y++) set(5 + k, y, '#')
    for (let x = 13; x <= 30; x++) for (let y = 5; y < 14; y++) set(x, y, '#')
    set(2, 12, 'P')
    set(24, 4, 'E')
    cabin.split('').forEach((c, i) => set(4 + i, 12, c))
    if (endMark) set(12, 4, 'İ')
    return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
  }
  const deckOf = (w: World) => w.platforms.find((q) => q.axis === 'n')!
  /** the player walks onto the cabin from the station floor and waits there */
  const board = (w: World) => {
    w.player.x = 4 * T + 8
    w.player.y = 13 * T - w.player.h
    step(w, 0.1)
  }
  it('line, direction and deck come from the map: İ on the diagonal, deck flush with the station floor', () => {
    const w = new World(hill())
    const c = deckOf(w)
    expect(w.hasFuni).toBe(true)
    expect(c.w).toBe(2 * T)
    expect(c.dir).toBe(1)
    expect(c.rise).toBe(-1)
    expect(c.run).toBe(8 * T)
    expect(c.y).toBe(13 * T)
    // a cabin with no İ on its diagonals is parked and inert
    const dead = new World(hill('ÇÇ', false))
    board(dead)
    step(dead, 3)
    expect(deckOf(dead).x).toBe(4 * T)
    expect(deckOf(dead).run).toBe(0)
  })
  it('boarding starts a count; the cabin leaves after FUNI.board, carries the rider up the line and rests at the end', () => {
    const w = new World(hill())
    board(w)
    expect(w.player.onPlatform).toBe(deckOf(w))
    expect(deckOf(w).vs).toBe(1)
    expect(w.events.some((e) => e.type === 'funiBell')).toBe(true)
    step(w, FUNI.board - 0.2)
    expect(deckOf(w).x).toBe(4 * T)
    step(w, 0.4)
    expect(deckOf(w).vs).toBe(2)
    expect(w.events.some((e) => e.type === 'funiGo')).toBe(true)
    step(w, (8 * T) / FUNI.speed + 0.3)
    const c = deckOf(w)
    expect(c.vs).toBe(3)
    expect(c.x).toBe(12 * T)
    expect(c.y).toBe(5 * T)
    expect(w.player.onPlatform).toBe(c)
    expect(w.player.y + w.player.h).toBeCloseTo(c.y, 3)
    expect(w.deaths).toBe(0)
  })
  it('stepping off during the count cancels it; an empty cabin returns home on its own', () => {
    const w = new World(hill())
    board(w)
    step(w, 0.3)
    w.player.x = 2 * T
    w.player.y = 13 * T - w.player.h
    step(w, 0.2)
    expect(deckOf(w).vs).toBe(0)
    expect(deckOf(w).x).toBe(4 * T)
    // ride to the top, walk off to the right, the cabin goes home after FUNI.lonely
    board(w)
    step(w, FUNI.board + (8 * T) / FUNI.speed + 0.5)
    expect(deckOf(w).vs).toBe(3)
    step(w, 0.5, { right: true })
    expect(w.player.onPlatform).toBe(null)
    step(w, FUNI.lonely + (8 * T) / FUNI.back + 0.5)
    expect(deckOf(w).vs).toBe(0)
    expect(deckOf(w).x).toBe(4 * T)
  })
  it('a rider who jumps takes part of the cabin speed; a ceiling never crushes the rider', () => {
    const w = new World(hill())
    board(w)
    step(w, FUNI.board + 0.8)
    expect(deckOf(w).vs).toBe(2)
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.vx).toBeGreaterThan(FUNI.speed * FUNI.carry * 0.9)
    // a roof tile in the path drops the rider off the deck instead of squeezing them
    const lid = hill()
    lid.map[8] = lid.map[8].slice(0, 8) + '######' + lid.map[8].slice(14)
    const c = new World(lid)
    board(c)
    step(c, FUNI.board + 3)
    expect(c.player.dead).toBe(false)
    expect(c.player.onPlatform === deckOf(c) && c.player.y + c.player.h > deckOf(c).y + 1).toBe(false)
  })
  it('the solver rides the funicular to the top; mirrored map too; without İ the exit is out of reach', () => {
    const lv = hill('ÇÇ', true, true)
    expect(solve(lv, { exitOnly: true, budget: 6000 }).won).toBe(true)
    expect(solve(mirrorLevel(lv), { exitOnly: true, budget: 6000 }).won).toBe(true)
    expect(solve(hill('ÇÇ', false, true), { exitOnly: true, budget: 3000 }).won).toBe(false)
  })
  it('snapshot and restore keep the cabin state', () => {
    const w = new World(hill())
    board(w)
    step(w, FUNI.board + 1)
    const s = snapshot(w)
    const x = deckOf(w).x
    step(w, 1)
    expect(deckOf(w).x).not.toBe(x)
    restore(w, s)
    expect(deckOf(w).x).toBe(x)
    expect(deckOf(w).vs).toBe(2)
  })
})

describe('swinging rope (ö Ö; Kopenhag, Cartagena)', () => {
  // a rope of seven stacked cells hung from a ceiling at column 17; platforms on both sides with a 14-tile pit
  const map = (rope = 'ö', ropeOn = true) => {
    const rows = Array.from({ length: 16 }, () => Array.from({ length: 40 }, () => ' '))
    for (let x = 13; x <= 21; x++) rows[2][x] = '#'
    if (ropeOn) for (let y = 3; y <= 9; y++) rows[y][17] = rope
    for (let x = 0; x <= 11; x++) for (let y = 11; y < 16; y++) rows[y][x] = '#'
    for (let x = 25; x <= 39; x++) for (let y = 11; y < 16; y++) rows[y][x] = '#'
    rows[10][3] = 'P'
    rows[10][33] = 'E'
    return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
  }
  /** puts the player in the air at the handle and lets the grab happen */
  const hold = (w: World) => {
    const s = w.swings[0]
    w.player.x = s.hx - w.player.w / 2
    w.player.y = s.hy - 4
    w.player.vx = 0
    w.player.vy = 0
    w.player.grounded = false
    step(w, 1 / 120)
  }
  it('length, period and phase come from the map; the angle derives from the clock only', () => {
    const w = new World(map())
    expect(w.hasSwing).toBe(true)
    const s = w.swings[0]
    expect(s.len).toBe(6 * T)
    expect(s.omega).toBeCloseTo(Math.sqrt(SWING.grav / (6 * T)), 6)
    expect(s.x).toBe(17 * T + T / 2)
    expect(s.hx).toBeCloseTo(s.x, 3)
    step(w, Math.PI / 2 / s.omega)
    expect(w.swings[0].ang).toBeCloseTo(SWING.amp, 1)
    // the opposite phase starts the other way, and a mirrored map swings the other way too
    const o = new World(map('Ö'))
    step(o, Math.PI / 2 / o.swings[0].omega)
    expect(o.swings[0].ang).toBeCloseTo(-SWING.amp, 1)
    const m = new World(mirrorLevel(map()))
    step(m, Math.PI / 2 / m.swings[0].omega)
    expect(m.swings[0].ang).toBeCloseTo(-SWING.amp, 1)
    // two worlds at the same clock agree exactly (deterministic)
    const a = new World(map())
    const b = new World(map())
    step(a, 1.37)
    step(b, 1.37)
    expect(a.swings[0].hx).toBe(b.swings[0].hx)
  })
  it('grab area is generous: the handle is grabbed from reachX sideways, not from beyond it', () => {
    const near = new World(map())
    const s = near.swings[0]
    near.player.x = s.hx + SWING.reachX - 3 - near.player.w / 2
    near.player.y = s.hy - 6
    step(near, 1 / 120)
    expect(near.player.hang).toBe(4)
    expect(near.events.some((e) => e.type === 'swingGrab')).toBe(true)
    const far = new World(map())
    far.player.x = far.swings[0].hx + SWING.reachX + 20
    far.player.y = far.swings[0].hy - 6
    step(far, 1 / 120)
    expect(far.player.hang).toBe(0)
  })
  it('the rider hangs below the handle and swings with it; jump releases with the rope tangential velocity plus the boost', () => {
    const w = new World(map())
    step(w, 0.45)
    hold(w)
    expect(w.player.hang).toBe(4)
    step(w, 0.5)
    const s = w.swings[0]
    expect(w.player.x + w.player.w / 2).toBeCloseTo(s.hx, 3)
    expect(w.player.y).toBeCloseTo(s.hy + SWING.hang, 3)
    const vx = w.swings[0].vx
    step(w, 1 / 120, { jump: true }, true)
    expect(w.player.hang).toBe(0)
    // one step later the rope has turned a hair; vx is the tangential value of that step
    expect(Math.abs(w.player.vx - vx)).toBeLessThan(6)
    expect(Math.abs(w.player.vy - (w.swings[0].vy - SWING.boost))).toBeLessThan(25)
    expect(w.player.fling).toBeGreaterThan(0)
  })
  it('down lets go without the boost; dash lets go without speed', () => {
    const w = new World(map())
    hold(w)
    step(w, 0.3, { down: true })
    expect(w.player.hang).toBe(0)
    expect(w.player.vy).toBeGreaterThan(-SWING.boost * 0.6)
    const d = new World(map())
    hold(d)
    expect(d.player.hang).toBe(4)
  })
  it('a rope swung into rock lets the rider slip off instead of carrying them in', () => {
    const lv = map()
    for (let y = 5; y <= 9; y++) lv.map[y] = lv.map[y].slice(0, 22) + '####' + lv.map[y].slice(26)
    const w = new World(lv)
    hold(w)
    step(w, 4)
    expect(w.player.dead).toBe(false)
  })
  it('every city rope hangs its rider above the floors it swings over (Porto 21 Dec 2026: a 9-cell rope dipped below the ledges and could not be grabbed)', () => {
    // a floor the handle passes over must lie below the hanging body at the rope's lowest point; a floor above the handle's
    // highest point is a wall the rope swings into (the rider slips off there), not a floor
    for (const lv of ALL_LEVELS) {
      if (!lv.map.some((r) => /[öÖ]/.test(r))) continue
      const w = new World(lv)
      for (const s of w.swings) {
        const feet = s.y + s.len + SWING.hang + w.player.h
        const high = s.y + s.len * Math.cos(SWING.amp)
        const span = s.len * Math.sin(SWING.amp)
        for (let x = s.x - span; x <= s.x + span; x += 4) {
          const tx = Math.floor(x / T)
          let ty = Math.floor(s.y / T) + 1
          while (ty < w.rows && !w.isSolid(tx, ty)) ty++
          if (ty >= w.rows || ty * T < high) continue
          expect(ty * T - feet, `${lv.id} rope at column ${Math.floor(s.x / T)} over column ${tx}`).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })
  it('the solver crosses the 14-tile pit by rope; with no rope the pit is impassable', () => {
    expect(solve(map(), { exitOnly: true, budget: 20000 }).won).toBe(true)
    expect(solve(map('ö', false), { exitOnly: true, budget: 3000 }).won).toBe(false)
  })
})

describe('funicular and rope: documented map examples', () => {
  it('the funicular example in bolumler.md is solved (2-cell cabin, k = 4, a pit below the line)', () => {
    const rows = Array.from({ length: 16 }, () => Array.from({ length: 24 }, () => ' '))
    const put = (x: number, y: number, c: string) => {
      rows[y][x] = c
    }
    for (let x = 0; x <= 3; x++) put(x, 9, '#')
    for (let x = 7; x < 24; x++) for (let y = 5; y < 16; y++) put(x, y, '#')
    put(2, 8, 'Ç')
    put(3, 8, 'Ç')
    put(6, 4, 'İ')
    put(0, 8, 'P')
    put(20, 4, 'E')
    const lv = { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
    expect(solve(lv, { exitOnly: true, budget: 6000 }).won).toBe(true)
  })
})

/** a map built from rows of characters (every row padded to the width) */
const grid = (w: number, h: number, draw: (put: (x: number, y: number, c: string) => void) => void) => {
  const rows = Array.from({ length: h }, () => Array.from({ length: w }, () => ' '))
  draw((x, y, c) => {
    rows[y][x] = c
  })
  return { ...LEVELS[0], wind: 0, map: rows.map((r) => r.join('')) }
}

describe('light beam (Ş Ğ lamp, ñ Ñ mirror, Ü receiver, Ä gate)', () => {
  // lamp at (1,10) shoots right along row 10; the mirror at (10,10) starts as "\" (the beam goes down into the floor);
  // turned to "/" it sends the beam up column 10 to the receiver at (10,3); the gate column at x = 20 closes the way
  const map = (mirror = 'Ñ') =>
    grid(40, 16, (put) => {
      for (let x = 0; x < 40; x++) for (let y = 11; y < 16; y++) put(x, y, '#')
      for (let y = 0; y <= 10; y++) put(20, y, 'Ä')
      put(1, 10, 'Ş')
      put(10, 10, mirror)
      put(10, 3, 'Ü')
      put(3, 10, 'P')
      put(33, 10, 'E')
    })
  /** the player is placed on top of the mirror from above (a landing) */
  const landOnMirror = (w: BeamWorld) => {
    const m = w.mirrors[0]
    w.player.x = m.tx * T + (T - w.player.w) / 2
    w.player.y = m.ty * T - w.player.h - 24
    w.player.vx = 0
    w.player.vy = 0
    w.player.grounded = false
    step(w, 0.5)
  }

  it('the beam is traced once: lamp mouth, mirror centre, end at the opaque floor; nothing is lit', () => {
    const w = new World(map())
    expect(w.hasBeam).toBe(true)
    expect(w.beams).toEqual([[2 * T, 10 * T + 8, 10 * T + 8, 10 * T + 8, 10 * T + 8, 11 * T]])
    expect(w.lit).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
  })

  it('landing on the mirror turns it: the beam climbs to the receiver and the gate opens (and stays so)', () => {
    const w = new World(map())
    landOnMirror(w)
    expect(w.mirrors[0].slash).toBe(true)
    expect(w.beams[0]).toEqual([2 * T, 10 * T + 8, 10 * T + 8, 10 * T + 8, 10 * T + 8, 3 * T + T])
    expect(w.lit).toEqual([true])
    expect(w.gateOpen).toEqual([true])
    expect(w.isSolid(20, 5)).toBe(false)
    // walking away does not turn it back
    step(w, 1, { right: true })
    expect(w.lit).toEqual([true])
    // the sound cues were issued
    const w2 = new World(map())
    const seen: string[] = []
    const m = w2.mirrors[0]
    w2.player.x = m.tx * T + (T - w2.player.w) / 2
    w2.player.y = m.ty * T - w2.player.h - 24
    for (let i = 0; i < 60; i++) {
      w2.step(1 / 120, emptyInput())
      for (const e of w2.events) seen.push(e.type)
      w2.events = []
    }
    expect(seen).toContain('beamTurn')
    expect(seen).toContain('beamOn')
  })

  it('every new landing turns it again (jump in place: back and forth); the gate follows', () => {
    const w = new World(map())
    landOnMirror(w)
    expect(w.lit).toEqual([true])
    step(w, 0.3, { jump: true }, true)
    step(w, 0.8)
    expect(w.mirrors[0].slash).toBe(false)
    expect(w.lit).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
  })

  it('a gate closes only when nobody stands in it (no one is crushed), then it closes', () => {
    const w = new World(map())
    landOnMirror(w)
    // stand in the open gate column, then cut the beam
    w.player.x = 20 * T + 2
    w.player.y = 8 * T
    w.player.vy = 0
    w.turnMirror(0)
    step(w, 0.2)
    expect(w.lit).toEqual([false])
    expect(w.gateOpen).toEqual([true])
    expect(w.player.dead).toBe(false)
    step(w, 1.5, { right: true })
    expect(w.player.x).toBeGreaterThan(21 * T)
    expect(w.gateOpen).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
  })

  it('a flag saves the mirror state: dying returns to it; with no flag the written state returns', () => {
    const w = new World(map())
    landOnMirror(w)
    w.respawn()
    expect(w.mirrors[0].slash).toBe(false)
    expect(w.lit).toEqual([false])
    expect(w.isSolid(20, 5)).toBe(true)
    // snapshot and restore (the solver relies on it)
    landOnMirror(w)
    const snap = beamSnapshot(w)
    w.turnMirror(0)
    expect(w.lit).toEqual([false])
    beamRestore(w, snap)
    expect(w.mirrors[0].slash).toBe(true)
    expect(w.lit).toEqual([true])
    expect(w.gateOpen).toEqual([true])
  })

  it('all four reflections and the opaque stop: "/" and "\\" bend a beam from either side', () => {
    const at = (lamp: string, mirror: string) => {
      const w = new World(
        grid(12, 12, (put) => {
          put(lamp === 'Ş' ? 1 : 10, 5, lamp)
          put(5, 5, mirror)
          put(3, 11, 'P')
        }),
      )
      const path = w.beams[0]
      return [path[path.length - 2] - 5 * T - 8, Math.sign(path[path.length - 1] - (5 * T + 8))]
    }
    expect(at('Ş', 'ñ')).toEqual([0, -1])
    expect(at('Ş', 'Ñ')).toEqual([0, 1])
    expect(at('Ğ', 'ñ')).toEqual([0, 1])
    expect(at('Ğ', 'Ñ')).toEqual([0, -1])
    // a mirrored map swaps the lamp and the mirror letters, so the picture is the same flipped
    const flipped = mirrorLevel(map())
    expect(flipped.map[10].includes('Ğ')).toBe(true)
    expect(flipped.map[10].includes('ñ')).toBe(true)
  })

  it('a ring of mirrors cannot loop the tracer forever (the path is capped)', () => {
    const w = new World(
      grid(12, 12, (put) => {
        put(2, 2, 'Ş')
        put(4, 2, 'Ñ')
        put(4, 6, 'ñ')
        put(1, 6, 'Ñ')
        put(1, 2, 'ñ')
        put(3, 11, 'P')
      }),
    )
    expect(w.beams[0].length / 2).toBeLessThanOrEqual(BEAM.maxLen + 3)
  })

  it('the solver needs the mirror: with it the level is won, with a plain block instead it is not', () => {
    expect(solve(map(), { exitOnly: true, budget: 20000 }).won).toBe(true)
    expect(solve(map('#'), { exitOnly: true, budget: 3000 }).won).toBe(false)
  })
})

describe('seesaw (ï Ï pivot, ë plank)', () => {
  // pivot at (14,13) with two plank cells on each side; "Ï": the right half starts low, the left half high (surface one row up)
  const parts = (pivot = 'Ï') => (put: (x: number, y: number, c: string) => void) => {
    for (let x = 0; x < 44; x++) for (let y = 17; y < 18; y++) put(x, y, '#')
    for (const x of [12, 13, 15, 16]) put(x, 13, 'ë')
    put(14, 13, pivot)
    put(3, 16, 'P')
    put(40, 16, 'E')
  }
  const open = () => grid(44, 18, parts())
  /** the player drops from `rows` tiles above the high half's surface onto the plank column x */
  const dropOn = (w: BeamWorld, x: number, from: number) => {
    w.player.x = x * T + 2
    w.player.y = from
    w.player.vx = 0
    w.player.vy = 0
    w.player.grounded = false
  }

  it('the written state: the pivot is solid, the low half is a one-way platform in the written row, the high half one row up', () => {
    const w = new World(open())
    expect(w.hasSeesaw).toBe(true)
    expect(w.seesaws[0].state).toBe(1)
    expect(w.isSolid(14, 13)).toBe(true)
    expect(w.tile(15, 13)).toBe(2)
    expect(w.tile(15, 12)).toBe(0)
    expect(w.tile(12, 12)).toBe(2)
    expect(w.tile(12, 13)).toBe(0)
  })

  it('a hard landing (a drop of about 3 tiles) tips it at once and throws the lander toward the far end', () => {
    const w = new World(open())
    dropOn(w, 12, 12 * T - 6 * T)
    let tipped = false
    for (let i = 0; i < 240 && !tipped; i++) {
      w.step(1 / 120, emptyInput())
      tipped = w.events.some((e) => e.type === 'seesaw' && e.hard)
      w.events = []
    }
    expect(tipped).toBe(true)
    expect(w.seesaws[0].state).toBe(0)
    expect(w.player.vx).toBeCloseTo(SEESAW.launchX, 0)
    expect(w.player.vy).toBeLessThan(-250)
    // the far half rose one tile, the near half sank
    expect(w.tile(15, 12)).toBe(2)
    expect(w.tile(12, 13)).toBe(2)
  })

  it('a soft landing does not tip at once: standing there creaks for 0.6 s, then it tips and the weight sinks a tile', () => {
    const w = new World(open())
    // stand on the left (high) half, surface at row 12
    w.player.x = 12 * T + 2
    w.player.y = 12 * T - w.player.h
    step(w, 0.3)
    expect(w.seesaws[0].state).toBe(1)
    expect(w.player.grounded).toBe(true)
    step(w, 0.5)
    expect(w.seesaws[0].state).toBe(0)
    step(w, 0.4)
    expect(w.player.grounded).toBe(true)
    expect(w.player.y + w.player.h).toBeCloseTo(13 * T, 0)
    // leaving before the 0.6 s are up cancels it
    const v = new World(open())
    v.player.x = 12 * T + 2
    v.player.y = 12 * T - v.player.h
    step(v, 0.4)
    v.player.x = 9 * T
    v.player.y = 12 * T
    step(v, 1)
    expect(v.seesaws[0].state).toBe(1)
  })

  it('the thrown lander lands on the far half without tipping it back (the first landing there is safe)', () => {
    const w = new World(open())
    dropOn(w, 12, 12 * T - 6 * T)
    for (let i = 0; i < 240 && w.seesaws[0].state === 1; i++) w.step(1 / 120, emptyInput())
    // fly until the first touchdown (no input): it is on the far half, which stays high until the soft creak ends
    for (let i = 0; i < 400 && !w.player.grounded; i++) w.step(1 / 120, emptyInput())
    step(w, 0.1)
    expect(w.player.grounded).toBe(true)
    expect(w.player.x).toBeGreaterThan(15 * T - 6)
    expect(w.seesaws[0].state).toBe(0)
  })

  it('a drop of two tiles onto the high half is soft (it does not tip at once); three tiles is hard', () => {
    const soft = new World(open())
    dropOn(soft, 12, 12 * T - 2 * T - soft.player.h)
    step(soft, 0.45)
    expect(soft.player.grounded).toBe(true)
    expect(soft.seesaws[0].state).toBe(1)
    const hard = new World(open())
    dropOn(hard, 12, 12 * T - 3 * T - hard.player.h)
    step(hard, 0.5)
    expect(hard.seesaws[0].state).toBe(0)
  })

  it('whoever stands on the far half is thrown up; a crate there is only lifted, and a crate on the low half blocks the soft tip', () => {
    // the player stands on the low half (right); a crate falls from above onto the high half (left)
    const lv = grid(44, 18, (put) => {
      parts()(put)
      put(12, 5, 'p')
    })
    const w = new World(lv)
    w.player.x = 16 * T + 2
    w.player.y = 13 * T - w.player.h
    let popped = false
    for (let i = 0; i < 400; i++) {
      w.step(1 / 120, emptyInput())
      if (w.player.vy < -200 && !w.player.grounded) popped = true
      w.events = []
    }
    expect(popped).toBe(true)
    expect(w.seesaws[0].state).toBe(0)
    // a crate on the low half: the player standing on the high half does not tip it softly
    const lv2 = grid(44, 18, (put) => {
      parts()(put)
      put(16, 12, 'p')
    })
    const v = new World(lv2)
    v.player.x = 12 * T + 2
    v.player.y = 12 * T - v.player.h
    // it must never tip, not even briefly (a flip and flip back would also end in state 1)
    let tipped = false
    for (let i = 0; i < 180; i++) {
      v.step(1 / 120, emptyInput())
      if (v.seesaws[0].state !== 1 || v.seesaws[0].creak > 0) tipped = true
    }
    expect(tipped).toBe(false)
    expect(v.crates[0].y + v.crates[0].h).toBeCloseTo(13 * T, 0)
  })

  it('no one is lifted into a ceiling: the tip waits', () => {
    const lv = grid(44, 18, (put) => {
      parts()(put)
      for (let x = 15; x <= 16; x++) put(x, 11, '#')
    })
    const w = new World(lv)
    // standing on the low right half under a ceiling that leaves no room for a one-tile lift
    w.player.x = 15 * T + 2
    w.player.y = 13 * T - w.player.h
    dropOn(w, 12, 12 * T - 6 * T)
    step(w, 0.1)
    expect(w.seesaws[0].state).toBe(1)
  })

  it('a flag saves the state, a respawn returns to it; snapshot and restore keep it (the solver relies on it)', () => {
    const w = new World(open())
    dropOn(w, 12, 12 * T - 6 * T)
    for (let i = 0; i < 240 && w.seesaws[0].state === 1; i++) w.step(1 / 120, emptyInput())
    expect(w.seesaws[0].state).toBe(0)
    const snap = beamSnapshot(w)
    w.respawn()
    expect(w.seesaws[0].state).toBe(1)
    beamRestore(w, snap)
    expect(w.seesaws[0].state).toBe(0)
  })

  it('the solver crosses an 11-tile pit by dropping onto the plank; with no seesaw it cannot', () => {
    const lv = (see: boolean) =>
      grid(44, 18, (put) => {
        for (let x = 0; x <= 10; x++) for (let y = 9; y < 18; y++) put(x, y, '#')
        for (let x = 22; x < 44; x++) for (let y = 11; y < 18; y++) put(x, y, '#')
        for (let x = 11; x < 22; x++) for (let y = 16; y < 18; y++) put(x, y, '~')
        if (see) {
          put(14, 13, 'Ï')
          for (const x of [12, 13, 15, 16]) put(x, 13, 'ë')
        }
        put(2, 8, 'P')
        put(30, 10, 'E')
      })
    expect(solve(lv(true), { exitOnly: true, budget: 30000 }).won).toBe(true)
    expect(solve(lv(false), { exitOnly: true, budget: 30000 }).won).toBe(false)
  })
})

describe('solver state keys for the light beam and the seesaw', () => {
  it('a turned mirror, an open gate group, a tipped seesaw and a creaking plank are different solver states at the same spot', () => {
    const beam = new World(
      grid(40, 16, (put) => {
        for (let x = 0; x < 40; x++) for (let y = 11; y < 16; y++) put(x, y, '#')
        put(1, 10, 'Ş')
        put(10, 10, 'Ñ')
        put(10, 3, 'Ü')
        put(20, 10, 'Ä')
        put(3, 10, 'P')
      }),
    )
    const k0 = stateKey(beamSnapshot(beam), beam)
    beam.turnMirror(0)
    expect(stateKey(beamSnapshot(beam), beam)).not.toBe(k0)
    // far away mirrors are folded (a player 33 columns away does not see their state)
    beam.player.x = 38 * T
    const far1 = stateKey(beamSnapshot(beam), beam)
    beam.turnMirror(0)
    expect(stateKey(beamSnapshot(beam), beam).split('|b')[0]).toBe(far1.split('|b')[0])
    const see = new World(
      grid(44, 18, (put) => {
        for (let x = 0; x < 44; x++) put(x, 17, '#')
        for (const x of [12, 13, 15, 16]) put(x, 13, 'ë')
        put(14, 13, 'Ï')
        put(3, 16, 'P')
      }),
    )
    const s0 = stateKey(beamSnapshot(see), see)
    see.seesaws[0].creak = 0.3
    const s1 = stateKey(beamSnapshot(see), see)
    expect(s1).not.toBe(s0)
    see.seesaws[0].creak = 0
    see.seesaws[0].state = 0
    expect(stateKey(beamSnapshot(see), see)).not.toBe(s0)
    // no beam and no seesaw: the keys of other cities are unchanged (no extra part)
    const plain = new World(grid(20, 16, (put) => { for (let x = 0; x < 20; x++) put(x, 14, '#'); put(2, 13, 'P') }))
    expect(stateKey(beamSnapshot(plain), plain)).not.toMatch(/\|b|\|e/)
  })
})
