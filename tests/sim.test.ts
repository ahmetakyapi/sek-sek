import { describe, expect, it } from 'vitest'
import { CALM_GRACE, COK_ZOR, COK_ZOR_MIN, ZORLU, ZORLU_MIN, challengeOf } from '../game/challenge'
import { BOSSES } from '../game/boss'
import { POSES, gait, groundBob } from '../game/heroDraw'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { draftCity } from '../lib/draft'
import { ARROW_TRAP, FAKE, PERFECT_SPRING, PHYS, POWER_PULSE, ROPE, SOLID, SWIM, World, restore, snapshot } from '../game/sim'
import { T, emptyInput, type Input, type LevelDef } from '../game/types'

// Turkey + world books; TASLAK skeleton cities are skipped until their maps are designed (lib/draft.ts)
const DESIGNED = ALL_LEVELS.filter((l) => !draftCity(l))

const mk = (map: string[], extra: Partial<LevelDef> = {}): World =>
  new World({ ...LEVELS[0], map, ...extra })

const run = (w: World, secs: number, patch: Partial<ReturnType<typeof emptyInput>> = {}) => {
  for (let i = 0; i < secs * 120; i++) w.step(1 / 120, { ...emptyInput(), ...patch, jumpPressed: i === 0 && !!patch.jumpPressed })
}

describe('özel parkur güçleri', () => {
  const flat = [...Array<string>(12).fill('                    '), '    P               ', '####################']
  const press = (w: World, input: Partial<Input>) => w.step(1 / 120, { ...emptyInput(), ...input })
  const jump = { jump: true, jumpPressed: true }
  const dash = { dashPressed: true, up: true }
  const count = (w: World, type: string) => w.events.filter((e) => e.type === type).length

  it('ilk karedeki normal zıplama ve basılı tutma hakkı tüketmez, havada yalnız bir yeni basış fazladan sıçratır', () => {
    const w = mk(flat, { power: 'step' })
    run(w, 0.24, jump)
    expect(count(w, 'jump')).toBe(1)
    expect(w.player.powerReady).toBe(true)
    press(w, jump)
    expect(w.player).toMatchObject({ powerReady: false, powerPulse: 0.32, vy: -PHYS.jumpV, buffer: 0 })
    run(w, 0.1, { jump: true })
    expect(w.player.powerPulse).toBeCloseTo(0.22)
    press(w, jump)
    expect(count(w, 'jump')).toBe(2)
    run(w, 1.2)
    expect(w.player).toMatchObject({ grounded: true, powerReady: true, powerPulse: 0 })
    expect(count(w, 'jump')).toBe(2)
  })

  it('dash sırasındaki eski zıplama tamponu hava hakkını kendiliğinden tüketmez', () => {
    const w = mk(flat, { power: 'step' })
    run(w, 0.1)
    press(w, dash)
    run(w, 0.1)
    run(w, 0.1, jump)
    expect(w.player.grounded).toBe(false)
    expect(w.player.buffer).toBeGreaterThan(0)
    expect(w.player.powerReady).toBe(true)
    expect(count(w, 'jump')).toBe(0)
  })

  it('hava adımı dash hakkını yeniler, beklemeyi kısaltmaz ve eski bir dash komutunu çalıştırmaz', () => {
    const w = mk(flat, { power: 'step' })
    run(w, 0.1)
    press(w, dash)
    run(w, PHYS.dashCooldown - 0.09)
    press(w, dash)
    expect(w.player.canDash).toBe(false)
    expect(w.player.dashQueued).toBeGreaterThan(0)
    const left = w.player.dashCool
    press(w, jump)
    expect(w.player).toMatchObject({ grounded: false, canDash: true, powerReady: false, dashQueued: 0 })
    expect(w.player.dashCool).toBeCloseTo(left - 1 / 120)
    run(w, 0.1)
    expect(count(w, 'dash')).toBe(1)
    press(w, dash)
    expect(count(w, 'dash')).toBe(2)
    expect(w.player.canDash).toBe(false)
    expect(w.player.powerReady).toBe(false)
  })

  it('su, halat, duvar ve kanat halkası önceliklidir', () => {
    for (const action of ['swim', 'grab', 'walljump', 'wingJump'] as const) {
      const w = mk(flat, { power: 'step' })
      const p = w.player
      p.y = 5 * T
      if (action === 'swim') w.set(4, 5, SWIM)
      if (action === 'grab') w.set(4, 5, ROPE)
      if (action === 'walljump') {
        w.set(3, 5, SOLID)
        p.x = 4 * T
      }
      if (action === 'wingJump') p.wing = true
      press(w, jump)
      expect(count(w, action), action).toBe(1)
      expect(p.powerReady, action).toBe(true)
      expect(p.powerPulse).toBe(0)
    }
  })

  it('yaya inerken erken basış tam zamanında sekmeye ayrılır', () => {
    const w = mk([...flat.slice(0, 11), '    P               ', '    S               ', flat[13]], { power: 'step' })
    w.player.vy = 105
    run(w, 0.1, jump)
    expect(count(w, 'perfect')).toBe(1)
    expect(count(w, 'jump')).toBe(0)
    expect(w.player.vy).toBeLessThan(-PHYS.springV * PERFECT_SPRING + 65)
    expect(w.player.powerReady).toBe(true)
  })

  it('ikinci hak bekleme bitince tuşta ve atkıda kullanılabilir görünür', () => {
    const w = mk(flat, { power: 'echo' })
    run(w, 0.1)
    press(w, { jump: true, jumpPressed: true })
    run(w, 0.21, { jump: true })
    press(w, dash)
    expect(w.dashReady()).toBe(false)
    run(w, PHYS.dashCooldown + 0.01)
    expect(w.player.canDash).toBe(false)
    expect(w.dashReady()).toBe(true)
    press(w, dash)
    expect(w.dashReady()).toBe(false)
    expect(w.player.powerReady).toBe(false)
  })

  it('ek dash normal beklemeyi ve son andaki basışı korur, üçüncüsü için iniş gerekir', () => {
    const w = mk(flat, { power: 'echo' })
    run(w, 0.1)
    press(w, dash)
    run(w, PHYS.dashCooldown - 0.08)
    press(w, dash)
    expect(count(w, 'dash')).toBe(1)
    expect(w.player.powerReady).toBe(true)
    expect(w.player.dashQueued).toBeGreaterThan(0)
    run(w, 0.09, { up: true })
    expect(count(w, 'dash')).toBe(2)
    expect(w.player.powerReady).toBe(false)
    expect(w.player.powerPulse).toBeGreaterThan(POWER_PULSE - 0.04)
    expect(w.player.dashDir).toEqual([0, -1])
    const s = snapshot(w)
    run(w, PHYS.dashCooldown + 0.04)
    press(w, dash)
    expect(count(w, 'dash')).toBe(2)
    expect(w.player.powerPulse).toBe(0)
    run(w, 1)
    expect(w.player).toMatchObject({ grounded: true, canDash: true, powerReady: true })
    restore(w, s)
    expect(w.player.powerReady).toBe(false)
    expect(w.player.powerPulse).toBe(s.player.powerPulse)
    w.respawn()
    expect(w.player).toMatchObject({ powerReady: true, powerPulse: 0 })
  })

  it('suya yeni girmişken ek dash harcanmaz, suyun doldurduğu normal dash kullanılır', () => {
    const w = mk(flat, { power: 'echo' })
    w.set(4, 5, SWIM)
    Object.assign(w.player, { y: 5 * T, canDash: false })
    press(w, dash)
    expect(w.player).toMatchObject({ swim: true, canDash: true, powerReady: true })
    press(w, dash)
    expect(count(w, 'dash')).toBe(1)
    expect(w.player.powerReady).toBe(true)
  })

  it('güçsüz parkurda ek zıplama ve ek dash kapalıdır', () => {
    const w = mk(flat)
    run(w, 0.1)
    run(w, 0.18, jump)
    press(w, jump)
    press(w, dash)
    run(w, PHYS.dashCooldown + 0.03)
    press(w, dash)
    expect(w.player).toMatchObject({ grounded: false, powerReady: false, powerPulse: 0 })
    expect(count(w, 'jump')).toBe(1)
    expect(count(w, 'dash')).toBe(1)
  })
})

describe('bölüm verisi', () => {
  it.each(LEVELS.map((l) => [l.name, l]))('%s: başlangıç, çıkış, 3 hatıra, 3 bilgi', (_n, l) => {
    const w = new World(l)
    expect(l.map.length).toBe(24)
    expect(w.exit.w).toBeGreaterThan(0)
    expect(w.pickups).toHaveLength(3)
    expect(l.facts).toHaveLength(3)
    expect(w.signs.length).toBeLessThanOrEqual(l.hints.length)
  })

  it.each(DESIGNED.map((l) => [l.name, l]))('%s: bayraklar arası en çok 75 karo, soldan sağa numaralı', (_n, l) => {
    const w = new World(l)
    const xs = w.checkpoints.map((c) => c.x / 16)
    // meydan kapısı yolu ikiye böler: kapıya kadar yürünür, sonra varış noktasından devam edilir
    const door = w.warp!.x / 16
    const land = w.arrival!.x / 16
    const before = [0, ...xs.filter((x) => x < door), door]
    const after = [land, ...xs.filter((x) => x > land), w.exit.x / 16]
    for (const marks of [before, after]) for (let i = 1; i < marks.length; i++) expect(marks[i] - marks[i - 1]).toBeLessThanOrEqual(75)
    expect(w.checkpoints.map((c) => c.index)).toEqual(w.checkpoints.map((_, i) => i))
    expect(xs).toEqual([...xs].sort((a, b) => a - b))
  })

  it.each(ALL_LEVELS.map((l) => [l.id, l]))('%s: iki bayrak yan yana durmaz (en az 12 karo arayla)', (_n, l) => {
    // parça birleşiminde (biri bayrakla biter, öteki bayrakla başlar) yan yana iki bayrak çıkıyordu (Adana); 21 Aralık 2026'dan
    // bütün defterlerde (kullanıcı: "yan yana 2 bayrak var", İsfahan). Meydan kapısının iki yanı ayrı yoldur, karşılaştırılmaz
    const w = new World(l)
    const xs = w.checkpoints.map((c) => c.x / 16)
    const door = w.warp ? w.warp.x / 16 : Infinity
    for (let i = 1; i < xs.length; i++) if (xs[i - 1] > door || xs[i] < door) expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(12)
  })

  it('il plakaları doğru', () => {
    expect(LEVELS.map((l) => [l.name, l.plate])).toEqual([
      ['İstanbul', 34],
      ['Edirne', 22],
      ['Kocaeli', 41],
      ['Bursa', 16],
      ['Eskişehir', 26],
      ['Çanakkale', 17],
      ['İzmir', 35],
      ['Antalya', 7],
      ['Ankara', 6],
      ['Konya', 42],
      ['Nevşehir', 50],
      ['Kayseri', 38],
      ['Adana', 1],
      ['Hatay', 31],
      ['Gaziantep', 27],
      ['Şanlıurfa', 63],
      ['Diyarbakır', 21],
      ['Mardin', 47],
      ['Malatya', 44],
      ['Çorum', 19],
      ['Sinop', 57],
      ['Ordu', 52],
      ['Trabzon', 61],
      ['Sivas', 58],
      ['Van', 65],
      ['Erzurum', 25],
      ['Ardahan', 75],
      ['Amasya', 5],
      ['Muğla', 48],
      ['Bayburt', 69],
      ['Rize', 53],
      ['Artvin', 8],
      ['Kars', 36],
      ['Bitlis', 13],
      ['Ağrı', 4],
      ['Giresun', 28],
      ['Tokat', 60],
      ['Denizli', 20],
      ['Zonguldak', 67],
      ['Mersin', 33],
      ['Karabük', 78],
      ['Aydın', 9],
      ['Balıkesir', 10],
      ['Elazığ', 23],
      ['Afyon', 3],
      ['Bingöl', 12],
      ['Adıyaman', 2],
      ['Kastamonu', 37],
      ['Kütahya', 43],
      ['Samsun', 55],
      ['Isparta', 32],
      ['Kahramanmaraş', 46],
      ['Manisa', 45],
      ['Bolu', 14],
      ['Erzincan', 24],
      ['Tekirdağ', 59],
      ['Gümüşhane', 29],
      ['Tunceli', 62],
      ['Burdur', 15],
      ['Aksaray', 68],
      ['Hakkâri', 30],
      ['Sakarya', 54],
      ['Uşak', 64],
      ['Niğde', 51],
      ['Siirt', 56],
      ['Kırklareli', 39],
      ['Yozgat', 66],
      ['Karaman', 70],
      ['Batman', 72],
      ['Bilecik', 11],
      ['Çankırı', 18],
      ['Iğdır', 76],
      ['Osmaniye', 80],
      ['Düzce', 81],
      ['Kırşehir', 40],
      ['Muş', 49],
      ['Kilis', 79],
      ['Yalova', 77],
      ['Bartın', 74],
      ['Kırıkkale', 71],
      ['Şırnak', 73],
    ])
  })
})

describe('fizik', () => {
  const flat = ['          ', '          ', '          ', ' P        ', '##########']

  it('yere oturur ve yürür', () => {
    const w = mk(flat)
    run(w, 0.3)
    expect(w.player.grounded).toBe(true)
    const x0 = w.player.x
    run(w, 0.5, { right: true })
    expect(w.player.x).toBeGreaterThan(x0 + 30)
  })

  it('zıplar ve yaklaşık 3 kare yükselir', () => {
    const w = mk(['          ', '          ', '          ', '          ', '          ', ' P        ', '##########'])
    run(w, 0.2)
    const y0 = w.player.y
    let minY = y0
    w.step(1 / 120, { ...emptyInput(), jump: true, jumpPressed: true })
    for (let i = 0; i < 80; i++) {
      w.step(1 / 120, { ...emptyInput(), jump: true })
      minY = Math.min(minY, w.player.y)
    }
    expect(y0 - minY).toBeGreaterThan(44)
    expect(y0 - minY).toBeLessThan(56)
  })

  it('dikene düşünce ölür, bayraktan doğar', () => {
    const w = mk(['          ', ' P  F     ', '####### ^#', '##########'])
    run(w, 0.2)
    run(w, 0.5, { right: true })
    expect(w.checkpointIndex).toBe(0)
    run(w, 2, { right: true })
    expect(w.deaths).toBeGreaterThan(0)
    run(w, 1)
    expect(w.player.dead).toBe(false)
    expect(Math.abs(w.player.x - w.spawn.x)).toBeLessThan(40)
  })

  it('dash havada bir kez, yerde yenilenir', () => {
    const w = mk(flat)
    run(w, 0.2)
    w.step(1 / 120, { ...emptyInput(), dashPressed: true, right: true })
    expect(w.player.canDash).toBe(false)
    run(w, 0.6)
    expect(w.player.canDash).toBe(true)
  })

  it('hatıra toplanınca olay üretir', () => {
    const w = mk([' P C      ', '##########'])
    run(w, 0.6, { right: true })
    expect(w.pickups[0].taken).toBe(true)
  })

  it('çıkışa dokununca bölüm biter', () => {
    const w = mk(['          ', ' P  E     ', '##########'])
    run(w, 1, { right: true })
    expect(w.complete).toBe(true)
  })
})

describe('kenar yardımı', () => {
  it('kenardan bilerek yürüyen oyuncu geri çekilmez', () => {
    const w = new World({ ...LEVELS[0], map: ['            ', ' P          ', '#####       ', '#####       ', '            ', '            ', '            ', '            '] })
    for (let i = 0; i < 120; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.player.y).toBeGreaterThan(3 * 16)
  })

  it('zemini birkaç piksel ıskalayan düşüş kenara konar', () => {
    const map = ['                ', '                ', ' P              ', '        ########', '        ########']
    const w = new World({ ...LEVELS[0], map })
    const ledgeX = 8 * 16
    const p = w.player
    // kutunun sağ kenarı zeminin 3 piksel solunda, zeminin hemen üstünden düşüyor
    p.x = ledgeX - p.w - 3
    p.y = 3 * 16 - p.h - 2
    p.vx = 0
    p.vy = 160
    p.facing = 1
    p.grounded = false
    for (let i = 0; i < 6; i++) w.step(1 / 120, emptyInput())
    expect(p.grounded).toBe(true)
    expect(p.x + p.w).toBeGreaterThan(ledgeX)
  })
})

describe('bulmaca ve yeni düşmanlar', () => {
  it('saksağan altından geçene uyarıp dalar, 6 karo ötedeki tüneğe konar', () => {
    const w = mk([
      '                              ',
      '        j                     ',
      '                              ',
      '                              ',
      '                              ',
      '  P                          E',
      '##############################',
    ])
    const m = w.enemies[0]
    expect(m.kind).toBe('magpie')
    const x0 = m.x
    run(w, 0.6, { right: true })
    expect(['windup', 'charge']).toContain(m.state)
    // dalışın yalnız uçuşunu ölç: oyuncu yoldan çekilir (isabet etseydi düşmanlar başa dönerdi)
    w.player.x = 26 * 16
    run(w, 2, {})
    expect(Math.abs(Math.round(m.x - x0))).toBe(96)
    expect(m.state === 'stun' || m.state === 'idle').toBe(true)
  })

  it.each(LEVELS.map((l) => [l.name, l]))('%s: art arda hareketli platformlar düzenli buluşur (en çok 9 sn bekleme)', (_n, l) => {
    // iki raylı platform arasında atlanacaksa aralıkları eşit, fazları ters olmalı: yoksa zamanla kayar, buluşma 30 sn'yi bulur
    const w = new World(l)
    const xs = w.platforms.filter((p) => p.axis === 'x')
    const pairs = xs.flatMap((a) => xs.filter((b) => b !== a && b.min >= a.min + a.w && b.min - (a.max + a.w) < 6 * 16 && Math.abs(a.y - b.y) <= 4 * 16).map((b) => [a, b] as const))
    const wait = pairs.map(() => ({ since: 0, worst: 0, met: false }))
    for (let i = 0; i < 120 * 60; i++) {
      w.step(1 / 120, emptyInput())
      pairs.forEach(([a, b], k) => {
        const s = wait[k]
        if (b.x - (a.x + a.w) <= 3 * 16) {
          s.met = true
          s.since = 0
        } else s.worst = Math.max(s.worst, (s.since += 1 / 120))
      })
    }
    // hiç buluşmayan çift (aralarında zemin var) atlanacak çift değildir
    for (const s of wait) if (s.met) expect(s.worst).toBeLessThanOrEqual(9)
  })

  it('uçan düşmana üstten basmak her durumda sayılır (zıplamanın tepesinde de); alttan çarpan ölür', () => {
    const map = ['            ', '            ', '            ', '   f        ', '            ', '            ', ' P          ', '############']
    for (const vy of [0, -40, 120]) {
      const w = mk(map)
      const e = w.enemies[0]
      const p = w.player
      p.x = e.x + e.w / 2 - p.w / 2
      p.y = e.y - p.h - 1
      p.vy = vy
      run(w, 0.35)
      expect(e.alive, `vy=${vy}`).toBe(false)
      expect(p.dead, `vy=${vy}`).toBe(false)
    }
    const w = mk(map)
    const e = w.enemies[0]
    const p = w.player
    p.x = e.x + e.w / 2 - p.w / 2
    p.y = e.y + e.h + 1
    p.vy = -250
    run(w, 0.1)
    expect(p.dead).toBe(true)
  })

  it('taşın yan yüzüne üst kenarına az kala çarpan üstüne çıkar, yerde yürürken duvara tırmanmaz', () => {
    const map = ['          ', '          ', '      ##  ', '      ##  ', '      ##  ', ' P    ##  ', '##########']
    const w = mk(map)
    const p = w.player
    p.x = 6 * 16 - p.w - 0.5
    p.y = 2 * 16 + 3 - p.h
    p.vy = 0
    run(w, 0.4, { right: true })
    expect(p.y + p.h).toBeLessThanOrEqual(2 * 16 + 0.5)
    expect(p.x).toBeGreaterThan(6 * 16 - p.w)
    // yerde duvara yürüyen yerinde kalır
    const g = mk(map)
    run(g, 1, { right: true })
    expect(g.player.y + g.player.h).toBeCloseTo(6 * 16, 0)
    expect(g.player.x).toBeLessThanOrEqual(6 * 16 - g.player.w + 0.01)
  })

  it('dash art arda spam atılamaz: kısa bekleme var, erken basış yutulmaz', () => {
    const w = new World(LEVELS[0])
    const go = (s: number, inp: Partial<Input> = {}) => {
      for (let i = 0; i < Math.round(s * 120); i++) w.step(1 / 120, { ...emptyInput(), ...inp })
    }
    go(0.5)
    const dashes = () => w.events.filter((e) => e.type === 'dash').length
    let n = 0
    // her adımda dash'e bas: saniyede en çok 1 / dashCooldown dash
    for (let i = 0; i < 120; i++) {
      w.step(1 / 120, { ...emptyInput(), dashPressed: true })
      n += dashes()
      w.events.length = 0
      w.player.canDash = true
    }
    expect(n).toBeLessThanOrEqual(Math.ceil(1 / PHYS.dashCooldown))
    expect(n).toBeGreaterThanOrEqual(2)
    // beklemenin sonunda basılan dash süre dolunca atılır
    go(1)
    w.step(1 / 120, { ...emptyInput(), dashPressed: true })
    w.events.length = 0
    w.player.canDash = true
    go(PHYS.dashCooldown - 0.06)
    w.events.length = 0
    w.step(1 / 120, { ...emptyInput(), dashPressed: true })
    go(0.1)
    expect(w.events.some((e) => e.type === 'dash')).toBe(true)
  })

  it('dash halkası dash’i geri doldurur ve söner', () => {
    const w = mk(['          ', ' *        ', '          ', ' P        ', '##########'])
    run(w, 0.2)
    run(w, 0.05, { jump: true, jumpPressed: true })
    w.player.canDash = false
    run(w, 0.3, { jump: true })
    expect(w.player.canDash).toBe(true)
    expect(w.crystals[0].active).toBe(false)
  })

  it('anahtar kapıyı açar', () => {
    const map = ['          ', '          ', '        D ', ' P K    D ', '##########']
    const w = mk(map)
    run(w, 0.2)
    expect(w.hasKey).toBe(false)
    run(w, 1.2, { right: true })
    expect(w.hasKey).toBe(true)
    expect(w.player.x).toBeGreaterThan(8 * 16)
  })

  it('anahtarsız kapı geçit vermez', () => {
    const w = mk(['          ', '          ', '        D ', ' P      D ', '##########'])
    run(w, 1.2, { right: true })
    expect(w.player.x).toBeLessThan(8 * 16)
  })

  it('basamak düğmesi blokları değiştirir', () => {
    const w = mk(['          ', '          ', '          ', ' P _    [ ', '##########'])
    run(w, 0.2)
    expect(w.switchOn).toBe(false)
    run(w, 0.5, { right: true })
    expect(w.switchOn).toBe(true)
  })

  it('dikenli düşmana basılmaz', () => {
    const w = mk(['          ', ' P        ', '          ', '   x      ', '##########'])
    run(w, 1.5, { right: true })
    expect(w.player.dead || w.deaths > 0).toBe(true)
  })
})

describe('yeni şehir mekanikleri', () => {
  it('balon binince yükselir, inince geri çöker', () => {
    const w = mk(['          ', '          ', '          ', '          ', '   P      ', '          ', '   BB     ', '##########'])
    const y0 = w.platforms[0].y
    run(w, 1.4)
    expect(w.player.onPlatform).toBe(w.platforms[0])
    expect(w.platforms[0].y).toBeLessThan(y0 - 20)
    run(w, 0.4, { right: true })
    run(w, 3)
    expect(w.platforms[0].y).toBe(y0)
  })

  it('sema platformu çember çizer', () => {
    const w = mk(['          ', '          ', '          ', '    OO    ', '          ', '          ', ' P        ', '##########'])
    const pl = w.platforms[0]
    const pts: [number, number][] = []
    for (let i = 0; i < 4; i++) {
      run(w, 0.6)
      pts.push([pl.x, pl.y])
    }
    const cx = pl.cx! - pl.w / 2
    for (const [x, y] of pts) expect(Math.hypot(x - cx, y - pl.cy!)).toBeCloseTo(32, 0)
  })

  it('tokmak altında kalan ezilir, beklerken geçen kurtulur', () => {
    const w = mk(['          ', '    Y     ', '          ', '          ', ' P        ', '##########'])
    run(w, 0.2)
    w.player.x = 4 * 16 + 2
    w.clock = w.hammers[0].offset > 0 ? -w.hammers[0].offset : 0
    run(w, 0.5)
    expect(w.deaths).toBe(0)
    run(w, 1.6)
    expect(w.deaths).toBeGreaterThan(0)
  })
})

describe('karakter çizimi', () => {
  it('yerdeki her pozda ayak tabanı zemine oturur, koşunun her anında adım açılınca kalça iner', () => {
    const grounded = [POSES.idle, POSES.land, POSES.wave, ...Array.from({ length: 16 }, (_, i) => gait(i / 16))]
    for (const p of grounded) expect(Number.isFinite(groundBob(p))).toBe(true)
    // temas anı (adım en açık) geçiş anından daha alçak
    expect(groundBob(gait(0))).toBeGreaterThan(groundBob(gait(0.25)))
  })
  it('koşu döngüsü kapanır: faz 0 ile 1 aynı poz', () => {
    expect(gait(1).legs[0][0]).toBeCloseTo(gait(0).legs[0][0], 6)
    expect(gait(1).arms[1][1]).toBeCloseTo(gait(0).arms[1][1], 6)
  })
})

describe('final: meydan kapısı, düğmeler, nazar boncuğu', () => {
  const step = (w: World, secs: number, patch: Partial<ReturnType<typeof emptyInput>> = {}) => {
    for (let i = 0; i < secs * 120; i++) w.step(1 / 120, { ...emptyInput(), ...patch })
  }

  it('ölünce düğme bayrağı aldığın andaki haline döner (açık köprü açığı kapandı)', () => {
    //  bayrak → plaka → dikenler: plakaya basıp ölünce bloklar eski haline dönmeli
    const w = mk(['              ', ' P F _  ^^    ', '##############'])
    step(w, 0.9, { right: true })
    expect(w.checkpointIndex).toBe(0)
    expect(w.switchOn).toBe(true)
    for (let i = 0; i < 600 && w.deaths === 0; i++) step(w, 1 / 120, { right: true })
    expect(w.deaths).toBe(1)
    step(w, 1)
    expect(w.player.dead).toBe(false)
    expect(w.switchOn).toBe(false)
  })

  it('bayraktan önce basılan düğme, ölünce de basılı kalır', () => {
    const w = mk(['              ', ' P _ F  ^^    ', '##############'])
    for (let i = 0; i < 600 && w.deaths === 0; i++) step(w, 1 / 120, { right: true })
    expect(w.deaths).toBe(1)
    step(w, 1)
    expect(w.player.dead).toBe(false)
    expect(w.switchOn).toBe(true)
  })

  it('meydan kapısı oyuncuyu varış noktasına geçirir, düğmeleri sıfırlar, doğuş yerini taşır', () => {
    const w = mk(['                    ', ' P _ @   ##  &   E  ', '####################'])
    step(w, 0.8, { right: true })
    expect(w.player.x).toBeGreaterThan(13 * 16 - 8)
    expect(w.switchOn).toBe(false)
    expect(w.spawn.x).toBeGreaterThan(12 * 16)
    expect(w.complete).toBe(false)
  })

  it.each(LEVELS.map((l) => [l.name, l]))('%s: kapı, varış, boss, kapalı meydan kapısı ve tek nazar boncuğu var', (_n, l) => {
    const w = new World(l)
    expect(w.warp).not.toBeNull()
    expect(w.arrival).not.toBeNull()
    expect(w.boss).not.toBeNull()
    expect(w.charmBox).not.toBeNull()
    expect(l.map.join('').split('!').length - 1).toBe(1)
    expect(w.exit.x).toBeGreaterThan(w.boss!.max)
    // çıkış boss yenilmeden kapalı
    const gx = Math.floor((w.boss!.max + w.boss!.w) / 16) + 1
    expect(w.isSolid(gx, 18)).toBe(true)
    w.boss!.state = 'down'
    expect(w.isSolid(gx, 18)).toBe(false)
    // her tabelanın ve her kişinin bir metni var; finalin metinleri kendi tabelalarına denk gelir
    expect(w.signs.length).toBe(l.hints.length)
    expect(w.npcs.length).toBe(l.npcs.length)
    expect(l.hints[l.hints.length - 1]).toBe(BOSSES[l.city].taunt)
  })
})

describe('yeni mekanikler: sandık ve ıslak taş', () => {
  const go = (w: World, secs: number, patch: Partial<ReturnType<typeof emptyInput>> = {}) => {
    for (let i = 0; i < secs * 120; i++) w.step(1 / 120, { ...emptyInput(), ...patch })
  }

  it('sandık yandan itilir, duvara dayanınca durur ve oyuncuyu da durdurur', () => {
    const w = mk(['            ', ' P  p     # ', '############'])
    const c = w.crates[0]
    go(w, 0.3)
    const x0 = c.x
    go(w, 2, { right: true })
    expect(c.x).toBeGreaterThan(x0 + 20)
    go(w, 6, { right: true })
    // duvar 10. sütunda: sandık 9. sütuna yaslanır, oyuncu sandığın solunda kalır
    expect(c.x).toBeCloseTo(9 * 16, 0)
    expect(w.player.x + w.player.w).toBeLessThanOrEqual(c.x + 0.01)
  })

  it('sandığın üstüne çıkılır; çukura itilen sandık köprü olur', () => {
    //  sandık bir karoluk çukurun kenarında: itilince içine düşer, üstü zeminle bir olur, üstünden yürünür
    const w = mk(['              ', ' P p          ', '#### #########', '##############', '##############'])
    go(w, 3.5, { right: true })
    const c = w.crates[0]
    expect(c.y).toBe(2 * 16)
    expect(w.deaths).toBe(0)
    expect(w.player.x).toBeGreaterThan(5 * 16)
  })

  it('ölünce sandık yerine döner', () => {
    const w = mk(['          ', ' P p   ^^ ', '##########'])
    const c = w.crates[0]
    for (let i = 0; i < 1200 && w.deaths === 0; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.deaths).toBe(1)
    go(w, 1)
    expect(c.x).toBe(c.ox)
  })

  it('sandığı yalnız ona doğru basan iter: kayarak, durarak ya da geri çekilerek değen kımıldatmaz', () => {
    const w = mk(['                    ', ' P  p               ', 'IIIIIIIIIIIIIIIIIIII'])
    const c = w.crates[0]
    go(w, 0.3)
    // buzda koşup bırak: kayarak sandığa değer ama itmez
    go(w, 0.25, { right: true })
    const x0 = c.x
    go(w, 1.5)
    expect(c.x).toBe(x0)
    // sandığa yaslanıp duran oyuncu da itmez; geri çekilirken de
    go(w, 0.6, { left: true })
    expect(c.x).toBe(x0)
    // basınca iter
    go(w, 1.2, { right: true })
    expect(c.x).toBeGreaterThan(x0 + 4)
  })

  it('bayrak alınınca sandık o anki yerinde kalır: ölünce geriye değil bayraktaki yerine döner', () => {
    const w = mk(['                    ', ' P p   F      ^^    ', '####################'])
    const c = w.crates[0]
    go(w, 0.3)
    // sandığı iterek bayrağı al: sandığın o anki yeri saklanır
    for (let i = 0; i < 1200 && w.checkpointIndex < 0; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    expect(w.checkpointIndex).toBe(0)
    const kept = c.x
    expect(kept).toBeGreaterThan(c.ox + 32)
    // ölmek için dikene yürü (sandığın üstünden atlayarak)
    for (let i = 0; i < 1800 && w.deaths === 0; i++) w.step(1 / 120, { ...emptyInput(), right: true, jump: i % 60 < 20 })
    expect(w.deaths).toBe(1)
    go(w, 1)
    expect(c.x).toBeCloseTo(kept, 5)
  })

  it('ıslak taşta durmak normal zeminden uzun, buzdan kısa sürer', () => {
    const slide = (ch: string) => {
      const w = mk(['                              ', ' P                            ', ch.repeat(30)])
      go(w, 1.2, { right: true })
      const x0 = w.player.x
      go(w, 2)
      return w.player.x - x0
    }
    expect(slide('i')).toBeGreaterThan(slide('#') + 3)
    expect(slide('i')).toBeLessThan(slide('I') - 10)
  })
})

describe('ok tuzakları adil', () => {
  it('hiçbir ok bayrağın, tabelanın, şehir insanının ya da başlangıcın durduğu yere kadar uçmaz', () => {
    // ok katı bir karoya çarpana dek uçar: okuyan, konuşan ya da yeni doğan oyuncuyu vurmamalı
    for (const l of DESIGNED) {
      const w = new World(l)
      for (const t of w.turrets) {
        for (let x = t.tx + t.dir; x >= 0 && x < w.cols && !w.isSolid(x, t.ty); x += t.dir) {
          expect('?nPF&'.includes(l.map[t.ty][x]), `${l.id}: ${t.tx},${t.ty} oku ${x},${t.ty} (${l.map[t.ty][x]}) üstünden geçiyor`).toBe(false)
        }
      }
    }
  })
})

describe('ok menzili', () => {
  it('ok `run` karo uçup söner, sönerken dokunmak yakmaz (elle oynanan Manila)', () => {
    const w = new World({ ...LEVELS[0], wind: 0, map: ['P', '#', '>', '#'].map((r) => r.padEnd(60, r === '#' ? '#' : ' ')) })
    let far = 0
    for (let i = 0; i < 120 * 8; i++) {
      w.step(1 / 120, emptyInput())
      for (const q of w.projectiles) far = Math.max(far, q.x / 16)
    }
    expect(far).toBeGreaterThan(ARROW_TRAP.run - 1)
    expect(far).toBeLessThan(ARROW_TRAP.run + 2)
    for (const [life, dead] of [[2, true], [0.2, false]] as const) {
      w.projectiles.length = 0
      w.player.dead = false
      w.projectiles.push({ x: w.player.x, y: w.player.y + 4, w: 6, h: 4, vx: 92, life })
      w.step(1 / 120, emptyInput())
      expect(w.player.dead, `ömür ${life}`).toBe(dead)
    }
  })
})

describe('ok tuzağı kuyuya ineni beklemeden vurmaz', () => {
  it('Bern ve Brüksel: derin kenardan düz inen, indiğinde ayaktadır ve ilk oku görecek vakti vardır', () => {
    for (const [id, tx, ty] of [['bern', 87, 20], ['bruksel', 267, 19]] as const) {
      // tuzağın her anında kenardan bırakılır; iner inmez 0,3 sn hiçbir şey vurmaz
      for (let wait = 0; wait < 2.1; wait += 0.15) {
        const w = new World(ALL_LEVELS.find((l) => l.id === id)!)
        const trap = w.turrets.find((t) => t.tx === tx && t.ty === ty)!
        w.enemies.length = 0
        Object.assign(w.player, { x: (tx - 2) * T, y: (ty - 8) * T, vx: 0, vy: 0 })
        trap.timer = wait
        let landed = 0
        for (let i = 0; i < 240 && landed < 36; i++) {
          w.step(1 / 120, emptyInput())
          if (w.player.grounded) landed++
        }
        expect([w.player.dead, landed], `${id} ${wait.toFixed(2)}`).toEqual([false, 36])
        for (let i = 0; i < 240 && !w.projectiles.length; i++) w.step(1 / 120, emptyInput())
        expect(w.projectiles.length, 'yine atar').toBeGreaterThan(0)
      }
    }
  })
})

describe('ok tuzakları aynı hizada karşılıklı durmaz', () => {
  // 18 Aralık 2026, kullanıcı: aynı hizada iki silah olmamalı (bacada iki duvardan aynı yükseklikte ok çaprazlanıyordu)
  it('bir satırda araları açık iki ok tuzağı yok', () => {
    for (const l of ALL_LEVELS) {
      const w = new World(l)
      for (const t of w.turrets) {
        // a trap tile is solid, so walk the open line and look at the tile where it stops
        let x = t.tx + 1
        while (x < w.cols && !w.isSolid(x, t.ty)) x++
        expect(w.turrets.some((o) => o.ty === t.ty && o.tx === x), `${l.id}: satır ${t.ty}, ${t.tx} ile ${x} karşılıklı`).toBe(false)
      }
    }
  })
})

describe('toplama kutusu çizilen gövdeye eşit', () => {
  const walk = (row: string) => {
    const pad = ' '.repeat(30)
    const w = mk([pad, pad, pad, pad, row.padEnd(30), ' P'.padEnd(30), '#'.repeat(30), '#'.repeat(30)].map((r) => r.padEnd(30)))
    run(w, 2.5, { right: true })
    return w.pickups[0].taken
  }
  it('omuz hizasındaki hatıra yürüyerek alınır', () => {
    // oyuncu 5. satırda yürür; hatıra hemen üstündeki satırda (gövdenin çizildiği yükseklik)
    expect(walk('      C')).toBe(true)
  })
  it('bir kademe yukarıdaki hatıra için zıplamak gerekir', () => {
    const pad = ' '.repeat(30)
    const w = mk([pad, pad, pad, '      C'.padEnd(30), pad, ' P'.padEnd(30), '#'.repeat(30), '#'.repeat(30)])
    run(w, 2.5, { right: true })
    expect(w.pickups[0].taken).toBe(false)
  })
})

describe('tünel ağızları', () => {
  // gövde 26 px çizilir: 1 karoluk (16 px) tünele yürüyerek girmek duvarın içinden geçmek gibi görünür
  it.each(LEVELS.map((l) => [l.name, l]))('%s: her tünel en az 2 karo yüksek', (_n, l) => {
    const w = new World(l)
    const low: string[] = []
    for (let ty = 0; ty < w.rows; ty++)
      for (let tx = 0; tx < w.cols; tx++) {
        if (w.tile(tx, ty) !== FAKE) continue
        let up = ty
        while (up > 0 && !w.isSolid(tx, up - 1)) up--
        let dn = ty
        while (dn < w.rows - 1 && !w.isSolid(tx, dn + 1)) dn++
        if (dn - up + 1 < 2) low.push(`${tx},${ty}`)
      }
    expect(low).toEqual([])
  })
})

describe('alçak koridorlar', () => {
  // tünel ağzıyla aynı kural, her yürünen aralık için: üstü katı, altı zemin olan 1 karoluk boşluk yan yana 2 karo
  // sürüyorsa (ve bir ucu açıksa) gövde tavanın içinden geçiyormuş gibi görünür (scripts/audit-clearance.ts)
  it.each(DESIGNED.map((l) => [l.name, l]))('%s: 1 karo yüksekliğinde yürünen koridor yok', (_n, l) => {
    const w = new World(l)
    const low = (tx: number, ty: number) => !w.isSolid(tx, ty) && w.isSolid(tx, ty + 1) && w.isSolid(tx, ty - 1)
    const runs: string[] = []
    for (let ty = 1; ty < w.rows - 1; ty++) {
      let start = -1
      for (let tx = 0; tx <= w.cols; tx++) {
        const hit = tx < w.cols && low(tx, ty)
        if (hit && start < 0) start = tx
        if (!hit && start >= 0) {
          const open = (start > 0 && !w.isSolid(start - 1, ty)) || (tx < w.cols && !w.isSolid(tx, ty))
          if (tx - start >= 2 && open) runs.push(`${start}-${tx - 1},${ty}`)
          start = -1
        }
      }
    }
    expect(runs).toEqual([])
  })
})

describe('rüzgâr', () => {
  // düz zeminde koşup tam zıplayınca yatayda alınan yol (px)
  const leap = (wind: number) => {
    const w = new World({ ...LEVELS[0], wind })
    w.started = true
    const p = w.player
    for (let i = 0; i < 60; i++) w.step(1 / 120, { ...emptyInput(), right: true })
    const x0 = p.x
    let first = true
    for (let t = 0; t < 2 && (first || !p.grounded); t += 1 / 120) {
      w.step(1 / 120, { ...emptyInput(), right: true, jump: true, jumpPressed: first })
      first = false
    }
    return p.x - x0
  }
  it('arkadan esen rüzgâr atlayışı uzatır, karşıdan esen kısaltır (en az yarım karo)', () => {
    expect(leap(100) - leap(0)).toBeGreaterThan(T * 0.25)
    expect(leap(0) - leap(-210)).toBeGreaterThan(T * 0.5)
  })
  it('yerde dururken rüzgâr oyuncuyu kaydırmaz', () => {
    const w = new World({ ...LEVELS[0], wind: -210 })
    w.started = true
    for (let i = 0; i < 30; i++) w.step(1 / 120, emptyInput())
    const x0 = w.player.x
    for (let i = 0; i < 600; i++) w.step(1 / 120, emptyInput())
    expect(Math.abs(w.player.x - x0)).toBeLessThan(0.5)
  })
})

describe('düşmanlar haritadan doğar', () => {
  it('haritadaki her düşman karakteri oyunda bir düşman kurar (kurucuda ikinci case yutulmaz)', () => {
    const KINDS = 'efhcuxjyU"'
    for (const l of LEVELS) {
      const n = l.map.reduce((a, r) => a + [...r].filter((c) => KINDS.includes(c)).length, 0)
      expect(new World(l).enemies.length, l.id).toBe(n)
    }
  })
})

describe('zorlu bölüm kuralı (game/challenge.ts)', () => {
  it('bacayı ve zamanlama karolarını sayar', () => {
    const shaft = ['#  #', '#  #', '#  #', '#  #', '#MX#']
    expect(challengeOf(shaft)).toMatchObject({ chimneys: 1, timing: 2, kinds: 2 })
    // düz yol: başlangıç payından sonra engelsiz sütunlar sayılır, diken diziyi böler
    const flat = ['                                                            ', '############################################################']
    expect(challengeOf(flat).calm).toBe(60 - CALM_GRACE)
    const cut = [flat[0], flat[1].slice(0, 40) + '^' + flat[1].slice(41)]
    expect(challengeOf(cut).calm).toBe(19)
    expect(challengeOf(['#     #', '#     #', '#     #', '#     #']).chimneys).toBe(0)
  })
  it('çok zor kademedeki her şehir daha çok baca ve zamanlama ister', () => {
    for (const id of COK_ZOR) {
      const l = ALL_LEVELS.find((x) => x.id === id)!
      expect(l, id).toBeTruthy()
      expect(l.difficulty, id).toBe('Çok Zor')
      const c = challengeOf(l.map)
      expect(c.chimneys, `${id} baca`).toBeGreaterThanOrEqual(COK_ZOR_MIN.chimneys)
      expect(c.timing, `${id} zamanlama`).toBeGreaterThanOrEqual(COK_ZOR_MIN.timing)
      expect(c.kinds, `${id} zamanlama türü`).toBeGreaterThanOrEqual(COK_ZOR_MIN.kinds)
      expect(c.calm, `${id} ${c.calmAt}. sütundan düz yol`).toBeLessThanOrEqual(COK_ZOR_MIN.calm)
    }
  })
  it('listedeki her şehir Zor, bacalı ve zamanlamalı', () => {
    for (const id of ZORLU) {
      const l = ALL_LEVELS.find((x) => x.id === id)!
      expect(l, id).toBeTruthy()
      expect(['Zor', 'Çok Zor'], id).toContain(l.difficulty)
      const c = challengeOf(l.map)
      expect(c.chimneys, `${id} baca`).toBeGreaterThanOrEqual(ZORLU_MIN.chimneys)
      expect(c.timing, `${id} zamanlama`).toBeGreaterThanOrEqual(ZORLU_MIN.timing)
      expect(c.kinds, `${id} zamanlama türü`).toBeGreaterThanOrEqual(ZORLU_MIN.kinds)
      expect(c.calm, `${id} ${c.calmAt}. sütundan düz yol`).toBeLessThanOrEqual(ZORLU_MIN.calm)
    }
  })
})
