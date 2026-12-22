import { describe, expect, it } from 'vitest'
import { LEVELS } from '../game/levels'
import { mirrorLevel } from '../game/mirror'
import { SCALE, World, restore, snapshot } from '../game/sim'
import { emptyInput } from '../game/types'
import { key, solve } from '../scripts/solver'
import { mk, step } from './yardim/dunya'

/**
 * Terazi (SCALE, `â`): üstünde durulan kefe iner, eşi aynı kadar çıkar; boşalınca denge. Deneme haritası: çıkış, altı oyuk bir
 * sahanlıkta; yerden, basamaktan ve dengedeki kefeden zıplayış + dash yetişmez, yalnız yükselmiş kefeden yetişir.
 */
const W = 40
const row = (parts: Record<number, string> = {}) => {
  const r = Array.from({ length: W }, () => ' ')
  for (const [at, s] of Object.entries(parts)) [...s].forEach((ch, i) => (r[Number(at) + i] = ch))
  return r.join('')
}
const map = (pan = 'â'): string[] => {
  const pit = '#'.repeat(9) + '   ' + '#'.repeat(W - 12)
  return [
    ...Array.from({ length: 6 }, () => row()),
    row({ 33: 'E' }),
    row({ 23: '#'.repeat(W - 23) }),
    ...Array.from({ length: 6 }, () => row()),
    row({ 9: pan.repeat(3), 14: '==', 18: pan.repeat(3) }),
    row({ 3: 'P' }),
    pit,
    pit,
    pit,
    '#'.repeat(W),
    '#'.repeat(W),
  ]
}
/** yolcuyu bir kefenin üstüne koyar ve oturtur */
const stand = (w: World, i: number) => {
  const pl = w.platforms[i]
  Object.assign(w.player, { x: pl.x + pl.w / 2 - 6, y: pl.y - 15, vx: 0, vy: 0 })
  step(w, 0.05)
}

describe('terazi', () => {
  it('üstünde durulan kefe iner, eşi aynı kadar çıkar; sona yaklaşınca gıcırdar, sonunda durur', () => {
    const w = mk(map())
    const [s] = w.scales
    expect(w.scales).toHaveLength(1)
    expect([s.min, s.max]).toEqual([-26, SCALE.travel])
    stand(w, s.a)
    const seen: [string, number][] = []
    for (let i = 0; i < 240; i++) {
      w.events.length = 0
      step(w, 1 / 120)
      for (const e of w.events) if (e.type.startsWith('scale')) seen.push([e.type, i])
      expect(w.platforms[s.a].y - s.y0).toBeCloseTo(s.y0 - w.platforms[s.b].y, 9)
    }
    expect(s.d).toBe(SCALE.travel)
    expect(w.player.y + w.player.h).toBeCloseTo(w.platforms[s.a].y, 5)
    expect(seen.map((q) => q[0])).toEqual(['scaleCreak', 'scaleStop'])
    // uyarı sondan yaklaşık yarım saniye önce
    expect((seen[1][1] - seen[0][1]) / 120).toBeGreaterThan(0.4)
  })

  it('boşalınca birkaç saniyede dengeye döner; kefe hiçbir zaman taşa girmez', () => {
    const w = mk(map())
    const [s] = w.scales
    stand(w, s.a)
    step(w, 2)
    Object.assign(w.player, { x: 48, y: 200, onPlatform: null, grounded: false })
    step(w, 2)
    expect(s.d).toBeGreaterThan(SCALE.travel / 2 - 1)
    step(w, 4)
    expect(s.d).toBe(0)
    // öbür kefenin altı yer: yere değmeden durur
    stand(w, s.b)
    step(w, 2)
    expect(w.platforms[s.b].y + w.platforms[s.b].h).toBe(16 * 16)
  })

  it('zıplayan yolcu yatay hızını korur, aşağı giden kefe zıplamayı kısaltmaz', () => {
    const w = mk(map())
    stand(w, w.scales[0].a)
    step(w, 0.3)
    w.player.vx = 90
    w.step(1 / 120, { ...emptyInput(), right: true, jump: true, jumpPressed: true })
    expect(w.player.vx).toBeGreaterThanOrEqual(90)
    expect(w.player.vy).toBeLessThan(-300)
  })

  it('co-op: iki kefe de doluyken dengeye döner; yükselen kefe yolcuyu tavana sokmaz', () => {
    const w = mk(map())
    const [s] = w.scales
    w.enableCoop()
    const q = w.partner!
    stand(w, s.a)
    step(w, 2)
    const b = w.platforms[s.b]
    Object.assign(q, { x: b.x + 18, y: b.y - q.h, vy: 0, grounded: true, onPlatform: b })
    const d0 = s.d
    for (let i = 0; i < 60; i++) {
      step(w, 1 / 120)
      w.stepPartner(1 / 120, emptyInput())
    }
    expect(q.onPlatform).toBe(b)
    expect(s.d).toBeLessThan(d0)
    // yolcunun başına taş gelirse terazi durur
    for (let x = 9; x < 12; x++) w.set(x, Math.floor(w.player.y / 16) - 1, 1)
    step(w, 1.5)
    const p = w.player
    for (const [x, y] of [[p.x, p.y], [p.x + p.w - 0.01, p.y]]) expect(w.isSolid(Math.floor(x / 16), Math.floor(y / 16))).toBe(false)
  })

  it('eşi olmayan ya da uzaktaki kefe kımıldamaz; ölünce terazi dengeye döner', () => {
    const lone = mk([row({ 3: 'P', 9: 'âââ', 34: 'ââ' }), row(), row(), row(), '#'.repeat(W)])
    expect(lone.scales).toHaveLength(0)
    stand(lone, 0)
    step(lone, 1)
    expect(lone.platforms[0].y).toBe(0)
    const w = mk(map())
    stand(w, w.scales[0].a)
    step(w, 1)
    w.kill()
    step(w, 1)
    expect(w.player.dead).toBe(false)
    expect(w.scales[0].d).toBe(0)
    expect(w.platforms[w.scales[0].b].y).toBe(w.scales[0].y0)
  })

  it('durum anlık görüntüye ve çözücü anahtarına girer; terazisiz haritada anahtar değişmez', () => {
    const w = mk(map())
    const s0 = snapshot(w)
    expect(key(s0, w)).toMatch(/\|a$/)
    stand(w, w.scales[0].a)
    step(w, 0.8)
    const s1 = snapshot(w)
    const run = () => {
      step(w, 1.3, { right: true, jump: true }, true)
      return [w.scales[0].d, w.player.x, w.player.y, ...w.platforms.map((q) => q.y)]
    }
    const first = run()
    restore(w, s1)
    expect(run()).toEqual(first)
    expect(key({ ...s1, scales: [0] }, w)).not.toBe(key(s1, w))
    const plain = mk(map(' '))
    expect(key(snapshot(plain), plain)).not.toMatch(/\|a/)
  })

  it('aynalı haritada aynı kefeler eştir (tek kalan kefe de aynıdır)', () => {
    const level = { ...LEVELS[0], map: [row({ 3: 'P', 6: 'ââ', 12: 'ââ', 20: 'ââ' }), row(), row(), row(), '#'.repeat(W)], wind: 0 }
    const cols = (w: World, flip: boolean) => w.scales.map((s) => [s.a, s.b].map((i) => (flip ? W - (w.platforms[i].x + w.platforms[i].w) / 16 : w.platforms[i].x / 16)))
    expect(cols(new World(level), false)).toEqual([[6, 12]])
    expect(cols(new World(mirrorLevel(level)), true)).toEqual([[6, 12]])
  })

  it('çözücü yükselen kefeyi kullanır: terazili harita çözülür, sabit tahtayla ya da kefesiz (bütün durumlar gezilir) çözülmez', () => {
    // kısa hâli: A'yı çukura batır, basamağa atla, B dengeye dönmeden üstüne in, sahanlığa zıpla
    const small = (pan: string) =>
      Array.from({ length: 16 }, (_, y) =>
        ((({ 3: ' '.repeat(20) + 'E', 4: ' '.repeat(16) + '#######', 8: '   P', 9: `  ${pan.repeat(3)}  ==  ${pan.repeat(3)}`, 10: '     ' + '^'.repeat(18), 15: '#'.repeat(23) }) as Record<number, string>)[y] ?? (y > 10 ? '##   ' + '#'.repeat(18) : '')).padEnd(23),
      )
    const go = (pan: string) => solve({ ...LEVELS[0], map: small(pan), wind: 0 }, { exitOnly: true, moves: 'basic', budget: 3000 })
    expect(go('â').won).toBe(true)
    for (const pan of ['=', ' ']) {
      const r = go(pan)
      expect(r.won).toBe(false)
      expect(r.expanded).toBeLessThan(3000)
    }
  }, 60000)

  it('çözücü batık teraziyi öne alır: ölümcül çukurun üstündeki tam boy terazi birkaç açılımda çözülür', () => {
    // önceliksiz arama B kefesinin çevresini bütün denge dilimleriyle gezer: aynı harita 1500 açılımda çözülmüyordu (Zürih, Limmat)
    const rows: Record<number, string> = {
      5: ' '.repeat(26) + 'E',
      6: ' '.repeat(22) + '######',
      13: '        âââ  ==  âââ',
      14: '   P',
      22: '######' + '^'.repeat(16) + '######',
      23: '#'.repeat(28),
    }
    const level = { ...LEVELS[0], map: Array.from({ length: 24 }, (_, y) => (rows[y] ?? (y > 14 ? '######' + ' '.repeat(19) + '###' : '')).padEnd(28)), wind: 0 }
    const r = solve(level, { exitOnly: true, budget: 150 })
    expect(r.won).toBe(true)
  }, 60000)
})
