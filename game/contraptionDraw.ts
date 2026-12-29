/**
 * Halat köprü, jimnastik çubuğu, vana ve havuz, devrilen sütun çizimi (contraptions.ts). Vektör, boyalı görünüm: dolgunun koyusundan ince
 * hat, düz bantlarla hacim, sol üstten ışık; gradyan ve `Math.random` yok. Tuval dünya birimindedir (çağıran ölçeği kurar); `lag` son fizik
 * adımından bu yana eksi süredir (saat her tazeleme hızında akıcı). Hiçbir anlam yalnız renkte değildir (ok, titreme, kesik çizgi).
 */
import { BAR, barGap, PILLARS, POOL, POOLS, ROPE_BRIDGE, bridgeEnd, landsAt, pillarLean, plankAt, poolMoving, type Pillar, type RopeBridge, type Valve } from './contraptions'
import { hallerSkin } from './stateDraw'
import { fillCaustics } from './waterLight'
import { PHYS, type Platform, type World } from './sim'
import { T, type CityKey } from './types'

type C = CanvasRenderingContext2D

export interface Frame {
  /** görünen dünya dikdörtgeni */
  x: number
  y: number
  w: number
  h: number
  /** çizim saati (sn; hareket azaltılmışsa 0) */
  t: number
  lag: number
}

const seen = (f: Frame, x: number, y: number, w: number, h: number) => x + w >= f.x && x <= f.x + f.w && y + h >= f.y && y <= f.y + f.h

function line(c: C, col: string, w: number, ...p: number[]) {
  c.beginPath()
  c.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}

function box(c: C, x: number, y: number, w: number, h: number, r: number, fill: string, edge?: string, lw = 0.7) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
  if (!edge) return
  c.strokeStyle = edge
  c.lineWidth = lw
  c.stroke()
}

function disc(c: C, x: number, y: number, r: number, fill: string, edge?: string, lw = 0.7) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
  if (!edge) return
  c.strokeStyle = edge
  c.lineWidth = lw
  c.stroke()
}

/** atış yolu noktaları (koyu halkalı açık nokta: açık ve koyu fonda okunur) ve ucunda iniş halkası */
export function dots(c: C, pts: [number, number][], ring: boolean, fade = 0) {
  pts.forEach(([x, y], i) => {
    const r = 1.5 - (i / Math.max(1, pts.length)) * 0.6
    c.globalAlpha = 1 - (fade * i) / Math.max(1, pts.length)
    disc(c, x, y, r + 0.5, 'rgba(40,30,20,0.5)')
    disc(c, x, y, r, 'rgba(255,244,190,0.95)')
  })
  c.globalAlpha = 1
  const end = pts[pts.length - 1]
  if (!ring || !end) return
  c.beginPath()
  c.ellipse(end[0], end[1], 5.5, 2.2, 0, 0, Math.PI * 2)
  c.strokeStyle = 'rgba(255,244,190,0.9)'
  c.lineWidth = 1.2
  c.stroke()
}

/* ── Halat köprü ─────────────────────────────────────────────── */

const ROPE = '#c79a58'
const ROPE_DARK = '#4e3019'

function plank(c: C, x: number, y: number, seed: number, hot: number) {
  box(c, x + 0.7, y + 0.2, T - 1.4, 4.4, 1.1, ['#a87644', '#9c6a3c', '#b3824e'][seed % 3], ROPE_DARK, 0.8)
  box(c, x + 1.6, y + 0.7, T - 3.2, 1, 0.5, 'rgba(255,232,180,0.55)')
  line(c, 'rgba(60,34,18,0.4)', 0.4, x + 3, y + 3.1, x + 8 + (seed % 4), y + 2.8)
  // düğümler
  for (const k of [2.6, T - 2.6]) disc(c, x + k, y + 1.2, 1.2, ROPE, ROPE_DARK, 0.5)
  if (hot > 0) {
    line(c, `rgba(60,24,10,${0.8 * hot})`, 0.8, x + 7, y + 0.6, x + 8.6, y + 2, x + 7.6, y + 3.2, x + 9, y + 4.4)
    c.globalAlpha = 0.35 * hot
    box(c, x + 0.7, y + 0.2, T - 1.4, 4.4, 1.1, '#ff9a4a')
    c.globalAlpha = 1
  }
}

function drawRopeBridge(c: C, w: World, b: RopeBridge, f: Frame) {
  const y = b.ty * T
  const xa = b.x0 * T
  const xb = (b.x1 + 1) * T
  if (!seen(f, xa - T, y - 2 * T, xb - xa + 2 * T, 8 * T)) return
  const t = b.dir ? Math.max(0, b.t + f.lag) : 0
  const weave = b.dir ? Math.max(0, Math.min(1, (t - bridgeEnd(b) - ROPE_BRIDGE.empty + 0.6) / 0.6)) : 1
  // kopmuş kısım: korkuluk halatı ayakta kalan uca dek çizilir, kopan ucu sarkar
  const gone = b.dir ? Math.max(0, Math.min(xb - xa, (t - ROPE_BRIDGE.warn) * ROPE_BRIDGE.speed)) : 0
  const from = b.dir > 0 ? xa + gone : xa
  const to = b.dir < 0 ? xb - gone : xb
  const sag = (x: number) => {
    const u = (x - xa) / (xb - xa)
    return 4 * u * (1 - u) * Math.min(7, 2 + (b.x1 - b.x0) * 0.35) + (b.dir ? Math.sin(t * 24 + x * 0.3) * 0.5 : Math.sin(f.t * 1.4 + x * 0.05) * 0.3)
  }
  const rail = (dy: number, x0: number, x1: number, alpha: number) => {
    if (x1 - x0 < 1) return
    c.globalAlpha = alpha
    for (const [col, w] of [[ROPE_DARK, 2.3], [ROPE, 1.3]] as const) {
      c.beginPath()
      for (let x = x0; x < x1; x += 4) c.lineTo(x, y - dy + sag(x))
      c.lineTo(x1, y - dy + sag(x1))
      c.strokeStyle = col
      c.lineWidth = w
      c.stroke()
    }
    c.globalAlpha = 1
  }
  for (let tx = b.x0; tx <= b.x1; tx++) {
    const x = tx * T
    const at = b.dir ? plankAt(b, tx) : Infinity
    const left = at - t
    if (left > 0) {
      const hot = b.dir ? Math.max(0, 1 - left / ROPE_BRIDGE.tremble) : 0
      const j = hot > 0 ? Math.sin(t * 60 + tx) * 0.8 * hot : 0
      line(c, ROPE_DARK, 1, x + T / 2, y - 13 + sag(x + T / 2), x + T / 2, y + 1)
      plank(c, x, y + Math.max(0, j), tx, hot)
      continue
    }
    // kopan kalas bir ucundan sallanıp düşer
    const d = -left
    if (d < 0.9) {
      c.save()
      c.globalAlpha = Math.min(1, (0.9 - d) * 2.5)
      c.translate(x + (b.dir > 0 ? T - 2 : 2), y + 300 * d * d)
      c.rotate(-b.dir * Math.min(1.7, d * 5) + Math.sin(d * 16) * 0.2)
      c.translate(-x - (b.dir > 0 ? T - 2 : 2), -y)
      plank(c, x, y, tx, 0)
      c.restore()
    }
    if (weave > 0) {
      const k = Math.max(0, Math.min(1, weave * 2 - (tx - b.x0) / (b.x1 - b.x0 + 1)))
      c.globalAlpha = k
      plank(c, x, y + (1 - k) * 5, tx, 0)
      c.globalAlpha = 1
    }
  }
  rail(13, from, to, 1)
  if (weave > 0 && b.dir) rail(13, xa, xb, weave)
  if (gone > 0 && gone < xb - xa) {
    const x = b.dir > 0 ? from : to
    const sway = Math.sin(t * 7) * 2
    for (const [col, lw] of [[ROPE_DARK, 2], [ROPE, 1.1]] as const) line(c, col, lw, x, y - 13 + sag(x), x - b.dir * 2 + sway, y - 5, x - b.dir + sway * 1.6, y + 5)
  }
  // iki uçtaki kazıklar: dayanağı olmayan uçtaki, son kalasla birlikte gider (havada asılı kalıyordu)
  for (const [x, side, end] of [[xa - 1.5, b.x0 - 1, b.x0], [xb + 1.5, b.x1 + 1, b.x1]] as const) {
    if (!w.isSolid(side, b.ty) && b.dir && plankAt(b, end) <= t && weave <= 0) continue
    box(c, x - 2, y - 17, 4, 19, 1.2, '#7c5230', '#38200f', 0.8)
    box(c, x - 1.3, y - 16, 1.1, 17, 0.5, 'rgba(255,226,170,0.45)')
    for (const k of [12.2, 14]) line(c, ROPE, 1.2, x - 2.3, y - k, x + 2.3, y - k + 0.5)
  }
}

/* ── Jimnastik çubuğu ────────────────────────────────────────── */

/** halka gövdenin kenarına göre çizilir: tutma ölçüsü gövdenin ortasıdır, olduğu gibi çizilince halkaya değen tutunduğunu sanıyordu (Chongqing, elle oynandı) */
const BAR_RING = BAR.reach - 7
/** dash sürerken tutunulmaz: halka sönükleşir */
const DASH_FADE = 0.25

function drawBar(c: C, x: number, y: number, t: number, near: number, ride: boolean) {
  // çubuk bize doğru uzanır: arkadaki taşıyıcı, kısalan gövde, öndeki kapak
  for (const [col, w] of [['#2e2a3a', 5.2], ['#8d94a8', 3.6], ['#dfe6f2', 1.1]] as const) {
    const o = w < 2 ? -0.9 : 0
    line(c, col, w, x - 6, y - 4.4 + o, x, y + o)
  }
  disc(c, x - 6, y - 4.4, 3.4, '#6d4a34', '#2c1a12', 0.8)
  disc(c, x - 6.8, y - 5.2, 1.1, 'rgba(255,230,190,0.6)')
  disc(c, x, y, 3.6, ride ? '#ffd86a' : '#e2574a', '#3a1420', 0.9)
  disc(c, x, y, 1.7, '#fff2d8')
  disc(c, x - 1.2, y - 1.4, 0.8, 'rgba(255,255,255,0.8)')
  if (ride || near <= 0) return
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.5)
  c.globalAlpha = near
  c.setLineDash([3, 3])
  c.beginPath()
  c.arc(x, y, BAR_RING + pulse, 0, Math.PI * 2)
  c.strokeStyle = 'rgba(40,26,20,0.35)'
  c.lineWidth = 2.4
  c.stroke()
  c.strokeStyle = near >= 1 ? 'rgba(255,240,170,0.95)' : `rgba(255,255,255,${0.4 + 0.3 * pulse})`
  c.lineWidth = 1.1
  c.stroke()
  c.setLineDash([])
  c.globalAlpha = 1
}

/** Çubuktayken "şimdi zıplarsan" yolu: teğet hız ve yerçekimi (hava denetimi yok; ipucu, fizik değil) */
function launchPath(w: World, x: number, y: number, ang: number, spin: number): [number, number][] {
  const out: [number, number][] = []
  const vx = spin * Math.cos(ang) * BAR.launch
  const vy = -spin * Math.sin(ang) * BAR.launch
  for (let i = 1; i <= 26; i++) {
    const t = i * 0.035
    const px = x + vx * t
    const py = y + vy * t + (PHYS.gravity * t * t) / 2
    if (w.isSolid(Math.floor(px / T), Math.floor((py + 6) / T))) break
    out.push([px, py])
  }
  return out
}

/* ── Vana ve havuz ───────────────────────────────────────────── */

function drawPoolBack(c: C, w: World, id: number, f: Frame, rich: boolean) {
  const d = w.duzenek!
  const q = d.pools[id]
  if (!seen(f, q.x0 * T, q.top, (q.x1 - q.x0 + 1) * T, q.bottom - q.top)) return
  const y0 = Math.max(Math.floor(q.top / T), Math.floor(f.y / T))
  const y1 = Math.min(q.bottom / T - 1, Math.floor((f.y + f.h) / T))
  const moving = poolMoving(q)
  const goal = q.full ? q.top : q.low
  const inside = (tx: number, ty: number) => d.poolOf.get(ty * w.cols + tx) === id
  const water = new Path2D()
  // satır satır bitişik parçalar: iç duvar, su, çizgiler
  for (let ty = y0; ty <= y1; ty++)
    for (let tx = q.x0; tx <= q.x1; tx++) {
      if (!inside(tx, ty) || inside(tx - 1, ty)) continue
      let n = 1
      while (inside(tx + n, ty)) n++
      const x = tx * T
      const y = ty * T
      const wide = n * T
      // havuzun içi: serin, koyu çini; boşken de havuz olduğu okunur
      c.fillStyle = 'rgba(22,44,66,0.46)'
      c.fillRect(x, y, wide, T + 0.3)
      c.beginPath()
      for (let k = 0; k <= n * 2; k++) {
        const jx = x + k * 8 + (ty % 2 ? 4 : 0)
        if (jx > x && jx < x + wide) {
          c.moveTo(jx, y)
          c.lineTo(jx, y + 8)
        }
      }
      c.moveTo(x, y + 8)
      c.lineTo(x + wide, y + 8)
      c.moveTo(x, y + 0.2)
      c.lineTo(x + wide, y + 0.2)
      c.strokeStyle = 'rgba(170,214,226,0.13)'
      c.lineWidth = 0.6
      c.stroke()
      const top = Math.max(y, q.y)
      if (top < y + T) {
        c.fillStyle = '#2f9db4'
        c.globalAlpha = 0.86
        c.fillRect(x, top, wide, y + T - top + 0.3)
        water.rect(x, top, wide, y + T - top)
        c.globalAlpha = Math.min(0.42, 0.05 + (y - q.y) / 260)
        c.fillStyle = '#0c3a5e'
        if (y > q.y) c.fillRect(x, top, wide, y + T - top + 0.3)
        c.globalAlpha = 1
        // ışık çizgileri
        for (let k = 0; k < n; k += 3) {
          const s = Math.sin(f.t * 1.2 + k * 1.7 + ty)
          line(c, 'rgba(214,250,255,0.22)', 0.9, x + k * T + 5 + s * 3, top + 9, x + k * T + 14 + s * 3, top + 9)
        }
      }
      // dolu seviyenin çizgisi (kesik) ve inik seviyenin çizgisi: suyun nereye gideceği okunur
      for (const [lvl, on] of [[q.top, !q.full || moving], [q.low, q.full || moving]] as const) {
        if (lvl < y || lvl >= y + T || !on) continue
        c.setLineDash([5, 4])
        line(c, goal === lvl && moving ? 'rgba(255,240,170,0.95)' : 'rgba(210,244,248,0.5)', goal === lvl && moving ? 1.4 : 0.8, x + 1, lvl + 1.2, x + wide - 1, lvl + 1.2)
        c.setLineDash([])
      }
      if (moving && q.y >= y && q.y < y + T)
        for (let k = 1; k < n; k += 4) {
          const up = q.full ? -1 : 1
          const ax = x + k * T
          const ay = q.y + 10 + up * ((f.t * 12) % 5)
          c.beginPath()
          c.moveTo(ax - 4, ay - up * 2)
          c.lineTo(ax, ay + up * 2.4)
          c.lineTo(ax + 4, ay - up * 2)
          c.strokeStyle = 'rgba(255,250,214,0.9)'
          c.lineWidth = 1.5
          c.stroke()
        }
    }
  if (rich) fillCaustics(c, water, f.t, 0.2)
}

/** suyun yolcunun önündeki yarı saydam örtüsü, yüz çizgisi ve üstünde duran şamandıralar */
export function drawPoolFront(c: C, w: World, f: Frame) {
  const d = w.duzenek!
  d.pools.forEach((q, id) => {
    if (q.y >= q.bottom || !seen(f, q.x0 * T, q.y, (q.x1 - q.x0 + 1) * T, q.bottom - q.y)) return
    c.fillStyle = 'rgba(70,180,200,0.32)'
    const wave = new Path2D()
    for (let ty = Math.floor(q.y / T); ty < q.bottom / T; ty++)
      for (let tx = q.x0; tx <= q.x1; tx++) {
        if (w.raw(tx, ty) !== POOL || d.poolOf.get(ty * w.cols + tx) !== id) continue
        const top = Math.max(q.y, ty * T)
        c.fillRect(tx * T, top, T + 0.2, (ty + 1) * T - top + 0.2)
        if (q.y < ty * T) continue
        const amp = poolMoving(q) ? 1.5 : 0.9
        for (let i = 0; i <= T; i += 2) {
          const y = q.y + 0.6 + Math.sin(f.t * 3 + (tx * T + i) * 0.35) * amp
          if (i) wave.lineTo(tx * T + i, y)
          else wave.moveTo(tx * T, y)
        }
      }
    c.strokeStyle = 'rgba(238,253,255,0.85)'
    c.lineWidth = 1.2
    c.stroke(wave)
  })
  for (const pl of w.platforms) if (pl.axis === 'w' && seen(f, pl.x, pl.y, pl.w, POOLS.buoy * 2)) drawBuoy(c, pl, f.t)
}

/** vana: ayak borusu ve çark (`k` 0..1: suyla dönüşü), ortası x, y; zemin `h` px aşağıda */
function drawWheel(c: C, x: number, y: number, h: number, k: number, dark: string, body: string) {
  // ayak borusu
  box(c, x - 2.4, y, 4.8, h, 1, body, dark, 0.8)
  box(c, x - 5, y + h - 3, 10, 3, 1, body, dark, 0.8)
  box(c, x - 1.6, y + 1, 1, 6, 0.5, 'rgba(255,240,210,0.5)')
  // çark: suyla birlikte döner
  c.save()
  c.translate(x, y)
  c.rotate(k * Math.PI * 1.5)
  c.beginPath()
  c.arc(0, 0, 6.2, 0, Math.PI * 2)
  c.strokeStyle = '#3c1016'
  c.lineWidth = 3.6
  c.stroke()
  c.strokeStyle = '#d8483c'
  c.lineWidth = 2.2
  c.stroke()
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    line(c, '#3c1016', 2.4, 0, 0, 5.4, 0)
    line(c, '#d8483c', 1.2, 0, 0, 5.4, 0)
  }
  c.restore()
  c.beginPath()
  c.arc(x, y, 6.6, Math.PI * 1.05, Math.PI * 1.45)
  c.strokeStyle = 'rgba(255,220,190,0.8)'
  c.lineWidth = 0.8
  c.stroke()
  disc(c, x, y, 2, '#f0c860', '#4a2c12', 0.7)
}

function drawValve(c: C, w: World, v: Valve, f: Frame, dark: string, body: string) {
  if (!seen(f, v.x - T, v.y - T, 3 * T, 3 * T)) return
  const q = w.duzenek!.pools[v.pool]
  const x = v.x + v.w / 2
  const y = v.y + 6
  const k = q ? (q.low - q.y) / Math.max(1, q.low - q.top) : 0
  drawWheel(c, x, y, v.y + v.h - y, k, dark, body)
  // değince ne olacağı: su yükselir (yukarı ok) ya da iner (aşağı ok)
  const p = w.player
  if (!q || p.dead || Math.abs(p.x + p.w / 2 - x) > 7 * T || Math.abs(p.y - v.y) > 6 * T) return
  const up = q.full ? 1 : -1
  const ay = v.y - 8 + up * Math.sin(f.t * 4) * 1.4
  c.beginPath()
  c.moveTo(x - 4.4, ay - up * 2)
  c.lineTo(x, ay + up * 3.4)
  c.lineTo(x + 4.4, ay - up * 2)
  c.closePath()
  c.fillStyle = '#bff2ff'
  c.fill()
  c.strokeStyle = '#123a52'
  c.lineWidth = 0.9
  c.stroke()
}

function drawBuoy(c: C, pl: Platform, t: number) {
  const { x, w } = pl
  const y = pl.y
  for (let i = 0; i < 2; i++) {
    const fx = i ? x + w - 9.5 : x + 1.5
    box(c, fx, y + 3, 8, 6.5, 2.6, i ? '#c23c36' : '#d8483c', '#4a1418', 0.8)
    box(c, fx + 2.8, y + 3.4, 2.4, 5.7, 0.8, '#fff0da')
    box(c, fx + 1, y + 3.8, 5.6, 1, 0.5, 'rgba(255,255,255,0.45)')
  }
  box(c, x + 0.3, y, w - 0.6, 4.4, 1.4, '#b98350', '#4e2c18', 0.9)
  box(c, x + 1.6, y + 0.5, w - 3.2, 1.1, 0.5, 'rgba(255,236,190,0.7)')
  for (let k = x + 8; k < x + w - 3; k += 8) line(c, 'rgba(70,38,20,0.55)', 0.6, k, y + 0.8, k, y + 4)
  line(c, 'rgba(240,253,255,0.8)', 0.8, x - 2 + Math.sin(t * 2.4), y + 8.6, x + 3, y + 9)
  line(c, 'rgba(240,253,255,0.8)', 0.8, x + w - 3, y + 9, x + w + 2 + Math.sin(t * 2.4 + 1), y + 8.6)
}

/* ── Devrilen sütun ──────────────────────────────────────────── */

/** dik sütun, alt sol köşesi (0,0), yukarı `n` karo */
function column(c: C, n: number, s: ReturnType<typeof hallerSkin>, crack: number) {
  const h = n * T
  // gövde: yivler ve kasnak derzleri
  box(c, 2.2, -h + 5, 11.6, h - 9, 1, s.body, s.dark, 0.9)
  box(c, 3, -h + 6, 2.6, h - 11, 1, s.light)
  box(c, 10.4, -h + 6, 2.8, h - 11, 1, 'rgba(28,18,44,0.3)')
  for (const x of [6.4, 9]) line(c, 'rgba(40,26,40,0.28)', 0.7, x, -h + 7, x, -5)
  for (let k = 1; k < n; k++) {
    line(c, s.dark, 0.6, 2.6, -k * T - 1, 13.4, -k * T - 1)
    line(c, 'rgba(255,244,214,0.4)', 0.5, 3, -k * T - 0.2, 13, -k * T - 0.2)
  }
  // başlık ve kaide
  box(c, 0.4, -h + 0.3, 15.2, 3.4, 0.9, s.light, s.dark, 0.9)
  box(c, 1.6, -h + 3.6, 12.8, 2.6, 0.9, s.body, s.dark, 0.8)
  box(c, 0.6, -4.2, 14.8, 4, 0.9, s.body, s.dark, 0.9)
  box(c, 1.6, -3.7, 12.8, 1, 0.5, 'rgba(255,244,214,0.5)')
  // dipteki kırık: sütunun devrilebilir olduğu her an okunur
  line(c, s.dark, 1.1, 2.4, -7.5, 5.4, -9.6, 7.4, -6.8, 10, -9, 13.6, -7.4)
  if (crack > 0) for (const [x, y] of [[4, -12], [9, -14], [12, -10]]) line(c, `rgba(40,20,26,${crack})`, 0.9, x, y, x + 2, y - 4, x - 0.5, y - 7)
}

/** Kuru ağaç (La Brea): sütunla aynı boy ve gövde; kabuk çizgileri, budak ve tepede kırık dallar */
function deadTree(c: C, n: number, crack: number) {
  const h = n * T
  const [bark, dark, light] = ['#8a6a50', '#3a2620', '#c09a74']
  for (const [y, dx, dy] of [[-h + 9, -9, -7], [-h + 15, 9, -8], [-h * 0.62, -8, -6]] as const) {
    const x = dx < 0 ? 4 : 12
    line(c, dark, 4, x, y, x + dx, y + dy)
    line(c, bark, 2.4, x, y, x + dx, y + dy)
  }
  c.beginPath()
  c.moveTo(0.4, 0)
  c.lineTo(3.2, -9)
  c.lineTo(3.4, -h + 4)
  c.lineTo(5.6, -h + 0.6)
  c.lineTo(7.4, -h + 4.4)
  c.lineTo(10, -h + 1.4)
  c.lineTo(12.4, -h + 5)
  c.lineTo(12.8, -9)
  c.lineTo(15.6, 0)
  c.closePath()
  c.fillStyle = bark
  c.fill()
  c.strokeStyle = dark
  c.lineWidth = 0.9
  c.stroke()
  line(c, light, 1.6, 4.9, -h + 7, 4.9, -8)
  for (let k = 0; k < n; k++) {
    const y = -k * T - 12
    line(c, 'rgba(58,38,32,0.55)', 0.8, 7.6, y, 8.4, y - 8)
    line(c, 'rgba(58,38,32,0.4)', 0.7, 10.6, y + 4, 10.2, y - 4)
  }
  disc(c, 8.6, -h * 0.45, 1.9, dark, light, 0.8)
  // dipteki kırık: devrilebilir olduğu her an okunur
  line(c, dark, 1.2, 2.4, -7.5, 5.4, -9.6, 7.4, -6.8, 10, -9, 13.6, -7.4)
  if (crack > 0) for (const [x, y] of [[4, -12], [9, -14], [12, -10]]) line(c, `rgba(40,20,26,${crack})`, 0.9, x, y, x + 2, y - 4, x - 0.5, y - 7)
}

function drawPillar(c: C, w: World, q: Pillar, f: Frame, city: CityKey) {
  const reach = (q.n + 2) * T
  const x = q.tx * T
  const y = (q.ty + 1) * T
  if (!seen(f, x - reach, y - reach, reach * 2 + T, reach + 2 * T)) return
  const s = hallerSkin(city)
  const at = q.rest && q.t >= PILLARS.settle ? q : { ...q, t: Math.max(0, q.t + f.lag) }
  const lean = pillarLean(at)
  const jit = q.s === 1 ? Math.sin(at.t * 90) * 0.7 : q.s === 3 && !q.rest ? Math.sin(at.t * 40) * (at.t > PILLARS.stay - 0.7 ? 1.3 : 0.25) : 0
  c.save()
  // devrilme yönündeki alt köşe menteşedir
  const hx = x + (q.dir > 0 ? T : 0)
  c.translate(hx + jit, y)
  c.rotate((q.dir * lean * Math.PI) / 2)
  c.translate(-hx + x, 0)
  const crack = q.s === 1 ? 0.9 : q.s === 0 ? 0 : 0.5
  if (city === 'losangeles') deadTree(c, q.n, crack)
  else column(c, q.n, s, crack)
  c.restore()
  if (q.s === 2 || q.s === 3) {
    // yerdeki kırık kaide
    box(c, x + 1.6, y - 2.6, 12.8, 2.6, 0.8, s.body, s.dark, 0.8)
    line(c, s.dark, 0.8, x + 2.5, y - 2.6, x + 5, y - 4.4, x + 8, y - 2.8, x + 11, y - 4.6, x + 13.5, y - 2.6)
  }
  const p = w.player
  const dx = x + T / 2 - (p.x + p.w / 2)
  if (q.s !== 0 || p.dead || Math.abs(dx) > 5 * T || p.y > y + PILLARS.reach || p.y < y - (q.n + 1) * T) return
  // yaklaşınca: dash'in devireceği yay ve yatacağı yer. Köprü olacaksa dolu altın, olmayacaksa kesik soluk çizgi. Köprü yalnız öbür
  // yandan vurunca kuruluyorsa altın yay ve hayalet orayı gösterir (29 Aralık 2026, kullanıcı: "Napoli'de buraya da vurulmuyor")
  const near = dx > 0 ? 1 : -1
  const other = !landsAt(w, q, near) && landsAt(w, q, -near as 1 | -1)
  const dir = (other ? -near : near) as 1 | -1
  const ok = other || landsAt(w, q, dir)
  const a = 0.55 + 0.25 * Math.sin(f.t * 4)
  const px = x + (dir > 0 ? T : 0)
  c.beginPath()
  c.arc(px, y, q.n * T - 4, -Math.PI / 2, dir > 0 ? -0.12 : -Math.PI + 0.12, dir < 0)
  c.roundRect(dir > 0 ? px : px - q.n * T, y - T, q.n * T, T, 3)
  c.setLineDash(ok ? [6, 3] : [2, 4])
  c.strokeStyle = `rgba(40,26,20,${a * 0.6})`
  c.lineWidth = ok ? 3 : 2.2
  c.stroke()
  c.strokeStyle = ok ? `rgba(255,226,130,${a + 0.2})` : `rgba(255,255,255,${a * 0.8})`
  c.lineWidth = ok ? 1.6 : 1.1
  c.stroke()
  c.setLineDash([])
  if (other || (ok && w.duzenek!.pillars.every((o) => o.s === 0))) drawStrikeHint(c, q, f, city, dir, y)
}

/**
 * Henüz hiç sütun devrilmemişken vuruşu gösteren döngü (28 Aralık 2026, kullanıcı: "vurularak düştüğü ilk engelde anlatılmalı"):
 * çift ok sütuna atılır, değdiği yerde yıldız çakar, sütunun soluk eşi devrilip köprü olur. Yolcu köprünün kurulamayacağı yandaysa
 * sonraki sütunlarda da görünür. Saat duruyorsa (hareketi azalt) çarpma ânı ile yarı yatmış eş birlikte sabit durur.
 */
function drawStrikeHint(c: C, q: Pillar, f: Frame, city: CityKey, dir: 1 | -1, y: number) {
  const k = f.t === 0 ? 0.5 : (f.t % 2.4) / 2.4
  const hitX = q.tx * T + (dir > 0 ? 0 : T)
  // yolcunun başının üstünde: ok gövdenin arkasında kaybolmaz
  const hitY = y - Math.min(q.n * T - 6, 37)
  const run = Math.min(1, k / 0.3)
  if (k < 0.34 || f.t === 0) {
    const x = hitX - dir * (6 + 34 * (1 - run * run))
    for (const back of [0, 7, 14]) {
      const a = 1 - back / 20
      const tip = x - dir * back
      line(c, `rgba(40,26,20,${0.7 * a})`, 4.6, tip - dir * 5, hitY - 5, tip, hitY, tip - dir * 5, hitY + 5)
      line(c, `rgba(110,240,214,${a})`, 2.6, tip - dir * 5, hitY - 5, tip, hitY, tip - dir * 5, hitY + 5)
    }
  }
  const flash = f.t === 0 ? 1 : k > 0.3 && k < 0.44 ? 1 - (k - 0.3) / 0.14 : 0
  if (flash > 0)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3
      line(c, `rgba(255,226,130,${flash})`, 1.8, hitX + Math.cos(a) * 4, hitY + Math.sin(a) * 4, hitX + Math.cos(a) * 9, hitY + Math.sin(a) * 9)
    }
  if (k < 0.34) return
  const lean = Math.min(1, ((k - 0.34) / 0.3) ** 2)
  const hx = q.tx * T + (dir > 0 ? T : 0)
  c.save()
  c.globalAlpha *= 0.42 * Math.min(1, (1 - k) / 0.12)
  c.translate(hx, y)
  c.rotate((dir * lean * Math.PI) / 2)
  c.translate(q.tx * T - hx, 0)
  if (city === 'losangeles') deadTree(c, q.n, 0)
  else column(c, q.n, hallerSkin(city), 0)
  c.restore()
}

/* ── Hepsi ───────────────────────────────────────────────────── */

/** Yolculardan önce çizilen parça */
export function drawDuzenek(c: C, w: World, f: Frame, city: CityKey, rich: boolean) {
  const d = w.duzenek!
  const s = hallerSkin(city)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  d.pools.forEach((_, id) => drawPoolBack(c, w, id, f, rich))
  for (const v of d.valves) drawValve(c, w, v, f, s.dark, s.body)
  for (const b of d.bridges) drawRopeBridge(c, w, b, f)
  for (const q of d.pillars) drawPillar(c, w, q, f, city)
  d.bars.forEach((b, i) => {
    if (!seen(f, b.x - 5 * T, b.y - 5 * T, 10 * T, 10 * T)) return
    const riders = [w.player, w.partner].filter((p) => p && !p.dead && p.hang === 5 && p.bar === i)
    const p = w.player
    const gap = barGap(b, p.x + p.w / 2, p.y + p.h / 2)
    drawBar(c, b.x, b.y, f.t, p.dead || p.hang ? 0 : p.dashTime > 0 ? DASH_FADE : gap <= BAR.reach ? 1 : Math.max(0, Math.min(0.95, (9 * T - gap) / (4 * T))), riders.length > 0)
    for (const r of riders) dots(c, launchPath(w, r!.x + r!.w / 2, r!.y + r!.h / 2, r!.barAng, r!.barSpin), true)
  })
}

/** düzenleyicinin karosu (sol üst köşe 0,0): bitişik karolar oyunda tek köprü, havuz, şamandıra, sütun olur */
export function drawDuzenekTile(c: C, ch: string) {
  const s = hallerSkin()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (ch === 'õ') {
    line(c, ROPE_DARK, 2, 0, 1, 8, 2, T, 1)
    line(c, ROPE, 1.1, 0, 1, 8, 2, T, 1)
    plank(c, 0, 7, 0, 0)
  } else if (ch === '°') drawBar(c, 9.5, 10, 0, 0, false)
  else if (ch === 'ù' || ch === 'Ù') {
    c.fillStyle = ch === 'Ù' ? 'rgba(47,157,180,0.86)' : 'rgba(47,157,180,0.3)'
    c.fillRect(0, 0, T, T)
    c.setLineDash([3, 2])
    line(c, 'rgba(210,244,248,0.7)', 0.7, 0, 0.5, T, 0.5)
    c.setLineDash([])
  } else if (ch === 'ÿ') drawBuoy(c, { x: 0, y: 3, w: T, h: POOLS.buoy, axis: 'w', min: 0, max: 0, dir: 1, speed: 0, dx: 0, dy: 0 }, 0)
  else if (ch === 'þ') {
    c.translate(0, T)
    column(c, 1, s, 0)
  } else drawWheel(c, 8, 7, T - 7, ch === 'Ý' ? 1 : 0, s.dark, s.body)
}
