/**
 * Şehir manzarası ressamı: `art.ts`'in üç katmanını 4 kat çözünürlükte kurar, araya hava koyar, el titremesi verir ve gerçek
 * fırça darbeleriyle (iri → ince dört kat, biçimin yönünü izleyen kıvrık vuruşlar) yağlıboya manzaraya çevirir. Çıktı öbür
 * şehirlerin manzarasıyla aynı yoldan yüklenir: `public/images/<şehir>.webp` + `game/sceneFocus.json` odağı.
 *
 *   node scripts/art/scenery.cjs <şehir ...> [--cikti=dizin] [--ham] [--parca=1/3]
 *
 * --cikti  deneme dizini (verilmezse public/images'e yazar) · --ham  boyamadan önceki birleşimi de yazar
 * Aynı kod hep aynı resmi verir (tohumlu). Şehir başına ~10 sn (tek çekirdek). Sonra: npx tsx scripts/art/postcards.ts <şehir ...> (küçük kartlar).
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const sharp = require('sharp')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const val = (f, d) => (args.find((a) => a.startsWith(`--${f}=`)) || `=${d}`).split('=')[1]
const outDir = val('cikti', path.join(root, 'public', 'images'))
const raw = args.includes('--ham')
const [part, parts] = val('parca', '1/1').split('/').map(Number)
const cities = args.filter((a) => !a.startsWith('--')).filter((_, i) => i % parts === part - 1)

/** kadraj düzeltmesi: şehir → [uzak, orta, yakın] katmanın yana kayması (dünya pikseli); yazılmayan şehirde kadraj kendiliğinden kurulur */
const SHIFT = { losangeles: [-68, -68], selanik: [0, 0, -324], mostar: [0, -82, 92], mumbai: [0, -20, 8], nara: [0, 0, 163] }

/** sayfada koşar: bir şehrin manzarasını boyar, [boyalı, ham] PNG adresleri döner */
async function paint({ city, gok, shift }) {
  const S = window.S
  const K = 4, W = 1920, H = 1080
  const s = S.CITY[city], mood = S.moodOf(s)
  let seed = 7
  for (const ch of city) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  const rnd = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const make = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv }
  const hex = (h) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join()},${a})`
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
  /** yumuşak değer gürültüsü, 0..1 */
  const field = (cell) => {
    const n = 64, g = Float32Array.from({ length: n * n }, rnd)
    return (x, y) => {
      const u = x / cell, v = y / cell, i = Math.floor(u), j = Math.floor(v)
      const a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b)
      const at = (m, k) => g[((k % n + n) % n) * n + ((m % n + n) % n)]
      return (at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q
    }
  }
  /** cetvel çizgisi yerine el çizgisi: katman düşük genlikli iki dalgayla bükülür */
  const wobble = (src) => {
    const w = src.width, h = src.height, c = src.getContext('2d'), a = c.getImageData(0, 0, w, h), out = c.createImageData(w, h)
    const A = new Uint32Array(a.data.buffer), O = new Uint32Array(out.data.buffer)
    const fx = field(64), fy = field(64), gx = field(170), gy = field(170)
    // katman yanlardan kendine eklenir: bükülme iki uçta söner ki ek yeri kırılmasın
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = Math.min(1, x / 160, (w - 1 - x) / 160)
      const sx = Math.round(x + ((fx(x, y) - 0.5) * 3 + (gx(x, y) - 0.5) * 5) * e)
      const sy = Math.round(y + ((fy(x, y) - 0.5) * 3 + (gy(x, y) - 0.5) * 4) * e)
      if (sy >= 0) O[y * w + x] = A[Math.min(h - 1, sy) * w + ((sx % w) + w) % w]
    }
    c.putImageData(out, 0, 0)
    return src
  }
  /** bir birimlik sütunların basamağını eritir: bulanık kopyanın saydamlığı yeniden keskinleşir, renk yumuşak kalır */
  const smooth = (src) => {
    const w = src.width, h = src.height, cv = make(w, h), c = cv.getContext('2d', { willReadFrequently: true })
    c.filter = 'blur(3px)'
    for (const x of [-w, 0, w]) c.drawImage(src, x, 0)
    const im = c.getImageData(0, 0, w, h), d = im.data
    for (let k = 3; k < d.length; k += 4) d[k] = Math.max(0, Math.min(255, (d[k] - 128) * 3 + 128))
    c.filter = 'none'
    c.putImageData(im, 0, 0)
    // ince ayrıntı (pencere, tel) özgün katmandan geri gelir; dış hat yumuşak kalır
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.8
    c.drawImage(src, 0, 0)
    return cv
  }
  /** katmanın her sütunda tepesi (yalnız dolu piksel), katman px */
  const crest = (lay) => {
    const w = lay.width, h = lay.height, d = lay.getContext('2d').getImageData(0, 0, w, h).data
    return Int32Array.from({ length: w }, (_, x) => { let y = 0; while (y < h && d[(y * w + x) * 4 + 3] < 200) y++; return y })
  }

  /**
   * Hacim: düz boyanmış yüzey (duvar, dam, yamaç) güneşe bakan yanından öbür yana döner, üstündeki saçağın gölgesini alır ve doku taşır.
   * Yüzey, satır boyunca aynı kalan renktir; pencere gibi kısa kesintiler yüzeyi bölmez. Dönüş: pikselin ışık payı (-1..1).
   */
  const relief = (lay) => {
    const w = lay.width, h = lay.height, d = lay.getContext('2d').getImageData(0, 0, w, h).data
    const far = (a, b) => Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2])
    const turn = new Float32Array(w * h), GAP = 26
    for (let y = 0; y < h; y++) for (let x = 0; x < w;) {
      const k = (y * w + x) * 4
      if (d[k + 3] < 200) { x++; continue }
      let end = x
      for (let i = x + 1; i < w && i - end <= GAP; i++) { const m = (y * w + i) * 4; if (d[m + 3] < 200) break; if (far(k, m) < 42) end = i }
      const len = end - x + 1
      // geniş yamaç, dar kenar çizgisi ve katmanın iki ucuna değen yüzey dönmez (ek yeri görünmesin); kalanı kutu gibidir:
      // aydınlık bir ön yüz, güneşin öbür yanında dörtte bir ende gölgeli yan yüz
      const force = len < 12 || len > 300 || x < 2 || end > w - 3 ? 0 : Math.min(1, len / 40)
      if (force) for (let i = x; i <= end; i++) {
        const u = left ? (i - x) / len : (end - i) / len, side = Math.max(0, Math.min(1, (u - 0.74) * len / 5))
        turn[y * w + i] = ((0.42 - u * 0.4) * (1 - side) - 0.72 * side) * force
      }
      x = end + 1
    }
    // satırlar birbirine yedirilir: dönüş yumuşak bir yüzey gibi okunur
    const out = new Float32Array(w * h), R = 9
    for (let x = 0; x < w; x++) {
      let sum = 0
      for (let y = -R; y < h; y++) { if (y + R < h) sum += turn[(y + R) * w + x]; if (y - R - 1 >= 0) sum -= turn[(y - R - 1) * w + x]; if (y >= 0) out[y * w + x] = sum / (R * 2 + 1) }
      // saçak: en az 12 px süren bir rengin bittiği yerin altı gölgede
      let from = 0, cast = 0
      for (let y = 1; y < h; y++) {
        const k = (y * w + x) * 4
        if (d[k + 3] < 200) { from = y; cast = 0; continue }
        if (y > 3 && far(k, k - 12 * w) > 66) { if (y - from > 12) cast = 1; from = y }
        out[y * w + x] -= cast * 0.55
        cast *= 0.9
      }
    }
    return out
  }

  const L = S.buildLayers(city, K)
  const cv = make(W, H), c = cv.getContext('2d', { willReadFrequently: true })
  const calm = (col, t) => mix(col, Array(3).fill(col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11), t)
  const horizon = calm(mix(hex(s.sky[2]), mood.key, 0.34), 0.08)
  // zeminin oyundaki üst çizgisi ekranın ~%77'sinde: katmanın tabanı (dipten 22 birim yukarısı) oraya oturur
  const BASE = Math.round(H * 0.8), top = BASE - (S.LAYER_H - 22) * K
  // gök: şehrin renkleri biraz soldurulur, bulut ve fırça izi ortak gök resminden
  const g = c.createLinearGradient(0, 0, 0, BASE)
  g.addColorStop(0, css(calm(mix(hex(s.sky[0]), mood.shade, 0.12), 0.1))); g.addColorStop(0.5, css(calm(hex(s.sky[1]), 0.04))); g.addColorStop(0.92, css(horizon))
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  const flip = rnd() < 0.5, zoom = 1.05 + rnd() * 1.1
  const sky = make(W, H), sc = sky.getContext('2d')
  sc.translate(flip ? W : 0, 0); sc.scale(flip ? -1 : 1, 1)
  sc.drawImage(gok, -rnd() * (zoom - 1) * W, -rnd() * (zoom - 1) * H, W * zoom, H * zoom)
  c.globalCompositeOperation = 'soft-light'; c.drawImage(sky, 0, 0)
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.24; c.drawImage(sky, 0, 0); c.globalAlpha = 1
  const left = s.sun ? s.sun.x < 0.5 : rnd() < 0.5
  const sx = W * (s.sun ? s.sun.x : left ? 0.2 : 0.8), sy = H * (s.sun ? 0.2 + s.sun.y * 0.3 : 0.3)
  const glow = c.createRadialGradient(sx, sy, 0, sx, sy, W * 0.5), core = mix(mood.key, [255, 240, 205], 0.5)
  for (const [r, col, a] of [[0, core, s.sun ? 0.95 : 0.4], [0.025, core, s.sun ? 0.86 : 0.38], [0.05, mood.key, 0.44], [0.2, mood.key, 0.24], [1, mood.key, 0]]) glow.addColorStop(r, css(col, a * mood.power))
  c.fillStyle = glow; c.fillRect(0, 0, W, H)

  // katmanlar: arkadan öne hava incelir; ışık güneşin yanından gelir, alt katlar serin gölgede kalır
  let focus = [0.5, 0.45], tall = 0
  /** gürültü katmanın iki ucunda aynı değere varır: yan yana gelince ek yeri görünmez */
  const loop = (f, x, y, w, o) => { const t = Math.max(0, (x - w * 0.75) / (w * 0.25)); return t ? f(x + o, y) * (1 - t) + f(x + o - w, y) * t : f(x + o, y) }
  const patch = field(330), hue = field(140), clump = field(26), grain = field(9), want = left ? [0.66, 0.34] : [0.32, 0.68]
  ;[[L.far, 0, 0.2], [L.mid, 0.5, 0.05], [L.near, 1, 0]].forEach(([src, depth, air], n) => {
    const lay = wobble(smooth(src)), w = lay.width, h = lay.height
    const crown = crest(lay), lc = lay.getContext('2d'), form = relief(lay)
    // gölge yumuşatılmış tepeden iner: tek bir kule ya da direk altındaki dağa sütun gölgesi bırakmaz
    let brow = Float32Array.from(crown)
    for (let i = 0; i < 3; i++) {
      const half = 70, b = new Float32Array(w)
      let sum = 0
      for (let x = -half; x <= half; x++) sum += brow[(x + w) % w]
      for (let x = 0; x < w; x++) { b[x] = sum / (half * 2 + 1); sum += brow[(x + half + 1) % w] - brow[(x - half + w) % w] }
      brow = b
    }
    lc.setTransform(1, 0, 0, 1, 0, 0)
    const im = lc.getImageData(0, 0, w, h), d = im.data, side = (left ? -1 : 1) * 5
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
      const k = (y * w + x) * 4
      if (!d[k + 3]) continue
      const down = Math.min(1, Math.max(0, y - brow[x]) / (72 * K))
      // güneşe bakan kenar ve damlar ışık alır, sırt ve dip gölgeye iner; bulut gölgeleri iri lekeler hâlinde gezer
      const edge = crown[(x + side + w) % w] > y + 3 ? 1 : 0, back = crown[(x - side + w) % w] > y + 3 ? 1 : 0
      const cloud = loop(patch, x, y * 1.6, w, n * 700)
      const lit = (1 - down) * 0.2 * mood.power + edge * 0.3 + Math.max(0, cloud - 0.55) * 0.5 * mood.power
      const dim = down * 0.34 + back * 0.2 + Math.max(0, 0.5 - cloud) * 0.6
      const t = (loop(hue, x, y + n * 500, w, 0) - 0.5) * 20
      // yaprak iri öbeklerle, taş ve sıva ince taneyle kırılır; uzaktaki yüzey daha düz kalır
      const leaf = d[k + 1] > d[k] + 8 && d[k + 1] > d[k + 2] + 8 ? 1 : 0, near = 0.6 + depth * 0.4
      const f = form[y * w + x], sun = Math.max(0, f) * near, shade = Math.max(0, -f) * near
      const rough = 1 + ((loop(clump, x, y, w, n * 90) - 0.5) * (leaf ? 0.42 : 0.07) + (loop(grain, x, y, w, n * 40) - 0.5) * (leaf ? 0.26 : 0.12)) * near
      for (let j = 0; j < 3; j++) {
        let v = d[k + j] * rough
        v += (mood.key[j] - v) * Math.min(0.34, lit * 0.4)
        v = v * (1 - dim * 0.52) + mood.shade[j] * dim * 0.3
        v += (Math.min(255, v * 1.18 + mood.key[j] * 0.1) - v) * sun * 0.8
        v += (v * 0.55 + mood.shade[j] * 0.2 - v) * shade * 0.8
        d[k + j] = v + (j === 0 ? t : j === 2 ? -t : 0)
      }
    }
    lc.putImageData(im, 0, 0)
    lc.globalCompositeOperation = 'source-atop'
    const haze = lc.createLinearGradient(0, 0, 0, h)
    haze.addColorStop(0, css(horizon, air * 0.6)); haze.addColorStop(0.8, css(horizon, air)); haze.addColorStop(1, css(horizon, air * 0.5))
    lc.fillStyle = haze; lc.fillRect(0, 0, w, h)
    // kadraj: uzak ve orta katmanın en yüksek yapısı iki üçte bir noktasına, yakın katmanın en alçak yeri onların önüne
    let at = 0
    if (n < 2) {
      const peak = Math.min(...crown), xs = [...crown.keys()].filter((x) => crown[x] < peak + (h - peak) * 0.06)
      at = xs[Math.floor(xs.length / 2)]
    } else {
      const span = Math.round(W * 0.4)
      for (let x = 0, best = 0; x < w; x += K) { let sum = 0; for (let i = 0; i < span; i += K) sum += crown[(x + i) % w]; if (sum > best) { best = sum; at = x + span / 2 } }
    }
    const ox = Math.round((n === 2 ? 0.5 : want[n]) * W - at) + (shift[n] ?? 0) * K
    if (n < 2) {
      const v = Math.max(...crown.map((y) => h - y)) * (n ? 1 : 0.8)
      if (v > tall) { tall = v; focus = [want[n] + ((shift[n] ?? 0) * K) / W, 0.45] }
    }
    // döşemeler önce tek şeritte birleşir: gölge şeride bir kez düşer, komşu döşemenin üstüne çizgi bırakmaz
    const strip = make(W + 80, h), st = strip.getContext('2d')
    for (let x = ((ox + 40) % w) - w; x < W + 80; x += w) st.drawImage(lay, x, 0)
    c.save()
    c.shadowColor = css(mood.shade, 0.42); c.shadowBlur = 34; c.shadowOffsetX = left ? 12 : -12; c.shadowOffsetY = 5
    // kadrajdan taşan kule katmanı boyuna sığacak kadar kısalır
    const fit = Math.min(1, (BASE * 0.94) / (BASE - top - Math.min(...crown)))
    c.drawImage(strip, -40, BASE - (BASE - top) * fit, W + 80, h * fit)
    c.restore()
    // katmanın altı: son satırının ortalama rengiyle sürer
    const foot = lc.getImageData(0, h - 6, w, 1).data, tone = [0, 1, 2].map((j) => { let v = 0; for (let k = j; k < foot.length; k += 4) v += foot[k]; return v / w })
    c.fillStyle = css(tone)
    c.fillRect(0, top + h - 5, W, H)
    // katmanın dibinde sis
    const mist = c.createLinearGradient(0, BASE - 90 * K, 0, H)
    mist.addColorStop(0, css(horizon, 0)); mist.addColorStop(0.55, css(horizon, (1 - depth) * 0.24)); mist.addColorStop(1, css(horizon, (1 - depth) * 0.1))
    c.fillStyle = mist; c.fillRect(0, 0, W, H)
  })
  // önde serin gölge, güneş yanında ılık huzme: tek ışıklı sahne
  const floor = c.createLinearGradient(0, BASE - 30 * K, 0, H)
  floor.addColorStop(0, css(mood.shade, 0)); floor.addColorStop(1, css(mood.shade, 0.5))
  c.fillStyle = floor; c.fillRect(0, 0, W, H)
  c.globalCompositeOperation = 'soft-light'
  const beam = c.createLinearGradient(left ? 0 : W, 0, left ? W : 0, H)
  beam.addColorStop(0, css(mood.key, 0.6 * mood.power)); beam.addColorStop(0.5, css(mood.key, 0.1)); beam.addColorStop(1, css(mood.shade, 0.62))
  c.fillStyle = beam; c.fillRect(0, 0, W, H)
  c.globalCompositeOperation = 'source-over'
  const before = cv.toDataURL('image/jpeg', 0.9)

  // ── boyama: iri fırçadan inceye; her kat yalnız resimden sapan yere vurur ──
  const out = make(W, H), o = out.getContext('2d', { willReadFrequently: true })
  o.fillStyle = css(mix(mood.shade, horizon, 0.45)); o.fillRect(0, 0, W, H)
  o.lineCap = 'round'; o.lineJoin = 'round'
  for (const [R, T, len] of [[26, 0, 7], [13, 26, 7], [6.5, 24, 8], [3.2, 26, 8], [1.6, 22, 7]]) {
    const ref = make(W, H), rc = ref.getContext('2d', { willReadFrequently: true })
    rc.filter = `blur(${(R * 0.42).toFixed(1)}px)`; rc.drawImage(cv, 0, 0)
    const P = rc.getImageData(0, 0, W, H).data
    const Q = o.getImageData(0, 0, W, H).data
    const lum = new Float32Array(W * H)
    for (let i = 0; i < W * H; i++) lum[i] = P[i * 4] * 0.3 + P[i * 4 + 1] * 0.59 + P[i * 4 + 2] * 0.11
    // yumuşatılmış yapı yönü: vuruş kenar boyunca akar, düz yerde yavaş bir alanı izler
    const q = Math.max(3, Math.round(R * 0.8)), gw = Math.ceil(W / q), gh = Math.ceil(H / q)
    let xx = new Float32Array(gw * gh), yy = new Float32Array(gw * gh), xy = new Float32Array(gw * gh)
    for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
      const p = j * q * W + i * q, gx = lum[p + 2] - lum[p - 2], gy = lum[p + 2 * W] - lum[p - 2 * W], n = j * gw + i
      xx[n] = gx * gx; yy[n] = gy * gy; xy[n] = gx * gy
    }
    const soft = (a) => { const b = new Float32Array(a.length); for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) { let t = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) t += a[(j + v) * gw + i + u]; b[j * gw + i] = t / 9 } return b }
    for (let n = 0; n < 2; n++) { xx = soft(xx); yy = soft(yy); xy = soft(xy) }
    const drift = field(260)
    const dirAt = (x, y) => {
      const n = Math.min(gh - 1, Math.round(y / q)) * gw + Math.min(gw - 1, Math.round(x / q))
      const e = xx[n] + yy[n]
      const flow = (drift(x, y) - 0.5) * 1.5
      if (e < 6) return flow
      return 0.5 * Math.atan2(2 * xy[n], xx[n] - yy[n]) + Math.PI / 2
    }
    const step = Math.max(2, R * 0.85)
    const strokes = []
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      const px = Math.min(W - 1, Math.max(0, Math.round(x + (rnd() - 0.5) * step))), py = Math.min(H - 1, Math.max(0, Math.round(y + (rnd() - 0.5) * step)))
      const k = (py * W + px) * 4
      const err = Math.abs(P[k] - Q[k]) + Math.abs(P[k + 1] - Q[k + 1]) + Math.abs(P[k + 2] - Q[k + 2])
      if (err >= T) strokes.push([px, py, rnd()])
    }
    strokes.sort((a, b) => a[2] - b[2])
    for (const [x0, y0] of strokes) {
      const k = (y0 * W + x0) * 4, col = [P[k], P[k + 1], P[k + 2]]
      const pts = [[x0, y0]]
      let x = x0, y = y0, dx = 0, dy = 0
      for (let i = 0; i < len; i++) {
        const a = dirAt(x, y)
        let nx = Math.cos(a), ny = Math.sin(a)
        if (nx * dx + ny * dy < 0 || (!i && rnd() < 0.5)) { nx = -nx; ny = -ny }
        dx = nx * 0.6 + dx * 0.4; dy = ny * 0.6 + dy * 0.4
        x += dx * R * 0.95; y += dy * R * 0.95
        const xi = Math.round(x), yi = Math.round(y)
        if (xi < 0 || yi < 0 || xi >= W || yi >= H) break
        const m = (yi * W + xi) * 4
        if (i > 0 && Math.abs(P[m] - col[0]) + Math.abs(P[m + 1] - col[1]) + Math.abs(P[m + 2] - col[2]) > 34 + R) break
        pts.push([x, y])
      }
      if (pts.length < 2) pts.push([x0 + 0.5, y0])
      // kıl izi: bir vuruş, yan yana birkaç ince telden oluşur; teller az farklı ışık taşır
      const hairs = R > 5 ? 5 : R > 2.5 ? 3 : 1, jit = (rnd() - 0.5) * (R > 5 ? 13 : 8), warm = (rnd() - 0.5) * 7
      const [ex, ey] = pts[pts.length - 1], L2 = Math.hypot(ex - x0, ey - y0) || 1, ox = -(ey - y0) / L2, oy = (ex - x0) / L2
      for (let h = 0; h < hairs; h++) {
        const off = hairs === 1 ? 0 : (h / (hairs - 1) - 0.5) * R * 1.35, l = jit + (rnd() - 0.5) * (R > 5 ? 11 : 6)
        o.strokeStyle = css([col[0] + l + warm, col[1] + l, col[2] + l - warm], R > 5 ? 0.86 : 0.9)
        o.lineWidth = hairs === 1 ? R * 1.7 : (R * 1.9) / hairs + 0.8
        o.beginPath(); o.moveTo(pts[0][0] + ox * off, pts[0][1] + oy * off)
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1], [bx, by] = pts[i]
          o.quadraticCurveTo(ax + ox * off, ay + oy * off, (ax + bx) / 2 + ox * off, (ay + by) / 2 + oy * off)
        }
        o.stroke()
      }
    }
  }
  // oyun manzarayı ayrıca pusla geriye iter (paintings.ts `backdropHaze`): burada renk ve ışık-gölge dolu bırakılır
  // boya kabartısı: ışık sol üstten, darbelerin sırtı parlar
  const im = o.getImageData(0, 0, W, H), d = im.data, lu = new Float32Array(W * H)
  for (let i = 0; i < W * H; i++) lu[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, e = Math.max(-9, Math.min(9, (lu[i] - lu[i - W - 1]) * 0.22))
    for (let j = 0; j < 3; j++) { const v = lu[i] + (d[i * 4 + j] - lu[i]) * 1.24; d[i * 4 + j] = 122 + (v - 122) * 1.3 + e }
  }
  o.putImageData(im, 0, 0)
  return [out.toDataURL('image/png'), before, focus]
}

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-manzara-'))
  const g = (f) => JSON.stringify(path.join(root, 'game', f))
  fs.writeFileSync(path.join(dir, 'entry.ts'), `export { CITY, LAYER_H, LAYER_W, buildLayers } from ${g('art')}\nexport { moodOf } from ${g('atmosphere')}\n`)
  await esbuild.build({ entryPoints: [path.join(dir, 'entry.ts')], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'error', alias: { '@': root } })
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><script src="s.js"></script>')
  const gok = `data:image/webp;base64,${fs.readFileSync(path.join(root, 'public/images/sky.webp'), 'base64')}`
  fs.mkdirSync(outDir, { recursive: true })
  const b = await chromium.launch()
  const pg = await b.newPage()
  pg.on('pageerror', (e) => console.log('HATA', e.message))
  await pg.goto('file://' + path.join(dir, 'index.html'))
  const run = `(async (a) => { const i = new Image(); i.src = a.gok; await i.decode(); return (${paint})({ city: a.city, gok: i, shift: a.shift }) })`
  const focuses = {}
  for (const city of cities) {
    const t = Date.now()
    const [done, before, focus] = await pg.evaluate(`${run}(${JSON.stringify({ city, gok, shift: SHIFT[city] ?? [] })})`)
    const buf = (u) => Buffer.from(u.split(',')[1], 'base64')
    await sharp(buf(done)).resize(1600, 900, { kernel: 'lanczos3' }).webp({ quality: 80, effort: 6 }).toFile(path.join(outDir, `${city}.webp`))
    if (raw) await sharp(buf(before)).resize(1280).jpeg({ quality: 88 }).toFile(path.join(outDir, `${city}-ham.jpg`))
    focuses[city] = focus.map((v) => +v.toFixed(3))
    console.log(`${city} ${((Date.now() - t) / 1000).toFixed(1)} sn`)
  }
  await b.close()
  // dar ekranda kadraj simge yapıyı izler; başka parça aynı anda yazıyor olabilir: dosya son anda okunur
  if (!args.some((a) => a.startsWith('--cikti'))) {
    const file = path.join(root, 'game', 'sceneFocus.json'), all = { ...JSON.parse(fs.readFileSync(file, 'utf8')), ...focuses }
    fs.writeFileSync(file, '{\n' + Object.entries(all).map(([k, v]) => `  "${k}": [${v.join(', ')}]`).join(',\n') + '\n}\n')
  }
  fs.rmSync(dir, { recursive: true })
})()
