/**
 * Dans ışığı (27 Aralık 2026, kullanıcı: "disko ışığı gelsin, karakter dans etmeye başlasın"): tavandan inen aynalı küre, ondan yelpaze gibi
 * açılan renkli huzmeler, yerde ışık havuzları ve çevrede gezen benekler. Işık yanıp sönmez: parlaklığı vuruşla en çok beşte bir oynar,
 * renkler yavaşça döner. Dokular bir kez boyanır, karede yalnız basılır; hareketin tamamı saatten gelir.
 */
const TAU = Math.PI * 2
/** huzme renkleri: sıcak ve serin sırayla */
const COLORS = ['#ffcf6b', '#ff7f9f', '#7fd8ff', '#b79bff', '#7ff0c0'] as const
/** kürenin ayaktan yüksekliği ve yarıçapı (boyun katı) */
const BALL_Y = 1.92
const BALL_R = 0.2
/** iki uçtaki huzmenin dikeyden açısı */
const SPREAD = 0.78
const SPECKS = 26

interface Lights {
  beams: HTMLCanvasElement[]
  dots: HTMLCanvasElement[]
  dim: HTMLCanvasElement
  ball: HTMLCanvasElement
}
let lights: Lights | null = null
const canvas = (w: number, h: number, draw: (q: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  return cv
}
/** merkezden kenara sönen yuvarlak leke */
const glow = (color: string, core: number) =>
  canvas(96, 96, (q) => {
    const g = q.createRadialGradient(48, 48, 48 * core, 48, 48, 48)
    g.addColorStop(0, color)
    g.addColorStop(1, `${color}00`)
    q.fillStyle = g
    q.fillRect(0, 0, 96, 96)
  })
/** aşağı açılan ışık konisi: kökte parlak, uçta ve iki kenarda sönük */
const cone = (color: string) =>
  canvas(96, 192, (q) => {
    for (let i = 0; i < 12; i++) {
      const e = 1 - i / 12
      const g = q.createLinearGradient(0, 0, 0, 192)
      g.addColorStop(0, `${color}26`)
      g.addColorStop(0.55, `${color}12`)
      g.addColorStop(1, `${color}00`)
      q.fillStyle = g
      q.beginPath()
      q.moveTo(48 - 5 * e, 0)
      q.lineTo(48 + 5 * e, 0)
      q.lineTo(48 + 46 * e, 192)
      q.lineTo(48 - 46 * e, 192)
      q.fill()
    }
  })
function build(): Lights {
  return {
    beams: COLORS.map(cone),
    dots: COLORS.map((x) => glow(x, 0.25)),
    dim: glow('#120c2c', 0.1),
    ball: canvas(96, 96, (q) => {
      const g = q.createRadialGradient(34, 30, 4, 48, 48, 47)
      g.addColorStop(0, '#f4f7ff')
      g.addColorStop(0.45, '#a9b2d8')
      g.addColorStop(1, '#4a4a7c')
      q.fillStyle = g
      q.beginPath()
      q.arc(48, 48, 46, 0, TAU)
      q.fill()
    }),
  }
}

/** kürenin aynaları: enlem sıraları, dönen boylamlar; ışığı yakalayan ayna parlar */
function mirrors(c: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, a: number) {
  for (let j = 0; j < 6; j++) {
    const lat = ((j + 0.5) / 6 - 0.5) * Math.PI * 0.92
    const ring = r * Math.cos(lat)
    const n = Math.max(5, Math.round(13 * Math.cos(lat)))
    for (let i = 0; i < n; i++) {
      const lon = (((i + (j % 2) * 0.5) / n) * TAU + t * 0.7) % TAU
      const near = Math.cos(lon)
      if (near < 0.12) continue
      const shine = 0.5 + 0.5 * Math.sin(lon * 3 + j * 2.1 + t * 0.9)
      c.globalAlpha = a * (0.16 + 0.6 * shine * near)
      c.fillStyle = shine > 0.8 ? '#ffffff' : COLORS[(i + j) % COLORS.length]
      const w = ((ring * TAU) / n) * near * 0.78
      const h = (r * Math.PI * 0.92) / 6 * Math.cos(lat) * 0.78
      c.fillRect(x + ring * Math.sin(lon) - w / 2, y + r * Math.sin(lat) - h / 2, w, h)
    }
  }
}

/**
 * Işığı çizer: (x, y) ayağın bastığı yer, `h` boy, `t` dansın süresi (sn), `beat` vuruş, `k` 0..1 açılış. `front` yolcunun üstüne düşen
 * ince renk (yolcudan sonra çağrılır); öbürü arkasındaki sahnedir. `rich` kapalıyken benek ve ayna çizilmez.
 */
export function drawDisco(c: CanvasRenderingContext2D, x: number, y: number, h: number, t: number, beat: number, k: number, front: boolean, rich: boolean) {
  if (k <= 0) return
  const s = (lights ??= build())
  const swell = 0.8 + 0.2 * (0.5 + 0.5 * Math.cos(beat * TAU))
  const top = y - h * BALL_Y - h * 0.7 * (1 - k)
  c.save()
  const a0 = c.globalAlpha
  if (front) {
    // yolcunun üstünde yavaşça yer değiştiren iki renk
    c.globalCompositeOperation = 'soft-light'
    for (const side of [-1, 1]) {
      const i = (Math.floor(t / 2.4) + (side > 0 ? 2 : 0)) % COLORS.length
      const u = (t / 2.4) % 1
      for (const [n, w] of [[i, 1 - u], [(i + 1) % COLORS.length, u]] as const) {
        c.globalAlpha = a0 * k * 0.3 * w * swell
        c.drawImage(s.dots[n], x + side * h * 0.24 - h * 0.5, y - h * 1.12, h, h * 1.2)
      }
    }
    c.restore()
    return
  }
  // arkadaki sahne biraz kararır: gündüz şehrinde de ışık okunur
  c.globalAlpha = a0 * k * 0.5
  c.drawImage(s.dim, x - h * 2.3, y - h * 2.5, h * 4.6, h * 3.5)
  c.globalCompositeOperation = 'lighter'
  COLORS.forEach((_, i) => {
    const a = ((i / (COLORS.length - 1)) * 2 - 1) * SPREAD + 0.2 * Math.sin(t * 0.8 + i * 1.9)
    const deep = h * BALL_Y
    c.globalAlpha = a0 * k * 0.95 * swell
    c.save()
    c.translate(x, top)
    c.rotate(-a)
    c.drawImage(s.beams[i], -h * 0.42, 0, h * 0.84, (deep / Math.cos(a)) * 1.06)
    c.restore()
    // huzmenin yere vurduğu yer
    const w = (h * 0.62) / Math.cos(a)
    c.globalAlpha = a0 * k * 0.5 * swell
    c.drawImage(s.dots[i], x + Math.tan(a) * deep - w / 2, y - h * 0.07, w, h * 0.14)
  })
  if (rich) {
    for (let i = 0; i < SPECKS; i++) {
      const lon = (i * 2.399 + t * 0.42) % TAU
      const near = Math.cos(lon)
      if (near <= 0.05) continue
      const w = h * (0.05 + 0.035 * ((i * 7) % 5) / 4)
      c.globalAlpha = a0 * k * 0.75 * near * swell
      c.drawImage(s.dots[i % COLORS.length], x + Math.sin(lon) * h * 1.75 - w / 2, y - h * (0.12 + 1.75 * (((i * 11) % SPECKS) / SPECKS)) - w / 2, w * 1.25, w)
    }
  }
  c.globalCompositeOperation = 'source-over'
  // küre: ipi yukarıda sönerek kaybolur
  const r = h * BALL_R
  const cord = c.createLinearGradient(0, top - r - h * 0.5, 0, top - r)
  cord.addColorStop(0, 'rgba(226,230,255,0)')
  cord.addColorStop(1, 'rgba(226,230,255,0.85)')
  c.globalAlpha = a0 * k
  c.strokeStyle = cord
  c.lineWidth = h * 0.014
  c.beginPath()
  c.moveTo(x, top - r - h * 0.5)
  c.lineTo(x, top - r)
  c.stroke()
  c.drawImage(s.ball, x - r, top - r, r * 2, r * 2)
  if (rich) mirrors(c, x, top, r * 0.96, t, a0 * k)
  c.restore()
}
