/**
 * Terazi (SCALE) ve nefes bacası (BREATH) çizimi: vektör, boyalı görünüm (kendi renginin koyusundan ince hat, yumuşak hacim, ışık
 * sol üstten). Her şey verilen saatten ve konumdan türer (Math.random yok); yalnız görünen parçalar çizilir. Birim: bir karo 16.
 */
const IRON = '#3c3640'

/** brass (default), a herb seller's straw pans, a steel counterweight, a log on lianas with rusty bonnets, a carved stone pan on silver,
 * a market scale on wrought-iron chain with mango and rice, a salambaw: bamboo platforms with a hanging net,
 * a carved causeway slab on a serpent rope */
export type ScaleLook = 'brass' | 'straw' | 'steel' | 'log' | 'stone' | 'market' | 'net' | 'naga'
interface ScaleTone {
  /** pan body, outline, lit rim */
  pan: readonly [string, string, string]
  /** pulley body, outline, spokes */
  wheel: readonly [string, string, string]
  /** chain base, moving links */
  link: readonly [string, string]
  strap: string
}
const SCALE_TONE: Record<ScaleLook, ScaleTone> = {
  brass: { pan: ['#b9812f', '#4a2e14', '#efc474'], wheel: ['#b9812f', '#4a2e14', '#efc474'], link: ['#33271f', '#d3a765'], strap: '#5a4028' },
  straw: { pan: ['#d8a852', '#6a4220', '#ffe2a0'], wheel: ['#c48a34', '#4a2e14', '#f6cf80'], link: ['#4a2e1c', '#e8b864'], strap: '#c83c70' },
  steel: { pan: ['#a4b0c0', '#38425a', '#f2f6fa'], wheel: ['#8c9aae', '#2e3850', '#e4ecf4'], link: ['#2c3444', '#b8c4d2'], strap: '#4a566c' },
  log: { pan: ['#a4552e', '#4a2018', '#dc9458'], wheel: ['#7e5a38', '#38241a', '#c49a62'], link: ['#24381e', '#7ea848'], strap: '#4a6a2c' },
  market: { pan: ['#e0a850', '#5a3018', '#ffe8ac'], wheel: ['#5a6470', '#22262e', '#c4ccd4'], link: ['#22242c', '#98a4b0'], strap: '#3a3c46' },
  naga: { pan: ['#b0b8a4', '#3a4640', '#eef2d8'], wheel: ['#c89a3c', '#54381a', '#ffe08a'], link: ['#2c4a40', '#8cc4a0'], strap: '#4a6a58' },
  net: { pan: ['#d8b060', '#5e4020', '#fff0b4'], wheel: ['#b8863c', '#4e3018', '#f4d488'], link: ['#5a3c22', '#ecc884'], strap: '#8a5e34' },
  stone: { pan: ['#d8c8d8', '#54426a', '#fff6f4'], wheel: ['#a898b8', '#443458', '#ece0f0'], link: ['#3a2e4c', '#d8cce4'], strap: '#6a5480' },
}

/** what hangs or lies under a pan, only a picture: the walked top edge never changes */
function panDress(c: CanvasRenderingContext2D, look: ScaleLook, x: number, y: number, w: number, sway: number) {
  if (look === 'naga') {
    // carved underside: a lotus of five petals and two scrolls
    for (const [k, h] of [[-2, 3.4], [2, 3.4], [-1, 5.2], [1, 5.2], [0, 6.6]] as const) {
      const px = x + w * 0.5 + k * 3.6
      c.beginPath()
      c.moveTo(px - 2.6, y + 5)
      c.quadraticCurveTo(px - 2.4, y + 5 + h * 0.7, px, y + 5.4 + h)
      c.quadraticCurveTo(px + 2.4, y + 5 + h * 0.7, px + 2.6, y + 5)
      c.closePath()
      c.fillStyle = k % 2 ? '#98a490' : '#c8d0b8'
      c.fill()
      c.lineWidth = 0.6
      c.strokeStyle = '#3a4640'
      c.stroke()
    }
    c.lineWidth = 0.8
    c.strokeStyle = '#ffe08a'
    c.beginPath()
    for (const s of [-1, 1]) c.arc(x + w * (0.5 + s * 0.36), y + 4.2, 1.4, 0, Math.PI * 1.6)
    c.stroke()
  } else if (look === 'market') {
    // woven bowl under the rim: slanted straws, then a row of mangoes and a rice sack hanging in a cloth sling
    c.lineWidth = 0.6
    c.strokeStyle = 'rgba(100,54,22,0.65)'
    c.beginPath()
    for (let k = 4; k < w - 5; k += 3.4) {
      c.moveTo(x + k, y + 2.6)
      c.lineTo(x + k + 2.2, y + 5.6)
      c.moveTo(x + k + 2.2, y + 2.6)
      c.lineTo(x + k, y + 5.6)
    }
    c.stroke()
    const dot = (px: number, py: number, rx: number, ry: number, col: string) => {
      c.beginPath()
      c.ellipse(px + sway, py, rx, ry, 0, 0, Math.PI * 2)
      c.fillStyle = col
      c.fill()
    }
    for (const q of [0.2, 0.32, 0.44]) {
      dot(x + w * q, y + 8.4, 2.7, 2.2, '#8a5018')
      dot(x + w * q, y + 8.2, 2.3, 1.8, '#ffb83a')
      dot(x + w * q - 0.6, y + 7.6, 0.8, 0.5, '#fff0b0')
    }
    dot(x + w * 0.7, y + 9, 5.2, 3.7, '#6e5638')
    dot(x + w * 0.7, y + 8.8, 4.7, 3.2, '#f6ecd2')
    dot(x + w * 0.7 - 1.4, y + 7.8, 1.6, 0.9, '#ffffff')
    c.fillStyle = '#d84a44'
    c.fillRect(x + w * 0.7 - 4.4 + sway, y + 9.4, 8.8, 1)
  } else if (look === 'net') {
    // hanging dip net: two curved edges, a mesh between them, a few silver fish in the belly
    const mid = x + w * 0.5 + sway
    c.lineWidth = 0.55
    c.strokeStyle = 'rgba(255,244,214,0.75)'
    c.beginPath()
    for (let k = 0; k <= 6; k++) {
      const u = k / 6
      c.moveTo(x + 2 + (w - 4) * u, y + 5)
      c.quadraticCurveTo(mid + (u - 0.5) * w * 0.7, y + 11, mid + (u - 0.5) * 5, y + 15.4)
    }
    for (const [q, h] of [[0.42, 8], [0.32, 11], [0.18, 13.6]] as const) {
      c.moveTo(mid - w * q, y + h - 1)
      c.quadraticCurveTo(mid, y + h + 1.8, mid + w * q, y + h - 1)
    }
    c.stroke()
    for (const [dx, dy] of [[-3.4, 12], [2.6, 12.6], [0, 14.4]] as const) {
      c.beginPath()
      c.ellipse(mid + dx, y + dy, 2.2, 0.9, dx * 0.1, 0, Math.PI * 2)
      c.fillStyle = '#c4e0e8'
      c.fill()
    }
    // lashings on the bamboo
    c.fillStyle = '#7a4a28'
    for (const q of [0.12, 0.5, 0.88]) c.fillRect(x + w * q - 0.6, y + 2.4, 1.2, 3.2)
  } else if (look === 'straw') {
    // woven bowl: slanted straws, bundles of herbs and dried flowers on strings
    c.lineWidth = 0.6
    c.strokeStyle = 'rgba(110,66,26,0.65)'
    c.beginPath()
    for (let k = 4; k < w - 5; k += 3.4) {
      c.moveTo(x + k, y + 2.6)
      c.lineTo(x + k + 2.4, y + 5.6)
    }
    c.stroke()
    for (const [q, col] of [[0.2, '#6a9a4a'], [0.4, '#ec4a86'], [0.62, '#f0b43c'], [0.82, '#8a5ab0']] as const) {
      const px = x + w * q
      c.lineWidth = 0.6
      c.strokeStyle = '#6a4220'
      c.beginPath()
      c.moveTo(px, y + 5)
      c.lineTo(px + sway, y + 9)
      c.stroke()
      for (const [dx, dy] of [[-1.6, 10], [1.6, 10], [0, 12]] as const) {
        c.beginPath()
        c.arc(px + dx + sway, y + dy, 1.5, 0, Math.PI * 2)
        c.fillStyle = col
        c.fill()
      }
    }
  } else if (look === 'steel') {
    // counterweight block with yellow and black stripes
    c.fillStyle = '#2c3040'
    c.fillRect(x + w * 0.2, y + 5, w * 0.6, 6.4)
    c.fillStyle = '#f6c82c'
    for (let k = 0; k < 4; k++) {
      const px = x + w * (0.22 + k * 0.15)
      c.beginPath()
      c.moveTo(px, y + 10.8)
      c.lineTo(px + 3, y + 5.6)
      c.lineTo(px + 6, y + 5.6)
      c.lineTo(px + 3, y + 10.8)
      c.fill()
    }
    c.fillStyle = 'rgba(255,255,255,0.4)'
    c.fillRect(x + w * 0.2, y + 5, w * 0.6, 0.8)
  } else if (look === 'log') {
    // an old lorry's bonnet: ribs, two lamps, a tuft of fern
    c.lineWidth = 0.7
    c.strokeStyle = 'rgba(66,26,20,0.6)'
    c.beginPath()
    for (const q of [0.36, 0.5, 0.64]) {
      c.moveTo(x + w * q, y + 2.8)
      c.lineTo(x + w * q, y + 5.8)
    }
    c.stroke()
    for (const q of [0.2, 0.8]) {
      c.beginPath()
      c.arc(x + w * q, y + 6.4, 2.2, 0, Math.PI * 2)
      c.fillStyle = '#4a2018'
      c.fill()
      c.beginPath()
      c.arc(x + w * q, y + 6.4, 1.5, 0, Math.PI * 2)
      c.fillStyle = '#ffe6a4'
      c.fill()
    }
    c.lineWidth = 0.9
    c.strokeStyle = '#6aa444'
    c.beginPath()
    for (const k of [-4, -1.6, 1.6, 4]) {
      c.moveTo(x + w * 0.5, y + 6)
      c.quadraticCurveTo(x + w * 0.5 + k, y + 7, x + w * 0.5 + k * 1.5 + sway, y + 11)
    }
    c.stroke()
  } else if (look === 'stone') {
    // carved half-round underneath with a sun of small rays
    c.beginPath()
    c.arc(x + w * 0.5, y + 5.4, 5, 0, Math.PI)
    c.fillStyle = '#54426a'
    c.fill()
    c.beginPath()
    c.arc(x + w * 0.5, y + 5.4, 4.2, 0, Math.PI)
    c.fillStyle = '#f0b888'
    c.fill()
    for (const q of [0.24, 0.36, 0.64, 0.76]) {
      c.beginPath()
      c.arc(x + w * q, y + 4.6, 0.9, 0, Math.PI * 2)
      c.fillStyle = '#ec7aa0'
      c.fill()
    }
  }
}

function begin(c: CanvasRenderingContext2D, x: number, y: number, sc: number) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineCap = 'round'
  c.lineJoin = 'round'
}

/** makara: tekerlek, dört kol; zincir kaydıkça döner */
function pulley(c: CanvasRenderingContext2D, x: number, y: number, turn: number, [BRASS, BRASS_DARK, BRASS_LIGHT]: ScaleTone['wheel']) {
  // askı: koyu demir kanca ve kısa kiriş
  c.fillStyle = IRON
  c.fillRect(x - 9, y - 11, 18, 3.4)
  c.fillStyle = 'rgba(255,236,200,0.28)'
  c.fillRect(x - 9, y - 11, 18, 0.9)
  c.fillStyle = IRON
  c.fillRect(x - 1.1, y - 8, 2.2, 8)
  c.beginPath()
  c.arc(x, y, 6, 0, Math.PI * 2)
  c.fillStyle = BRASS
  c.fill()
  c.lineWidth = 0.9
  c.strokeStyle = BRASS_DARK
  c.stroke()
  c.beginPath()
  c.arc(x, y, 4.1, 0, Math.PI * 2)
  c.fillStyle = 'rgba(60,34,14,0.42)'
  c.fill()
  c.lineWidth = 1.3
  c.strokeStyle = BRASS_LIGHT
  c.beginPath()
  for (let i = 0; i < 2; i++) {
    const a = turn + (i * Math.PI) / 2
    c.moveTo(x - Math.cos(a) * 4, y - Math.sin(a) * 4)
    c.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4)
  }
  c.stroke()
  c.lineWidth = 0.9
  c.strokeStyle = 'rgba(255,240,205,0.7)'
  c.beginPath()
  c.arc(x, y, 5.1, Math.PI * 1.05, Math.PI * 1.6)
  c.stroke()
}

/** zincir: koyu gövde üstünde kayan açık halkalar (`slide`: zincirin kaydığı yol) */
function chain(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, slide: number, [base, links]: ScaleTone['link']) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(x1, y1)
  c.lineWidth = 2.1
  c.strokeStyle = base
  c.stroke()
  c.setLineDash([2.2, 2.6])
  c.lineDashOffset = slide
  c.lineWidth = 1.1
  c.strokeStyle = links
  c.stroke()
  c.setLineDash([])
}

export interface PanView {
  /** kefenin sol üstü ve genişliği, makaranın yüksekliği, gidebileceği en üst ve en alt yer (hepsi ortak kökene göre) */
  x: number
  y: number
  w: number
  min: number
  max: number
  /** 0..1: yolun sonuna yaklaşma uyarısı */
  warn: number
}

/** Terazinin iki kefesi, makaraları ve zinciri. x, y: kökenin (karo ızgarasının) ekrandaki yeri; beam: makaraların y'si. */
export function drawScale(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, pans: readonly [PanView, PanView], beam: number, d: number, look: ScaleLook = 'brass') {
  const { pan: [BRASS, BRASS_DARK, BRASS_LIGHT], wheel, link, strap } = SCALE_TONE[look]
  begin(c, x, y, sc)
  const mid = pans.map((p) => p.x + p.w / 2)
  // kefelerin yolu: soluk noktalar ve iki uçta durak
  for (let i = 0; i < 2; i++) {
    const p = pans[i]
    c.fillStyle = 'rgba(255,238,200,0.4)'
    for (let v = p.min + 4; v < p.max; v += 5) c.fillRect(mid[i] - 0.5, v, 1, 2)
    c.fillRect(mid[i] - 5, p.min, 10, 0.9)
    c.fillRect(mid[i] - 5, p.max + 6, 10, 0.9)
  }
  const [l, r] = mid[0] < mid[1] ? [0, 1] : [1, 0]
  chain(c, mid[l], beam - 6, mid[r], beam - 6, l === 0 ? d : -d, link)
  for (let i = 0; i < 2; i++) {
    const p = pans[i]
    const shake = p.warn > 0 ? Math.sin(t * 55) * 0.5 * p.warn : 0
    const cx = mid[i] + shake
    const px = p.x + shake
    const apex = Math.max(beam + 7, p.y - 15)
    chain(c, mid[i], beam + 5, cx, apex, i === 0 ? -d : d, link)
    // kefeyi tutan iki kayış ve halka
    c.lineWidth = 1.2
    c.strokeStyle = strap
    c.beginPath()
    c.moveTo(px + 1.6, p.y + 1)
    c.lineTo(cx, apex)
    c.lineTo(px + p.w - 1.6, p.y + 1)
    c.stroke()
    pulley(c, mid[i], beam, ((i === 0 ? d : -d) * (i === l ? -1 : 1)) / 6, wheel)
    // kefe: basılan düz üst, altında pirinç çanak
    c.beginPath()
    c.moveTo(px, p.y + 1.8)
    c.quadraticCurveTo(px + p.w * 0.16, p.y + 6, px + p.w * 0.34, p.y + 6)
    c.lineTo(px + p.w * 0.66, p.y + 6)
    c.quadraticCurveTo(px + p.w * 0.84, p.y + 6, px + p.w, p.y + 1.8)
    c.closePath()
    c.fillStyle = BRASS
    c.fill()
    c.lineWidth = 0.7
    c.strokeStyle = BRASS_DARK
    c.stroke()
    c.fillStyle = 'rgba(70,38,14,0.3)'
    c.fillRect(px + p.w * 0.5, p.y + 2.6, p.w * 0.36, 1.5)
    if (look !== 'brass') panDress(c, look, px, p.y, p.w, Math.sin(t * 1.6 + i * 2) * 0.7)
    c.fillStyle = BRASS_DARK
    c.fillRect(px - 0.8, p.y, p.w + 1.6, 2.5)
    c.fillStyle = BRASS_LIGHT
    c.fillRect(px - 0.4, p.y + 0.3, p.w + 0.8, 1.5)
    if (p.warn > 0) {
      // uyarı: kefenin altında aşağı ok, ılık renkte yanıp söner
      c.strokeStyle = `rgba(255,196,96,${(0.45 + 0.45 * Math.sin(t * 16)).toFixed(2)})`
      c.lineWidth = 1.2
      c.beginPath()
      c.moveTo(cx - 3, p.y + 9)
      c.lineTo(cx, p.y + 11.6)
      c.lineTo(cx + 3, p.y + 9)
      c.stroke()
    }
  }
  c.restore()
}

export type BreathLook = 'stone' | 'organ' | 'shutter' | 'glass' | 'valve' | 'capiz' | 'loophole' | 'folding' | 'hatch'

/** bellows, face, outline */
const BREATH_TONE: Record<BreathLook, readonly [string, string, string]> = {
  stone: ['#6b3b2c', '#b99b76', '#4b382a'],
  organ: ['#7e5a22', '#d2a548', '#553811'],
  shutter: ['#235a5a', '#3fa79e', '#143c40'],
  glass: ['#5c7480', '#a9d6dc', '#2e4a58'],
  valve: ['#5a2e20', '#b4603a', '#38180f'],
  capiz: ['#6a3a22', '#a8643a', '#46200f'],
  loophole: ['#2c403c', '#b0bca4', '#1c2a28'],
  folding: ['#7a2c22', '#e8984a', '#4e1a18'],
  hatch: ['#1e4c5c', '#f0e6d0', '#1c3440'],
}

/**
 * Nefes bacasının bir yüzü (üst üste `n` karo): duvara bağlı körük kıvrımları ve önünde yuvarlak kenarlı taş. x, y: sütunun sol
 * üstü. ext 0..1: ne kadar çıktığı; side 1: soldaki yüz (sağa çıkar), -1: sağdaki; warn 0..1: kapanma uyarısı; fade 0..1: açılmak üzere.
 * `look`: the same block as a brass organ pipe mouth, a painted shop shutter, a glass sliding door an iron valve cover,
 * a capiz-shell window, a stone loophole, a folding wooden shutter or a pier hatch with a red band.
 */
export function drawBreathFace(c: CanvasRenderingContext2D, x: number, y: number, sc: number, t: number, n: number, side: 1 | -1, ext: number, warn: number, fade: number, look: BreathLook = 'stone') {
  const [bellow, face, edge] = BREATH_TONE[look]
  begin(c, x, y, sc)
  if (side < 0) {
    c.translate(16, 0)
    c.scale(-1, 1)
  }
  const h = n * 16
  const shake = (warn > 0 || fade > 0) ? Math.sin(t * 48) * 0.45 * Math.max(warn, fade * 0.6) : 0
  const front = 3 + 13 * ext
  // varacağı yer: açıkken soluk kesikli çizgi (nereye dek kapanacağı önceden okunur)
  if (ext < 0.98) {
    c.setLineDash([2.4, 3.2])
    c.lineWidth = 0.9
    c.strokeStyle = warn > 0 ? `rgba(255,196,96,${(0.5 + 0.4 * Math.sin(t * 16)).toFixed(2)})` : 'rgba(255,238,205,0.34)'
    c.beginPath()
    c.moveTo(0, 0.6)
    c.lineTo(15.4, 0.6)
    c.lineTo(15.4, h - 0.6)
    c.lineTo(0, h - 0.6)
    c.stroke()
    c.setLineDash([])
  }
  c.beginPath()
  c.rect(0, -1, 17, h + 2)
  c.clip()
  // körük: deri kıvrımlar, açıldıkça gerilir
  const back = front - 6 + shake
  if (back > 0.4) {
    c.fillStyle = bellow
    c.fillRect(0, 1.2, back, h - 2.4)
    const folds = 3
    for (let i = 0; i < folds; i++) {
      const fx = (back * i) / folds
      c.fillStyle = 'rgba(30,12,10,0.42)'
      c.fillRect(fx, 1.2, back / folds / 2.2, h - 2.4)
      c.fillStyle = 'rgba(255,206,160,0.2)'
      c.fillRect(fx + back / folds / 2, 1.2, Math.min(0.8, back / 8), h - 2.4)
    }
  }
  // taş yüz: arkası düz, önü yuvarlak
  const x0 = front - 7 + shake
  const x1 = front + shake
  c.beginPath()
  c.moveTo(x0, 0.4)
  c.lineTo(x1 - 2, 0.4)
  c.quadraticCurveTo(x1, 0.4, x1, 2.6)
  c.lineTo(x1, h - 2.6)
  c.quadraticCurveTo(x1, h - 0.4, x1 - 2, h - 0.4)
  c.lineTo(x0, h - 0.4)
  c.closePath()
  c.fillStyle = face
  c.fill()
  c.lineWidth = 0.9
  c.strokeStyle = edge
  c.stroke()
  // üst yüzün ışığı, ön kenar ışığı, gövde gölgesi
  c.fillStyle = 'rgba(255,240,208,0.55)'
  c.fillRect(x0 + 0.5, 0.9, 5, 1.3)
  c.fillStyle = side > 0 ? 'rgba(60,36,24,0.24)' : 'rgba(255,240,208,0.34)'
  c.fillRect(x1 - 1.9, 2.6, 1.3, h - 5.2)
  c.fillStyle = 'rgba(60,36,24,0.2)'
  c.fillRect(x0, h - 3, 6, 2.2)
  // her karoda bir soluk yarığı: çıkarken ışıldar
  for (let i = 0; i < n; i++) {
    const cy = i * 16 + 8
    c.strokeStyle = 'rgba(62,40,28,0.75)'
    c.lineWidth = 1.1
    c.beginPath()
    if (look === 'shutter') {
      // rolled slats
      for (const q of [-6, -2, 2, 6]) {
        c.moveTo(x0 + 0.8, cy + q)
        c.lineTo(x1 - 1, cy + q)
      }
    } else if (look === 'glass') {
      // tall pane with a slanted glint
      c.fillStyle = 'rgba(255,255,255,0.55)'
      c.fillRect(x0 + 1.2, cy - 6, 1.2, 11)
      c.moveTo(x1 - 1.6, cy - 3)
      c.lineTo(x1 - 1.6, cy + 3)
    } else if (look === 'capiz') {
      // mother-of-pearl panes in the wooden lattice
      for (const [k, q] of [[0, -6.4], [1, -0.4]] as const) for (const r of [0, 1]) {
        c.fillStyle = (k + r + i) % 2 ? '#fff6e4' : '#e0f0ee'
        c.fillRect(x0 + 0.9 + r * 2.8, cy + q, 2.3, 5.2)
        c.fillStyle = 'rgba(255,190,200,0.55)'
        c.fillRect(x0 + 0.9 + r * 2.8, cy + q + 3.4, 2.3, 1.2)
      }
    } else if (look === 'loophole') {
      // arrow slit with a round foot
      c.fillStyle = '#1c2a28'
      c.fillRect(x1 - 4.6, cy - 5, 1.6, 8)
      c.arc(x1 - 3.8, cy + 3.4, 1.4, 0, Math.PI * 2)
    } else if (look === 'folding') {
      // folding leaf: hinge line and slanted louvres
      for (const q of [-5, -1.6, 1.8, 5.2]) {
        c.moveTo(x0 + 0.9, cy + q)
        c.lineTo(x0 + 3.2, cy + q + 1)
        c.lineTo(x1 - 1, cy + q)
      }
    } else if (look === 'hatch') {
      // painted plank with a red band and a rope eye
      c.fillStyle = '#e05048'
      c.fillRect(x0 + 0.4, cy - 3, 6.2, 5.6)
      c.arc(x1 - 3.6, cy, 1.6, 0, Math.PI * 2)
    } else if (look === 'valve') {
      // a bolted hand wheel
      c.arc(x1 - 3.6, cy, 2.7, 0, Math.PI * 2)
      c.moveTo(x1 - 6.3, cy)
      c.lineTo(x1 - 0.9, cy)
      c.moveTo(x1 - 3.6, cy - 2.7)
      c.lineTo(x1 - 3.6, cy + 2.7)
    } else if (look === 'organ') {
      // organ pipe: a dark mouth with a pale lower lip across the brass
      c.rect(x1 - 5.6, cy - 3.4, 3.4, 6)
      c.fillStyle = '#4a2e10'
      c.fill()
      c.fillStyle = '#ffe6a0'
      c.fillRect(x1 - 5.9, cy + 2.6, 4, 1.3)
      c.beginPath()
      c.moveTo(x1 - 5.6, cy - 3.4)
      c.lineTo(x1 - 2.2, cy - 3.4)
    } else {
      c.moveTo(x1 - 4.6, cy - 3)
      c.quadraticCurveTo(x1 - 2.8, cy, x1 - 4.6, cy + 3)
    }
    c.stroke()
    if (i > 0) {
      c.fillStyle = 'rgba(62,40,28,0.45)'
      c.fillRect(x0, i * 16 - 0.4, 6.6, 0.8)
    }
    if (warn > 0) {
      c.strokeStyle = `rgba(255,196,96,${(warn * (0.55 + 0.45 * Math.sin(t * 16))).toFixed(2)})`
      c.lineWidth = 1.5
      c.stroke()
    }
  }
  c.restore()
}
