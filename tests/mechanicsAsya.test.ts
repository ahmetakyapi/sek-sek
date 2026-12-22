import { describe, expect, it } from 'vitest'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { BAMBOO, KITE, EMPTY, FIRE_ESCAPE, ROPE, World, restore, snapshot } from '../game/sim'
import { solve } from '../scripts/solver'
import { mirrorLevel } from '../game/mirror'
import { T, emptyInput } from '../game/types'
import { mk, step } from './yardim/dunya'

/** Mekanik testleri (yangın merdiveni, bambu yayı, uçurtma ipi). Dosyalar süreye göre bölünmüştür: vitest dosyaları paralel koşar, çözücü testi olan yeni mekanik en kısa dosyaya ya da kendi dosyasına yazılır. */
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
