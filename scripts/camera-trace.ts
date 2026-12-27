/**
 * Kamera izi (19 Aralık 2026): çözücünün (ve boss botunun) gerçek bölümde bulduğu yolu oyun döngüsünün aynısıyla
 * (sabit 1/120 sn fizik + adımlar arası ara değerleme + kare başına `stepCamera`) farklı tazeleme hızlarında oynatır,
 * kameranın her karedeki yerini kaydeder ve göz yoran şeyleri sayıyla verir: hız, ivme ve sarsıntı (jerk) dağılımı,
 * yön değişimi (salınım), durunca oturma süresi ve aşım, kadraj kenarı, tazeleme hızına göre fark ve ekrana basılan
 * (cihaz pikseline yuvarlanmış) kameranın kare başına adımı.
 *
 * İkinci tur (19 Aralık 2026, sahibi: "kamera hâlâ göz yoruyor; harekete, engele, bölüme göre akıcı olsun"): senaryo seti
 * hareket (ileri-geri tıkırdatma, yürü-dur), engel (yay, hareketli platform, araç, baca, basamak, düşüş), bölüm (dikey,
 * boss, hızlı koşu) ve geçişleri (bölüm başı, yeniden doğuş) kapsar; ölçüler bağlama göre de ayrılır (`CONTEXTS`).
 * Ek ölçüler: kare başına en büyük hız sıçraması, ekrandaki karakter konumunun yayılımı, katman (paralaks, bulut, güneş)
 * ve binilen platformun ekran pikseline göre kare başına adım hatası, bölüm başında ve doğuşta kadrajın kayması.
 *
 *   npx tsx scripts/camera-trace.ts                    # bütün senaryolar × 30/60/120 Hz × telefon ve masaüstü
 *   npx tsx scripts/camera-trace.ts istanbul --hz 60,144 --ekran telefon
 *   BAGLAM=1 npx tsx scripts/camera-trace.ts           # bağlam (baca, basamak, platform…) tablosu da
 *   JSON=1 npx tsx scripts/camera-trace.ts …           # makine için
 *
 * Kanıt eşikleri `tests/camera.test.ts`te.
 */
import { cutTarget, inChimney, layerShift, observe, pixelSnap, startCamera, stepCamera, type CamState } from '../game/camera'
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
  /** bu adımlarda karakter düşürülür (yeniden doğuş senaryosu; ardından girdi boştur) */
  kills?: Set<number>
}

function clean(w: World) {
  w.enemies.length = 0
  w.turrets.length = 0
}

const noBoss = (x: World) => {
  x.boss = null
  x.boss2 = null
}

/** Çözücünün en kısa yolunu adım adım girdiye çevirir. */
export function recordSolver(level: LevelDef, budget = 400000): Recording {
  const r = solve(level, { exitOnly: true, trace: true, budget })
  if (!r.won) throw new Error(`${level.id}: çözücü çıkışa varamadı`)
  const w = new World(level)
  clean(w)
  noBoss(w)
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
  return { level, inputs, plates, setup: noBoss }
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

/**
 * Elle yazılmış girdi (gerçek bölümün başında): `at(saniye)` o anın girdisini verir. İleri-geri tıkırdatma, yürü-dur gibi
 * çözücünün yapmadığı ama oyuncunun sık yaptığı hareketler.
 */
export function recordScript(level: LevelDef, secs: number, at: (t: number) => Partial<Input>): Recording {
  const inputs: Input[] = []
  let prevJump = false
  for (let k = 0; k < Math.round(secs / STEP); k++) {
    const i = { ...emptyInput(), ...at(k * STEP) }
    i.jumpPressed = i.jumpPressed || (i.jump && !prevJump)
    prevJump = i.jump
    inputs.push(i)
  }
  return { level, inputs, plates: new Set(), setup: noBoss }
}

/** Çözücü yolunun verilen oranlarında (0..1) karakteri düşürür; her düşüşten sonra 2,5 sn boş girdi (doğuş ve oturma). */
export function withKills(rec: Recording, at: number[]): Recording {
  const inputs: Input[] = []
  const kills = new Set<number>()
  let from = 0
  for (const a of at) {
    const k = Math.round(rec.inputs.length * a)
    inputs.push(...rec.inputs.slice(from, k))
    kills.add(inputs.length)
    for (let i = 0; i < Math.round(2.5 / STEP); i++) inputs.push(emptyInput())
    from = k
  }
  // doğuştan sonra yol kaldığı yerden sürmez (karakter bayrakta): yalnız düşüş ve doğuş ölçülür
  return { ...rec, inputs, kills, plates: new Set([...rec.plates].filter((p) => p < Math.round(rec.inputs.length * at[0]))) }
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

/** Bağlam etiketleri: ölçüler bunlara göre de ayrılır (karakterin o karedeki durumu) */
export const CONTEXTS = ['kos', 'tepe', 'dusus', 'duvar', 'baca', 'platform', 'yay', 'basamak', 'dash', 'dogus', 'baslangic'] as const
export type Context = (typeof CONTEXTS)[number]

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
  /** bağlam bit maskesi (CONTEXTS sırası) */
  tags: number
  /** binilen platformun (ara değerlenmiş) konumu, yoksa NaN */
  plx: number
  ply: number
}

const bit = (c: Context) => 1 << CONTEXTS.indexOf(c)

/**
 * Kaydı verilen tazeleme hızında oyun döngüsüyle oynatır, her karede kamerayı yazar.
 * `start: 'warm'` (varsayılan) kamera yarım saniye yerinde oturmuş başlar; `'game'` Renderer.setLevel gibi karakteri
 * ekranın ortasına alan ilk kadrajdan başlar (bölüm başı ölçüsü).
 */
export function replay(rec: Recording, hz: number, view: { vw: number; vh: number; scale: number }, calm = false, start: 'warm' | 'game' = 'warm'): Frame[] {
  const w = new World(rec.level)
  clean(w)
  rec.setup?.(w)
  const { vw, vh } = view
  let cam: CamState = { x: w.player.x - vw / 2, y: w.player.y - vh / 2 }
  if (start === 'game') {
    // render.ts setLevel ile aynı ilk kadraj
    const [x, y] = startCamera(w, vw, vh, calm)
    cam = { x, y }
  } else {
    // ilk kare: oyuncuya oturmuş kamerayla başla (yarım saniye yerinde)
    for (let i = 0; i < 60; i++) stepCamera(w, cam, STEP, vw, vh, calm)
  }
  const out: Frame[] = []
  const dt = 1 / hz
  let acc = 0
  let k = 0
  let t = 0
  let lastFeet = w.player.y + w.player.h
  let stairAt = -9
  let springAt = -9
  let respawnAt = -9
  let wasGround = w.player.grounded
  while (k < rec.inputs.length && !w.complete) {
    t += dt
    acc += dt
    let prev = { x: w.player.x, y: w.player.y }
    let prevPl = new Map<object, { x: number; y: number }>()
    let cut = false
    while (acc >= STEP && k < rec.inputs.length) {
      prev = { x: w.player.x, y: w.player.y }
      prevPl = new Map(w.platforms.map((pl) => [pl, { x: pl.x, y: pl.y }]))
      if (rec.plates.has(k)) holdPlates(w)
      if (rec.kills?.has(k)) w.kill()
      // Renderer.capture: kameranın yola bağlı durumu her fizik adımında
      observe(w, cam, vw)
      w.step(STEP, rec.inputs[k++])
      // render.ts handle(): uzak yeniden doğuşta ve portalda kadraj kesilir
      for (const e of w.events) {
        if (e.type === 'spring') springAt = t
        if (e.type === 'respawn') respawnAt = t
        const near = e.type === 'respawn' ? 0.6 : e.type === 'portal' && !e.partner ? 0.35 : 0
        // meydan kapısı her zaman kesilir
        const to = near || e.type === 'warp' ? cutTarget(w, cam, vw, vh, near, calm) : null
        if (to) {
          cam = { x: to[0], y: to[1] }
          cut = true
        }
      }
      w.events.length = 0
      const p = w.player
      if (p.grounded && !wasGround) {
        const d = lastFeet - (p.y + p.h)
        if (Math.abs(d) > 1 && Math.abs(d) <= 1.6 * T) stairAt = t
      }
      if (p.grounded) lastFeet = p.y + p.h
      wasGround = p.grounded
      acc -= STEP
    }
    // Renderer.blend: adımlar arası ara değerleme; ışınlanma (24 px üstü sıçrama) ara değerlenmez
    const a = Math.min(1, acc / STEP)
    const p = w.player
    const real = { x: p.x, y: p.y }
    const lerp = (o: { x: number; y: number }, q: { x: number; y: number } | undefined) => {
      if (!q || Math.abs(o.x - q.x) > 24 || Math.abs(o.y - q.y) > 24) return { x: o.x, y: o.y }
      return { x: q.x + (o.x - q.x) * a, y: q.y + (o.y - q.y) * a }
    }
    const pl = p.onPlatform
    const plPos = pl ? lerp(pl, prevPl.get(pl)) : null
    const m = lerp(p, prev)
    p.x = m.x
    p.y = m.y
    stepCamera(w, cam, dt, vw, vh, calm)
    let tags = 0
    if (p.grounded && Math.abs(p.vx) > 40) tags |= bit('kos')
    if (!p.grounded && !p.swim && Math.abs(p.vy) < 60 && p.wallDir === 0) tags |= bit('tepe')
    if (!p.grounded && !p.swim && p.vy > 150) tags |= bit('dusus')
    if (p.wallDir !== 0) tags |= bit('duvar')
    if (!p.dead && inChimney(w)) tags |= bit('baca')
    if (pl) tags |= bit('platform')
    if (t - springAt < 0.8) tags |= bit('yay')
    if (t - stairAt < 0.6) tags |= bit('basamak')
    if (p.dashTime > 0) tags |= bit('dash')
    if (t - respawnAt < 1.5) tags |= bit('dogus')
    if (t < 1.5) tags |= bit('baslangic')
    const snap = pixelSnap(cam.x, cam.y, view.scale)
    out.push({ t, cut, x: cam.x, y: cam.y, rx: snap[4], ry: snap[5], px: p.x + p.w / 2, py: p.y + p.h / 2, vx: p.vx, vy: p.vy, grounded: p.grounded, dead: p.dead, tags, plx: plPos?.x ?? NaN, ply: plPos?.y ?? NaN })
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
  /** px/sn³: sarsıntının p99'u (tek tük ama göze batan "tık"lar) */
  jerkX99: number
  jerkY99: number
  /** px/sn: kare başına en büyük hız değişimi (dash hariç yatayda): gerçek bir hız kırılması Hz'den bağımsız kalır */
  dvX: number
  dvY: number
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
  /** karakterin ekrandaki konumunun standart sapması (ekran oranı): kadraj karakteri ne kadar oynatıyor */
  scrSdX: number
  scrSdY: number
  /** binilen platformla karakterin ekrandaki göreli kayması (cihaz pikseli, p95; eski: ön tamponda tam dünya pikseli) */
  plJitOld: number
  plJitNew: number
}

/** Ölçüler (ölüm ve yeniden doğuş kareleri hız ve ivmeden çıkarılır: kadraj kesilir). `only`: yalnız bu bağlamdaki kareler. */
export function measure(f: Frame[], hz: number, view: { vw: number; vh: number; scale: number }, only?: Context): Metrics {
  const dt = 1 / hz
  const gone = (i: number) => i >= 0 && (f[i].dead || f[i].cut)
  const ok = (i: number) => !gone(i) && !gone(i - 1) && !gone(i - 2) && !gone(i - 3)
  const want = (i: number) => !only || (f[i].tags & bit(only)) !== 0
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
  let dvX = 0
  let dvY = 0
  const dashBit = bit('dash')
  for (let i = 3; i < f.length; i++) {
    if (!ok(i) || !want(i)) continue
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
    // dash'te yatay üs bilerek anlık değişir (smoothness.md): hız kırılmasına sayılmaz
    if (!((f[i].tags | f[i - 1].tags | f[i - 2].tags) & dashBit)) dvX = Math.max(dvX, Math.abs(vx[i - 1] - vx[i - 2]))
    dvY = Math.max(dvY, Math.abs(vy[i - 1] - vy[i - 2]))
  }
  // salınım: canlı karelerde kamera yolu (ölüm kesintisi ayrı parça); bağlam seçiliyse yalnız o karelerin ardışık parçaları
  const runs: Frame[][] = []
  let cur: Frame[] = []
  for (let i = 0; i < f.length; i++) {
    const fr = f[i]
    if (fr.dead || fr.cut || !want(i)) {
      if (cur.length) runs.push(cur)
      cur = fr.dead || !want(i) ? [] : [fr]
    } else cur.push(fr)
  }
  if (cur.length) runs.push(cur)
  let revX = 0
  let revY = 0
  let wobY = 0
  let live = 0
  for (const r of runs) {
    revX += reversals(r.map((q) => q.x), 1)
    revY += reversals(r.map((q) => q.y), 1)
    wobY += reversals(r.map((q) => q.y), 0.25)
    live += r.length
  }
  // duruş: karakter koşarken (|vx| > 40) durdu ve en az 1 sn yerde kımıldamadan kaldı
  const settles: number[] = []
  let overshoot = 0
  for (let i = 1; i < f.length; i++) {
    if (!want(i) || !(Math.abs(f[i - 1].vx) > 40 && Math.abs(f[i].vx) < 1 && f[i].grounded)) continue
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
  const sel = f.filter((q, i) => !q.dead && want(i))
  const edge = sel.filter((q) => (q.px - q.x) / view.vw < 0.1 || (q.px - q.x) / view.vw > 0.9 || (q.py - q.y) / view.vh < 0.1 || (q.py - q.y) / view.vh > 0.9).length / Math.max(1, sel.length)
  // ekrana basılan adım: kamera kayarken (> 30 px/sn) kare başına cihaz pikseli adımın p95'i ortancasına oranı
  const steps: number[] = []
  for (let i = 1; i < f.length; i++) if (want(i) && ok(Math.max(3, i)) && Math.abs(vx[i - 1]) > 30) steps.push(Math.abs(f[i].rx - f[i - 1].rx) * view.scale)
  const sd = (a: number[]) => {
    if (a.length < 2) return 0
    const m = a.reduce((s, v) => s + v, 0) / a.length
    return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length)
  }
  // binilen platform: eski çizim ön tamponda tam dünya pikseline (rect yuvarlar), karakter ekran pikseline; yeni çizim
  // platformu da ekran pikseline oturtur (render.ts drawPlanksHD)
  const plOld: number[] = []
  const plNew: number[] = []
  for (let i = 0; i < f.length; i++) {
    const q = f[i]
    if (!want(i) || Number.isNaN(q.plx) || q.dead) continue
    const sc = view.scale
    const hero = (v: number, cam: number) => Math.round((v - cam) * sc)
    const ideal = (v: number, cam: number) => (v - cam) * sc
    for (const [v, cam] of [[q.plx, q.rx], [q.ply, q.ry]] as const) {
      const cx = Math.floor(cam)
      const off = Math.round((cam - cx) * sc)
      const old = (Math.round(v) - cx) * sc - off
      plOld.push(Math.abs(old - ideal(v, cam)))
      plNew.push(Math.abs(hero(v, cam) - ideal(v, cam)))
    }
  }
  const mins = live * dt / 60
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
    jerkX99: pct(jx, 0.99),
    jerkY99: pct(jy, 0.99),
    dvX,
    dvY,
    revX: mins > 0 ? revX / mins : 0,
    revY: mins > 0 ? revY / mins : 0,
    wobY: mins > 0 ? wobY / mins : 0,
    settle95: pct(settles, 0.95),
    overshoot,
    edge,
    stepRatio: pct(steps, 0.95) / Math.max(1e-6, pct(steps, 0.5)),
    scrSdX: sd(sel.map((q) => (q.px - q.x) / view.vw)),
    scrSdY: sd(sel.map((q) => (q.py - q.y) / view.vh)),
    plJitOld: pct(plOld, 0.95),
    plJitNew: pct(plNew, 0.95),
  }
}

/**
 * Katmanların ekran pikseline göre kare başına adım hatası (cihaz pikseli, p95): kamera kayarken her katmanın ekrandaki
 * yer değişimi, kesintisiz kameranın o katmana düşen payından ne kadar sapıyor.
 * - `eski`: a3769b2 Akıcı/Otomatik-hafif çizimi (dünya çözünürlüklü tamponda tampon pikseline yuvarlanmış katman, eski
 *   `pixelSnap`: kesir `scale`e yuvarlanınca taşınmıyordu),
 * - `zenginEski`: a3769b2 zengin kademe (`layerShift`, eski `pixelSnap`; kesir taşınmayınca katman bir ölçek sıçrıyordu),
 * - `yeni`: paralaks turu (19 Aralık 2026), iki kademede de katman ekranda `round(-hd · f · ölçek)` (Akıcı: `drawParallax`
 *   ana tuvalde; zengin: tamponda `layerShift`), bulut kesintisiz, güneş ekranda sabit.
 * Güneş ve bulutun eski çiziminde kusur konum değil tamponda karışan kenardı; bu ölçüt yalnız konuma bakar.
 */
export function layerJitter(f: Frame[], view: { scale: number }, bk: number) {
  const sc = view.scale
  const out: Record<string, { eski: number; zenginEski: number; yeni: number }> = {}
  const kinds: [string, number][] = [['gunes', 0], ['bulut', 0.04], ['uzak', 0.12], ['orta', 0.25], ['yakin', 0.45]]
  for (const [name, fac] of kinds) {
    const errs: Record<'eski' | 'zenginEski' | 'yeni', number[]> = { eski: [], zenginEski: [], yeni: [] }
    let prev: Record<'eski' | 'zenginEski' | 'yeni', number> | null = null
    let pi = NaN
    for (let i = 0; i < f.length; i++) {
      const q = f[i]
      if (q.dead || q.cut) {
        prev = null
        continue
      }
      // eski pixelSnap: offX scale'e ulaşabiliyordu
      const ocx = Math.floor(q.x)
      const ooff = Math.round((q.x - ocx) * sc)
      const ohd = ocx + ooff / sc
      const ofx = ooff / sc
      const hd = q.rx
      const ideal = -q.x * fac * sc
      let cur: Record<'eski' | 'zenginEski' | 'yeni', number>
      if (name === 'gunes') cur = { eski: 0, zenginEski: 0, yeni: 0 }
      else if (name === 'bulut') cur = { eski: -ohd * fac * sc, zenginEski: -ohd * fac * sc, yeni: -hd * fac * sc }
      else {
        cur = {
          eski: Math.round((-(ohd * fac) + ofx) * bk) / bk * sc - ooff,
          zenginEski: layerShift(ohd, fac, sc) * sc - ooff,
          yeni: Math.round((layerShift(hd, fac, sc) - (hd - Math.floor(hd))) * sc),
        }
      }
      if (prev && Math.abs(q.x - f[i - 1].x) * sc > 0.05) {
        for (const k of ['eski', 'zenginEski', 'yeni'] as const) errs[k].push(Math.abs(cur[k] - prev[k] - (ideal - pi)))
      }
      prev = cur
      pi = ideal
    }
    out[name] = { eski: pct(errs.eski, 0.95), zenginEski: pct(errs.zenginEski, 0.95), yeni: pct(errs.yeni, 0.95) }
  }
  return out
}

/** Bölüm başı ya da doğuş penceresi: ilk `secs` saniyede kadrajın toplam kayması (px) ve en büyük hızı (px/sn) */
export function settleWindow(f: Frame[], hz: number, from: number, secs = 1.2) {
  const dt = 1 / hz
  let i0 = f.findIndex((q) => q.t >= from)
  if (i0 < 0) return { move: 0, peak: 0, dv: 0 }
  // doğuş: ölüm karelerinden sonraki ilk canlı kare
  while (i0 < f.length && f[i0].dead) i0++
  let move = 0
  let peak = 0
  let dv = 0
  let pv = 0
  for (let i = i0 + 1; i < f.length && f[i].t - f[i0].t < secs; i++) {
    if (f[i].cut) {
      pv = 0
      continue
    }
    const v = Math.hypot(f[i].x - f[i - 1].x, f[i].y - f[i - 1].y) / dt
    move += v * dt
    peak = Math.max(peak, v)
    if (i > i0 + 1) dv = Math.max(dv, Math.abs(v - pv))
    pv = v
  }
  return { move, peak, dv }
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

/** İleri-geri tıkırdatma: sağ ve sol `half` saniyede bir yer değiştirir (oyuncu yerinde sallanır, joystick titrer) */
const tap = (half: number) => (t: number) => (t < 0.6 ? { right: true } : Math.floor((t - 0.6) / half) % 2 ? { left: true } : { right: true })

export const SCENARIOS: Record<string, () => Promise<Recording> | Recording> = {
  'kolay-istanbul': () => recordSolver(level('istanbul')),
  'dikey-sirnak': () => recordSolver(level('sirnak')),
  'su-sevilla': () => recordSolver(level('sevilla'), 800000),
  'boss-istanbul': () => recordBoss(level('istanbul')),
  'hizli-kocaeli': () => recordSolver({ ...level('kocaeli'), fastRun: true }),
  // yaylar (12) ve iki eksende hareketli platformlar
  'yay-malatya': () => recordSolver(level('malatya')),
  // binilen araçlar (tekne) ve uzun yatay bölüm
  'arac-amsterdam': () => recordSolver(level('amsterdam'), 800000),
  // hızlı yön değiştirme: 0,18 sn ve 0,35 sn'de bir sağ-sol (8 sn), ardından yürü-dur
  'ileri-geri': () => recordScript(level('istanbul'), 12, (t) => (t < 5 ? tap(0.18)(t) : t < 8 ? tap(0.35)(t - 5) : Math.floor((t - 8) / 0.5) % 2 ? {} : { right: true })),
  'yuru-dur': () => recordScript(level('istanbul'), 10, (t) => (t % 2 < 0.8 ? { right: true } : {})),
  // yeniden doğuş: İstanbul yolunun üç yerinde düşüş (yakın doğuş yayla kayar, uzak doğuş kesilir)
  'dogus-istanbul': () => withKills(recordSolver(level('istanbul')), [0.18, 0.3, 0.55]),
}

if (process.argv[1]?.endsWith('camera-trace.ts')) {
  const args = process.argv.slice(2)
  const opt = (k: string) => {
    const i = args.indexOf(k)
    return i >= 0 ? args.splice(i, 2)[1] : undefined
  }
  const hzs = (opt('--hz') ?? '30,60,120').split(',').map(Number)
  const screens = (opt('--ekran') ?? 'telefon,masaustu').split(',') as (keyof typeof SCREENS)[]
  const ids = args.length ? args.map((a) => Object.keys(SCENARIOS).find((k) => k.includes(a)) ?? a) : Object.keys(SCENARIOS)
  const rows: Record<string, unknown>[] = []
  const ctxRows: Record<string, unknown>[] = []
  void (async () => {
    for (const id of ids) {
      const rec = await SCENARIOS[id]()
      for (const sc of screens) {
        const view = SCREENS[sc]
        const ref = replay(rec, 960, view)
        const idle: Recording = { ...rec, inputs: rec.inputs.slice(0, Math.round(1.5 / STEP)).map(() => emptyInput()), kills: undefined }
        for (const hz of hzs) {
          const f = replay(rec, hz, view)
          const m = measure(f, hz, view)
          // bölüm başı: aynı kayıt, ilk 1,5 sn girdisiz (karakter koşarken ölçülen kayma takipti, açılış kayması değil)
          const g = replay(idle, hz, view, false, 'game')
          const start = settleWindow(g, hz, 0)
          const respawns = f.filter((q, i) => i > 0 && f[i - 1].dead && !q.dead).map((q) => q.t)
          const dog = respawns.map((t0) => settleWindow(f, hz, t0))
          const lay = layerJitter(f, view, 1)
          rows.push({
            id, sc, hz, ...m, hzGap: hzGap(f, ref),
            startMove: start.move, startPeak: start.peak, startDv: start.dv,
            dogMove: dog.length ? Math.max(...dog.map((d) => d.move)) : 0, dogPeak: dog.length ? Math.max(...dog.map((d) => d.peak)) : 0, dogDv: dog.length ? Math.max(...dog.map((d) => d.dv)) : 0,
            layYakinOld: lay.yakin.eski, layYakinRichOld: lay.yakin.zenginEski, layYakinNew: lay.yakin.yeni,
            layUzakOld: lay.uzak.eski, layUzakRichOld: lay.uzak.zenginEski, layUzakNew: lay.uzak.yeni,
            layOrtaOld: lay.orta.eski, layOrtaNew: lay.orta.yeni, bulutNew: lay.bulut.yeni, gunesNew: lay.gunes.yeni,
          })
          if (process.env.BAGLAM) for (const c of CONTEXTS) {
            const n = f.filter((q) => q.tags & bit(c)).length
            if (n < hz * 0.5) continue
            ctxRows.push({ id, sc, hz, ctx: c, n: n / hz, ...measure(f, hz, view, c) })
          }
        }
      }
    }
    if (process.env.JSON) {
      console.log(JSON.stringify({ rows, ctxRows }))
      return
    }
    const cols: [string, string, number][] = [['secs', 'sn', 0], ['accYMax', 'aYmax', 0], ['jerkX95', 'jX95', 0], ['jerkY95', 'jY95', 0], ['dvX', 'dvX', 0], ['dvY', 'dvY', 0], ['revX', 'revX/dk', 1], ['revY', 'revY/dk', 1], ['wobY', 'wobY/dk', 1], ['scrSdY', 'sdY', 3], ['overshoot', 'aşım', 2], ['edge', 'kenar', 3], ['stepRatio', 'adım', 2], ['hzGap', 'Hzfark', 2], ['startMove', 'başKay', 0], ['dogPeak', 'doğHız', 0]]
    console.log(['senaryo'.padEnd(16), 'ekran'.padEnd(9), 'Hz'.padStart(4), ...cols.map(([, h]) => h.padStart(8))].join(' '))
    for (const r of rows) console.log([String(r.id).padEnd(16), String(r.sc).padEnd(9), String(r.hz).padStart(4), ...cols.map(([k, , d]) => (r[k] as number).toFixed(d).padStart(8))].join(' '))
    if (ctxRows.length) {
      console.log('\nbağlam')
      for (const r of ctxRows) console.log([String(r.id).padEnd(16), String(r.sc).padEnd(9), String(r.hz).padStart(4), String(r.ctx).padEnd(9), ...(['n', 'jerkY95', 'jerkX95', 'dvY', 'revX', 'revY'] as const).map((k) => (r[k] as number).toFixed(1).padStart(9))].join(' '))
    }
  })()
}

