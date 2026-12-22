import { afterEach, describe, expect, it, vi } from 'vitest'
import { ALL_LEVELS } from '../game/levels'
import { World, restore, snapshot } from '../game/sim'
import { emptyInput, type Input } from '../game/types'
import { draftCity } from '../lib/draft'

/**
 * Sabit adım ve tohumlu rastgelelik (CLAUDE.md "Bölüm ölçütleri" 5, akicilik.md): aynı şehir + aynı giriş dizisi
 * her makinede aynı oyunu üretmeli. Çözücü, doğrulama botları, hayalet tekrarı, Ayna Yolu ve sunucudaki hile önleme
 * buna yaslanır; sim içinde tek bir `Math.random()` ya da saat okuması bunların hepsini sessizce yalancı yapar.
 * Her test birkaç farklı defterden, düşmanlı ve boss'lu şehir seçer; giriş dizisi tohumlu üreteçle kurulur.
 */
const DT = 1 / 120
const DESIGNED = ALL_LEVELS.filter((l) => !draftCity(l))
// Defterlerin ilk ve son tasarlanmış şehri: farklı yıllarda yazılmış mekanikler birlikte örneklenir
const SAMPLE = [...new Set([DESIGNED[0], DESIGNED[Math.floor(DESIGNED.length / 2)], DESIGNED[DESIGNED.length - 1]].map((l) => l.id))]

/** mulberry32: testin kendi tohumlu üreteci (oyunun üretecine bağımlı değil). */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Oyuncuya benzeyen giriş: çoğunlukla sağa koşar, ara ara zıplar, Dash atar, durur. */
function inputs(seed: number, steps: number): Input[] {
  const r = rng(seed)
  const out: Input[] = []
  let held: Input = { ...emptyInput(), right: true }
  for (let i = 0; i < steps; i++) {
    if (i % 30 === 0) {
      const x = r()
      held = { ...emptyInput(), right: x < 0.75, left: x >= 0.9, up: r() < 0.2, down: r() < 0.05, jump: r() < 0.5 }
    }
    out.push({ ...held, jumpPressed: held.jump && i % 30 === 0, dashPressed: r() < 0.01 })
  }
  return out
}

/** Karşılaştırılacak durum: oyuncu, düşmanlar, boss, saat ve olay sayısı. Fonksiyon ve döngüsel başvuru taşımaz. */
function state(w: World) {
  const p = w.player
  return {
    clock: w.clock,
    time: w.time,
    player: { x: p.x, y: p.y, vx: p.vx, vy: p.vy, dead: p.dead, grounded: p.grounded },
    enemies: w.enemies.map((e) => [e.x, e.y]),
    boss: w.boss ? [w.boss.x, w.boss.y, w.boss.hp] : null,
    events: w.events.length,
  }
}

function play(id: string, seq: Input[]) {
  const w = new World(ALL_LEVELS.find((l) => l.id === id)!)
  const trace: ReturnType<typeof state>[] = []
  seq.forEach((inp, i) => {
    w.step(DT, inp)
    if (i % 120 === 119) trace.push(state(w))
  })
  return { w, trace }
}

afterEach(() => vi.restoreAllMocks())

describe('sabit adımlı sim belirlenimci', () => {
  it.each(SAMPLE)('%s: aynı giriş dizisi iki kez aynı oyunu üretir', (id) => {
    const seq = inputs(7, 120 * 20)
    expect(play(id, seq).trace).toEqual(play(id, seq).trace)
  })

  it.each(SAMPLE)('%s: sim adımı Math.random ve gerçek saat okumaz', (id) => {
    const seq = inputs(11, 120 * 10)
    vi.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('sim içinde Math.random: tohumlu w.chance / saatten türet')
    })
    vi.spyOn(Date, 'now').mockImplementation(() => {
      throw new Error('sim içinde Date.now: süre w.clock / w.time ile tutulur')
    })
    vi.spyOn(performance, 'now').mockImplementation(() => {
      throw new Error('sim içinde performance.now: süre w.clock / w.time ile tutulur')
    })
    expect(() => play(id, seq)).not.toThrow()
  })

  it.each(SAMPLE)('%s: snapshot → restore sonrası aynı girişle aynı gelecek (düşmansız)', (id) => {
    const seq = inputs(23, 120 * 12)
    const w = new World(ALL_LEVELS.find((l) => l.id === id)!)
    // snapshot düşmanları saklamaz; koşuda kalırlarsa yolcuya çarpıp iki geleceği ayırırlar
    w.enemies.length = 0
    for (const inp of seq.slice(0, 120 * 6)) w.step(DT, inp)
    const s = snapshot(w)
    const rest = seq.slice(120 * 6)
    for (const inp of rest) w.step(DT, inp)
    const first = state(w)
    restore(w, s)
    for (const inp of rest) w.step(DT, inp)
    // Snapshot çözücünün durumudur: düşmanlar, ok tuzakları ve basma plakaları bilerek dışarıda (çözücü onları görmez;
    // verify-enemies kendi `save`inde ekler). Olay listesi de girmez. Geri kalan her şey aynı geleceği vermeli.
    const bare = (x: ReturnType<typeof state>) => ({ ...x, events: 0 })
    expect(bare(state(w))).toEqual(bare(first))
  })
})
