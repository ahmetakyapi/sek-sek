import { describe, expect, it } from 'vitest'
import { BACA_PLANT, FLIP_ROOM, FLIP_T, TRICK_T, bacaAt, chainMoveInto, flipAt, hopAt, mirrorPose, moveStyle, newChainFx, newTrick, trickInto, wantsFlip } from '@/game/heroMoves'
import { CHARACTER_IDS } from '@/game/characters'
import { CABLE_Y, POSES, ROPE_HIGH, ROPE_X, airPoseInto, cablePose, climbPose, dashPoseInto, handPos, soarInto, wingBeatInto, copyPose, footOf, gaitInto, groundBob, heldInto, lerpPoseInto, newPose, strideLength, swimStrokeInto } from '@/game/heroDraw'
import { demoPose, newDemo } from '@/game/stance'
import { LEVELS } from '@/game/levels'
import { World } from '@/game/sim'
import { emptyInput } from '@/game/types'

it('aynı anda tüy ve halka alan yolcuların çırpışları kendi oyuncularına gider', () => {
  const map = ['              ', '              ', '   4      9   ', ' P            ', '##############']
  const jump = { ...emptyInput(), jump: true, jumpPressed: true }
  for (const partner of [true, false]) {
    const world = new World({ ...LEVELS[0], map, wind: 0 })
    world.enableCoop()
    const flyer = partner ? world.partner! : world.player
    const jumper = partner ? world.player : world.partner!
    flyer.x = world.feathers[0].x
    flyer.y = world.feathers[0].y
    jumper.x = world.wings[0].x
    jumper.y = world.wings[0].y
    world.step(1 / 120, emptyInput())
    world.stepPartner(1 / 120, emptyInput())
    world.step(1 / 120, partner ? jump : emptyInput())
    world.stepPartner(1 / 120, partner ? emptyInput() : jump)
    expect(world.events.find((e) => e.type === 'feather')).toMatchObject({ partner })
    expect(world.events.find((e) => e.type === 'wing')).toMatchObject({ partner: !partner })
    expect(world.events.find((e) => e.type === 'wingJump')).toMatchObject({ partner: !partner })
  }
})

/** Yolcuya özgü hareket üslubu (game/heroMoves.ts): yalnız çizim, saate bağlı ve sınırlı. */
describe('elde taşınan eşya', () => {
  it('şemsiyede yakın el, altında iki el başın üstünde; ateşte el önde; her pozda aynı yerde (şemsiye elde durmuyordu)', () => {
    for (const base of [POSES.idle, POSES.fall, POSES.launch, POSES.kick]) {
      const held = (fore: number, near: number, far: number) => {
        const p = copyPose(newPose(), base)
        p.lean = p.twist = p.bob = 0
        heldInto(p, fore, near, far)
        return handPos(p)
      }
      const [, up] = held(0, 1, 0)
      expect(Math.hypot(up.x - 15, up.y + 98)).toBeLessThan(1)
      const [far, near] = held(0, 1, 1)
      expect(Math.abs(far.y - near.y)).toBeLessThan(3)
      expect(far.x + near.x).toBeCloseTo(0, 0)
      const [, fore] = held(1, 0, 0)
      expect(Math.hypot(fore.x - 29, fore.y + 60)).toBeLessThan(1)
    }
  })
})

describe('hareket üslubu', () => {
  it('iki avuç sarkaç dönüşünde telin eğrisini izler, tırmanırken halattan ayrılmaz', () => {
    const cable = newPose()
    const rope = newPose()
    for (const phase of [-1, -0.5, 0, 0.5, 1]) {
      const hands = handPos(climbPose(phase, rope))
      for (const h of hands) expect(h.x).toBeCloseTo(ROPE_X, 5)
      expect(hands[0].y - hands[1].y).toBeCloseTo(-28 * phase, 5)
      if (Math.abs(phase) === 1) expect(Math.min(...hands.map(h => h.y))).toBeCloseTo(ROPE_HIGH, 5)
      for (const rot of [-0.32, 0, 0.32]) {
        for (const slope of [-0.08, 0.08]) {
          const curve = -0.0004
          const pose = cablePose(phase, phase, rot, slope, curve, cable)
          for (const h of handPos(pose)) {
            const x = h.x * Math.cos(rot) - (h.y - CABLE_Y) * Math.sin(rot)
            const y = h.x * Math.sin(rot) + (h.y - CABLE_Y) * Math.cos(rot)
            expect(y).toBeCloseTo(x * (slope + x * curve), 5)
          }
        }
      }
    }
  })

  it('kısa ve uzun adımda taban yere kilitlenir, kol döngü sınırında sıçramaz', () => {
    const p = newPose()
    const rad = Math.PI / 180
    for (const hero of ['lina', 'teo'] as const) {
      const scale = moveStyle(hero).stride
      const x = (phase: number) => {
        gaitInto(p, phase, 1, 'normal', scale)
        const [a, k] = p.legs[1]
        const f = footOf(p, 1) * rad
        const pivot = f < 0 ? -4.5 : 8.6
        return phase * strideLength(1) * scale + 21 * Math.sin(rad * a) + 18.5 * Math.sin(rad * (a - k)) + pivot * (Math.cos(f) - 1) - 3.4 * Math.sin(f)
      }
      expect(x(0.02)).toBeCloseTo(x(0.25), 5)
      for (const style of ['normal', 'sportif', 'ninja', 'tirisa', 'omuz']) {
        const angle = gaitInto(p, 0.99999, 1.6, style, scale).arms[1][1]
        expect(gaitInto(p, 0, 1.6, style, scale).arms[1][1]).toBeCloseTo(angle, 1)
        for (let i = 0; i < 48; i++) {
          gaitInto(p, i / 48, 1.6, style, scale)
          expect(groundBob(p) + (p.bob ?? 0)).toBeLessThan(7)
          expect(p.bob).toBeLessThanOrEqual(1e-6)
        }
      }
    }
  })

  it('dash sonrasında kollar ayrı ayrı toparlanır, kulaç ve iz anahtar pozu değiştirmez', () => {
    const p = copyPose(newPose(), POSES.dash)
    const held = p.reach
    lerpPoseInto(p, p, POSES.rocket, 0.5)
    expect(p.reach?.[0]).toBeCloseTo(1.18)
    expect(p.reach?.[1]).toBeCloseTo(1.06)
    swimStrokeInto(p, 0.7)
    expect(p.reach).toBe(held)
    expect(POSES.dash.reach).toEqual([1, 1.12])
  })

  it('yüksek sıçrama, tepe ve düşüşte dizler toplanıp çözülür, ayak bilekleri hareketi izler', () => {
    const p = newPose()
    const rise = airPoseInto(p, -470, 1, 1).legs[1][1]
    const apex = airPoseInto(p, 0, 1, 1).legs[1][1]
    const fall = airPoseInto(p, 285, 1, 1).legs[1][1]
    expect(apex).toBeGreaterThan(rise)
    expect(apex).toBeGreaterThan(fall)
    expect(footOf(p, 1)).toBeLessThan(0)
    expect(p.palm).toBeCloseTo(1)
    const toe = footOf(airPoseInto(p, -0.001, 1, 1), 0)
    expect(footOf(airPoseInto(p, 0.001, 1, 1), 0)).toBeCloseTo(toe, 5)
    expect(gaitInto(p, 0.3).palm).toBe(0)
  })

  it('kanat çırpışı başta ve sonda pozu korur, güçlenirken açık el omzu izler', () => {
    const p = airPoseInto(newPose(), -80)
    const base = copyPose(newPose(), p)
    const tmp = newPose()
    expect(wingBeatInto(p, tmp, 0)).toEqual(base)
    const lift = wingBeatInto(p, tmp, 0.19).arms[1][0]
    expect(p.palm).toBe(1)
    expect(wingBeatInto(p, tmp, 0.56).arms[1][0]).toBeLessThan(lift)
    expect(wingBeatInto(copyPose(p, base), tmp, 1)).toEqual(base)
    const glide = (phase: number, power: number, still = false) => soarInto(copyPose(p, base), phase, 1, power, 1, still)
    const raised = glide(Math.PI / 2, 0).arms[1][0]
    expect(glide(Math.PI / 2, 1).arms[1][0]).toBeGreaterThan(raised)
    const quiet = copyPose(newPose(), glide(0, 1, true))
    expect(glide(2.5, 1, true)).toEqual(quiet)
    expect(soarInto(copyPose(p, base), 0.5, 0, 1, 1)).toEqual(base)
  })

  it('beş dash yönü aynı tampona yazılır, hamle sonrası iz ve anahtar pozlar sabit kalır', () => {
    const p = newPose()
    const snapshot = JSON.stringify(POSES)
    for (const target of [POSES.dash, POSES.dashUp, POSES.rocket, POSES.dashDown, POSES.stomp]) {
      const knee = dashPoseInto(p, target, 0, 1).legs[1][1]
      expect(dashPoseInto(p, target, 0.42, 0)).toBe(p)
      expect(p.legs[1][1]).toBeLessThan(knee)
      const held = copyPose(newPose(), p)
      dashPoseInto(p, target, 1, 0)
      expect(p.legs[0][1]).toBeGreaterThan(held.legs[0][1])
      expect(held.legs[0][1]).toEqual(target.legs[0][1])
    }
    expect(JSON.stringify(POSES)).toBe(snapshot)
  })

  it('mağaza zıplamasında kalkış ve inişte boy ve dirsek açısı kesintisizdir', () => {
    for (const at of [0.14, 0.76]) {
      const a = demoPose(newDemo(), 'zipla', at * 1.7 - 1e-6)
      const b = demoPose(newDemo(), 'zipla', at * 1.7 + 1e-6)
      expect(a.ky).toBeCloseTo(b.ky, 3)
      expect(a.pose.arms[1][1]).toBeCloseTo(b.pose.arms[1][1], 2)
    }
  })
  it('takla tam bir tur döner, başta ve sonda toplanma yok', () => {
    const r: [number, number] = [0, 0]
    expect(flipAt(0, r)).toEqual([0, 0])
    const end = flipAt(FLIP_T, [0, 0])
    expect(end[0]).toBeCloseTo(Math.PI * 2)
    expect(end[1]).toBeLessThan(0.6)
    let prev = -1
    for (let e = 0; e <= FLIP_T; e += FLIP_T / 20) {
      const [a, k] = flipAt(e, r)
      expect(a).toBeGreaterThanOrEqual(prev)
      expect(k).toBeGreaterThanOrEqual(0)
      expect(k).toBeLessThanOrEqual(1)
      prev = a
    }
  })

  it('iniş sekmesi küçük ve kısa', () => {
    expect(hopAt(0)).toBe(0)
    expect(hopAt(0.5)).toBe(0)
    for (let t = 0; t < 0.5; t += 0.01) expect(Math.abs(hopAt(t))).toBeLessThanOrEqual(2.2)
  })

  it('Lina takla atar ve süzülür, Teo omuz atar, öbürleri düz', () => {
    expect(moveStyle('lina')).toMatchObject({ flip: true, dash: 'glide', hop: true })
    expect(moveStyle('teo').dash).toBe('shoulder')
    expect(moveStyle('teo').flip).toBeFalsy()
    expect(moveStyle('uktun').dash).toBe('wind')
    expect(moveStyle('memo').dash).toBe('ram')
  })

  it('misafir yolcular iz bırakır: Defne baharat, Ayaz yay, Lale boya; takla ve özel dash yok', () => {
    expect(moveStyle('defne').trail).toBe('spice')
    expect(moveStyle('ayaz').trail).toBe('bow')
    expect(moveStyle('lale').trail).toBe('paint')
    for (const k of ['defne', 'ayaz', 'lale'] as const) {
      expect(moveStyle(k).flip).toBeFalsy()
      expect(moveStyle(k).dash).toBeUndefined()
      expect(moveStyle(k).stride).toBeGreaterThan(0.9)
      expect(moveStyle(k).stride).toBeLessThan(1.1)
    }
  })
})

describe('takla kuralı tutarlı', () => {
  it('koşarken tam zıplamada her seferinde, durarak ya da kısa zıplamada hiç', () => {
    expect(wantsFlip(1, 1, 200)).toBe(true)
    expect(wantsFlip(-0.8, 0.95, 200)).toBe(true)
    expect(wantsFlip(0.2, 1, 200)).toBe(false)
    expect(wantsFlip(1, 0.5, 200)).toBe(false)
    expect(wantsFlip(1, 1, FLIP_ROOM - 1)).toBe(false)
  })
})

describe('kapak gösterisi', () => {
  const trick = newTrick()
  it('döngü dışında poz değişmez; Lina havada tam takla atar, Teo öne atılıp döner', () => {
    const base = newPose()
    expect(trickInto('lina', -1, base, newPose(), trick)).toBe(base)
    expect(trickInto('lina', 2, base, newPose(), trick)).toBe(base)
    trickInto('lina', 0.6, base, newPose(), trick)
    expect(trick.dy).toBeGreaterThan(0.3)
    expect(trick.rot).toBeGreaterThan(Math.PI * 0.6)
    trickInto('lina', 0.99, base, newPose(), trick)
    expect(trick.rot).toBeCloseTo(Math.PI * 2, 1)
    trickInto('teo', 0.5, base, newPose(), trick)
    expect(trick.dx).toBeGreaterThan(0.15)
    expect(trick.dy).toBe(0)
    trickInto('teo', 1.1, base, newPose(), trick)
    expect(trick.dx).toBe(0)
    trickInto('ayaz', 0.45, base, newPose(), trick)
    expect(trick.dy).toBeGreaterThan(0.08)
    expect(trick.fx).toBeUndefined()
  })

  it('Uktun, Memo, Defne ve Lale kendi eşyasıyla kendi hamlesini yapar; döngünün sonunda eşya kaybolur', () => {
    const base = newPose()
    const fxs = (['uktun', 'memo', 'defne', 'lale'] as const).map((h) => (trickInto(h, 0.6, base, newPose(), trick), trick.fx))
    expect(fxs).toEqual(['map', 'selfie', 'pan', 'swirl'])
    expect(new Set(fxs).size).toBe(4)
    for (const h of ['lina', 'teo', 'ayaz'] as const) expect((trickInto(h, 0.6, base, newPose(), trick), trick.fx)).toBeUndefined()
    // Uktun: harita tepede açık, ayak yerden kalkar
    trickInto('uktun', 0.7, base, newPose(), trick)
    expect(trick.pk).toBeGreaterThan(0.9)
    expect(trick.dy).toBeGreaterThan(0.1)
    // Memo: flaş yalnız zıplayışın tepesinde, telefon başın üstünde öne kalkık
    let flash = 0
    for (let e = 0; e < TRICK_T; e += 0.01) {
      trickInto('memo', e, base, newPose(), trick)
      if (trick.pk > 0) {
        flash++
        expect(trick.dy).toBeGreaterThan(0.2)
        expect(trick.px).toBeGreaterThan(14)
        expect(trick.py).toBeLessThan(-40)
      }
    }
    expect(flash).toBeGreaterThan(5)
    expect(flash).toBeLessThan(30)
    // Defne yerinde kalır; künefe havada tam bir tur döner ve tavaya geri oturur
    let top = 0
    for (let e = 0; e < TRICK_T; e += 0.01) {
      trickInto('defne', e, base, newPose(), trick)
      expect(trick.dy).toBe(0)
      top = Math.max(top, trick.pk)
    }
    expect(top).toBeGreaterThan(30)
    trickInto('defne', 1.2, base, newPose(), trick)
    expect(trick.pk).toBe(0)
    expect(trick.pa).toBe(0)
    // Lale: fırça kolu arkadan öne-yukarı savrulur, boya yayı inişte söner
    trickInto('lale', 0.3, base, newPose(), trick)
    const early = trick.pa
    trickInto('lale', 1, base, newPose(), trick)
    expect(trick.pa).toBeGreaterThan(early + 90)
    trickInto('lale', TRICK_T - 0.02, base, newPose(), trick)
    expect(trick.pk).toBeLessThan(0.1)
    // her gösteri döngü sınırında eşyasız ve pozu bozmadan biter
    for (const h of ['uktun', 'memo', 'defne', 'lale'] as const) {
      expect(trickInto(h, TRICK_T, base, newPose(), trick)).toBe(base)
      expect(trick.w).toBe(0)
      trickInto(h, TRICK_T - 0.01, base, newPose(), trick)
      expect(trick.w).toBeLessThan(0.05)
    }
  })
})

describe('baca parkuru', () => {
  it('eğilerek başlar, ortada toplanır, karşı duvara önce ayaklar basar; sekişler birbirine eklenir', () => {
    const o: [number, number, number, number] = [0, 0, 0, 0]
    const start = [...bacaAt(0, o)]
    const mid = [...bacaAt(0.4, o)]
    const end = [...bacaAt(1, o)]
    expect(mid[0]).toBeGreaterThan(0.3)
    expect(mid[1]).toBeGreaterThan(0.3)
    expect(end[2]).toBe(1)
    // varış açısı aynalanınca sonraki sekişin başlangıcıdır
    expect(end[0]).toBeCloseTo(-start[0], 9)
    let prev = start
    for (let u = 0.01; u <= 1; u += 0.01) {
      const cur = [...bacaAt(u, o)]
      for (let k = 0; k < 4; k++) expect(Math.abs(cur[k] - prev[k])).toBeLessThan(0.08)
      prev = cur
    }
  })

  it('aynalanan poz ekranda yerinde kalır (iki kez aynalamak pozun kendisidir)', () => {
    const once = mirrorPose(newPose(), BACA_PLANT)
    expect(once.legs[0][0]).toBe(-BACA_PLANT.legs[1][0])
    const twice = mirrorPose(newPose(), once)
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        expect(Math.sin((twice.arms[i][j] * Math.PI) / 180)).toBeCloseTo(Math.sin((BACA_PLANT.arms[i][j] * Math.PI) / 180), 9)
        expect(twice.legs[i][j]).toBe(BACA_PLANT.legs[i][j])
      }
  })
})

describe('hareket kişiliği (19 Aralık 2026)', () => {
  it("takla yalnız Lina'da; her yolcunun zincir hamlesi ve imzası farklı", () => {
    const chains = CHARACTER_IDS.map((id) => moveStyle(id).chain)
    expect(chains.every(Boolean)).toBe(true)
    expect(new Set(chains).size).toBe(CHARACTER_IDS.length)
    for (const id of CHARACTER_IDS) expect(chains[CHARACTER_IDS.indexOf(id)] === 'flip' || !!moveStyle(id).flip).toBe(id === 'lina')
    const sig = CHARACTER_IDS.map((id) => { const m = moveStyle(id); return JSON.stringify([m.stride, m.bob, m.land, m.lean, m.accLean, m.spine, m.brake, m.flow, m.baca, m.cling]) })
    expect(new Set(sig).size).toBe(CHARACTER_IDS.length)
  })

  it('zincir hamlesi uçlarda pozdan başlar, pozla biter; sınırlı ve sayısal', () => {
    const base = copyPose(newPose(), POSES.jump)
    const out = newPose()
    const fx = newChainFx()
    for (const kind of ['swoop', 'ram', 'shoulder', 'turn', 'horon', 'pirouette'] as const) {
      for (const u of [0, 1]) {
        chainMoveInto(kind, u, true, base, out, fx)
        expect(fx.kx, `${kind} ${u}`).toBeCloseTo(1, 5)
        expect(fx.rot, `${kind} ${u}`).toBeCloseTo(0, 5)
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
          expect(out.legs[i][j]).toBeCloseTo(base.legs[i][j], 4)
          expect(out.arms[i][j]).toBeCloseTo(base.arms[i][j], 4)
        }
      }
      let prevRot = 0
      for (let u = 0; u <= 1; u += 0.01) {
        chainMoveInto(kind, u, false, base, out, fx)
        for (const v of [fx.rot, fx.kx, fx.ky, fx.dy, fx.dx, ...out.arms.flat(), ...out.legs.flat()]) expect(Number.isFinite(v)).toBe(true)
        expect(Math.abs(fx.rot), kind).toBeLessThan(0.8)
        expect(fx.kx, `${kind} kağıt gibi incelmez`).toBeGreaterThanOrEqual(0.78)
        expect(fx.yaw).toBeGreaterThanOrEqual(0)
        expect(fx.yaw).toBeLessThanOrEqual(1)
        expect(Math.abs(fx.rot - prevRot), `${kind} sıçramaz`).toBeLessThan(0.12)
        prevRot = fx.rot
      }
    }
  })

  it('zincir hamleleri birbirinden farklı poz verir', () => {
    const base = copyPose(newPose(), POSES.jump)
    const fx = newChainFx()
    const seen = new Set<string>()
    for (const kind of ['swoop', 'ram', 'shoulder', 'turn', 'horon', 'pirouette'] as const) {
      const o = chainMoveInto(kind, 0.5, true, base, newPose(), fx)
      seen.add(JSON.stringify([o.legs, o.arms]))
    }
    expect(seen.size).toBe(6)
  })
})

describe('Mağaza önizleme pozları (Dash, Duvar, Selam)', () => {
  it('Dash oyundaki dash pozuna, Duvar duvar tutunma pozuna girer; Selam yakın kolu kaldırıp sallar', () => {
    const dash = demoPose(newDemo(), 'dash', 0.5)
    expect(dash.moving).toBe(true)
    expect(dash.pose.lean).toBeCloseTo(POSES.dash.lean ?? 0, 1)
    const wall = demoPose(newDemo(), 'duvar', 0.6)
    expect(wall.pose.lean).toBeCloseTo(POSES.wall.lean ?? 0, 1)
    expect(wall.pose.arms[0][0]).toBeCloseTo(POSES.wall.arms[0][0], 0)
    const idle = demoPose(newDemo(), 'dur', 0.6).pose.arms[1][1] ?? 0
    const wave = [0.6, 0.7].map((t) => demoPose(newDemo(), 'selam', t).pose.arms[1][1] ?? 0)
    expect(wave[0]).not.toBeCloseTo(idle, 0)
    expect(wave[0]).not.toBeCloseTo(wave[1], 0)
    // her kip bir öncekinden farklı poz verir (yalnız Dur'a düşmez)
    const keys = (['dur', 'kos', 'dash', 'duvar', 'selam'] as const).map((m) => JSON.stringify(demoPose(newDemo(), m, 0.6).pose.arms))
    expect(new Set(keys).size).toBe(keys.length)
  })
})
