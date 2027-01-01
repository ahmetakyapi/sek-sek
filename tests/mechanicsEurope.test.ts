import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { BELT, DRAW_CYCLE, EMPTY, GEAR, WALTZ, gearPhase, waltzPhase, VEHICLE, drawPhase, SWIM, World, restore, snapshot } from '../game/sim'
import { solve } from '../scripts/solver'
import { T, emptyInput } from '../game/types'
import { mk, step } from './helpers/world'

/** Mekanik testleri (binilen araç, açılır köprü, saat dişlisi, vals pisti). Dosyalar süreye göre bölünmüştür: vitest dosyaları paralel koşar, çözücü testi olan yeni mekanik en kısa dosyaya ya da kendi dosyasına yazılır. */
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
  it('maglev yalnız Shanghai bölümünde hızlıdır; aynı temalı topluluk haritası tramvay hızında kalır', () => {
    const city = ALL_LEVELS.find((l) => l.id === 'sanghay')!
    const speed = (w: World) => w.platforms.find((q) => q.axis === 'v')!.speed
    expect(speed(new World(city))).toBeGreaterThan(VEHICLE.speed)
    expect(speed(new World({ ...city, id: 'ozel' }))).toBe(VEHICLE.speed)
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
  it('dönerken binilen araç yolcusunu geri değil ileri götürür', () => {
    const w = mk(canal('W'))
    const car = w.platforms.find((q) => q.axis === 'v')!
    board(w)
    step(w, VEHICLE.board + 1)
    Object.assign(car, { vs: 4 })
    const x = car.x
    step(w, VEHICLE.board + 0.5)
    expect(car.vs).toBe(2)
    expect(car.x).toBeGreaterThan(x)
    expect(w.player.onPlatform).toBe(car)
  })
  it('karşıdan dönen araca binen yolcu durağa götürülür (geride hatıra kalmış olabilir)', () => {
    const w = mk(canal('W'))
    const car = w.platforms.find((q) => q.axis === 'v')!
    board(w)
    for (let i = 0; i < 120 * 6 && car.vs !== 3; i++) w.step(1 / 120, emptyInput())
    Object.assign(car, { vs: 4 })
    for (let i = 0; i < 120 * 5 && car.x !== car.home; i++) w.step(1 / 120, emptyInput())
    expect(car.x).toBe(car.home)
    expect(w.player.onPlatform).toBe(car)
  })
  it('tünele giren boş tramvay çıkınca da bekler; geri dönerken binen yolcu tünele sürülmez', () => {
    const w = mk(['                      ', '         #####        ', '         #####        ', '  P      #####      E ', '    ///             | ', '######################'])
    const car = w.platforms.find((q) => q.axis === 'v')!
    // yolcu öbür yanda bekler, tramvay yolda yalnızdır
    Object.assign(w.player, { x: 20 * T, y: 4 * T })
    Object.assign(car, { vs: 2, vl: 1.4, x: 8 * T })
    for (let i = 0; i < 120 * 6 && car.x < 14 * T; i++) w.step(1 / 120, emptyInput())
    expect(car.vs).toBe(2)
    step(w, 0.5)
    Object.assign(car, { vs: 4, vt: 0, x: 15 * T })
    Object.assign(w.player, { x: 16 * T, y: 3 * T, vx: -120, vy: 60, onPlatform: null })
    step(w, VEHICLE.board + 0.3)
    expect(w.player.onPlatform).toBe(car)
    expect(car.dx).toBeGreaterThan(0)
  })
  it('hattının sonu taşın altında olan boş tramvay da durağa döner (Montreal)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'montreal')!)
    const cars = w.platforms.filter((q) => q.axis === 'v')
    for (const car of cars) {
      Object.assign(car, { vs: 2, vl: 0 })
      for (let i = 0; i < 120 * 30 && (car.vs as number) !== 0; i++) w.step(1 / 120, emptyInput())
      expect(car.x).toBe(car.home)
    }
    expect(cars.length).toBeGreaterThan(0)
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
        for (let x = car.min / T; x < (car.max + car.w) / T; x++) {
          // hattın baca sağında biten yolu: kirişin hemen önü en az 8 karo yukarı açık bacaysa yolcu orada iner (Montreal metrosu)
          if (w.isSolid(x, row - 2) && w.isSolid(x, row - 8) && [...Array(8).keys()].every((up) => !w.isSolid(x - 2, row - 1 - up))) break
          // topla aşılan dalgakıran (Valletta): önündeki 6 karoda top (č) varsa yolcu kayıktan topa zıplar, duvarı atışla geçer
          if (w.isSolid(x, row - 2) && l.map.some((r) => r.slice(Math.max(0, x - 6), x).includes('č'))) break
          // hattı bilerek kesenler: nöbet perdesi (é É, yolcu zıplayarak açar), yankı kapısı (Á, önceden bırakılan yankı açar),
          // yolda basılan düğmenin kaldırdığı renkli bloklar ([), ritim perdesi ({ }, binmeden sayılır),
          // fare deliği (ó, yalnız küçülmüş yolcu sığar; üstü katı kalır),
          // batık gövde (en çok 2 karo geniş, tek karo yüksek, üstü 4 karo açık: güverteden zıplanır; Panama)
          for (const r of [row - 1, row - 2]) if (!(r === row - 1 && low(w, x, r)) && l.map[row - 1][x] !== 'ó' && !/[éÉÁ[{}]/.test(l.map[r][x])) expect(w.isSolid(x, r), `${where}: (${x}, ${r}) dolu`).toBe(false)
        }
      }
    }
  })
})

/** (x, r) üstünden zıplanacak alçak engel mi: üst üste ve yan yana kaç katı karo olduğuna bakar */
const low = (w: World, x: number, r: number) => {
  if (!w.isSolid(x, r) || [1, 2, 3, 4].some((up) => w.isSolid(x, r - up))) return false
  let a = x
  let b = x
  while (w.isSolid(a - 1, r)) a--
  while (w.isSolid(b + 1, r)) b++
  return b - a < 2
}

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
    // boş makinede de ~26 sn: genel 30 sn sınırı yükte rastgele düşürüyordu (28 Aralık 2026)
  }, 90_000)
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
  it('üç vuruşluk ölçü: çift ölçüde sağa, tek ölçüde sola; üçüncü vuruş uyarı', () => {
    expect(waltzPhase(0)).toMatchObject({ dir: 1, beat: 0, warn: false })
    expect(waltzPhase(WALTZ.beat * 2 + 0.01)).toMatchObject({ dir: 1, beat: 2, warn: true })
    expect(waltzPhase(WALTZ.beat * 3 + 0.01)).toMatchObject({ dir: -1, beat: 0 })
    expect(waltzPhase(WALTZ.beat * 6 + 0.01).dir).toBe(1)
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
  it('çözücü dikenli yarıkları ölçüyü bekleyerek aşar', () => {
    const map = ['                              ', '                              ', ' P                          E ', 'şşşşşşş^^şşşşşşş^^şşşşşşş#####']
    const r = solve({ ...LEVELS[0], map, wind: 0 }, { exitOnly: true, budget: 20000 })
    expect(r.won).toBe(true)
  })
})
