/** Sokak süsleri. Koordinatlar dünya pikseliyle, ışık sol üstten gelir. */
type Ctx = CanvasRenderingContext2D

function fill(c: Ctx, color: string, path: string) {
  c.fillStyle = color
  c.fill(new Path2D(path))
}

function line(c: Ctx, color: string, width: number, path: string) {
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke(new Path2D(path))
}

function oval(c: Ctx, color: string, x: number, y: number, rx: number, ry: number, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}

/** İnce pirinç teller, tahta göbek ve koyu demir çember. */
function wheel(c: Ctx, x: number) {
  c.save()
  c.translate(x, -3.45)
  oval(c, '#362433', 0, 0, 3.45, 3.45)
  oval(c, '#865047', -.1, -.16, 2.87, 2.87)
  oval(c, '#412e37', 0, 0, 2.49, 2.49)
  line(c, '#ca8b54', .34, 'M0 -2.6V2.6M-2.6 0H2.6M-1.8 -1.8L1.8 1.8M-1.8 1.8L1.8 -1.8')
  line(c, '#ffcd79', .42, 'M-2.59 -.6Q-2 -2.63 .17 -2.66')
  oval(c, '#562936', 0, 0, 1.18, 1.18)
  oval(c, '#de9a52', -.08, -.08, .86, .86)
  oval(c, '#ffe3a8', -.38, -.34, .34, .32)
  c.restore()
}

function simit(c: Ctx, x: number, y: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  oval(c, '#713929', 0, 0, 2.68, 2.15)
  oval(c, '#c26933', 0, -.22, 2.51, 1.79)
  fill(c, '#ed9d49', 'M-2.4 .1Q-2.3 -1.8 0 -1.97Q1.8 -1.86 2.22 -.65Q.47 -1.53 -1.09 -.4Z')
  oval(c, '#613333', .1, -.14, 1.14, .92)
  oval(c, '#302636', .12, .01, .94, .62)
  line(c, '#ffe4a4', .35, 'M-1.94 -.44l.32 -.32M-1 -1.26l.44 .11M.4 -1.38l.32 .17M1.59 -.79l.32 .3M1.77 .43l-.23 .22M-.48 1.15l.41 .03M-1.73 .54l.27 .16')
  c.restore()
}

/** İstanbul'un kırmızı simit arabası. Tekerleklerin altı ve yol aynı hizadadır. */
export function drawSimitCart(c: Ctx, x: number, bot: number) {
  c.save()
  c.translate(x + 7, bot)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  oval(c, 'rgba(39,22,44,.42)', .6, -.29, 12.6, .72)
  line(c, '#592f32', 1.55, 'M10 -11L15.6 -15.4H18.4')
  line(c, '#db965d', .58, 'M12.3 -13.23L15.5 -15.8H18.3')
  line(c, '#47232a', 1.7, 'M16.13 -15.42H18.75')
  line(c, '#b46b44', .39, 'M16.04 -15.86H18.5')

  // Boyalı sandığa gömülü panoda ortada küçük bir altın lale.
  fill(c, '#582434', 'M-12.7 -14H12.8L12.2 -4.8Q12 -3.9 11 -3.85H-11Q-12.3 -4 -12.32 -5Z')
  fill(c, '#b43532', 'M-12.27 -13.3H12.22L11.73 -5.12H-11.77Z')
  fill(c, '#8b2937', 'M-11.7 -13H12L11.6 -5H8.5L9.33 -11.5H-11.7Z')
  fill(c, '#df523b', 'M-11.96 -12.36H-10L-10.44 -5.4H-11.66Z')
  line(c, '#712136', .72, 'M-9.4 -6.1V-11.3H9.15V-6.1Z')
  line(c, '#e9a05e', .33, 'M-8.9 -6.58V-10.87H8.7V-6.58ZM-6.8 -8.7H-3M3 -8.7H6.8')
  fill(c, '#ffd386', 'M-1.57 -9.72L-.58 -9.12L0 -10.37L.58 -9.12L1.57 -9.72Q1.45 -7.95 0 -7.92Q-1.45 -7.95 -1.57 -9.72ZM-2.45 -8.29Q-.44 -8.02 0 -7.1Q.44 -8.02 2.45 -8.29Q1 -6.54 0 -7.1Q-1 -6.54 -2.45 -8.29Z')
  wheel(c, -8.86)
  wheel(c, 8.86)

  // Vitrinin serin iç gölgesi, sıcak ahşap raflar ve cama vuran gün ışığı.
  fill(c, '#643235', 'M-11.56 -26.2H11.56V-13.1H-11.56Z')
  fill(c, '#405061', 'M-10.27 -25.3H10.14V-14.21H-10.27Z')
  fill(c, '#68737a', 'M-10.27 -24.5H5.5L-2 -14.4H-10.27Z')
  for (const row of [-21.72, -16.64]) {
    oval(c, '#4d3034', 0, row + 1.74, 10, .6)
    simit(c, -6.1, row, -.08)
    simit(c, .05, row - .14, .1)
    simit(c, 6.1, row + .03, -.14)
    line(c, '#7a402f', .97, `M-10.4 ${row + 2.3}H10.4`)
    line(c, '#ebaf70', .52, `M-10.42 ${row + 1.93}H10.11`)
  }
  fill(c, 'rgba(236,250,255,.21)', 'M-10.2 -22.3L-8.3 -24.2H-4.7L-10.2 -17.4ZM-8 -14.7L-.61 -24.2H.5L-6.7 -14.7ZM3 -14.7L10.1 -23.4V-20.5L5.55 -14.7Z')
  line(c, '#e99c5b', .71, 'M-10.96 -25.3V-14.2M10.7 -25.3V-14.2')
  line(c, '#ffe3a6', .37, 'M-11.22 -23.5V-14.65M10.46 -22.5V-19.1')
  line(c, '#672f34', 2.07, 'M-12.63 -13.55H12.63')
  line(c, '#d38550', 1.03, 'M-12.98 -13.84H12.69')
  line(c, '#ffdd90', .44, 'M-13.07 -14.26H11.22')

  // Krem ve vişne renkli dilimler saçakta kıvrılıp alttaki cama gölge bırakır.
  fill(c, '#622332', 'M-14 -25.7L-11 -29.52Q0 -30.05 11 -29.52L14 -25.7V-24.4Q13 -23.1 11.6 -23.4H-11.6Q-13 -23.1 -14 -24.4Z')
  fill(c, '#d34535', 'M-13.75 -25.7L-10.73 -29.15H10.73L13.75 -25.7Z')
  for (let i = 0; i < 7; i++) {
    const left = -13.72 + i * 3.92
    const ridge = -10.72 + i * (21.44 / 7)
    const pale = i % 2 === 1
    if (pale) fill(c, '#ffe4ad', `M${left} -25.7L${ridge} -29.15h3.06L${left + 3.92} -25.7Z`)
    c.save()
    c.translate(left, -25.72)
    fill(c, pale ? '#b57759' : '#792437', 'M0 0H3.92V1.35C3.5 3.38 .4 3.38 0 1.35Z')
    fill(c, pale ? '#edc993' : '#b82d34', 'M0 0H3.8V1C3.5 2.94 .55 2.94 0 1.1Z')
    line(c, pale ? '#fff2ca' : '#ff8860', .44, 'M.04 .09H3.65')
    c.restore()
  }
  line(c, '#ffae71', .58, 'M-13.44 -25.81L-10.71 -29.14Q-4.1 -29.43 4 -29.27')
  c.restore()
}

/** yaprak kümesinin iki tonu (gölgede, ışıkta): dip, orta, ışık, uç parıltısı, iç çizgi; `back` tepenin arkası, `edge` kenar yaprakları */
interface Leaves { dim: readonly string[]; lit: readonly string[]; back: string; edge: string }
const GREEN: Leaves = {
  dim: ['#294b3f', '#40704b', '#658b4c', '#84a959', '#54834a'],
  lit: ['#47683e', '#729342', '#a6b752', '#e0d576', '#86a546'],
  back: '#29463d',
  edge: '#819c49',
}
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
/** aynı ışık düzeni başka yaprak renginde: her ton, yeşildeki parlaklık oranını korur; gölge serine, ışık ılığa kayar */
function dye(leaf: string): Leaves {
  const base = rgb(leaf)
  const lum = (h: string) => rgb(h).reduce((a, v, i) => a + v * [0.3, 0.59, 0.11][i], 0) / 130
  const tone = (h: string) => {
    const k = lum(h)
    const to = k < 1 ? [40, 26, 60] : [255, 244, 210]
    const q = Math.min(0.72, k < 1 ? (1 - k) * 0.95 : (k - 1) * 0.9)
    return `rgb(${base.map((v, i) => Math.round(v + (to[i] - v) * q)).join()})`
  }
  return { dim: GREEN.dim.map(tone), lit: GREEN.lit.map(tone), back: tone(GREEN.back), edge: tone(GREEN.edge) }
}

/** Her dalda aynı ışık yönü. Küçük yaprakların altındaki geniş lekeler uzaktan da hacmi korur. */
function foliage(c: Ctx, x: number, y: number, size: number, tones: readonly string[], tall = size) {
  c.save()
  c.translate(x, y)
  c.scale(size, tall)
  fill(c, tones[0], 'M-4 1Q-4.8 .06 -3.84 -1Q-4.2 -2.47 -2.42 -2.48Q-2.28 -3.72 -.82 -3.45Q.1 -4.41 1.19 -3.62Q2.94 -3.96 2.94 -2.31Q4.5 -2.17 4.1 -.51Q5.19 .49 3.72 1.45Q3.12 3.31 1.24 2.68Q-.15 4.35 -1.47 2.99Q-3 3.38 -3.05 1.82Q-4.23 2.14 -4 1Z')
  fill(c, tones[1], 'M-4.12 .27Q-4.54 -.46 -3.61 -1.1Q-3.85 -2.67 -2.31 -2.28Q-2.21 -3.84 -.67 -3.17Q.02 -4.22 1.25 -3.42Q2.89 -3.39 2.73 -2Q3.87 -2.26 3.72 -.45Q2.06 -1.46 1.65 .4Q.1 -.35 -.29 1.66Q-1.42 .78 -2.72 1.62Q-2.52 -.33 -4.12 .27Z')
  fill(c, tones[2], 'M-3.94 -.46Q-3.41 -2.44 -2.16 -2.11Q-1.88 -3.37 -.69 -3.03Q-.24 -4.04 1.3 -3.37L.75 -3Q2.24 -3.41 2.67 -2.08Q1.25 -2.9 .92 -1.7Q-.75 -2.28 -.9 -.81Q-2.11 -1.43 -2.24 -.39L-2.84 -1Z')
  line(c, tones[3], .51, 'M-3.23 -1.6l.61 -.35M-1.91 -2.47l.68 -.44M-.63 -3.18l.52 -.24M.87 -2.71l.72 .15M-.22 -.96l.5 -.54M-2.68 .48l.39 -.27')
  line(c, tones[4], .5, 'M2.45 -.85l.47 .52M1.23 .87l.19 -.54M-.17 1.98l.56 -.32M-1.56 1.16l.48 -.24M3.05 .98l.38 -.59')
  c.restore()
}

/** Yaprak tacı: her öbek (x, y, yarıçap) gölgede geniş bir küme, sol üstünde ışıklı bir küme taşır */
export function leafCrown(c: Ctx, puffs: readonly (readonly [number, number, number])[], leaf: string) {
  const L = dye(leaf)
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (const [x, y, q] of puffs) oval(c, L.back, x, y, q * 1.04, q)
  puffs.forEach(([x, y, q], i) => foliage(c, x + q * .06, y + q * .08, (q / 4.3) * (i % 2 ? -1 : 1), L.dim, q / 4.1))
  puffs.forEach(([x, y, q]) => foliage(c, x - q * .16, y - q * .2, q / 5.3, L.lit))
  c.restore()
}

export const APRICOT = '#fda136'

/**
 * Tepe, dallar ve meyveler sabit yerel koordinatlarla çizilir, (0, 0) gövdenin dibi. Kamera ve zaman deseni etkilemez.
 * `leaf` yaprak rengi (yoksa yeşil), `fruit` meyve ya da çiçek rengi, `bloom` meyve yerine küçük çiçek.
 */
export function drawTree(c: Ctx, leaf?: string, fruit?: string, bloom = false) {
  const L = leaf ? dye(leaf) : GREEN
  c.save()
  c.lineCap = 'round'
  c.lineJoin = 'round'
  oval(c, 'rgba(34,27,38,.38)', .8, -.35, 5.4, .66)
  fill(c, L.back, 'M-8 -17Q-12 -20 -8 -24Q-6 -32 1 -31Q8 -32 9 -24Q13 -20 8 -16Q6 -12 1 -13Q-4 -11 -8 -17Z')
  foliage(c, 6.35, -22, 1.13, L.dim)
  foliage(c, -6.51, -19.26, 1.08, L.dim)
  foliage(c, 4.21, -16.1, 1.09, L.dim)
  // Gövde iki yana çatallanır, kökler zemine yayılır.
  fill(c, '#472f32', 'M-4.1 0Q-1.05 -1.14 -1.44 -6.2L-1.87 -10.4Q-2 -13.2 -5.78 -15.29L-8.6 -19.52L-5.25 -16.32L-2.2 -14.71L-3.8 -22.05L-.55 -16.5L1.55 -23.7L1.17 -15Q3.65 -15.37 7.9 -21L5.17 -15.67L1.05 -12Q.07 -10.38 1.4 -6.34Q1.47 -1.24 4.03 -.07L.09 -.68L-1.1 0Z')
  fill(c, '#86513a', 'M-3.6 -.28Q-.8 -1.94 -1.12 -7.3L-1.64 -11.24L-2.24 -13.04L-5.84 -15.93L-2.3 -14.04Q-.89 -13.15 -.81 -11L4.44 -15.62L.31 -10.68Q-.13 -8.81 .56 -6.05Q.06 -2.86 1.25 -.91L-.22 -2.23L-.86 -.67Z')
  fill(c, '#b17a48', 'M-2.67 -.75Q-.69 -2.52 -1.27 -8.62Q.66 -4.29 -2.67 -.75ZM-1.67 -11.66L-3.29 -14.01L-1.28 -12.75L-.8 -10.41Z')
  line(c, '#dba665', .32, 'M-1.74 -1.56Q-.86 -3.38 -1.11 -5.34M-1.19 -8.1L-1.67 -10.56M1.05 -12.94L3 -14.49')
  line(c, '#5f3830', .42, 'M.17 -2.89Q-.44 -6.9 -.02 -8.04M-.78 -13.38L-1.73 -15.74')

  // Büyük kütleler aşağıda serin ve gölgeli, üstte küçük sarı-yeşil fırça izleri.
  foliage(c, -3.33, -16.84, .97, L.dim)
  foliage(c, 6.87, -18.64, .91, L.dim)
  foliage(c, -.12, -22.49, 1.32, L.dim)
  foliage(c, 4.08, -26.85, 1.04, L.lit)
  foliage(c, -6.42, -23.96, 1.13, L.lit)
  foliage(c, -1.86, -28.59, 1.16, L.lit)
  foliage(c, 2.26, -21.59, .94, L.lit)
  foliage(c, -3.27, -20.11, .77, L.lit)
  line(c, L.edge, .55, 'M-10.66 -25.12l-.65 .66M-9.75 -26.43l.29 -.64M-4.54 -31.41l-.59 -.29M.65 -32.51l.39 -.63M7.18 -29.03l.71 -.16M10.89 -20.84l.65 -.4M6.37 -14.71l.37 .92M-7.14 -16.03l-.63 .67')
  if (fruit) {
    for (const [fx, fy] of [[-3.52, -28.43], [2.94, -26.4], [-7.54, -23.32], [-2.08, -23.89], [7.15, -21], [2.41, -20.4], [-4.02, -17.43], [4.23, -15.74]] as const) {
      if (bloom) {
        for (const [dx, dy] of [[0, 0], [1.5, 1.1], [-1.4, 1.3]] as const) oval(c, fruit, fx + dx, fy + dy, .62, .62)
        continue
      }
      const [q, w] = fruit === APRICOT ? ['#c75e25', '#ffda77'] : [`rgb(${rgb(fruit).map((v) => Math.round(v * .7)).join()})`, 'rgba(255,238,190,.8)']
      oval(c, '#344432', fx + .15, fy + .38, 1.41, 1.43)
      oval(c, q, fx, fy, 1.15, 1.28, -.31)
      oval(c, fruit, fx - .13, fy - .18, .92, .98)
      oval(c, w, fx - .46, fy - .51, .42, .31, -.66)
      oval(c, '#a6b259', fx + .45, fy - 1.22, .79, .29, -.54)
    }
  }
  c.restore()
}
