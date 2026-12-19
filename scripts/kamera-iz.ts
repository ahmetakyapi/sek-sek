/**
 * Kamera izi (19 Aralık 2026): çözücünün (ve boss botunun) gerçek bölümde bulduğu yolu oyun döngüsünün aynısıyla
 * (sabit 1/120 sn fizik + adımlar arası ara değerleme + kare başına `stepCamera`) farklı tazeleme hızlarında oynatır,
 * kameranın her karedeki yerini kaydeder ve göz yoran şeyleri sayıyla verir: hız, ivme ve sarsıntı (jerk) dağılımı,
 * yön değişimi (salınım), durunca oturma süresi ve aşım, kadraj kenarı, tazeleme hızına göre fark ve ekrana basılan
 * (cihaz pikseline yuvarlanmış) kameranın kare başına adımı.
 *
 *   npx tsx scripts/kamera-iz.ts                    # varsayılan beş senaryo × 30/60/120 Hz × telefon ve masaüstü
 *   npx tsx scripts/kamera-iz.ts istanbul --hz 60,144 --ekran telefon
 *   JSON=1 npx tsx scripts/kamera-iz.ts …           # makine için
 *
 * Senaryolar: kolay şehir (istanbul: su, halat), dikey ağırlıklı (sirnak: baca), su (sevilla), boss (istanbul arenası,
 * boss botu), hızlı koşu (kocaeli + Hızlı Koşu kuralı). Kanıt eşikleri `tests/camera.test.ts`te.
 */
import { cutTarget, observe, pixelSnap, stepCamera, type CamState } from '../game/camera'
import { backingDpr } from '../game/render'
import { ALL_LEVELS } from '../game/levels'
import { World } from '../game/sim'
import { T, emptyInput, type Input, type LevelDef } from '../game/types'
import { holdPlates, runMacro, solve } from './solver'

const STEP = 1 / 120

/** Kayıtlı yol: adım başına girdi ve plakaların oyundaki gibi tutulduğu adımlar (çözücü makro başında tutar) */
export interface Recording {
  level: LevelDef
  inputs: Input[]
  plates: Set<number>
  /** başlangıç ayarı (boss: arena bayrağına koyma) */
  setup?: (w: World) => void
}

function clean(w: World) {
  w.enemies.length = 0
  w.turrets.length = 0
}

/** Çözücünün en kısa yolunu adım adım girdiye çevirir. */
export function recordSolver(level: LevelDef, budget = 400000): Recording {
  const r = solve(level, { exitOnly: true, trace: true, budget })
  if (!r.won) throw new Error(`${level.id}: çözücü çıkışa varamadı`)
  const w = new World(level)
  clean(w)
  w.boss = null
  w.boss2 = null
  const inputs: Input[] = []
  const plates = new Set<number>()
  const step = w.step.bind(w)
  w.step = (dt: number, i: Input) => {
    inputs.push({ ...i })
    step(dt, i)
  }
  for (const m of r.path) {
    plates.add(inputs.length)
    holdPlates(w)
    runMacro(w, m, () => (w.events.length = 0))
  }
  return { level, inputs, plates, setup: (x) => ((x.boss = null), (x.boss2 = null)) }
}

/** Boss botunun dövüşünü kaydeder: botun ileri oynattığı denemeler değil, uyguladığı adımlar (aynı saatte son yazılan). */
export async function recordBoss(level: LevelDef): Promise<Recording> {
  const { fightBoss } = await import('./bossbot')
  const proto = World.prototype as unknown as { step: (dt: number, i: Input) => void }
  const orig = proto.step
  const byStep = new Map<number, Input>()
  proto.step = function (this: World, dt: number, i: Input) {
    byStep.set(Math.round(this.time / STEP), { ...i })
    orig.call(this, dt, i)
  }
  let res
  try {
    res = fightBoss(level, { seed: 7 })
  } finally {
    proto.step = orig
  }
  // modül iki kez yüklenince (CJS) yama başka World sınıfına gider, kayıt sessizce boş kalırdı
  if (byStep.size === 0) throw new Error("boss kaydı boş: World yaması tutmadı (betiği npx tsx ile ESM olarak koş)")
  const start = Math.min(...byStep.keys())
  const n = Math.round(res.seconds / STEP)
  const inputs = Array.from({ length: n }, (_, k) => byStep.get(start + k) ?? emptyInput())
  const setup = (w: World) => {
    const flag = [...w.checkpoints].sort((x, y) => y.x - x.x)[0]
    w.player.x = flag.x + 2
    w.player.y = flag.y + flag.h - w.player.h
    w.spawn = { x: w.player.x, y: w.player.y }
  }
  return { level, inputs, plates: new Set(), setup }
}

/** Renderer.resize'ın görünür dünya alanı ve tuval pikseli ölçeği (Game.tsx DPR ≤ 3, backingDpr) */
export function viewFor(cssW: number, cssH: number, deviceDpr: number) {
  const dpr = backingDpr(cssW, cssH, deviceDpr)
  const w = Math.round(cssW * dpr)
  const h = Math.round(cssH * dpr)
  const portrait = cssH > cssW
  const target = portrait ? Math.min(w / (13 * T), h / (21 * T)) : Math.min(w / (21 * T), h / (13 * T))
  const base = Math.max(1, portrait ? Math.floor(target) : Math.round(target))
  return { vw: Math.ceil(w / base) + 1, vh: Math.ceil(h / base) + 1, scale: base, dpr }
}

export const SCREENS = {
  telefon: viewFor(390, 844, 3),
  masaustu: viewFor(1440, 900, 2),
} as const

export interface Frame {
  t: number
  x: number
  y: number
  /** ekrana basılan kamera (cihaz pikseline yuvarlanmış: render.ts hdX/hdY) */
  rx: number
  ry: number
  /** karakter ortası (ara değerlenmiş) ve durumu */
  px: number
  py: number
  vx: number
  vy: number
  grounded: boolean
  dead: boolean
  /** bu karede kadraj kesildi (uzak doğuş, portal) */
  cut: boolean
}


/** Kaydı verilen tazeleme hızında oyun döngüsüyle oynatır, her karede kamerayı yazar. */
export function replay(rec: Recording, hz: number, view: { vw: number; vh: number; scale: number }, calm = false): Frame[] {
  const w = new World(rec.level)
  clean(w)
  rec.setup?.(w)
  const { vw, vh } = view
  let cam: CamState = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
  // ilk kare: oyundaki gibi oyuncuya oturmuş kamerayla başla (yarım saniye yerinde)
  for (let i = 0; i < 60; i++) stepCamera(w, cam, STEP, vw, vh, calm)
  const out: Frame[] = []
  const dt = 1 / hz
  let acc = 0
  let k = 0
  let t = 0
  while (k < rec.inputs.length && !w.complete) {
    t += dt
    acc += dt
    let prev = { x: w.player.x, y: w.player.y }
    let cut = false
    while (acc >= STEP && k < rec.inputs.length) {
      prev = { x: w.player.x, y: w.player.y }
      if (rec.plates.has(k)) holdPlates(w)
      // Renderer.capture: kameranın yola bağlı durumu her fizik adımında
      observe(w, cam, vw)
      w.step(STEP, rec.inputs[k++])
      // render.ts handle(): uzak yeniden doğuşta ve portalda kadraj kesilir
      for (const e of w.events) {
        const near = e.type === 'respawn' ? 0.6 : e.type === 'portal' && !e.partner ? 0.35 : 0
        // meydan kapısı her zaman kesilir
        const to = near || e.type === 'warp' ? cutTarget(w, cam, vw, vh, near, calm) : null
        if (to) {
          cam = { x: to[0], y: to[1] }
          cut = true
        }
      }
      w.events.length = 0
      acc -= STEP
    }
    // Renderer.blend: adımlar arası ara değerleme; ışınlanma (24 px üstü sıçrama) ara değerlenmez
    const a = Math.min(1, acc / STEP)
    const p = w.player
    const real = { x: p.x, y: p.y }
    if (Math.abs(real.x - prev.x) <= 24 && Math.abs(real.y - prev.y) <= 24) {
      p.x = prev.x + (real.x - prev.x) * a
      p.y = prev.y + (real.y - prev.y) * a
    }
    stepCamera(w, cam, dt, vw, vh, calm)
    out.push({ t, cut, x: cam.x, y: cam.y, rx: pixelSnap(cam.x, cam.y, view.scale)[4], ry: pixelSnap(cam.x, cam.y, view.scale)[5], px: p.x + p.w / 2, py: p.y + p.h / 2, vx: p.vx, vy: p.vy, grounded: p.grounded, dead: p.dead })
    p.x = real.x
    p.y = real.y
  }
  return out
}

const pct = (a: number[], q: number) => {
  if (!a.length) return 0
  const s = [...a].sort((x, y) => x - y)
  return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))]
}

/** Yön değişimi: kamera son tepe noktasından `hyst` pikselden fazla geri dönünce bir salınım sayılır. */
export function reversals(v: number[], hyst: number) {
  let n = 0
  let dir = 0
  let hi = v[0] ?? 0
  let lo = hi
  for (const x of v) {
    hi = Math.max(hi, x)
    lo = Math.min(lo, x)
    if (dir >= 0 && x < hi - hyst) {
      if (dir > 0) n++
      dir = -1
      hi = lo = x
    } else if (dir <= 0 && x > lo + hyst) {
      if (dir < 0) n++
      dir = 1
      hi = lo = x
    }
  }
  return n
}

export interface Metrics {
  secs: number
  /** px/sn: kare başına hız (dünya pikseli) */
  speedX95: number
  speedY95: number
  /** px/sn²: ivme p95 ve tepe */
  accX95: number
  accY95: number
  accYMax: number
  accXMax: number
  /** px/sn³: sarsıntı p95 (ivmenin değişimi; titreme ve "tık" duygusu) */
  jerkX95: number
  jerkY95: number
  /** dakikada yön değişimi (1 px histerezis): ileri geri salınım */
  revX: number
  revY: number
  /** dakikada küçük titreşim (0,25 px histerezis) yalnız dikeyde: kadrajın kıpırdaması */
  wobY: number
  /** karakter durunca kameranın oturma süresi (sn, p95) ve aşımı (px, tepe) */
  settle95: number
  overshoot: number
  /** karakter ortası ekranın kenar %10'luk bandında (kare oranı) */
  edge: number
  /** ekrana basılan kameranın kare başına adımı (cihaz pikseli): sabit hızda düzgün mü (p95 / ortanca) */
  stepRatio: number
}

/** Ölçüler (ölüm ve yeniden doğuş kareleri hız ve ivmeden çıkarılır: kadraj kesilir). */
export function measure(f: Frame[], hz: number, view: { vw: number; vh: number; scale: number }): Metrics {
  const dt = 1 / hz
  const gone = (i: number) => i >= 0 && (f[i].dead || f[i].cut)
  const ok = (i: number) => !gone(i) && !gone(i - 1) && !gone(i - 2) && !gone(i - 3)
  const vx: number[] = []
  const vy: number[] = []
  for (let i = 1; i < f.length; i++) {
    vx.push((f[i].x - f[i - 1].x) / dt)
    vy.push((f[i].y - f[i - 1].y) / dt)
  }
  const ax: number[] = []
  const ay: number[] = []
  const jx: number[] = []
  const jy: number[] = []
  const sx: number[] = []
  const sy: number[] = []
  for (let i = 3; i < f.length; i++) {
    if (!ok(i)) continue
    const a1x = (vx[i - 1] - vx[i - 2]) / dt
    const a0x = (vx[i - 2] - vx[i - 3]) / dt
    const a1y = (vy[i - 1] - vy[i - 2]) / dt
    const a0y = (vy[i - 2] - vy[i - 3]) / dt
    sx.push(Math.abs(vx[i - 1]))
    sy.push(Math.abs(vy[i - 1]))
    ax.push(Math.abs(a1x))
    ay.push(Math.abs(a1y))
    jx.push(Math.abs(a1x - a0x) / dt)
    jy.push(Math.abs(a1y - a0y) / dt)
  }
  // salınım: canlı karelerde kamera yolu (ölüm kesintisi ayrı parça)
  const runs: Frame[][] = []
  let cur: Frame[] = []
  for (const fr of f) {
    if (fr.dead || fr.cut) {
      if (cur.length) runs.push(cur)
      cur = fr.dead ? [] : [fr]
    } else cur.push(fr)
  }
  if (cur.length) runs.push(cur)
  let revX = 0
  let revY = 0
  let wobY = 0
  for (const r of runs) {
    revX += reversals(r.map((q) => q.x), 1)
    revY += reversals(r.map((q) => q.y), 1)
    wobY += reversals(r.map((q) => q.y), 0.25)
  }
  // duruş: karakter koşarken (|vx| > 40) durdu ve en az 1 sn yerde kımıldamadan kaldı
  const settles: number[] = []
  let overshoot = 0
  for (let i = 1; i < f.length; i++) {
    if (!(Math.abs(f[i - 1].vx) > 40 && Math.abs(f[i].vx) < 1 && f[i].grounded)) continue
    let j = i
    while (j < f.length && Math.abs(f[j].vx) < 1 && f[j].grounded && !f[j].dead && Math.abs(f[j].px - f[i].px) < 0.5) j++
    if (f[j - 1].t - f[i].t < 1) continue
    const fin = f[j - 1].x
    const dir = Math.sign(fin - f[i - 1].x) || 1
    let last = i
    for (let k = i; k < j; k++) {
      if (Math.abs(f[k].x - fin) > 0.5) last = k
      overshoot = Math.max(overshoot, (f[k].x - fin) * dir)
    }
    settles.push(f[last].t - f[i].t)
  }
  const edge = f.filter((q) => !q.dead && ((q.px - q.x) / view.vw < 0.1 || (q.px - q.x) / view.vw > 0.9 || (q.py - q.y) / view.vh < 0.1 || (q.py - q.y) / view.vh > 0.9)).length / Math.max(1, f.length)
  // ekrana basılan adım: kamera kayarken (> 30 px/sn) kare başına cihaz pikseli adımın p95'i ortancasına oranı
  const steps: number[] = []
  for (let i = 1; i < f.length; i++) if (ok(Math.max(3, i)) && Math.abs(vx[i - 1]) > 30) steps.push(Math.abs(f[i].rx - f[i - 1].rx) * view.scale)
  const mins = f.length * dt / 60
  return {
    secs: f.length * dt,
    speedX95: pct(sx, 0.95),
    speedY95: pct(sy, 0.95),
    accX95: pct(ax, 0.95),
    accY95: pct(ay, 0.95),
    accXMax: pct(ax, 1),
    accYMax: pct(ay, 1),
    jerkX95: pct(jx, 0.95),
    jerkY95: pct(jy, 0.95),
    revX: revX / mins,
    revY: revY / mins,
    wobY: wobY / mins,
    settle95: pct(settles, 0.95),
    overshoot,
    edge,
    stepRatio: pct(steps, 0.95) / Math.max(1e-6, pct(steps, 0.5)),
  }
}

/** Aynı kaydın iki tazeleme hızındaki kamera yolu arasındaki en büyük fark (px, zamana göre ara değerlenmiş) */
export function hzGap(a: Frame[], ref: Frame[]) {
  let worst = 0
  let j = 0
  // kesmeden sonraki ilk 0,1 sn sayılmaz: kesme bir fizik adımında olur, iki hızın kareleri onu farklı anda yakalar
  const cuts = [...a, ...ref].filter((q) => q.cut).map((q) => q.t)
  for (const fr of a) {
    if (fr.dead || fr.cut || cuts.some((c) => fr.t >= c - 0.05 && fr.t < c + 0.1)) continue
    while (j < ref.length - 2 && ref[j + 1].t < fr.t) j++
    const r0 = ref[j]
    const r1 = ref[j + 1] ?? r0
    if (r0.dead || r1.dead || r0.cut || r1.cut) continue
    const k = Math.max(0, Math.min(1, (fr.t - r0.t) / Math.max(1e-9, r1.t - r0.t)))
    worst = Math.max(worst, Math.abs(fr.x - (r0.x + (r1.x - r0.x) * k)), Math.abs(fr.y - (r0.y + (r1.y - r0.y) * k)))
  }
  return worst
}

const level = (id: string) => {
  const l = ALL_LEVELS.find((x) => x.id === id)
  if (!l) throw new Error(`bölüm yok: ${id}`)
  return l
}

export const SCENARIOS: Record<string, () => Promise<Recording> | Recording> = {
  'kolay-istanbul': () => recordSolver(level('istanbul')),
  'dikey-sirnak': () => recordSolver(level('sirnak')),
  'su-sevilla': () => recordSolver(level('sevilla'), 800000),
  'boss-istanbul': () => recordBoss(level('istanbul')),
  'hizli-kocaeli': () => recordSolver({ ...level('kocaeli'), fastRun: true }),
}

if (process.argv[1]?.endsWith('kamera-iz.ts')) {
  const args = process.argv.slice(2)
  const opt = (k: string) => {
    const i = args.indexOf(k)
    return i >= 0 ? args.splice(i, 2)[1] : undefined
  }
  const hzs = (opt('--hz') ?? '30,60,120').split(',').map(Number)
  const screens = (opt('--ekran') ?? 'telefon,masaustu').split(',') as (keyof typeof SCREENS)[]
  const ids = args.length ? args.map((a) => Object.keys(SCENARIOS).find((k) => k.includes(a)) ?? a) : Object.keys(SCENARIOS)
  const rows: Record<string, unknown>[] = []
  void (async () => {
    for (const id of ids) {
      const rec = await SCENARIOS[id]()
      for (const sc of screens) {
        const view = SCREENS[sc]
        const ref = replay(rec, 960, view)
        for (const hz of hzs) {
          const f = replay(rec, hz, view)
          const m = measure(f, hz, view)
          rows.push({ id, sc, hz, ...m, hzGap: hzGap(f, ref) })
        }
      }
    }
    if (process.env.JSON) {
      console.log(JSON.stringify(rows))
      return
    }
    const cols: [string, string, number][] = [['secs', 'sn', 0], ['speedY95', 'vY95', 0], ['accX95', 'aX95', 0], ['accY95', 'aY95', 0], ['accXMax', 'aXmax', 0], ['accYMax', 'aYmax', 0], ['jerkX95', 'jX95', 0], ['jerkY95', 'jY95', 0], ['revX', 'revX/dk', 1], ['revY', 'revY/dk', 1], ['wobY', 'wobY/dk', 1], ['settle95', 'otur95', 2], ['overshoot', 'aşım', 2], ['edge', 'kenar', 3], ['stepRatio', 'adım', 2], ['hzGap', 'Hzfark', 2]]
    console.log(['senaryo'.padEnd(16), 'ekran'.padEnd(9), 'Hz'.padStart(4), ...cols.map(([, h]) => h.padStart(8))].join(' '))
    for (const r of rows) console.log([String(r.id).padEnd(16), String(r.sc).padEnd(9), String(r.hz).padStart(4), ...cols.map(([k, , d]) => (r[k] as number).toFixed(d).padStart(8))].join(' '))
  })()
}
