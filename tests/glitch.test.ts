import { expect, it } from 'vitest'
import { soleGap, soleX } from '@/game/heroDraw'
import { ALL_LEVELS } from '@/game/levels'
import { Renderer } from '@/game/render'
import { SOLID, SWIM, World } from '@/game/sim'
import { MOVES, pops, stubDom } from '@/scripts/art/glitch'

/**
 * Karakterin eli, ayağı ve başı bir karede "atmaz" (22 Aralık 2026, kullanıcı: "karakter animasyonları kusursuz olmalı"). Sayı, iki komşu
 * karenin adım farkıdır (boyun yüzdesi, 120 Hz). Baca sekmesinde 67, duvar tırmanışında 54, dönüşte 33 olan sıçramalar burada
 * yakalandı: aynalanan poz bir kare geç çiziliyor, tırmanış pozu birden kesiliyor, süren geçiş eski yanda kalıyordu.
 * Taşıyana biniş (top, kanca, baloncuk) 29 Aralık 2026'da eklendi: gövde ve poz tek karede yeni yerine ışınlanıyordu (66, 92, 101).
 * Dash bilerek serttir (45 ms'de toplanıp fırlar). Aşan kareyi görmek için: `npx tsx scripts/art/glitch.ts --kim=<yolcu> --ne=<hareket>`.
 */
const LIMIT: Record<string, number> = { kalkis: 12, dur: 14, donus: 17, yavas: 10, zipla: 13, yerinde: 15, kisa: 12, baca: 25, duvar: 16, kay: 15, dash: 33, havadash: 33, yukaridash: 33, ray: 15, rayTutun: 15, top: 18, kanca: 22, balon: 18 }

it.each(Object.keys(MOVES))('%s: uzuvlar kareler arasında sıçramaz', (move) => {
  const worst = pops(['lina', 'uktun', 'memo', 'teo'], [move]).sort((a, b) => b.jump - a.jump)[0]
  expect(worst.jump, `${worst.hero} @${worst.frame} ${worst.part}`).toBeLessThan(LIMIT[move])
})

it('basan ayak koşuda yerde kaymaz: tabanın dünyadaki yeri temas boyunca aynı kalır', () => {
  let last: { on: boolean[]; x: number[] } | null = null
  let slip = 0
  pops(['lina'], ['kalkis'], 120, (f, m, a, p) => {
    const u = 0.31 * m.kx
    const f0 = 1 - m.chain.py * 0.86
    const x = [0, 1].map((i) => p.x + m.dx + u * ((m.pose.lean ?? 0) * (1 - m.yaw) + m.chain.py * (i ? -6.5 : 7) + soleX(m.pose, i) * f0))
    const on = [0, 1].map((i) => f > 36 && a.mode === 'run' && soleGap(m.pose, i) < 0.01)
    for (let i = 0; i < 2; i++) if (last?.on[i] && on[i]) slip = Math.max(slip, Math.abs(x[i] - last.x[i]))
    last = { on, x }
  })
  // 120 Hz'de kare başına dünya pikseli; gövde aynı karede 0,83 px ilerler
  expect(slip).toBeLessThan(0.12)
})

it('küçülünce çizim ölçeği, yerçekimi dönünce takla süresinde yerine oturur ve yön korunur', () => {
  const seen: Record<number, { size: number; turn: number; flip: boolean }> = {}
  pops(['uktun'], ['kalkis'], 120, (f, m, _a, p) => {
    if (f === 5) Object.assign(p, { small: true, inv: true })
    const q = m as unknown as { size: number; turn: number; flip: boolean }
    seen[f] = { size: q.size / 32, turn: q.turn, flip: q.flip }
  })
  expect(seen[5]).toEqual({ size: 1, turn: 0, flip: false })
  expect(seen[10].turn).toBeGreaterThan(0.2)
  expect(seen[10].turn).toBeLessThan(Math.PI)
  expect(seen[19].turn).toBeCloseTo(Math.PI, 5)
  // yarım tur + ayna = baş aşağı, aynı yöne bakar
  expect(seen[19].flip).toBe(true)
  expect(seen[22].size).toBeGreaterThan(0.5)
  expect(seen[22].size).toBeLessThan(0.6)
})

it('duvar dibinde dönen yüzücü taşın içine sıçramaz, duvara yüzünce de girmez', () => {
  stubDom()
  const w = new World(ALL_LEVELS[0])
  const r = new Renderer(document.createElement('canvas') as HTMLCanvasElement, 'smooth') as unknown as { world: World; t: number; frameDt: number; heroAnim(p: World['player'], self: boolean): { dx: number; rot: number } }
  r.world = w
  const p = w.player
  const wall = 40
  w.tile = (x: number) => (x >= wall ? SOLID : SWIM) as never
  w.isSolid = (x: number) => x >= wall
  Object.assign(p, { swim: true, grounded: false, x: wall * 16 - p.w, vy: 0 })
  const seen: number[] = []
  for (let i = 0; i < 90; i++) {
    const turned = i >= 60
    Object.assign(p, { facing: turned ? -1 : 1, vx: turned ? -60 : 60 })
    if (turned) p.x -= 1
    r.frameDt = 1 / 60
    r.t += 1 / 60
    seen.push(r.heroAnim(p, true).dx)
    // the drawn axis never enters the stone
    expect(p.x + p.w / 2 + seen[i], `kare ${i}`).toBeLessThanOrEqual(wall * 16)
  }
  expect(seen[59], 'duvara yüzünce gövde geri çekilir').toBeLessThan(-5)
  for (let i = 1; i < seen.length; i++) expect(Math.abs(seen[i] - seen[i - 1]), `kare ${i}`).toBeLessThan(6)
})
