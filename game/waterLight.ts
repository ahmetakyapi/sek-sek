/**
 * Suyun dibindeki ışık ağı: dalganın kırıp dibe düşürdüğü parlak çizgiler. Derin su, öldüren su, gelgit ve havuz aynı dokuyu kullanır.
 * Doku bir kez boyanır, karede yalnız iki desen dolgusu basılır; hareketi saatten gelir (kare hızından bağımsız).
 */
/** su dibi ışık ağı: dokunun kenarı (px) ve dünyada kapladığı yer (dünya pikseli) */
const CAUSTIC = { size: 192, world: 64, cells: 5 }
let causticCv: HTMLCanvasElement | null = null
/** dalganın dibe düşürdüğü ağ: hücre sınırlarında ince, parlak çizgi; dört yanından kendine eklenir, bir kez boyanır */
function causticTile(): HTMLCanvasElement {
  if (causticCv) return causticCv
  const { size: n, cells: m } = CAUSTIC
  const cv = (causticCv = document.createElement('canvas'))
  cv.width = cv.height = n
  const q = cv.getContext('2d')!
  const im = q.createImageData(n, n)
  const at = (i: number, j: number, k: number) => {
    const h = Math.sin((((i % m) + m) % m) * 127.1 + (((j % m) + m) % m) * 311.7 + k * 74.7) * 43758.5453
    return h - Math.floor(h)
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x / n) * m
    const v = (y / n) * m
    let near = 9
    let next = 9
    for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
      const d = Math.hypot(i + 0.15 + at(i, j, 0) * 0.7 - u, j + 0.15 + at(i, j, 1) * 0.7 - v)
      if (d < near) [near, next] = [d, near]
      else if (d < next) next = d
    }
    const k = (y * n + x) * 4
    im.data[k] = 232
    im.data[k + 1] = 253
    im.data[k + 2] = 255
    im.data[k + 3] = Math.round(255 * Math.max(0, 1 - (next - near) / 0.2) ** 1.6)
  }
  q.putImageData(im, 0, 0)
  return cv
}

let net: CanvasPattern | null = null
/** Doku bölüm açılırken boyanır: suyun ilk göründüğü kare 21 ms sürüyordu */
export function warmCaustics() {
  causticTile()
}

/**
 * Su gövdesinin (`body`) içine ağı basar: iki kat ters yöne kayar. (ox, oy): dünya başlangıcının tuvaldeki yeri, k: bir dünya pikselinin
 * boyu (dünya biriminde çizen çağıran bunları vermez).
 */
export function fillCaustics(c: CanvasRenderingContext2D, body: Path2D, t: number, alpha: number, ox = 0, oy = 0, k = 1) {
  net ??= c.createPattern(causticTile(), 'repeat')
  if (!net) return
  c.save()
  c.fillStyle = net
  for (const dir of [1, -1]) {
    const z = (k * CAUSTIC.world * (dir > 0 ? 1 : 1.37)) / CAUSTIC.size
    net.setTransform(new DOMMatrix([z, 0, 0, z * 0.72, ox + (dir > 0 ? t * 3.2 : 21 - t * 3.2) * k, oy + Math.sin(t * 0.5) * 1.5 * dir * k]))
    c.globalAlpha = alpha * (dir > 0 ? 1 : 0.65)
    c.fill(body)
  }
  c.restore()
}
