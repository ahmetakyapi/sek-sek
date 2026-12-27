import { describe, expect, it } from 'vitest'
import { BPM, DANCE_IDS, DANCE_LOOP, danceInto, mirrorFront, mixFront, newFront, nextDance, syncBeat } from '../game/dances'
import { dropOf, PELVIS_X } from '../game/bones'
import { newPose } from '../game/heroDraw'
import { newYawCtx } from '../game/yawWarp'
import { danceTheme } from '../game/music'
import { axisDef } from '../game/looks'

const DT = 1 / 120
const flat = (f: ReturnType<typeof newFront>) => [f.hipX, f.hipY, f.roll * 30, f.head * 30, f.bend * 2, f.look * 12, f.twist * 6, f.pelvis * 10, ...f.heel.map((x) => x / 6), ...f.shrug, ...f.arms.flat(), ...f.legs.flat()]

describe('danslar', () => {
  it.each(DANCE_IDS)('%s sıçramadan akar, döngüsü kapanır, basan ayak kaymaz', (id) => {
    const pose = newPose()
    const f = newFront()
    const at = (t: number) => {
      danceInto(pose, f, id, t)
      // tabanın dünyadaki yeri: kalça eklemi (leğen eğik) + bacağın ucu + kalkan topuğun payı
      const feet = [0, 1].map((i) => [f.hipX + f.legs[i][2], f.hipY + f.legs[i][3] - (i ? -1 : 1) * PELVIS_X * Math.sin(f.pelvis) + dropOf(f.heel[i])])
      return { v: flat(f), feet }
    }
    const low = Math.max(...at(0).feet.map((p) => p[1]))
    let prev = at(0)
    for (let t = DT; t <= DANCE_LOOP + DT; t += DT) {
      const now = at(t)
      now.v.forEach((x, k) => expect(Math.abs(x - prev.v[k]), `${id} ${t.toFixed(3)} sn eklem ${k}`).toBeLessThan(4))
      for (const i of [0, 1]) {
        expect(now.feet[i][1], `${id} zemin`).toBeLessThan(low + 0.6)
        // iki karede de yere basan ayak hızla yana gitmez
        if (now.feet[i][1] > low - 0.1 && prev.feet[i][1] > low - 0.1) expect(Math.abs(now.feet[i][0] - prev.feet[i][0]), `${id} ayak kaydı`).toBeLessThan(0.45)
      }
      // dirsek halkaya dönmez: el omuza çok yaklaşmaz
      for (const a of f.arms) expect(Math.hypot(a[2], a[3]), `${id} kol katlandı`).toBeGreaterThan(17)
      prev = now
    }
    const a = at(0).v
    at(DANCE_LOOP).v.forEach((x, k) => expect(x).toBeCloseTo(a[k], 5))
  })

  it('ters: eller ve kalça hep ters yanda', () => {
    const f = newFront()
    for (let t = 0; t < DANCE_LOOP; t += 0.05) {
      danceInto(newPose(), f, 'ters', t)
      const hands = f.arms[0][2] + f.arms[1][2]
      if (Math.abs(f.hipX) > 3) expect(Math.sign(hands)).toBe(-Math.sign(f.hipX))
    }
  })

  it('sola ve sağa bakan baş aynı baştır: noktaların sırası bozulmaz, dış hat yerinde kalır, toka yan değiştirmez', () => {
    const xs: number[] = []
    const pen = { moveTo: (x: number) => xs.push(x) } as unknown as CanvasRenderingContext2D
    const look = (turn: number) => {
      xs.length = 0
      const c = newYawCtx().aim(pen, 0, 0, 16, turn)
      for (let x = -20; x <= 20; x += 0.5) c.moveTo(x, -9)
      return [...xs]
    }
    for (const turn of [-1, -0.4, 0.4, 1]) {
      const at = look(turn)
      at.forEach((x, i) => i && expect(x, `bakış ${turn}`).toBeGreaterThan(at[i - 1]))
      expect(at[0]).toBe(-20)
      expect(at.at(-1)).toBe(20)
      expect(Math.sign(at[40])).toBe(Math.sign(turn))
    }
  })

  it('iki kez aynalanan poz kendisidir', () => {
    const f = newFront()
    danceInto(newPose(), f, 'disko', 1.3)
    expect(mirrorFront(newFront(), mirrorFront(newFront(), f))).toEqual(f)
  })

  it('dans tuşu kendi dansından başlar, her basışta sıradakine geçer, bütün dansları gezip başa döner', () => {
    let now = nextDance(null, 'disko')
    expect(now).toBe('disko')
    const seen = new Set([now])
    for (let i = 1; i < DANCE_IDS.length; i++) seen.add((now = nextDance(now, 'disko')))
    expect(seen.size).toBe(DANCE_IDS.length)
    expect(nextDance(now, 'disko')).toBe('disko')
    expect(axisDef('dn').options.map((o) => o.id).sort()).toEqual([...DANCE_IDS].sort())
  })

  it('danstan dansa geçiş sıçramaz', () => {
    const a = newFront()
    const b = newFront()
    danceInto(newPose(), a, 'dalga', 1)
    let prev = flat(a)
    for (let u = 0; u <= 1; u += DT / 0.3) {
      danceInto(newPose(), b, 'zipzip', 2)
      mixFront(b, a, u)
      const v = flat(b)
      v.forEach((x, k) => expect(Math.abs(x - prev[k])).toBeLessThan(3))
      prev = v
    }
  })

  it('müzik dansın vuruşunda: aynı tempo, döngüler birlikte kapanır; adım şarkıya oturur, saat geri gitmez', () => {
    const s = danceTheme()
    expect(60 / s.step / 4).toBeCloseTo(BPM, 6)
    expect(((s.length - s.loop) * s.step) % DANCE_LOOP).toBeCloseTo(0, 6)
    let t = 0
    for (let song = 3.21; song < 6; song += DT) {
      const next = syncBeat(t + DT, song, DT)
      expect(next).toBeGreaterThan(t)
      t = next
    }
    const beat = 60 / BPM
    const off = (((6 - t) % beat) + beat) % beat
    expect(Math.min(off, beat - off)).toBeLessThan(0.02)
  })
})
