/**
 * Kare hızından bağımsızlık: oyun 60 Hz'de de 240 Hz'de de aynı görünmeli. Bu test oyun döngüsünü
 * (components/Game.tsx: sabit 1/120 sn fizik adımı + adımlar arası ara değerleme) ve kamerayı (game/camera.ts)
 * farklı tazeleme hızlarında birebir koşar; dash sırasında karakterin ekrandaki hareketi titrememeli ve her hızda
 * aynı olmalı. Kasma bir daha gelirse önce burası kırılır.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { chimney, sceneChimney, sceneDown, scenePit, sceneUp } from '../scripts/camera-scenes'
import { CAM, type CamState, approach, bossFrame, camYRange, cutTarget, descentAhead, followTarget, frameShape, hazardAhead, inChimney, kickOffset, kickShift, landingY, layerShift, observe, pixelSnap, poiShift, shakeOffset, startCamera, stepCamera, widen, spring, underPath } from '../game/camera'
import { drops, summary } from '../scripts/camera-drops'
import { DashTrail } from '../game/dashTrail'
import { drawEdgeHints, drawTargetHint, dropHints, edgeHints, targetHint } from '../game/edgeHints'
import { Renderer, backingDpr, opaqueRows, sizeExact, tintCss } from '../game/render'
import { CITY } from '../game/art'
import { CONTEXTS, SCENARIOS, SCREENS, hzGap, measure, recordScript, recordSolver, replay, reversals, settleWindow, type Frame } from '../scripts/camera-trace'
import { ALL_LEVELS, LEVELS } from '../game/levels'
import { MEM_FAKE, MEM_REAL, World } from '../game/sim'
import { BOSS, platePoints } from '../game/boss'
import { T, emptyInput } from '../game/types'

const STEP = 1 / 120
const HZ = [60, 90, 120, 144, 165, 240]

/**
 * Game.tsx'teki döngünün aynısı; her karede karakterin ekrandaki x'ini (dünya pikseli) döndürür.
 * Dash, karşılaştırma bütün hızlarda aynı fizik adımında başlasın diye kare başına değil adım sayısına göre verilir.
 */
function run(hz: number, secs = 1.4, dashStep = 60) {
  const w = new World(LEVELS[0])
  const vw = 427
  const vh = 240
  const cam = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
  let acc = 0
  let t = 0
  let shake = 0
  let steps = 0
  let prev = { x: w.player.x, y: w.player.y }
  const out: { t: number; screen: number; camX: number }[] = []
  const dt = 1 / hz
  while (t < secs) {
    t += dt
    acc += dt
    while (acc >= STEP) {
      prev = { x: w.player.x, y: w.player.y }
      w.step(STEP, { ...emptyInput(), right: true, dashPressed: steps === dashStep })
      steps++
      acc -= STEP
      for (const e of w.events) if (e.type === 'dash') shake = Math.max(shake, 1.5)
      w.events.length = 0
    }
    const a = acc / STEP
    const real = { x: w.player.x, y: w.player.y }
    w.player.x = prev.x + (real.x - prev.x) * a
    w.player.y = prev.y + (real.y - prev.y) * a
    stepCamera(w, cam, dt, vw, vh)
    shake = Math.max(0, shake - dt * 18)
    const [sx] = shakeOffset(t, shake)
    out.push({ t: t - dashStep * STEP, screen: w.player.x - (cam.x + sx), camX: cam.x })
    w.player.x = real.x
    w.player.y = real.y
  }
  return out
}

/** İstanbul'un çözücü yolu iki teste birden yeter: bir kez çözülür */
let istanbul: ReturnType<typeof recordSolver> | undefined
const solvedIstanbul = () => (istanbul ??= recordSolver(LEVELS.find((l) => l.id === 'istanbul')!))

describe('kamera kare hızından bağımsız', () => {
  it('üstel yaklaşım her Hz’de aynı yere varır', () => {
    for (const hz of HZ) {
      let x = 0
      for (let i = 0; i < hz; i++) x = approach(x, 100, 1 / hz, CAM.follow)
      expect(x).toBeCloseTo(100 * (1 - CAM.follow), 6)
    }
  })

  it('dash sırasında karakter ekranda geri tepmez (titreme yok)', () => {
    for (const hz of HZ) {
      const f = run(hz).filter((r) => r.t > -0.05 && r.t < 0.4)
      const v = f.slice(1).map((r, i) => (r.screen - f[i].screen) * hz)
      // ekrandaki hız ardışık iki karede yön değiştirip 5 px/sn'yi aşmamalı
      const flips = v.slice(1).filter((x, i) => Math.sign(x) !== Math.sign(v[i]) && Math.abs(x) > 5 && Math.abs(v[i]) > 5).length
      expect(flips, `${hz} Hz`).toBe(0)
    }
  })

  it('her Hz’de karakter ekranda aynı yoldan geçer (960 Hz referansına ±1,25 px)', () => {
    // sarsıntı dahil: kare başına rastgele titreme, kaçan ara değerleme ya da kareye bağlı kamera bunu bozar
    const ref = run(960)
    const at = (t: number) => {
      let i = 0
      while (i < ref.length - 2 && ref[i + 1].t < t) i++
      const a = ref[i]
      const b = ref[i + 1]
      const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)))
      return a.screen + (b.screen - a.screen) * k
    }
    for (const hz of HZ) {
      let worst = 0
      for (const r of run(hz)) if (r.t > -0.3) worst = Math.max(worst, Math.abs(r.screen - at(r.t)))
      // ölü bölge kalkışı bir fizik adımı kadar (≤ 1,1 px) faz farkı yapabilir; titreme değil (geri tepme ve sarsıntı
      // testleri ayrı). Kare başına rastgelelik ya da kareye bağlı kamera bunu birkaç piksel aşar
      expect(worst, `${hz} Hz`).toBeLessThan(1.25)
    }
  })

  it('zıplarken kamera dikeyde sallanmaz, yüksek yere çıkınca yeni yüksekliği izler', () => {
    const w = new World(LEVELS[0])
    const vw = 427
    const vh = 240
    const cam: { x: number; y: number; feet?: number } = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
    const tick = (inp = {}) => {
      w.step(STEP, { ...emptyInput(), ...inp })
      stepCamera(w, cam, STEP, vw, vh)
    }
    for (let i = 0; i < 240; i++) tick()
    const y0 = cam.y
    let most = 0
    for (let i = 0; i < 120; i++) {
      tick({ jump: true, jumpPressed: i === 0 })
      most = Math.max(most, Math.abs(cam.y - y0))
    }
    expect(most).toBeLessThan(2)
    // yüksek bir taşa çıkınca (ayak hizası 6 karo yukarı) kamera da yukarı kayar
    // (taşın üstünde inilecek kenar yok: kenara yaklaşan yolcuya kadraj aşağıyı gösterir, o ayrı ölçülür)
    const map = Array.from({ length: 24 }, (_, y) => (y >= 20 ? '#' : y === 18 ? ' P'.padEnd(17) : ' '.repeat(17)).padEnd(40, y >= 14 ? '#' : ' '))
    const h = new World({ ...LEVELS[0], map })
    const hc: { x: number; y: number; feet?: number } = { x: 0, y: 0 }
    for (let i = 0; i < 240; i++) {
      h.step(STEP, emptyInput())
      stepCamera(h, hc, STEP, vw, vh)
    }
    const low = hc.y
    h.player.x = 20 * 16
    h.player.y = 14 * 16 - h.player.h
    for (let i = 0; i < 360; i++) {
      h.step(STEP, emptyInput())
      stepCamera(h, hc, STEP, vw, vh)
    }
    expect(h.player.grounded).toBe(true)
    expect(low - hc.y).toBeGreaterThan(50)
  })

  it('düz yolda dash atınca kadraj fırlamaz: yolcu ekranda en çok 20 px öne geçer, kadraj yumuşakça yetişir', () => {
    const map = Array.from({ length: 24 }, (_, y) => (y === 20 ? '#'.repeat(300) : y === 19 ? ' '.repeat(60) + 'P' + ' '.repeat(239) : ' '.repeat(300)))
    for (const hz of [60, 144, 240]) {
      const w = new World({ ...LEVELS[0], map, wind: 0 })
      const cam = { x: w.player.x - 213, y: w.player.y - 120 }
      let acc = 0
      let steps = 0
      const screen: number[] = []
      const speeds: number[] = []
      for (let t = 0; t < 5; t += 1 / hz) {
        acc += 1 / hz
        while (acc >= STEP) {
          w.step(STEP, { ...emptyInput(), right: true, dashPressed: steps === 400 })
          w.events.length = 0
          steps++
          acc -= STEP
        }
        const before = cam.x
        stepCamera(w, cam, 1 / hz, 427, 240)
        if (steps > 390) {
          screen.push(w.player.x - cam.x)
          speeds.push((cam.x - before) * hz)
        }
      }
      // 29 Aralık 2026, kullanıcı: kamera dash'te takip edilemeyecek kadar hızlıydı (tek karede 100 → 297 px/sn)
      expect(Math.max(...screen) - Math.min(...screen), `${hz} Hz`).toBeLessThan(20)
      expect(Math.max(...speeds), `${hz} Hz hız`).toBeLessThan(225)
    }
  })

  it('küçük sarsıntı belli belirsiz, büyük sarsıntı korunur; dash itmesi tek yumuşak tümsek', () => {
    const peak = (amp: number) => Math.max(...Array.from({ length: 400 }, (_, i) => Math.abs(shakeOffset(i / 400, amp)[0])))
    expect(peak(1.5)).toBeLessThan(0.45)
    expect(peak(6)).toBeGreaterThan(2)
    const k = Array.from({ length: 60 }, (_, i) => kickOffset(i / 240))
    const top = k.indexOf(Math.max(...k))
    // tepeye çıkar, sonra hiç geri dönmeden (salınımsız) sıfıra iner
    for (let i = top + 1; i < k.length; i++) expect(k[i]).toBeLessThanOrEqual(k[i - 1])
    expect(kickOffset(CAM.kickTime)).toBe(0)
  })

  it('sarsıntı rastgele değil, zamana bağlı ve yumuşak', () => {
    // 240 Hz'de ardışık iki kare arası sarsıntı farkı küçük kalmalı (her karede rastgele sıçrama yok)
    let prev = shakeOffset(0, 1.5)
    for (let i = 1; i < 60; i++) {
      const cur = shakeOffset(i / 240, 1.5)
      expect(Math.abs(cur[0] - prev[0])).toBeLessThan(0.45)
      prev = cur
    }
  })

  it('çizimde kare başına rastgele titreme ya da olasılık yok', () => {
    const src = readFileSync('game/render.ts', 'utf8') + readFileSync('game/camera.ts', 'utf8')
    // kare başına Math.random() < p, yüksek Hz'de daha sık tetiklenir: this.chance(p) kullan
    expect(src.match(/Math\.random\(\) < 0?\.\d+\)/g) ?? []).toEqual([])
    // kamera ya da taş titremesi Math.random ile yapılmaz: shakeOffset / zamana bağlı sinüs
    expect(src).not.toMatch(/\(Math\.random\(\) - 0\.5\) \* (this\.shake|\(1 \+ k)/)
  })
})

describe('bölüme göre kadraj', () => {
  const flat = (row19: string) => Array.from({ length: 24 }, (_, y) => (y === 20 ? '#'.repeat(80).split('').map((c, x) => (row19[x] === 'O' ? ' ' : c)).join('') : y === 21 ? '#'.repeat(80).split('').map((c, x) => (row19[x] === 'O' ? ' ' : c)).join('') : y === 19 ? row19.replace(/O/g, ' ').padEnd(80) : y > 21 ? '#'.repeat(80) : ' '.repeat(80)))
  it('önündeki çukur ve diken bakış payını büyütür, yakın olan daha çok', () => {
    const none = new World({ ...LEVELS[0], map: flat(' P'.padEnd(80)), wind: 0 })
    expect(hazardAhead(none)).toBe(0)
    const near = new World({ ...LEVELS[0], map: flat(' P   ^^'.padEnd(80)), wind: 0 })
    const far = new World({ ...LEVELS[0], map: flat(' P      ^^'.padEnd(80)), wind: 0 })
    for (const w of [near, far]) for (let i = 0; i < 60; i++) w.step(1 / 120, emptyInput())
    expect(hazardAhead(near)).toBeGreaterThan(hazardAhead(far))
    expect(hazardAhead(far)).toBeGreaterThan(0)
  })
  it('tırmanırken kadraj yukarı açılır, yerde normale döner', () => {
    const map = Array.from({ length: 24 }, (_, y) => (y >= 20 ? '#'.repeat(40) : y === 19 ? ' P'.padEnd(40) : ' '.repeat(40)))
    const w = new World({ ...LEVELS[0], map, wind: 0 })
    for (let i = 0; i < 60; i++) w.step(1 / 120, emptyInput())
    const cam = { x: 0, y: 0 }
    const [, y0] = followTarget(w, 427, 240, cam, 1 / 60)
    w.player.hang = 1
    let y1 = y0
    for (let i = 0; i < 240; i++) y1 = followTarget(w, 427, 240, cam, 1 / 60)[1]
    expect(y0 - y1).toBeGreaterThan(240 * CAM.climbUp * 0.8)
  })
})

describe('düşerken iniş yeri kadrajda', () => {
  // yüksek bir çıkıntıdan derin bir çukura atlayış: karakter düşerken ineceği zemin ekranda görünmeli
  const map = Array.from({ length: 30 }, (_, y) => {
    if (y === 6) return 'P'.padEnd(40, ' ')
    if (y === 7) return '#####'.padEnd(40, ' ')
    if (y >= 27) return '#'.repeat(40)
    return ' '.repeat(40)
  })
  const lvl = { ...LEVELS[0], map, hints: [], npcs: [], finaleAt: undefined }
  it('iniş tahmini düşülecek zemini bulur', () => {
    const w = new World(lvl)
    w.player.x = 5 * 16 + 2
    w.player.grounded = false
    w.player.vy = 50
    w.player.vx = 100
    expect(landingY(w)).toBe(27 * 16)
  })
  it('düşüş boyunca iniş yeri ekranın içinde (her Hz’de)', () => {
    for (const hz of [60, 144, 240]) {
      const w = new World(lvl)
      const vw = 427
      const vh = 240
      const cam = { x: 0, y: 0 }
      let acc = 0
      let worst = -Infinity
      for (let t = 0; t < 3; t += 1 / hz) {
        acc += 1 / hz
        while (acc >= STEP) {
          w.step(STEP, { ...emptyInput(), right: w.player.x < 6 * 16 })
          acc -= STEP
          w.events.length = 0
        }
        stepCamera(w, cam, 1 / hz, vw, vh)
        // karakterle zemin arası ekranın yarısına inince zemin (27. satır) ekranın altında kalmamalı
        if (!w.player.grounded && 27 * 16 - (w.player.y + w.player.h) < vh * 0.5) worst = Math.max(worst, 27 * 16 + 4 - (cam.y + vh))
      }
      expect(worst).toBeLessThan(0)
    }
  })
})

describe('yüzerken kadraj karakterle iner', () => {
  it('derin havuzun dibine dalan karakter ekranın ortasına yakın kalır', () => {
    const map = Array.from({ length: 30 }, (_, y) => {
      if (y === 6) return 'P'.padEnd(40, ' ')
      if (y === 7) return '###'.padEnd(40, ' ')
      if (y >= 8 && y < 26) return '###' + 'W'.repeat(30) + '#######'
      if (y >= 26) return '#'.repeat(40)
      return ' '.repeat(40)
    })
    const w = new World({ ...LEVELS[0], map, hints: [], npcs: [], finaleAt: undefined })
    const vw = 427
    const vh = 240
    const cam = { x: 0, y: 0 }
    // havuza yürü ve batmaya bırak (su altında 6 sn'den az kal: nefes)
    for (let t = 0; t < 4.5; t += STEP) {
      w.step(STEP, { ...emptyInput(), right: w.player.x < 6 * 16 })
      w.events.length = 0
      stepCamera(w, cam, STEP, vw, vh)
    }
    expect(w.player.swim).toBe(true)
    const rel = (w.player.y + w.player.h / 2 - cam.y) / vh
    expect(rel).toBeGreaterThan(0.3)
    expect(rel).toBeLessThan(0.7)
  })

  it('dikey yay: her Hz’de aynı yere varır, hızı sıçramaz, hedefi aşmaz', () => {
    const run = (hz: number) => {
      let x = 0
      let v = 0
      let peakJump = 0
      let prevV = 0
      let max = 0
      for (let t = 0; t < 1; t += 1 / hz) {
        ;[x, v] = spring(x, v, 100, 1 / hz, CAM.followY)
        peakJump = Math.max(peakJump, Math.abs(v - prevV) * (hz / 60))
        prevV = v
        max = Math.max(max, x)
      }
      return { x, peakJump, max }
    }
    const ref = run(960)
    for (const hz of [60, 120, 144, 240]) {
      const r = run(hz)
      expect(Math.abs(r.x - ref.x), `${hz} Hz`).toBeLessThan(0.5)
      // kritik sönüm: 100 px'lik basamakta bile hedef aşılmaz
      expect(r.max).toBeLessThanOrEqual(100.0001)
    }
    // birinci dereceden yaklaşım ilk karede hızı ~sıçratır; yayda ilk kare hızı küçük
    const [, v1] = spring(0, 0, 100, 1 / 60, CAM.followY)
    const firstOrder = (100 * (1 - Math.pow(CAM.followY, 1 / 60))) * 60
    expect(v1).toBeLessThan(firstOrder * 0.35)
  })
})


/**
 * 18 Aralık 2026 kamera turu: en-boy oranına göre kadraj, dönüşte yay, bacada yükseliş, düşüşte ineceği yer, bulmaca kadrajı.
 * Ölçüm betiği: scratchpad/kamera/measure.mts (sanal saat, 60/120/144 Hz). Bu testler o ölçümün kalıcı eşikleridir.
 */
const tall = (cols: number, f: (x: number, y: number) => string) => Array.from({ length: 80 }, (_, y) => Array.from({ length: cols }, (_, x) => f(x, y)).join(''))
const lv = (map: string[]) => ({ ...LEVELS[0], map, hints: [], npcs: [], finaleAt: undefined, wind: 0 }) as typeof LEVELS[0]
const VIEWS: Record<string, [number, number]> = { landscape: [336, 208], wide: [458, 208], portrait: [208, 336] }

/** Oyun döngüsü: girdi (adım sayısı → girdi), her karede kamera; kare başına geri çağrı */
function drive(level: typeof LEVELS[0], hz: number, secs: number, [vw, vh]: [number, number], input: (step: number, w: World) => Partial<ReturnType<typeof emptyInput>>, each: (w: World, cam: { x: number; y: number; lead?: number }, t: number) => void) {
  const w = new World(level)
  const cam: { x: number; y: number; lead?: number } = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
  let acc = 0
  let steps = 0
  for (let t = 0; t < secs; t += 1 / hz) {
    acc += 1 / hz
    while (acc >= STEP) {
      // Renderer.capture: kameranın yola bağlı durumu her fizik adımında
      observe(w, cam, vw)
      w.step(STEP, { ...emptyInput(), ...input(steps, w) })
      w.events.length = 0
      steps++
      acc -= STEP
    }
    stepCamera(w, cam, 1 / hz, vw, vh)
    each(w, cam, t)
  }
}

describe('kadraj en-boy oranına uyar', () => {
  const flat = lv(tall(300, (x, y) => (y >= 70 ? '#' : y === 69 && x === 2 ? 'P' : ' ')))
  it('dikey ekranda bakış payı oransal büyür, karakter biraz yukarıda durur; yatayda eskisi gibi', () => {
    expect(frameShape(208, 336).leadFrac).toBeGreaterThan(frameShape(336, 208).leadFrac * 1.8)
    expect(frameShape(208, 336).anchor).toBeLessThan(frameShape(336, 208).anchor)
    expect(frameShape(458, 208).leadFrac).toBeGreaterThan(frameShape(336, 208).leadFrac)
    expect(frameShape(336, 208).anchor).toBeCloseTo(0.735, 2)
  })
  it('koşarken ileriyi görür: dikey ekranda ekran genişliğinin en az %9 kadar önde, her Hz’de aynı', () => {
    for (const [name, [vw, vh]] of Object.entries(VIEWS)) {
      const ahead: number[] = []
      for (const hz of [60, 144]) {
        let last = 0
        drive(flat, hz, 6, [vw, vh], () => ({ right: true }), (w, cam) => (last = cam.x + vw / 2 - (w.player.x + w.player.w / 2)))
        ahead.push(last)
        expect(last, `${name} ${hz} Hz`).toBeGreaterThan(vw * (name === 'portrait' ? 0.09 : 0.025))
      }
      expect(Math.abs(ahead[0] - ahead[1]), name).toBeLessThan(1.5)
    }
  })
  it('azaltılmış harekette bakış payı yarıya iner', () => {
    const w = new World(flat)
    for (let i = 0; i < 120; i++) w.step(STEP, { ...emptyInput(), right: true })
    const a = { x: 0, y: 0 }
    const b = { x: 0, y: 0 }
    for (let i = 0; i < 300; i++) {
      followTarget(w, 208, 336, a, 1 / 60, false)
      followTarget(w, 208, 336, b, 1 / 60, true)
    }
    expect(Math.abs((b as { lead?: number }).lead ?? 0)).toBeLessThan(Math.abs((a as { lead?: number }).lead ?? 0) * 0.6)
  })
})

describe('dönüşte bakış payı yayla kayar', () => {
  const flat = lv(tall(300, (x, y) => (y >= 70 ? '#' : y === 69 && x === 120 ? 'P' : ' ')))
  it('tersine dönünce bakış payı 0,8 sn içinde yerine oturur, aşmaz, her Hz’de aynı', () => {
    const at80: number[] = []
    for (const hz of [60, 144]) {
      const leads: { t: number; lead: number }[] = []
      drive(flat, hz, 6, VIEWS.landscape, (s) => (s < 360 ? { right: true } : { left: true }), (_w, cam, t) => leads.push({ t, lead: cam.lead ?? 0 }))
      const l0 = leads.find((f) => f.t >= 2.95)!.lead
      const l1 = leads[leads.length - 1].lead
      expect(l1).toBeLessThan(l0 - 20)
      const hit = leads.find((f) => f.t > 3.0 && (f.lead - l0) / (l1 - l0) > 0.8)!
      at80.push(hit.t - 3)
      expect(hit.t - 3, `${hz} Hz`).toBeLessThan(0.8)
      // aşma yok: bakış payı hedefin ötesine geçmez
      expect(Math.min(...leads.filter((f) => f.t > 3).map((f) => f.lead)), `${hz} Hz`).toBeGreaterThan(l1 - 1)
    }
    expect(Math.abs(at80[0] - at80[1])).toBeLessThan(0.1)
  })
  it('eşikte titreyen yön (0,05 sn’lik ters bakış) bakış payını savurmaz', () => {
    const w = new World(flat)
    for (let i = 0; i < 120; i++) w.step(STEP, { ...emptyInput(), right: true })
    const cam = { x: 0, y: 0 }
    for (let i = 0; i < 300; i++) followTarget(w, 336, 208, cam, 1 / 60)
    const before = (cam as { lead?: number }).lead!
    let worst = 0
    w.player.facing = -1
    for (let i = 0; i < 3; i++) {
      followTarget(w, 336, 208, cam, 1 / 60)
      worst = Math.max(worst, Math.abs((cam as { lead?: number }).lead! - before))
    }
    w.player.facing = 1
    for (let i = 0; i < 30; i++) {
      followTarget(w, 336, 208, cam, 1 / 60)
      worst = Math.max(worst, Math.abs((cam as { lead?: number }).lead! - before))
    }
    expect(worst).toBeLessThan(1)
  })
})

describe('dikey: küçük sıçramada sallanmaz, baca ve düşüşte karakteri izler', () => {
  it('düz yolda sıçrarken kadraj en çok 5 px oynar (eskiden 6–8)', () => {
    const flat = lv(tall(300, (x, y) => (y >= 70 ? '#' : y === 69 && x === 2 ? 'P' : ' ')))
    for (const hz of [60, 144]) {
      for (const view of [VIEWS.landscape, VIEWS.portrait]) {
        let lo = Infinity
        let hi = -Infinity
        drive(flat, hz, 8, view, (s) => ({ right: true, jumpPressed: s % 90 === 30, jump: s % 90 >= 30 && s % 90 < 50 }), (_w, cam, t) => {
          if (t > 1) {
            lo = Math.min(lo, cam.y)
            hi = Math.max(hi, cam.y)
          }
        })
        expect(hi - lo, `${hz} Hz ${view}`).toBeLessThan(5.5)
      }
    }
  })
  const shaft = lv(tall(60, (x, y) => (y >= 77 ? '#' : (x === 10 || x === 14) && y < 77 ? '#' : y === 76 && x === 12 ? 'P' : ' ')))
  it('bacada yükselen karakter ekranın tepesine yapışmaz (üstte en az %13, her Hz’de)', () => {
    for (const hz of [60, 144]) {
      for (const view of [VIEWS.landscape, VIEWS.portrait]) {
        let minRel = Infinity
        let climbed = 0
        drive(shaft, hz, 6, view, (s) => ({ left: s % 100 < 50, right: s % 100 >= 50, jumpPressed: s % 30 === 0, jump: s % 30 < 15 }), (w, cam, t) => {
          climbed = Math.max(climbed, 76 * 16 - w.player.y)
          if (t > 1) minRel = Math.min(minRel, (w.player.y + w.player.h / 2 - cam.y) / view[1])
        })
        expect(climbed).toBeGreaterThan(500)
        expect(minRel, `${hz} Hz ${view}`).toBeGreaterThan(0.13)
      }
    }
    const w = new World(shaft)
    expect(inChimney(w)).toBe(true)
  })
  const drop = lv(tall(200, (x, y) => (y >= 70 ? '#' : y === 45 && x === 2 ? 'P' : y >= 46 && x < 6 ? '#' : ' ')))
  // Değişti (21 Aralık 2026, kullanıcı: "yerin o kadar altını göstermeye gerek yok"): altta görünen pay iniş yerinde biter.
  // Düşüşte karakterin altında ekranın %45'i görünür ya da (iniş yaklaşınca) iniş yeri ve altındaki en az 2 karo;
  // kadraj iniş yerinin altındaki dolguya inmez (en çok yürüyüş çizgisindeki kadar dolgu)
  it('uzun düşüşte karakterin altında ekranın en az %45 görünür (eskiden %27), iniş yerinin altına inilmez', () => {
    for (const hz of [60, 144]) {
      for (const view of [VIEWS.landscape, VIEWS.portrait]) {
        let worst = Infinity
        let fill = 0
        let fast = 0
        let last = Infinity
        drive(drop, hz, 5, view, (_s, w) => ({ right: w.player.x < 6 * 16 + 4 }), (w, cam) => {
          // kadraj düşen yolcudan çok hızlı kaymaz (29 Aralık 2026, kullanıcı; eskiden 603 px/sn)
          fast = Math.max(fast, (cam.y - last) * hz)
          last = cam.y
          // kadraj yolcunun altını düşüşün ilk 11 karosunda açar (daha çabuk açılınca göz takip edemiyordu)
          if (w.player.grounded || w.player.y + w.player.h < (46 + 11) * 16) return
          const below = cam.y + view[1] - (w.player.y + w.player.h)
          const toLand = 70 * 16 - (w.player.y + w.player.h)
          worst = Math.min(worst, below / Math.min(view[1] * 0.45, toLand + 2 * 16))
          fill = Math.max(fill, cam.y + view[1] - 70 * 16)
        })
        expect(worst, `${hz} Hz ${view}`).toBeGreaterThan(1)
        expect(fast, `${hz} Hz ${view} hız`).toBeLessThan(CAM.chaseV + 1)
        // dinlenme kadrajındaki dolgu: ekranın (1 - çizgi) kadarı
        expect(fill / view[1], `${hz} Hz ${view} dolgu`).toBeLessThan(1 - frameShape(view[0], view[1]).anchor + 0.05)
      }
    }
  })
})

describe('kesme ve bulmaca kadrajı', () => {
  const flat = lv(tall(300, (x, y) => (y >= 70 ? '#' : y === 69 && x === 150 ? 'P' : ' ')))
  it('uzak yeniden doğuşta kadraj kesilir, yakında yayla kayar', () => {
    const w = new World(flat)
    expect(cutTarget(w, { x: w.player.x - 168, y: w.player.y - 110 }, 336, 208)).toBeNull()
    const far = cutTarget(w, { x: 0, y: 0 }, 336, 208)
    expect(far).not.toBeNull()
    // portal eşiği daha dar
    expect(cutTarget(w, { x: w.player.x - 168 - 150, y: w.player.y - 110 }, 336, 208, 0.35)).not.toBeNull()
    expect(cutTarget(w, { x: w.player.x - 168 - 150, y: w.player.y - 110 }, 336, 208, 0.6)).toBeNull()
  })
  it('yanmamış ışın alıcısı yakındayken kadraja girer, uzaktayken kadraj oynamaz', () => {
    // alıcı (Ü) 4 karo ötede ama dar ekranın dışında; aradaki duvar ışını keser
    const map = tall(80, (x, y) => (y >= 70 ? '#' : y === 69 && x === 20 ? 'P' : y === 69 && x === 28 ? 'Ü' : y === 69 && x === 5 ? 'Ş' : y === 69 && x === 12 ? '#' : ' '))
    const w = new World(lv(map))
    for (let i = 0; i < 30; i++) w.step(STEP, emptyInput())
    expect(w.hasBeam).toBe(true)
    expect(w.lit[0]).toBe(false)
    const [tx, ty] = [w.player.x - 80 + 8, w.player.y - 100]
    const [dx] = poiShift(w, tx, ty, 160, 208)
    expect(dx).toBeGreaterThan(8)
    // karakter ekranın kenar bandına itilmez
    expect(w.player.x - (tx + dx)).toBeGreaterThan(160 * 0.18)
    w.player.x = 5 * 16
    expect(poiShift(w, tx, ty, 160, 208)).toEqual([0, 0])
  })
  it('spor sınavında vurulacak hedef kadraja çekilir; sığmıyorsa kenarda gösterilir (Los Angeles, tavandaki pota)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'losangeles')!)
    const q = w.spor!.sinavlar.find((s) => s.hedefler.some((h) => h.my < 3 * T))!
    const roof = q.hedefler.find((h) => h.my < 3 * T)!
    for (const h of q.hedefler) h.hit = h !== roof
    let ty = Math.floor(roof.my / T)
    while (!w.isSolid(Math.floor(roof.mx / T) - 4, ty)) ty++
    Object.assign(w.player, { x: roof.mx - 4 * T, y: ty * T - w.player.h })
    for (let i = 0; i < 30; i++) w.step(STEP, emptyInput())
    const [x, y] = startCamera(w, 427, 241)
    const [dx, dy] = poiShift(w, x, y, 427, 241)
    expect(targetHint(w, x + dx, y + dy, 427, 241)).toBeNull()
    expect(targetHint(w, x, y + 60, 427, 180)).not.toBeNull()
    roof.hit = true
    expect(poiShift(w, x, y, 427, 241)).toEqual([0, 0])
  })
})

describe('kısa ve geniş ekranda yürüyüş çizgisi aşağıda (telefon yatay)', () => {
  const feetFrac = (vw: number, vh: number) => {
    const w = new World(LEVELS[0])
    const cam = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
    for (let i = 0; i < 360; i++) {
      w.step(STEP, emptyInput())
      if (i % 2) stepCamera(w, cam, 1 / 60, vw, vh)
    }
    return (w.player.y + w.player.h - cam.y) / vh
  }
  it('telefon yatayda (~2,2:1) yürüyüş çizgisi masaüstüyle aynı (%74–80); dikey eskisi gibi', () => {
    // 20 Aralık 2026, kullanıcı: "kamera daha tutarlı olmalı … hem mobil hem masaüstü" (telefondaki %80-86'lık çizgi üstte boş
    // gök bırakıp alttaki yolu kesiyordu)
    expect(feetFrac(450, 208)).toBeGreaterThan(0.74)
    expect(feetFrac(450, 208)).toBeLessThan(0.8)
    // desktop 16:9 and normal landscape (19 Dec 2026: the old ~70% line left too much floor): walk line at 74-80%,
    // so the floor strip is about a quarter of the screen or less; phones in landscape stay lower still
    for (const v of [[385, 217], [336, 208]]) {
      expect(feetFrac(v[0], v[1])).toBeGreaterThan(0.74)
      expect(feetFrac(v[0], v[1])).toBeLessThan(0.8)
    }
    expect(Math.abs(feetFrac(450, 208) - feetFrac(385, 217))).toBeLessThan(0.02)
    expect(feetFrac(208, 336)).toBeLessThan(0.52)
    expect(frameShape(385, 217).anchor).toBeCloseTo(frameShape(336, 208).anchor, 2)
  })
  it('çizgi aşağıdayken de düşüşte karakterin altında ekranın en az %40ı (iniş yaklaşınca iniş yeri ve altındaki 2,5 karo) görünür', () => {
    const drop = lv(tall(200, (x, y) => (y >= 70 ? '#' : y === 45 && x === 2 ? 'P' : y >= 46 && x < 6 ? '#' : ' ')))
    for (const hz of [60, 144]) {
      let worst = Infinity
      drive(drop, hz, 5, [450, 208], (_s, w) => ({ right: w.player.x < 6 * 16 + 4 }), (w, cam) => {
        // düşüşün ilk 11 karosunda kadraj yolcunun altını açar (yukarıdaki uzun düşüş testi)
        if (w.player.grounded || w.player.y + w.player.h < (46 + 11) * 16) return
        const toLand = 70 * 16 - (w.player.y + w.player.h)
        worst = Math.min(worst, (cam.y + 208 - (w.player.y + w.player.h)) / Math.min(208 * 0.4, toLand + 2.5 * 16))
      })
      expect(worst, `${hz} Hz`).toBeGreaterThan(1)
    }
  })
})

describe('alttaki yol kadrajda (20 Aralık 2026, kullanıcı: "aşağıda bir şey varken … alt tarafı göstermemesi saçma")', () => {
  /** 120 sütun: karakter bir sekinin üstünde; sekinin altında (örtülü) 3 karoluk bir geçit ve geçitte bir hatıra */
  const ledge = (pickup: boolean) => {
    const rows = Array.from({ length: 40 }, () => ' '.repeat(120).split(''))
    for (let x = 0; x < 120; x++) for (let y = 26; y < 40; y++) rows[y][x] = '#'
    for (let x = 0; x < 120; x++) rows[22][x] = '#'
    for (let x = 0; x < 120; x++) for (let y = 23; y < 26; y++) rows[y][x] = x < 8 || x > 112 ? '#' : ' '
    rows[21][10] = 'P'
    if (pickup) rows[25][16] = 'C'
    return rows.map((r) => r.join(''))
  }
  const settle = (map: string[], vw: number, vh: number) => {
    const w = new World(lv(map))
    const cam: CamState = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
    for (let i = 0; i < 720; i++) {
      w.step(STEP, emptyInput())
      observe(w, cam, vw)
      if (i % 2) stepCamera(w, cam, 1 / 60, vw, vh)
    }
    return { w, cam, feet: (w.player.y + w.player.h - cam.y) / vh, under: underPath(w, w.player.y + w.player.h, vw) }
  }
  it('bastığı zeminin altındaki geçit ölçülür; dolu zeminde 0', () => {
    expect(settle(ledge(false), 450, 208).under).toBe(4 * 16)
    const solid = ledge(false).map((r, y) => (y >= 22 ? '#'.repeat(120) : r))
    expect(settle(solid, 450, 208).under).toBe(0)
  })
  it('yatay telefonda ve masaüstünde altta geçit varken yürüyüş çizgisi yukarı çıkar, geçidin dibi ekranda kalır', () => {
    for (const [vw, vh] of [[450, 208], [385, 217]]) {
      const s = settle(ledge(true), vw, vh)
      const floor = (26 * 16 - s.cam.y) / vh
      expect(s.feet, `${vw}x${vh}`).toBeLessThan(0.7)
      expect(floor, `${vw}x${vh}`).toBeLessThan(0.97)
      expect(s.feet, `${vw}x${vh}`).toBeGreaterThan(CAM.underMin - 0.02)
    }
  })
  it('dokunmatikte yoldaki bulmaca taşı düğmelerin üstünde kalır; fareyle ve taşsız yolda çizgi aynı', () => {
    const line = (stone: boolean, pads: boolean) => {
      const rows = ledge(false).map((r, y) => (y >= 22 ? '#'.repeat(120) : r))
      const w = new World(lv(rows))
      const row = Math.round((settle(rows, 450, 208).w.player.y + w.player.h) / 16)
      const tx = Math.floor(w.player.x / 16) + 6
      if (stone) w.level.map.splice(row, 1, w.level.map[row].slice(0, tx) + 'œœ' + w.level.map[row].slice(tx + 2))
      const cam: CamState = { x: w.player.x - 225, y: w.player.y - 104, pads }
      for (let i = 0; i < 720; i++) {
        w.step(STEP, emptyInput())
        observe(w, cam, 450)
        if (i % 2) stepCamera(w, cam, 1 / 60, 450, 208)
      }
      return (w.player.y + w.player.h - cam.y) / 208
    }
    // taşın alt kenarı DASH düğmesinin üst kenarının (ekranın ~%76'sı) üstünde
    expect(line(true, true) + 16 / 208).toBeLessThan(0.76)
    expect(line(true, false)).toBeCloseTo(line(false, false), 2)
    expect(line(false, true)).toBeCloseTo(line(false, false), 2)
  })
  it('dokunmatikte devriye gezen düşman duran yolcunun kadrajını sallamaz', () => {
    const rows = ledge(false).map((r, y) => (y >= 22 ? '#'.repeat(120) : r))
    const floor = Math.round((settle(rows, 468, 216).w.player.y + 14) / 16)
    const from = Math.floor(new World(lv(rows)).player.x / 16)
    // düşman kadrajın kenarında, 24 karoluk yolda gider gelir
    rows[floor - 1] = [...rows[floor - 1]].map((ch, x) => (x === from + 34 ? '#' : x === from + 20 ? 'e' : ch)).join('')
    const w = new World(lv(rows))
    const cam: CamState = { x: w.player.x - 235, y: w.player.y - 104, pads: true }
    let turns = 0
    let last = NaN
    let dir = 0
    let near = 0
    for (let i = 0; i < 120 * 40; i++) {
      w.player.inv = false
      const e = w.enemies[0]
      if (e.x < w.player.x + 48) e.vx = Math.abs(e.vx)
      w.step(STEP, emptyInput())
      observe(w, cam, 468)
      if (i % 2) stepCamera(w, cam, 1 / 60, 468, 216)
      if (cam.padNear) near++
      if (i < 240) last = cam.y
      else if (Math.abs(cam.y - last) > 4) {
        const s = Math.sign(cam.y - last)
        if (s !== dir) turns++
        dir = s
        last = cam.y
      }
    }
    expect(w.player.dead).toBe(false)
    expect(near).toBeGreaterThan(0)
    expect(turns).toBeLessThanOrEqual(1)
  })
  it('dikey ekranda çizgi aşağı inmez', () => {
    const s = settle(ledge(true), 208, 336)
    expect(s.feet).toBeLessThan(0.5)
  })
  /** 120 sütun: karakter yüksek bir sekide (zemin 22. satır), hemen yanında üstü açık bir çukur, dibinde (27. satır) diken */
  const pit = () => {
    const rows = Array.from({ length: 40 }, () => ' '.repeat(120).split(''))
    for (let x = 0; x < 120; x++) for (let y = 28; y < 40; y++) rows[y][x] = '#'
    for (let x = 0; x < 20; x++) for (let y = 22; y < 28; y++) rows[y][x] = '#'
    for (let x = 20; x < 120; x++) rows[27][x] = '^'
    rows[21][12] = 'P'
    return rows.map((r) => r.join(''))
  }
  it('aşağıdaki diken üstü açık da olsa kadrajda (21 Aralık 2026, kullanıcı: "engeller daha gözükmeli")', () => {
    for (const [vw, vh] of [[450, 208], [385, 217]]) {
      const s = settle(pit(), vw, vh)
      expect(s.under, `${vw}x${vh}`).toBe(5 * 16)
      // dikenin tepesi ekranın içinde (eskiden çizgi %73,5'te, diken ekranın altında)
      expect((27 * 16 - s.cam.y) / vh, `${vw}x${vh}`).toBeLessThan(0.92)
    }
    // dikensiz aynı çukur (dibi düz zemin) kadrajı oynatmaz
    const plain = pit().map((r) => r.replace(/\^/g, ' '))
    expect(settle(plain, 450, 208).under).toBe(0)
  })
})

/**
 * 19 Aralık 2026 kamera turu ("kamera göz yoruyor"): ölçüm aracı `scripts/camera-trace.ts` çözücünün gerçek bölüm yolunu oyun
 * döngüsüyle 30/60/120 Hz'de oynatır. Önce/sonra: dikey salınım masaüstünde dakikada 41 → 23, kare başına dikey hız sıçraması
 * (bölüm dibine çarpma) 160-170 → ~30 px/sn, 960 Hz'e fark 30 Hz'de 35-130 → ≤10 px, duruşta geri tepme 5-11 → 0 px, düz yolda
 * zıplarken kadraj 3-9 → 0 px, boss dövüşünde karakter kenar bandında karelerin %25'i → %8. Eşikler bu ölçümün kalıcı hâlidir.
 */
describe('kamera izi: sakin ve her Hz’de aynı kadraj', () => {
  const flat = lv(tall(300, (x, y) => (y >= 70 ? '#' : y === 69 && x === 20 ? 'P' : ' ')))
  const DESK: [number, number] = [341, 214]
  const PHONE: [number, number] = [221, 476]

  it('düz yolda koşup zıplarken kadraj dikeyde kımıldamaz (eskiden 3-9 px)', () => {
    for (const view of [DESK, PHONE, VIEWS.landscape]) for (const hz of [60, 144]) {
      let lo = Infinity
      let hi = -Infinity
      drive(flat, hz, 8, view, (s) => ({ right: true, jumpPressed: s % 90 === 30, jump: s % 90 >= 30 && s % 90 < 50 }), (_w, cam, t) => {
        if (t > 1) {
          lo = Math.min(lo, cam.y)
          hi = Math.max(hi, cam.y)
        }
      })
      expect(hi - lo, `${hz} Hz ${view}`).toBeLessThan(0.5)
    }
  })

  it('koşup durunca kadraj geri tepmez, yarım saniyede oturur (eskiden 5-11 px geri)', () => {
    for (const view of [DESK, PHONE]) for (const hz of [60, 144]) {
      const xs: { t: number; x: number }[] = []
      drive(flat, hz, 5, view, (s) => ({ right: s < 240 }), (_w, cam, t) => xs.push({ t, x: cam.x }))
      const after = xs.filter((f) => f.t > 2)
      const end = after[after.length - 1].x
      expect(Math.max(...after.map((f) => f.x)) - end, `${hz} Hz ${view}`).toBeLessThan(0.5)
      // duruştan (2 sn) sonra 0,6 sn içinde son yerine yarım piksel yakın
      expect(Math.abs(after.find((f) => f.t > 2.6)!.x - end), `${hz} Hz ${view}`).toBeLessThan(0.5)
    }
  })

  it('bölüm dibine düşerken kadraj sınıra yavaşlayarak oturur, tek karede durmaz', () => {
    // yüksek çıkıntıdan bölümün dibine atlayış: kamera alt sınıra dayanır
    const drop = lv(Array.from({ length: 24 }, (_, y) => (y === 6 ? 'P'.padEnd(60) : y === 7 ? '#####'.padEnd(60) : y >= 22 ? '#'.repeat(60) : ' '.repeat(60))))
    for (const hz of [60, 120, 240]) {
      let prevV = 0
      let prevY: number | undefined
      let seen = 0
      let worst = 0
      drive(drop, hz, 3, DESK, (_s, w) => ({ right: w.player.x < 6 * 16 }), (w, cam) => {
        // yalnız alt sınıra yaklaşırken (son 40 px): çıkıntıdan ayrılış kovalamanın başlangıcıdır, sınıra çarpma değil
        const [, hi] = camYRange(w.rows * 16, DESK[0], DESK[1])
        if (prevY !== undefined) {
          const v = (cam.y - prevY) * hz
          if (hi - cam.y < 40) { worst = Math.max(worst, Math.abs(v - prevV)); seen++ }
          prevV = v
        }
        prevY = cam.y
      })
      // kare başına hız değişimi (px/sn): eskiden sınıra 170-230 px/sn ile çarpıp tek karede duruyordu
      expect(seen, `${hz} Hz sınıra yaklaştı`).toBeGreaterThan(hz / 10)
      expect(worst, `${hz} Hz`).toBeLessThan(60)
    }
  })

  it('tek adımlık yere değiş her Hz’de görülür: kadraj 30 Hz’de de aynı yükseklikten kurulur', () => {
    // basamaklı yol: karakter sağa koşup zıplar, her basamağa bir an değip yeniden zıplar
    const steps = lv(tall(120, (x, y) => (y >= 70 - Math.floor(Math.max(0, x - 20) / 6) && x >= 20 ? '#' : y >= 70 ? '#' : y === 69 && x === 4 ? 'P' : ' ')))
    const path = (hz: number) => {
      const out: { t: number; y: number }[] = []
      drive(steps, hz, 4, DESK, () => ({ right: true, jump: true, jumpPressed: true }), (_w, cam, t) => out.push({ t, y: cam.y }))
      return out
    }
    const ref = path(960)
    for (const hz of [30, 60]) {
      let worst = 0
      for (const f of path(hz)) {
        const r = ref.find((q) => q.t >= f.t - 1e-9) ?? ref[ref.length - 1]
        worst = Math.max(worst, Math.abs(f.y - r.y))
      }
      // 30 Hz'de alçak yürüyüş çizgisiyle ~5,3 px (eski kadrajla ~3)
      expect(worst, `${hz} Hz`).toBeLessThan(hz === 30 ? 6 : 4)
    }
  })

  it('boss dövüşünde karakter kadrajın kenar payında kalır, sığmayan boss kenardan taşar', () => {
    const w = new World(LEVELS[0])
    if (!w.boss) return
    const b = w.boss
    b.state = 'move'
    const vw = 221
    const m = Math.min(40, vw * 0.14)
    for (const gap of [-400, -150, 150, 400]) {
      b.x = w.player.x + gap
      b.min = Math.min(b.min, b.x - 100)
      b.max = Math.max(b.max, b.x + 100)
      const f = bossFrame(w, vw, 476, 0)!
      const sx = w.player.x + w.player.w / 2 - f[0]
      expect(sx, `${gap}`).toBeGreaterThanOrEqual(m - 0.01)
      expect(sx, `${gap}`).toBeLessThanOrEqual(vw - m + 0.01)
    }
  })

  it('gölge hamlesinde havada duran boss telefonda göstergenin altında görünür', () => {
    const w = new World(LEVELS[0])
    const b = w.boss!
    b.def = { ...b.def, moves: ['shadow'] }
    b.move = 'shadow'
    b.state = 'attack'
    b.y = b.floor - BOSS.shadowHover - 36
    w.player.y = b.floor - w.player.h
    // 844x390 phone: ~200 world px tall, the bar covers the top ~26
    const [, y] = bossFrame(w, 440, 200, 0, 0, true)!
    expect(b.y - y).toBeGreaterThanOrEqual(26)
  })

  it('dokunmatikte arenanın zemini parmakların üstünde kalır: kadraj koşudaki çizgiye oturur', () => {
    const w = new World(LEVELS[0])
    w.boss!.state = 'move'
    const mouse = bossFrame(w, 420, 200, 0)!
    const touch = bossFrame(w, 420, 200, 0, 0, true)!
    expect(touch[1], 'kamera aşağı iner, zemin ekranda yukarı çıkar').toBeGreaterThan(mouse[1])
    // yorulan boss joystick'in altında kalmaz (elle oynanan Kuala Lumpur): zemin haritanın dibine dayanmadan yukarı çıkar
    const cam: CamState = { x: w.boss!.min - 40, y: touch[1], pads: true }
    w.player.x = w.boss!.min + 30
    w.player.y = w.boss!.floor - w.player.h
    for (let i = 0; i < 180; i++) stepCamera(w, cam, 1 / 60, 420, 200)
    expect((w.boss!.floor - cam.y) / 200).toBeLessThan(0.67)
  })

  it('kalkan açıkken kadraj oyuncuyu ve plakayı birlikte gösterir (oyuncu plakayı ekran dışında aramaz)', () => {
    const w = new World(LEVELS[0])
    if (!w.boss) return
    const b = w.boss
    b.state = 'attack'
    b.move = 'shield'
    b.shield = true
    const vw = 600
    for (const side of [0, 1]) {
      b.aux = side
      const [x] = platePoints(b)
      for (const at of [b.min + 10, (b.min + b.max) / 2, b.max]) {
        w.player.x = at - w.player.w / 2
        b.x = b.min
        const [tx] = bossFrame(w, vw, 340)!
        if (Math.abs(x - at) + 80 > vw) continue
        expect(x, `${side} ${at}`).toBeGreaterThanOrEqual(tx)
        expect(x, `${side} ${at}`).toBeLessThanOrEqual(tx + vw)
        expect(at, `${side} ${at}`).toBeGreaterThanOrEqual(tx)
        expect(at, `${side} ${at}`).toBeLessThanOrEqual(tx + vw)
      }
    }
  })

  it('boss ortası ölü bölgede kaldıkça kadraj durur', () => {
    const w = new World(LEVELS[0])
    if (!w.boss) return
    const b = w.boss
    b.state = 'move'
    b.min = w.player.x - 600
    b.max = w.player.x + 600
    b.x = w.player.x + 60
    const [x0] = bossFrame(w, 341, 214)!
    // boss birkaç piksel gidip gelince şimdiki kadraj yerinde kalır
    for (const dx of [-8, 8]) {
      b.x = w.player.x + 60 + dx
      expect(bossFrame(w, 341, 214, x0)![0]).toBeCloseTo(x0, 6)
    }
  })

  it('ekrana basılan kamera tuval pikseline oturur (katmanlar ve zemin aynı ızgarada)', () => {
    for (const scale of [3, 4, 5, 6]) {
      for (let v = -40; v < 40; v += 0.137) {
        const [cx, , offX, , hdX] = pixelSnap(v, 0, scale)
        expect(Number.isInteger(cx)).toBe(true)
        expect(Number.isInteger(offX)).toBe(true)
        expect(Math.abs(hdX * scale - Math.round(hdX * scale))).toBeLessThan(1e-9)
        expect(Math.abs(hdX - v)).toBeLessThanOrEqual(0.5 / scale + 1e-9)
      }
    }
    // render.ts kamerayı bununla yuvarlar (elle yazılmış ikinci bir yuvarlama yok)
    expect(readFileSync('game/render.ts', 'utf8')).toMatch(/= pixelSnap\(this\.camX \+ sx, this\.camY \+ sy, this\.scale\)/)
  })

  it('bütçeye sığmayan Retina ekranda tuval cihaz pikseline tam sayı oranla oturur (eskiden 1,42)', () => {
    for (const [w, h] of [[1440, 900], [1470, 956], [1512, 982]]) {
      const d = backingDpr(w, h, 2)
      expect(2 / d, `${w}×${h}`).toBe(2)
    }
    // sığan ekran tam yoğunlukta kalır
    expect(backingDpr(390, 664, 3)).toBe(3)
  })

  it('kenar hattı ara tuvalleri çözünürlük düşünce küçülür: karakterin yanında sabit siyah L çizgisi kalmaz', () => {
    // ölçek 5'ten 3'e inince eski büyük tuvalin temizlenmeyen kenarı kaydırılmış kopyayla halkaya taşınıyordu
    const c = { width: 0, height: 0 }
    expect(sizeExact(c, 120, 140)).toBe(true)
    expect(sizeExact(c, 120, 140)).toBe(false)
    expect(sizeExact(c, 74, 86)).toBe(true)
    expect([c.width, c.height]).toEqual([74, 86])
    const src = readFileSync('game/render.ts', 'utf8')
    const lite = src.slice(src.indexOf('private paintRimLite('), src.indexOf('private drawCached('))
    expect(lite).toMatch(/sizeExact\(c, hw \+ pad \* 2, hh \+ pad \* 2\)/)
    // yalnız büyüyen boyutlama geri gelmesin
    expect(lite).not.toMatch(/\.width\s*<\s*hw/)
  })

  it('çözücü: İstanbul’un gerçek yolunda dikey salınım az, sınıra çarpma yok, her Hz’de aynı kadraj', async () => {
    const rec = solvedIstanbul()
    for (const [name, view] of Object.entries(SCREENS)) {
      const ref = replay(rec, 960, view)
      for (const hz of [30, 60, 120]) {
        const f = replay(rec, hz, view)
        const m = measure(f, hz, view)
        // dakikada dikey yön değişimi. Yürüyüş çizgisi masaüstünde aşağı inince (0,55 → 0,735, sahibin kararı, 19 Aralık 2026)
        // ölçüm ~23'ten ~34'e çıktı; aynı kadrajla bu tur olmadan 48-52
        expect(m.revY, `${name} ${hz} Hz salınım`).toBeLessThan(name === 'masaustu' ? 40 : 16)
        // en büyük dikey ivme (px/sn²): hız sıçraması tazeleme hızıyla büyür. Alçak yürüyüş çizgisiyle masaüstünde iniş kuralı
        // tepe noktasında hedefi daha çok kaydırır: ~5000-7500 (bu tur olmadan 9800-26400); telefonda 2400-3700
        expect(m.accYMax, `${name} ${hz} Hz sıçrama`).toBeLessThan(name === 'masaustu' ? 8500 : 4500)
        // 960 Hz'e en büyük fark; eskiden 30 Hz'de 35-46, 60 Hz'de 40-49 px. 20 Aralık 2026: alttaki yol kadrajı (alt geçide
        // düşüşte kadraj aşağıyı da gösterir, hızlı kayar) en büyük farkı masaüstünde 8,3 → 11,4 (30 Hz), 4,2 → 5,9, 2,4 → 3,2 px yaptı
        expect(hzGap(f, ref), `${name} ${hz} Hz`).toBeLessThan(hz === 30 ? 12.5 : hz === 60 ? 6.5 : 3.6)
        expect(m.edge, `${name} ${hz} Hz kenar`).toBeLessThan(0.01)
      }
    }
  })
})

/**
 * 19 Dec 2026 camera round: the walk line sits low on landscape screens (ground strip small), and an upward dash neither
 * shakes the frame nor slides it towards the ground. Landscape walk line and upward-dash behaviour are pinned here.
 */
describe('landscape frame: small ground strip, calm upward dash', () => {
  const flat = lv(tall(300, (x, y) => (y >= 70 ? '#' : y === 69 && x === 2 ? 'P' : ' ')))

  it('desktop 16:9 on flat ground: the floor below the feet takes at most 25% of the screen, on every Hz', () => {
    for (const hz of [60, 144]) {
      for (const view of [[384, 216], [427, 240], [336, 208]] as [number, number][]) {
        let ground = 1
        drive(flat, hz, 3, view, () => ({ right: true }), (w, cam) => {
          ground = 1 - (w.player.y + w.player.h - cam.y) / view[1]
        })
        expect(ground, `${hz} Hz ${view}`).toBeLessThanOrEqual(0.25)
        expect(ground, `${hz} Hz ${view}`).toBeGreaterThan(0.1)
      }
    }
  })

  it('upward dash: no downward lean and no shake from the dash kick (up, diagonal up, forward)', () => {
    for (const [dx, dy] of [[0, -1], [0.7071, -0.7071], [1, 0]]) {
      let lean = 0
      let lead = 0
      for (let i = 0; i < 60; i++) {
        const [kx, ky] = kickShift(i / 240, dx, dy)
        lean = Math.max(lean, ky) // positive y = frame moves down = more floor
        lead = Math.min(lead, ky)
        expect(Math.abs(kx), `${dx},${dy}`).toBeLessThanOrEqual(CAM.kick + 1e-9)
      }
      if (dy < 0) {
        expect(lean, `${dx},${dy}`).toBe(0)
        expect(-lead).toBeLessThanOrEqual(CAM.kick * 0.5 + 1e-9)
      }
    }
    // a dash downwards still leans the frame up (unchanged)
    expect(kickShift(0.04, 0, 1)[1]).toBeLessThan(0)
  })

  it('jump + upward dash on flat ground: the frame never slides towards the floor (<= 3 px) and the landing is calm', () => {
    for (const hz of [60, 144]) {
      for (const view of [VIEWS.landscape, [384, 216] as [number, number]]) {
        let rest = NaN
        let down = 0
        let maxRel = 0
        let maxLand = 0
        let dashed = false
        drive(flat, hz, 5, view, (s) => ({ right: s < 200, up: s >= 262 && s < 330, jumpPressed: s === 236, jump: s >= 236 && s < 250, dashPressed: s === 262 }), (w, cam, t) => {
          if (t > 1.7 && Number.isNaN(rest)) rest = cam.y
          if (w.player.dashTime > 0) dashed = true
          if (t > 1.9) {
            down = Math.max(down, cam.y - rest)
            maxRel = Math.max(maxRel, (w.player.y + w.player.h / 2 - cam.y) / view[1])
            // after landing (grounded again) the frame has to stay put
            if (dashed && w.player.grounded && t > 3) maxLand = Math.max(maxLand, Math.abs(cam.y - rest))
          }
        })
        expect(dashed, `${hz} Hz ${view}`).toBe(true)
        expect(down, `${hz} Hz ${view} down`).toBeLessThanOrEqual(3)
        // the character goes up in the frame and comes back to the walk line, never below it
        expect(maxRel, `${hz} Hz ${view} rel`).toBeLessThanOrEqual(frameShape(view[0], view[1]).anchor + 0.04)
        expect(maxLand, `${hz} Hz ${view} land`).toBeLessThanOrEqual(6)
      }
    }
  })

  it('a jump that comes back to the same ledge does not look down (look stays under 6 px)', () => {
    let look = 0
    drive(flat, 60, 5, VIEWS.landscape, (s) => ({ right: true, jumpPressed: s % 90 === 30, jump: s % 90 >= 30 && s % 90 < 50 }), (_w, cam, t) => {
      if (t > 1) look = Math.max(look, (cam as { look?: number }).look ?? 0)
    })
    expect(look).toBeLessThan(6)
  })
})

/**
 * 19 Aralık 2026 ikinci kamera turu ("hâlâ göz yoruyor"): `scripts/camera-trace.ts` on senaryoda (gerçek bölüm yolu, ileri-geri
 * tıkırdatma, yeniden doğuş) bağlama göre ölçer. Önce/sonra (60 Hz): ileri-geri yatay yön değişimi telefonda dakikada 120 → 30,
 * masaüstünde 30 → 0; bacada 77-116 → 26-39; masaüstü dikey sarsıntı (jerkY95) 19-57 bin → 4-13 bin px/sn³, dikey yön
 * değişimi 34-68 → 22-38; bölüm açılışında kadraj kayması 2-37 px → 0; paralaks katmanı kare adımı hatası 3-4 px → ≤1 px.
 * Eşikler bu ölçümün kalıcı hâlidir (sonradan ölçülenle önceki arasında, sonrakine pay bırakarak).
 */
/** bacadaki yatay kadraj salınımı (dakikada yön değişimi): her baca ziyaretinin girişteki ilk dönüşü (ortaya oturma) sayılmaz */
function shaftSwings(f: Frame[], hz: number) {
  const bit = 1 << CONTEXTS.indexOf('baca')
  const runs: Frame[][] = []
  let cur: Frame[] = []
  for (const q of f) {
    if (q.dead || q.cut || !(q.tags & bit)) {
      if (cur.length) runs.push(cur)
      cur = []
    } else cur.push(q)
  }
  if (cur.length) runs.push(cur)
  const swings = runs.reduce((n, r) => n + Math.max(0, reversals(r.map((q) => q.x), 1) - 1), 0)
  const mins = runs.reduce((n, r) => n + r.length, 0) / hz / 60
  return mins > 0 ? swings / mins : 0
}

describe('ikinci kamera turu: harekete, engele ve bölüme göre sakin kadraj', () => {
  it('ileri-geri tıkırdatma kadrajı sallamaz (telefonda dakikada 120 yatay yön değişimi → ≤45)', async () => {
    const rec = await SCENARIOS['ileri-geri']()
    for (const [name, view] of Object.entries(SCREENS)) for (const hz of [60, 120]) {
      const m = measure(replay(rec, hz, view), hz, view)
      expect(m.revX, `${name} ${hz} Hz`).toBeLessThan(name === 'telefon' ? 45 : 10)
      expect(m.jerkX95, `${name} ${hz} Hz sarsıntı`).toBeLessThan(name === 'telefon' ? 15000 : 6500)
    }
  })

  it('çözücü: Şırnak bacasında kadraj duvardan duvara savrulmaz, hızlı dönüşte 30/60/120 Hz aynı kadraj', async () => {
    const sirnak = await SCENARIOS['dikey-sirnak']()
    for (const [name, view] of Object.entries(SCREENS)) {
      const ref = replay(sirnak, 960, view)
      for (const hz of [30, 60, 120]) {
        const f = replay(sirnak, hz, view)
        // bacada dakikada yatay yön değişimi: eskiden 77-90, şimdi ~26. Bacaya girişte kadrajın ortaya bir kez dönmesi salınım
        // değildir: bacadaki her ziyaretin ilk dönüşü sayılmaz (21 Aralık 2026: sekişler eşitlenip hızlanınca bacada geçen süre
        // 3,4 sn'ye indi, üç girişin üç dönüşü dakikaya vurulunca 52 görünüyordu; ziyaret başına ilk dönüş dışı 0)
        if (hz === 60) expect(shaftSwings(f, hz), `${name} baca`).toBeLessThan(45)
        // düşüşte dikey sarsıntı: eski kamera masaüstünde ~17 bin; iniş kuralının çekişi basamak gibi girince 33 bin oldu
        // (inceleme), zamana bağlı rampayla ~17 bin. 26 Aralık 2026: Uludere yenilendi, çözücünün yolu artık başka yerlerden
        // düşüyor; kamera aynıyken 21 bin (sınır 20 → 25 bin, yakaladığı hata 33 bindi)
        if (hz === 60 && name === 'masaustu') expect(measure(f, hz, view, 'dusus').jerkY95, `${name} düşüş`).toBeLessThan(25000)
        // hızlı dönüşte uzaklık eşiğiyle yaya karışma Hz'e göre 17 px farklı yola sapıyordu (eski kamera 12/6,5/3)
        expect(hzGap(f, ref), `${name} ${hz} Hz`).toBeLessThan(hz === 30 ? 16 : hz === 60 ? 8 : 4.5)
      }
    }
    // boş makinede ~25 sn: genel 30 sn sınırı yükte rastgele düşürüyordu (28 Aralık 2026)
  }, 90_000)

  it('bacada her sekiş ritminde kadraj 60 ve 120 Hz\'de aynı (tepe ara değerli ayakla; eskiden ortalama 13-20 px ayrıydı)', () => {
    const every = [16, 20, 24, 28, 32, 36, 40]
    for (const [name, view] of Object.entries(SCREENS)) {
      const gaps: Record<number, number> = { 60: 0, 120: 0 }
      for (const g of every) {
        const rec = recordScript(chimney(), 4, (t) => {
          const s = Math.round(t * 120)
          return { jumpPressed: s % g === 0, jump: s % g < 14 }
        })
        const ref = replay(rec, 960, view)
        for (const hz of [60, 120]) gaps[hz] += hzGap(replay(rec, hz, view), ref) / every.length
      }
      expect(gaps[60], `${name} 60 Hz`).toBeLessThan(9)
      expect(gaps[120], `${name} 120 Hz`).toBeLessThan(4)
    }
  })

  it('çözücü: Malatya yaylarında gevşek üst bant her Hz’de aynı, dikey salınım az', async () => {
    const malatya = await SCENARIOS['yay-malatya']()
    for (const [name, view] of Object.entries(SCREENS)) {
      const ref = replay(malatya, 960, view)
      const f = replay(malatya, 60, view)
      // gevşek üst bant karede karar verilince 16 px'e çıkıyordu (eski kamera 4,7-6)
      expect(hzGap(f, ref), name).toBeLessThan(8)
      expect(measure(f, 60, view).revY, `${name} salınım`).toBeLessThan(name === 'masaustu' ? 40 : 26)
    }
  })

  it('çözücü: masaüstünde zıplayış ve dash kadrajı dikeyde sarsmaz (İstanbul: jerkY95 19 bin → ~4 bin)', () => {
    const rec = solvedIstanbul()
    const view = SCREENS.masaustu
    for (const hz of [60, 120]) {
      const m = measure(replay(rec, hz, view), hz, view)
      expect(m.jerkY95, `${hz} Hz`).toBeLessThan(8000)
      expect(m.accYMax, `${hz} Hz`).toBeLessThan(3000)
      expect(m.revY, `${hz} Hz`).toBeLessThan(28)
    }
  })

  it('bölüm takip kadrajıyla açılır: ilk 1,2 sn kadraj kaymaz (eskiden 2-37 px)', () => {
    for (const id of ['istanbul', 'sirnak', 'sevilla']) {
      const rec = recordScript(ALL_LEVELS.find((l) => l.id === id)!, 1.5, () => ({}))
      for (const [name, view] of Object.entries(SCREENS)) for (const hz of [30, 60, 120]) {
        const s = settleWindow(replay(rec, hz, view, false, 'game'), hz, 0)
        expect(s.move, `${id} ${name} ${hz} Hz`).toBeLessThan(1)
      }
    }
    // render.ts setLevel bu kadrajı kullanır (ortadan başlayıp kaymaz)
    expect(readFileSync('game/render.ts', 'utf8')).toMatch(/startCamera\(world, this\.viewW, this\.viewH, this\.still\)/)
  })

  it('basamak çıkarken kadraj her basamakta zıplamaz: dikey hız yön değiştirmez, ivme yumuşak', () => {
    // her 3 karoda bir karo yükselen merdiven
    const stairs = lv(tall(200, (x, y) => (y >= 70 - Math.max(0, Math.floor((x - 10) / 3)) ? '#' : y === 69 && x === 4 ? 'P' : ' ')))
    for (const view of [[341, 214], [221, 476]] as [number, number][]) for (const hz of [60, 144]) {
      const ys: number[] = []
      // basamak tam karo: her 0,4 sn'de bir kısa zıplayışla çıkılır
      drive(stairs, hz, 5, view, (st) => ({ right: true, jumpPressed: st % 48 === 0, jump: st % 48 < 10 }), (_w, cam, t) => {
        // ilk 2 sn: kadraj başlangıçta yerine oturur, merdivene varılır
        if (t > 2) ys.push(cam.y)
      })
      const v = ys.slice(1).map((y, i) => (y - ys[i]) * hz)
      let rev = 0
      let sign = 0
      for (const q of v) {
        if (Math.abs(q) < 1) continue
        if (sign && Math.sign(q) !== sign) rev++
        sign = Math.sign(q)
      }
      expect(rev, `${view} ${hz} Hz yön değişimi`).toBe(0)
      const acc = Math.max(...v.slice(1).map((q, i) => Math.abs(q - v[i]) * hz))
      // eski kamerada basılan yükseklik her basamakta 16 px sıçrıyordu: 1200-1500 px/sn², şimdi ~400
      expect(acc, `${view} ${hz} Hz ivme`).toBeLessThan(600)
    }
  })

  it('boss ölü bölgesi yumuşak: kenarda kadraj hızı sıçramaz, içeride kadraj durur', () => {
    const w = new World(LEVELS[0])
    if (!w.boss) return
    const b = w.boss
    b.state = 'move'
    b.min = w.player.x - 600
    b.max = w.player.x + 600
    b.x = w.player.x + 60
    const vw = 341
    const dt = 1 / 60
    const [tx0] = bossFrame(w, vw, 214)!
    const gain = 1 - Math.pow(CAM.bossSoft, dt)
    const win = vw * CAM.bossWindow
    let prev = 0
    for (let e = 0; e <= 2 * win; e += 0.5) {
      const r = bossFrame(w, vw, 214, tx0 - e, dt)![0] - (tx0 - e)
      if (e < 0.6 * win - 0.5) expect(r, `${e}`).toBeCloseTo(0, 9)
      // yanıt sürekli ve artan: eşikte tek karede atlama yok (eski sert sınırda hız 0'dan birden kalkıyordu)
      expect(r - prev, `${e}`).toBeGreaterThanOrEqual(-1e-9)
      expect(r - prev, `${e}`).toBeLessThanOrEqual(0.5 * gain + 1e-9)
      prev = r
    }
  })

  it('paralaks katmanı ekran pikseline oturur ve ideal yerinden en çok yarım piksel sapar', () => {
    for (const scale of [3, 4, 5]) for (const f of [0.04, 0.12, 0.25, 0.45]) {
      for (let hd = 100; hd < 140; hd += 0.173) {
        const fx = hd - Math.floor(hd)
        const screen = layerShift(hd, f, scale) - fx
        expect(Math.abs(screen * scale - Math.round(screen * scale)), `${scale} ${f}`).toBeLessThan(1e-6)
        expect(Math.abs(screen - -hd * f), `${scale} ${f}`).toBeLessThanOrEqual(0.5 / scale + 1e-9)
      }
    }
    const src = readFileSync('game/render.ts', 'utf8')
    expect(src).toMatch(/layerShift\(hdX, f, sc\)/)
  })

  it('azaltılmış harekette sarsıntı yok; binilen platform ekran pikseline oturur (yarım piksel titremez)', () => {
    const src = readFileSync('game/render.ts', 'utf8')
    expect(src).toMatch(/shakeOffset\(this\.t, this\.still \? 0 :/)
    expect(src).toMatch(/this\.drawRides\(c, v, w\)/)
  })
})

/**
 * İnceleme (19 Aralık 2026): binilen tahta ön tampondan önce basılınca ray noktaları ve su tahtanın üstüne biniyordu. 22 Aralık
 * 2026'dan beri mekanik katmanın tamamı ana tuvalde (`mechDraw.ts`): sıra su → ray → tahta → plaka → karakter, hepsi zeminle aynı
 * ekran ızgarasında; ön tampon yalnız tam ekran örtü varken basılır. Test, çağrı sırasını kaydeden sahte tuvalle gerçek
 * `drawFront` ve `drawRides` yolunu koşar.
 */
describe('binilen tahta eski katman sırasında, ekran pikseline oturmuş', () => {
  type Op = { on: 'c' | 'f'; op: string; style?: string; tf?: number[] }
  function recorder(on: 'c' | 'f', log: Op[]) {
    const target: Record<string, unknown> = {}
    let tf: number[] = []
    return new Proxy(target, {
      get(_t, k) {
        if (typeof k !== 'string') return undefined
        if (k in target) return target[k]
        return (...a: unknown[]) => {
          if (k === 'setTransform') tf = a as number[]
          log.push({ on, op: k, style: String(k === 'stroke' ? target.strokeStyle : target.fillStyle), tf })
        }
      },
      set(_t, k, v) {
        target[k as string] = v
        return true
      },
    })
  }
  function frame(map: string[], flash = 0) {
    const w = new World(lv(map))
    const log: Op[] = []
    const r = Object.create(Renderer.prototype) as Record<string, unknown>
    Object.assign(r, {
      ctx: recorder('c', log), f: recorder('f', log), fbuf: { width: 200, height: 120 }, viewW: 200, viewH: 120, baseW: 200, baseH: 120, wide: 1, scale: 4, city: 'istanbul', still: true,
      t: 0, lakeRuns: [], terrain: null, deathMarks: [], flash, cutFade: 0, atmo: null, tier: 0, character: { id: 'uktun' },
    })
    for (const k of ['drawFlagsHD', 'drawExitHD', 'drawUnderground', 'drawGhostRun', 'updateDash', 'drawPartner', 'drawParticles']) r[k] = () => {}
    r.drawWaterHD = () => log.push({ on: 'c', op: 'water' })
    r.drawPlayer = () => log.push({ on: 'c', op: 'player' })
    const p = w.player
    // render() kamerayı ekran pikseline oturtur (pixelSnap): burada da öyle
    const [cx, cy, offX, offY, hdX, hdY] = pixelSnap(p.x - 100.37, p.y - 60.61, 4)
    ;(r.drawFront as (...a: unknown[]) => void).call(r, w, 1 / 60, cx, cy, hdX, hdY, offX, offY)
    return log
  }
  const map = tall(60, (x, y) => (y >= 70 ? '#' : y === 69 && x === 4 ? 'P' : y === 69 && x === 6 ? '_' : y === 67 && x >= 8 && x < 11 ? 'M' : y === 69 && x >= 14 && x < 18 ? 'W' : ' '))

  it('su ve ray tahtanın altında, plaka ve karakter üstünde; hepsi ana tuvalde, ekran pikseline oturur', () => {
    const log = frame(map)
    const at = (f: (o: Op) => boolean) => log.flatMap((o, i) => (f(o) ? [i] : []))
    const rail = at((o) => o.op === 'stroke' && o.style === 'rgba(255,238,200,0.62)')
    const plank = at((o) => o.op === 'fill' && o.style === CITY.istanbul.plank)
    const plate = at((o) => o.op === 'fill' && o.style === '#e8794a')
    const player = log.findIndex((o) => o.op === 'player')
    expect(rail.length).toBeGreaterThan(0)
    expect(plank.length).toBe(1)
    expect(log.findIndex((o) => o.op === 'water')).toBeLessThan(rail[0])
    expect(Math.max(...rail)).toBeLessThan(plank[0])
    expect(Math.max(...plate)).toBeGreaterThan(plank[0])
    expect(player).toBeGreaterThan(Math.max(...plate))
    // kaba piksel ön tampona hiçbir mekanik çizilmez
    expect(log.some((o) => o.on === 'f')).toBe(false)
    const tf = log[plank[0]].tf!
    expect(tf[0]).toBe(4)
    expect(Number.isInteger(tf[4]) && Number.isInteger(tf[5])).toBe(true)
  })

  it('ön tampon yalnız örtü varken, tek kez basılır', () => {
    const blits = (flash: number) => frame(tall(60, (x, y) => (y >= 70 ? '#' : y === 69 && x === 4 ? 'P' : ' ')), flash).filter((o) => o.on === 'c' && o.op === 'drawImage').length
    expect(blits(0)).toBe(0)
    expect(blits(0.1)).toBe(1)
  })
})

/**
 * Paralaks turu (19 Aralık 2026): Akıcı ve Otomatik-hafif kademede tampon dünya çözünürlüğünde ve ekrana en yakın komşuyla
 * büyüdüğünden katman tampona çizilince ekrandaki yeri ancak bir ölçek (3-5 cihaz pikseli) adımla değişebiliyordu (adım
 * hatası 3-4 px) ya da kesirli yumuşak örneklenince kenarı blok blok kırpışıyordu. Şimdi `drawParallax` katmanları ana
 * tuvale ekran pikseline oturarak basar. Ayrıca `pixelSnap` kesri `scale`e yuvarlayınca taşımıyordu:
 * hdX - cx = 1 iken `layerShift` kesri 0 sanıyor, katman o karede bir ölçek geri sıçrıyordu (zengin kademede de;
 * tarayıcıda piksel eşleştirmesiyle ölçüldü: zengin 7 px, Akıcı 3,7 px → ≤ 1 px).
 */
describe('paralaks katmanları ekran pikseliyle kayar (adım hatası ≤ 1 px)', () => {
  type Op = { on: 'b' | 'c'; op: string; args: unknown[]; style: string; smooth: boolean; tf: number[] }
  function recorder(on: 'b' | 'c', log: Op[]) {
    let style = ''
    let smooth = true
    let tf: number[] = [1, 0, 0, 1, 0, 0]
    const target: Record<string, unknown> = {}
    return new Proxy(target, {
      get(_t, k) {
        if (k === 'fillStyle') return style
        if (k === 'imageSmoothingEnabled') return smooth
        if (typeof k !== 'string') return undefined
        if (k in target) return target[k]
        return (...a: unknown[]) => {
          if (k === 'setTransform') tf = a as number[]
          log.push({ on, op: k, args: a, style, smooth, tf })
        }
      },
      set(_t, k, v) {
        if (k === 'fillStyle') style = String(v)
        else if (k === 'imageSmoothingEnabled') smooth = !!v
        else target[k as string] = v
        return true
      },
    })
  }
  const VW = 360
  const VH = 203
  const SC = 4
  const far = { width: 640, height: 300 }
  const mid = { width: 640, height: 300 }
  const near = { width: 640, height: 300 }
  function renderer(log: Op[]) {
    const r = Object.create(Renderer.prototype) as Record<string, unknown>
    const layers = { far, mid, near }
    Object.assign(r, {
      b: recorder('b', log), ctx: recorder('c', log), buf: { width: VW, height: VH }, canvas: { width: VW * SC, height: VH * SC },
      viewW: VW, viewH: VH, wide: 1, scale: SC, bk: 1, city: 'sevilla', clouds: null, t: 0, layers,
      strips: {
        of: layers,
        far: { cv: far, top: 150, solid: 300, fill: 'far' },
        mid: { cv: mid, top: 120, solid: 300, fill: 'mid' },
        near: { cv: near, top: 60, solid: 240, fill: 'near' },
      },
    })
    return r
  }
  const world = { level: { indoor: false } }
  function frame(v: number, log: Op[], r = renderer(log)) {
    const [, , offX, offY, hdX, hdY] = pixelSnap(v, 170.3, SC)
    ;(r.drawParallax as (...a: unknown[]) => void).call(r, world, CITY.sevilla, hdX, hdY, 160, 12, offX, offY)
    return log
  }

  it('Akıcı kademede kamera yavaş ve hızlı kayarken üç katmanın ekrandaki adımı idealden en çok 1 px sapar', () => {
    for (const step of [0.037, 0.21, 0.37, 1.3, 2.9]) {
      const prev = new Map<unknown, [number, number]>()
      let worst = 0
      for (let v = 100; v < 160; v += step) {
        const log = frame(v, [])
        for (const [cv, f] of [[far, 0.12], [mid, 0.25], [near, 0.45]] as const) {
          const tiles = log.filter((o) => o.on === 'c' && o.op === 'drawImage' && o.args[0] === cv)
          expect(tiles.length).toBeGreaterThan(0)
          // yumuşak büyür (27 Aralık 2026), ama tam sayı ekran pikselinde ve hep aynı boyda: örnekleme payı sabit, kenar kırpışmaz
          for (const t of tiles) {
            expect(t.smooth).toBe(true)
            expect(Number.isInteger(t.args[5]) && Number.isInteger(t.args[6])).toBe(true)
            expect(t.args[7]).toBe(640 * SC)
            expect(t.args[8]).toBe(((t.args[4] as number) * SC))
          }
          const x = tiles[0].args[5] as number
          const p = prev.get(cv)
          if (p) {
            let d = x - p[0]
            const LW = 640 * SC
            d -= Math.round(d / LW) * LW
            worst = Math.max(worst, Math.abs(d - -(v - p[1]) * f * SC))
          }
          prev.set(cv, [x, v])
        }
      }
      expect(worst, `adım ${step}`).toBeLessThanOrEqual(1 + 1e-9)
    }
  })

  it('sıra: örtülü gök tamponu → uzak → orta → yakın; tampon yakın katmanın opak tabanına dek basılır, sonra temizlenir', () => {
    const log = frame(123.4, [])
    const tints = log.filter((o) => o.on === 'b' && o.op === 'fillRect').map((o) => o.style)
    expect(tints.slice(0, 2)).toEqual(['rgba(252,236,200,0.07)', 'rgba(252,236,200,0.04)'])
    const blit = log.findIndex((o) => o.on === 'c' && o.op === 'drawImage' && (o.args[0] as { width: number }).width === VW)
    const first = (cv: object) => log.findIndex((o) => o.on === 'c' && o.op === 'drawImage' && o.args[0] === cv)
    expect(blit).toBeGreaterThan(log.findIndex((o) => o.on === 'b' && o.op === 'fillRect'))
    expect(first(far)).toBeGreaterThan(blit)
    expect(first(mid)).toBeGreaterThan(first(far))
    expect(first(near)).toBeGreaterThan(first(mid))
    const clear = log.findIndex((o) => o.on === 'b' && o.op === 'clearRect')
    expect(clear).toBeGreaterThan(log.map((o) => o.op === 'drawImage' && o.args[0] === near).lastIndexOf(true))
    // yakın katmanın opak tabanı (satır 240) ve altı ekranı örter: tampon, uzak ve orta katman oradan aşağı çizilmez
    const nearTile = log[first(near)]
    const cut = (nearTile.args[6] as number) + (240 - 60) * SC
    const b = log[blit].args
    expect((b[6] as number) + (b[8] as number)).toBeLessThanOrEqual(cut + SC)
    for (const cv of [far, mid]) {
      for (const o of log.filter((q) => q.on === 'c' && q.op === 'drawImage' && q.args[0] === cv)) {
        expect((o.args[6] as number) + (o.args[8] as number)).toBeLessThanOrEqual(cut + SC)
      }
    }
    // güneş ekran pikseline oturur, hava perspektifiyle tonlanmış
    const sun = log.filter((o) => o.on === 'c' && o.op === 'fillRect' && o.style.startsWith('rgba(255,242,'))
    expect(sun.length).toBeGreaterThan(0)
    expect(Number.isInteger(sun[0].tf[4]) && Number.isInteger(sun[0].tf[5]) && sun[0].tf[0] === SC).toBe(true)
    // ana tuval sonraki çizimler için birim dönüşüme döner
    expect(log.filter((o) => o.on === 'c' && o.op === 'setTransform').at(-1)!.args).toEqual([1, 0, 0, 1, 0, 0])
  })

  it('pixelSnap kesri taşır: zengin kademede de (layerShift) katman bir ölçek sıçramaz', () => {
    for (const scale of [3, 4, 5]) {
      let prev = NaN
      let pv = NaN
      for (let v = 100; v < 104; v += 0.011) {
        const [cx, , offX, , hdX] = pixelSnap(v, 0, scale)
        expect(offX).toBeLessThan(scale)
        expect(cx).toBe(Math.floor(hdX + 1e-9))
        // zengin kademe: tamponda layerShift, tampon ekrana -offX ötelenir
        const screen = layerShift(hdX, 0.45, scale) * scale - offX
        if (!Number.isNaN(prev)) expect(Math.abs(screen - prev - -(v - pv) * 0.45 * scale), `${scale} ${v}`).toBeLessThanOrEqual(1 + 1e-6)
        prev = screen
        pv = v
      }
    }
  })

  it('satır taraması ve renk tonlaması örtüyü sonradan sermekle aynı', () => {
    const W = 3
    const H = 5
    const px = new Uint8ClampedArray(W * H * 4)
    const alpha = [[0, 0, 0], [0, 40, 0], [255, 255, 200], [255, 255, 255], [255, 255, 255]]
    alpha.forEach((row, y) => row.forEach((a, x) => (px[(y * W + x) * 4 + 3] = a)))
    expect(opaqueRows(px, W, H)).toEqual({ top: 1, solid: 3 })
    expect(opaqueRows(new Uint8ClampedArray(W * H * 4), W, H)).toEqual({ top: H, solid: H })
    // #c8a490 üstüne 0,07 sonra 0,04 #fcecc8 örtüsü
    const over = (v: number, t: number, a: number) => v + (t - v) * a
    const exp = [0xc8, 0xa4, 0x90].map((v, i) => Math.round(over(Math.round(over(v, [0xfc, 0xec, 0xc8][i], 0.07)), [0xfc, 0xec, 0xc8][i], 0.04)))
    expect(tintCss(tintCss('#c8a490', '#fcecc8', 0.07), '#fcecc8', 0.04)).toBe(`rgba(${exp.join(',')},1)`)
    // saydam renk saydamlığını korur
    expect(tintCss('rgba(255,220,140,0.34)', '#000000', 0.5)).toBe('rgba(128,110,70,0.34)')
  })
})

/**
 * 21 Aralık 2026 (kullanıcı: "kamera bir yerden atlarken çok aşağı iniyor, çok hareket ediyor; alttaki engeli, ineceği yeri
 * göstermiyor; yerin o kadar altını göstermeye gerek yok; yukarı çıkarken yukarıyı tam göstermiyor"). Yapay sahneler
 * `scripts/camera-scenes.ts` (aynı betik sayıları yazar). Önce/sonra masaüstünde: bacada başın üstü 1,8 → ~6 karo, dikenli
 * çukurun üstünden aynı yüksekliğe atlayışta kadraj ~29 px iniyordu → ~0, 4 karo aşağı inişte iniş yeri ekranın %84'ünde → %80.
 */
describe('atlayış kadrajı: aşağı inmez, alttakini ve yukarıyı gösterir', () => {
  const views: [string, [number, number]][] = [['masaüstü', [341, 214]], ['telefon yatay', [458, 208]], ['telefon dikey', [221, 476]]]
  it('bacada yükselirken başın üstünde en az 4 karo görünür (eskiden masaüstünde 1,8)', () => {
    for (const [name, v] of views) for (const hz of [60, 144]) {
      const c = sceneChimney(v, hz)
      expect(c.rose, name).toBeGreaterThan(20)
      expect(c.above, `${name} ${hz} Hz`).toBeGreaterThan(4)
    }
  })
  it('yukarı basamaklara atlarken başın üstünde en az 4 karo görünür', () => {
    for (const [name, v] of views) expect(sceneUp(v, 60).above, name).toBeGreaterThan(4)
  })
  it('dikenli çukurun üstünden aynı yüksekliğe atlayışta kadraj dikeyde oynamaz, diken kadrajda', () => {
    for (const [name, v] of views) for (const hz of [60, 144]) {
      const p = scenePit(v, hz)
      expect(p.deaths, name).toBe(0)
      expect(p.airMove, `${name} ${hz} Hz`).toBeLessThan(3)
    }
  })
  it('aşağı inişte kadraj inişin altına aşmaz, yer altı dolgusu yürüyüş çizgisindekinden fazla görünmez', () => {
    for (const [name, v] of views.slice(0, 2)) for (const hz of [60, 144]) {
      const d = sceneDown(v, hz)
      expect(d.over, `${name} ${hz} Hz`).toBeLessThan(2)
      expect(d.fill * 16, `${name} ${hz} Hz dolgu`).toBeLessThan(v[1] * (1 - frameShape(v[0], v[1]).anchor) + 16)
    }
  })
})

describe('ters yerçekiminde kadraj', () => {
  it('tavana geçerken yolcu ekranın kenarına savrulmaz, sonra üst çizgide durur; her Hz’de aynı', () => {
    const ends = [60, 30, 240].map((hz) => {
      const w = new World(ALL_LEVELS.find((l) => l.id === 'pisa')!)
      w.player.x = 13 * 16
      w.player.y = 20 * 16 - 14
      const [vw, vh] = [400, 225]
      const [x, y] = startCamera(w, vw, vh)
      const cam: CamState = { x, y }
      let acc = 0
      let low = 1
      let speed = 0
      for (let i = 0; i < 1.9 * hz; i++) {
        for (acc += 1 / hz; acc >= STEP - 1e-9; acc -= STEP) {
          w.step(STEP, { ...emptyInput(), right: w.player.x < 22 * 16 })
          observe(w, cam, vw)
        }
        const y0 = cam.y
        stepCamera(w, cam, 1 / hz, vw, vh)
        speed = Math.max(speed, Math.abs(cam.y - y0) * hz)
        low = Math.min(low, (w.player.y + 7 - cam.y) / vh)
      }
      expect(w.player.inv && w.player.grounded).toBe(true)
      expect(low).toBeGreaterThan(0.3)
      expect(speed).toBeLessThan(400)
      return (w.player.y + 7 - cam.y) / vh
    })
    for (const e of ends) {
      expect(e).toBeLessThan(0.45)
      expect(Math.abs(e - ends[0])).toBeLessThan(0.02)
    }
  })

  /** Houston 1. parça: tavanda (sütun 51) duran yolcu; aşağıda diken, ortada çatlak taş basamak (sütun 58-61, satır 14) */
  const houston = (vw: number, vh: number) => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'houston')!)
    Object.assign(w.player, { x: 51 * T, y: 3 * T, inv: true })
    for (let i = 0; i < 30; i++) w.step(STEP, emptyInput())
    const [x, y] = startCamera(w, vw, vh)
    return { w, x, y }
  }

  it('tavandayken düşülecek basamak masaüstünde kadrajda (23 Aralık 2026, kullanıcı: "düşülecek yer belli olmuyor")', () => {
    const { w, y } = houston(427, 241)
    expect(w.player.inv && w.player.grounded).toBe(true)
    expect(y + 241).toBeGreaterThan(15 * T)
    expect((w.player.y - y) / 241).toBeGreaterThan(0.1)
  })

  it('kadraja sığmayan karşı yüzey kenarda gösterilir: diken tehlike, basamak basılacak yer; kapıdan uzakta işaret yok', () => {
    const { w, x, y } = houston(390, 180)
    const down = edgeHints(w, x, y, 390, 180).filter((r) => r.side === 'down')
    expect(down.find((r) => r.a <= 59 && r.b >= 59)).toMatchObject({ a: 58, b: 61, danger: false })
    expect(down.some((r) => r.danger && r.a <= 50 && r.b >= 55)).toBe(true)
    // yukarı düşmeden önce: sahanlığın üstündeki tavan basılacak yer, tavandaki açık gök tehlike
    Object.assign(w.player, { x: 42 * T, y: 9 * T - 14, inv: false })
    const up = edgeHints(w, 36 * T, 4 * T, 390, 180).filter((r) => r.side === 'up')
    expect(up.map((r) => [r.a, r.danger])).toEqual([[36, false], [47, true], [50, false], [57, false]])
    const flat = new World(LEVELS[0])
    expect(edgeHints(flat, flat.player.x - 200, flat.player.y - 90, 390, 180)).toEqual([])
  })

  it('uçurumun kadraja sığmayan dibi kenarda gösterilir: diken tehlike, zemin basılacak yer; koşarken ve dibi görünürken yok', () => {
    const cliff = (floor: string) => {
      const air = '#####' + ' '.repeat(25)
      const map = [...Array(6).fill(' '.repeat(30)), '   P' + ' '.repeat(26), ...Array(16).fill(air), '#####' + floor.repeat(25), '#'.repeat(30)]
      const w = new World({ ...LEVELS[0], map })
      for (let i = 0; i < 60; i++) w.step(STEP, emptyInput())
      Object.assign(w.player, { facing: 1, vx: 0 })
      return w
    }
    const deadly = cliff('^')
    expect(deadly.player.grounded).toBe(true)
    expect(dropHints(deadly, 0, 180)).toEqual([{ side: 'down', danger: true, crack: false, a: 5, b: 12 }])
    expect(dropHints(cliff(' '), 0, 180)).toEqual([{ side: 'down', danger: false, crack: false, a: 5, b: 12 }])
    expect(dropHints(deadly, 0, 24 * T)).toEqual([])
    // üstüne basılmayan kirpinin durduğu yer "buraya in" diye gösterilmez (Stockholm, elle oynandı)
    const spiky = cliff(' ')
    const other = new World({ ...LEVELS[0], map: [...Array(3).fill(' '.repeat(12)), '  P    x    ', '#'.repeat(12)] }).enemies[0]
    spiky.enemies.push({ ...other, x: 8 * T + 2, y: 24 * T - 9 })
    expect(dropHints(spiky, 0, 180).map((r) => [r.a, r.b, r.danger])).toEqual([[5, 6, false], [7, 9, true], [10, 12, false]])
    deadly.player.vx = 150
    expect(dropHints(deadly, 0, 180)).toEqual([])
    // kadraja sığmayan derin inişe koşarken işaret vardır
    expect(dropHints(deadly, 0, 180, 0, 14 * T).some((r) => r.danger)).toBe(true)
    // düşerken altındaki sütunlar; sıradan zıplayışta (son basılan yerin üstünde) işaret yok
    Object.assign(deadly.player, { x: 8 * T, y: 9 * T, vx: 0, vy: 200, grounded: false })
    expect(dropHints(deadly, 0, 180, 7 * T).some((r) => r.danger)).toBe(true)
    expect(dropHints(deadly, 0, 180, 12 * T)).toEqual([])
  })

  it('önünde güvenli basamak görünürken yanındaki derin yarık "buraya in" diye gösterilmez, dikenli yarık gösterilir (elle oynanan Seul)', () => {
    const at = (step: boolean, floor: string) => {
      const row = '#####  ' + (step ? '####' : '    ') + ' '.repeat(19)
      const map = [...Array(6).fill(' '.repeat(30)), '   P' + ' '.repeat(26), ...Array(3).fill('#####' + ' '.repeat(25)), ...Array(13).fill(row), '#####' + floor.repeat(25), '#'.repeat(30)]
      const w = new World({ ...LEVELS[0], map })
      for (let i = 0; i < 60; i++) w.step(STEP, emptyInput())
      Object.assign(w.player, { facing: 1, vx: 0 })
      return dropHints(w, 0, 180)
    }
    expect(at(false, ' ').length).toBeGreaterThan(0)
    expect(at(true, ' ')).toEqual([])
    expect(at(true, '^').every((r) => r.danger) && at(true, '^').length > 0).toBe(true)
  })

  it('ters yerçekimi kapısının üstüne dip işareti binmez: kapıdan geçen aşağı değil yukarı düşer (elle oynanan Uyuni)', () => {
    const map = [...Array(6).fill(' '.repeat(30)), '   P' + ' '.repeat(26), ...Array(6).fill('#####' + ' '.repeat(25)), '#####   ààà' + ' '.repeat(19), ...Array(9).fill('#####' + ' '.repeat(25)), '#####' + '^'.repeat(25), '#'.repeat(30)]
    const w = new World({ ...LEVELS[0], map })
    for (let i = 0; i < 60; i++) w.step(STEP, emptyInput())
    Object.assign(w.player, { facing: 1, vx: 0 })
    expect(dropHints(w, 0, 180).map((r) => [r.a, r.b])).toEqual([[5, 7], [11, 12]])
  })

  it('küçükken ince havanın altındaki dikeni göstermez, büyükken gösterir (elle oynanan Bakü)', () => {
    const map = [...Array(6).fill(' '.repeat(30)), '   P' + ' '.repeat(26), ...Array(6).fill('#####' + ' '.repeat(25)), '#####' + 'V'.repeat(25), ...Array(9).fill('#####' + ' '.repeat(25)), '#####' + '^'.repeat(25), '#'.repeat(30)]
    const w = new World({ ...LEVELS[0], map })
    for (let i = 0; i < 60; i++) w.step(STEP, emptyInput())
    Object.assign(w.player, { facing: 1, vx: 0 })
    expect(dropHints(w, 0, 180).some((r) => r.danger)).toBe(true)
    w.player.small = true
    expect(dropHints(w, 0, 180)).toEqual([])
  })

  it('hafıza taşının sahtesini ele vermez: Dunhuang ve Kanazawa taşlarının önünde durunca işaret yok', () => {
    const seen = new Set<string>()
    for (const id of ['dunhuang', 'kanazawa']) {
      const w = new World(ALL_LEVELS.find((l) => l.id === id)!)
      for (let ty = 1; ty < w.rows; ty++) for (let tx = 1; tx < w.cols - 5; tx++) {
        const mem = [0, 1, 2, 3, 4].some((d) => [MEM_REAL, MEM_FAKE].includes(w.tile(tx + 1 + d, ty)))
        if (!mem || !w.isSolid(tx, ty) || w.isSolid(tx, ty - 1)) continue
        seen.add(id)
        Object.assign(w.player, { x: tx * T + 2, y: ty * T - w.player.h, vx: 0, vy: 0, grounded: true, facing: 1 })
        const marked = dropHints(w, 0, (ty + 1) * T).flatMap((r) => Array.from({ length: r.b - r.a + 1 }, (_, i) => r.a + i))
        const fake = (x: number) => { for (let y = ty; y < w.rows; y++) if (w.tile(x, y) !== 0) return w.tile(x, y) === MEM_FAKE || w.tile(x, y) === MEM_REAL; return false }
        expect(marked.filter(fake), `${id} ${tx},${ty}`).toEqual([])
      }
    }
    expect([...seen]).toEqual(['dunhuang', 'kanazawa'])
  })
})

/** Elle oynanan Oslo (26 Aralık 2026): rayın ucu basmaya geç kalınca görünüyor, bacanın dibinde kadraj duvarın ardına bakıyordu. */
describe('yolun gittiği yer kadrajda', () => {
  const VW = 844 / 2.7
  const VH = 390 / 2.7
  const settle = (w: World, secs: number, inp = {}) => {
    const cam: CamState = { x: w.player.x - VW / 2, y: w.player.y - VH / 2 }
    for (let i = 0; i < secs * 120; i++) {
      w.step(STEP, { ...emptyInput(), ...inp })
      stepCamera(w, cam, STEP, VW, VH)
    }
    return cam
  }
  const pad = (s: string) => s.padEnd(60)
  it('kayak rayında uca varmadan ekranın çoğu yolcunun önündedir (uç ve iniş yeri)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'oslo')!)
    let seen = 0
    const cam: CamState = { x: 0, y: w.player.y - VH / 2 }
    for (let i = 0; i < 360 && w.player.ride !== 1; i++) {
      w.step(STEP, { ...emptyInput(), right: true })
      stepCamera(w, cam, STEP, VW, VH)
    }
    expect(w.player.ride).toBe(1)
    const r = w.harika!.rails[0]
    for (let i = 0; i < 600 && w.player.ride === 1; i++) {
      w.step(STEP, { ...emptyInput(), right: true })
      stepCamera(w, cam, STEP, VW, VH)
      if (r.x + r.w - w.player.x > 4 * T) seen = (cam.x + VW - w.player.x) / VW
    }
    expect(seen).toBeGreaterThan(0.65)
  })
  it('kayak rayında kadraj yolcunun çok önüne fırlamaz (29 Aralık 2026: yolcu 190, kadraj 520 px/sn gidiyordu)', () => {
    const w = new World(ALL_LEVELS.find((l) => l.id === 'oslo')!)
    const cam: CamState = { x: 0, y: w.player.y - VH / 2 }
    let [cams, rides] = [0, 0]
    for (let i = 0; i < 900 && !(rides && w.player.ride !== 1); i++) {
      const [x, px] = [cam.x, w.player.x]
      w.step(STEP, { ...emptyInput(), right: true })
      stepCamera(w, cam, STEP, VW, VH)
      if (w.player.ride !== 1) continue
      cams = Math.max(cams, (cam.x - x) / STEP)
      rides = Math.max(rides, (w.player.x - px) / STEP)
    }
    expect(rides).toBeGreaterThan(100)
    expect(cams).toBeLessThan(rides + 100)
  })
  it('yatay telefonda yüksek ve dar tepside duran, orada zıplayan yolcu üst göstergenin altına girmez (Oslo, Yaşam Çarkı)', () => {
    const HUD = 44 / 390
    const map = [...Array.from({ length: 24 }, (_, y) => pad(y === 9 ? '     P' : y > 9 ? '     ##' : '')), '#'.repeat(60), '#'.repeat(60)]
    const w = new World({ ...LEVELS[0], wind: 0, map })
    const cam: CamState = { x: w.player.x - VW / 2, y: w.player.y - VH / 2 }
    let head = 1
    for (let i = 0; i < 6 * 120; i++) {
      const jump = i > 4 * 120 && i < 4 * 120 + 40
      w.step(STEP, { ...emptyInput(), jump, jumpPressed: i === 4 * 120 + 1 })
      stepCamera(w, cam, STEP, VW, VH)
      if (i > 3 * 120) head = Math.min(head, (w.player.y - cam.y) / VH)
    }
    expect(head).toBeGreaterThan(HUD)
  })
  it('yüksek duvarın dibinde duran yolcuya yukarısı açılır', () => {
    const map = (wall: boolean) => [...Array.from({ length: 24 }, (_, y) => pad((y === 23 ? '    P  ' : '       ') + (wall ? '########' : ''))), '#'.repeat(60), '#'.repeat(60)]
    const at = (wall: boolean) => {
      const w = new World({ ...LEVELS[0], wind: 0, map: map(wall) })
      const cam = settle(w, 3, wall ? { right: true } : {})
      return w.player.y - cam.y
    }
    expect(at(true) - at(false)).toBeGreaterThan(T)
  })
})

/**
 * Aşağı atlayış (30 Aralık 2026, kullanıcı: "aşağıya atlanan şeylerde kamera aşağıyı tam göstermiyor, bunu artık kalıcı olarak düzeltmeliyiz").
 * Gerçek şehirlerin kenarlarına koşulur; iniş yeri ayak yerden kesilmeden kadrajdadır. Bütün şehirler: `scripts/camera-drops.ts`.
 */
describe('aşağı atlanacak yer atlamadan önce görünür', () => {
  it('3-8 karo inişte koşan ve duran yolcu iniş yerini üç ekranda da görür', () => {
    const all = ['osmaniye', 'toronto'].flatMap((id) => drops(ALL_LEVELS.find((l) => l.id === id)!, undefined, 8))
    for (const screen of ['dikey', 'yatay', 'masaustu'] as const) {
      const s = summary(all.filter((d) => d.screen === screen))
      expect(s.kenar, screen).toBeGreaterThan(8)
      expect(s.kosarken, screen).toBeLessThan(12)
      expect(s.dururken, screen).toBeLessThan(5)
    }
  })
  it('9 karo ve derin inişte kadraj genişler, iniş yeri yatayda ve masaüstünde de görünür (1 Ocak 2027)', () => {
    const all = ['nevsehir', 'petra'].flatMap((id) => drops(ALL_LEVELS.find((l) => l.id === id)!, ['yatay', 'masaustu'])).filter((d) => d.deep >= 9)
    const s = summary(all)
    expect(s.kenar).toBeGreaterThan(8)
    expect(s.kosarken).toBe(0)
    expect(s.dururken).toBe(0)
  })
  it('uçurum işareti, hedef oku ve dash izi genişleyen kadrajın dönüşümünü bozmaz', () => {
    const calls: string[] = []
    const c = new Proxy({}, { get: (_, k) => (k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : (..._a: unknown[]) => void calls.push(String(k))), set: () => true }) as CanvasRenderingContext2D
    drawEdgeHints(c, [{ side: 'down', a: 1, b: 3, danger: true, crack: false }], 0, 4, 900, 1)
    drawTargetHint(c, { x: 20, y: 40, angle: 0 }, 4, 1)
    const trail = new DashTrail()
    for (let i = 0; i < 4; i++) trail.sample({ x: 10 + i * 12, y: 20, w: 10, h: 14, dashTime: 0.1, dashDir: [1, 0] }, i / 60)
    trail.draw(c, 3 / 60, 0, 0, 4, '#fff')
    expect(calls.filter((k) => k === 'transform').length).toBe(3)
    expect(calls).not.toContain('setTransform')
  })
  it('genişleme sakin: sığ yolda hiç olmaz, derinde saniyede en çok bir kat, sonra olağan kadraja döner', () => {
    const w = new World({ ...LEVELS[0], map: map({ 19: '      P', 20: ledge }), wind: 0 })
    const cam: CamState = { x: 0, y: 0 }
    expect(widen(w, cam, STEP, 220)).toBe(1)
    cam.descent = 11 * T
    let [k, fast] = [1, 0]
    for (let i = 0; i < 240; i++) {
      const was = k
      k = widen(w, cam, STEP, 220)
      fast = Math.max(fast, (k - was) / STEP)
    }
    expect(k).toBeGreaterThan(1.2)
    expect(k).toBeLessThanOrEqual(CAM.wideMax)
    expect(fast).toBeLessThanOrEqual(1.001)
    for (let i = 0; i < 600; i++) k = widen(w, cam, STEP, 220, false)
    expect(k).toBe(1)
  })
  const map = (rows: Record<number, string>) => Array.from({ length: 30 }, (_, y) => (rows[y] ?? '').padEnd(80, y >= 28 ? '#' : ' '))
  const ahead = (rows: Record<number, string>) => {
    const w = new World({ ...LEVELS[0], map: map(rows), wind: 0 })
    for (let i = 0; i < 30; i++) w.step(STEP, emptyInput())
    return descentAhead(w, 1)
  }
  const ledge = '#'.repeat(10)
  it('karşıya geçilen çukurda, duvar dibinde ve düz yolda kadraj aşağı bakmaz', () => {
    expect(ahead({ 19: '      P', 20: ledge })).toBeCloseTo(8 * T)
    expect(ahead({ 19: '      P', 20: `${ledge}   ${ledge}` })).toBe(0)
    expect(ahead({ 18: `${' '.repeat(10)}#`, 19: `      P   #`, 20: ledge })).toBe(0)
    expect(ahead({ 19: '      P', 20: '#'.repeat(80) })).toBe(0)
  })
  it('iniş yerinin hemen altındaki diken de kadraja girer; yürüyüp düşülen derin yer de (elle oynanan Seul)', () => {
    const gap = ' '.repeat(13)
    const rows = (bottom: Record<number, string>) => ({ 19: '      P', 20: ledge, 24: `${gap}${'#'.repeat(20)}`, ...bottom })
    expect(ahead(rows({ 25: `${ledge}^^^`, 26: '#'.repeat(40) }))).toBeCloseTo(6 * T)
    expect(ahead(rows({ 27: `${ledge}${'^'.repeat(30)}` }))).toBeCloseTo(4 * T)
    expect(ahead(rows({ 27: '#'.repeat(40) }))).toBeCloseTo(7 * T)
  })
  it('hafıza taşının sahtesi önünde de gerçeği önünde de aynı kadraj', () => {
    const level = ALL_LEVELS.find((l) => l.id === 'dunhuang')!
    const w = new World(level)
    const real = new World({ ...level, map: level.map.map((r) => r.replaceAll('Ê', 'ê')) })
    let fakes = 0
    for (let ty = 1; ty < w.rows; ty++) for (let tx = 1; tx < w.cols - 5; tx++) {
      if (w.tile(tx + 1, ty) !== MEM_FAKE || !w.isSolid(tx, ty) || w.isSolid(tx, ty - 1)) continue
      fakes++
      const at = [w, real].map((v) => {
        Object.assign(v.player, { x: tx * T + 2, y: ty * T - v.player.h, grounded: true, facing: 1 })
        return descentAhead(v, 1)
      })
      expect(at[0], `${tx},${ty}`).toBe(at[1])
    }
    expect(fakes).toBeGreaterThan(0)
  })
})
