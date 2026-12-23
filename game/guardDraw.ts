/**
 * Nöbet taşı (GUARD_A / GUARD_B) ve çan sırası (chimes.ts) çizimi: vektör, boyalı görünüm (dolgunun koyusundan ince hat, yumuşak
 * hacim, sol üstten ışık). Her şey saatten; `Math.random` ve gradyan yok, yalnız görünen karolar çizilir.
 * Birim: bir karo 16; her işlev kendi `sc` ölçeğini kurar (x, y ekran pikseli).
 * Renk körü güvenliği: hiçbir anlam yalnız renkle verilmez (kalkan / baklava; daire / kare / üçgen / yıldız; dolu / çerçeve).
 */
type C = CanvasRenderingContext2D

const CREAM = '#f7ecd2'
const WOOD = '#8a5f38'
const WOOD_DARK = '#3d2715'
const WOOD_LIGHT = '#c4935a'
const BRASS = '#c08a3c'
const BRASS_DARK = '#4a2e14'
const BRASS_LIGHT = '#f0c878'
/** çan kimliklerinin rengi (biçimiyle birlikte): daire mercan, kare mavi, üçgen sarı, yıldız eflatun */
export const CHIME_COLORS = ['#e8693f', '#4d95d8', '#f2c23c', '#c79af0'] as const

/** 'steppe' (Ulan Batur): dark bronze bell with a blue silk tassel, a painted board under green eaves, a red gate with gilt studs */
/** silk (steppe) and saffron tassels with gilded crimson timber (khmer) */
export type ChimeSkin = 'brass' | 'steppe' | 'khmer'

function begin(c: C, x: number, y: number, sc: number) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineCap = 'round'
  c.lineJoin = 'round'
}

function box(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r)
  c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r)
  c.arcTo(x, y, x + w, y, r)
  c.closePath()
}

function paint(c: C, fill: string, line: string, w = 0.7) {
  c.fillStyle = fill
  c.fill()
  c.lineWidth = w
  c.strokeStyle = line
  c.stroke()
}

function disc(c: C, x: number, y: number, r: number, fill: string) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = fill
  c.fill()
}

/** çan kimliğinin biçimi: 0 daire, 1 kare, 2 üçgen, 3 yıldız (yarıçap r) */
export function markPath(c: C, kind: number, x: number, y: number, r: number) {
  c.beginPath()
  if (kind === 0) c.arc(x, y, r * 0.92, 0, Math.PI * 2)
  else if (kind === 1) c.rect(x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64)
  else if (kind === 2) {
    c.moveTo(x, y - r * 1.05)
    c.lineTo(x + r * 1.08, y + r * 0.8)
    c.lineTo(x - r * 1.08, y + r * 0.8)
    c.closePath()
  } else {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const q = i % 2 ? r * 0.52 : r * 1.18
      if (i === 0) c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
      else c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
    }
    c.closePath()
  }
}

/** nöbet taşının arması: A kalkan, B baklava */
function crest(c: C, b: boolean) {
  c.beginPath()
  if (b) {
    c.moveTo(8, 3.2)
    c.lineTo(12.4, 8)
    c.lineTo(8, 12.8)
    c.lineTo(3.6, 8)
  } else {
    c.moveTo(4.2, 4)
    c.lineTo(11.8, 4)
    c.lineTo(11.8, 7.8)
    c.quadraticCurveTo(11.4, 11, 8, 13)
    c.quadraticCurveTo(4.6, 11, 4.2, 7.8)
  }
  c.closePath()
}

/** Xi'an: a clay soldier's face and scaled shoulders; A a bare topknot, B an officer's square cap in the pits' faded blue */
function clayGuard(c: C, b: boolean, dark: string) {
  box(c, 0.9, 0.9, 14.2, 14.2, 1.8)
  c.fillStyle = b ? '#54699a' : '#c07040'
  c.fill()
  c.beginPath()
  c.moveTo(1.4, 15)
  c.quadraticCurveTo(2, 10.8, 5.4, 10.4)
  c.lineTo(10.6, 10.4)
  c.quadraticCurveTo(14, 10.8, 14.6, 15)
  c.closePath()
  paint(c, b ? '#344a7c' : '#8c4830', dark, 0.6)
  c.fillStyle = b ? '#c4d4f4' : '#f8cc94'
  for (let k = 0; k < 4; k++) c.fillRect(3.6 + k * 2.6, 12.2, 1, 0.9)
  c.beginPath()
  c.ellipse(8, 7.4, 3.5, 4, 0, 0, Math.PI * 2)
  paint(c, b ? '#dce0ec' : '#fad8ae', dark, 0.7)
  if (b) {
    // folded officer's crown: hair below, two raised lobes above
    c.beginPath()
    c.moveTo(4.4, 5.8)
    c.quadraticCurveTo(4.8, 3.6, 5.6, 3.2)
    c.lineTo(5, 1.3)
    c.quadraticCurveTo(6.8, 0.7, 8, 2)
    c.quadraticCurveTo(9.2, 0.7, 11, 1.3)
    c.lineTo(10.4, 3.2)
    c.quadraticCurveTo(11.2, 3.6, 11.6, 5.8)
    c.quadraticCurveTo(8, 4.2, 4.4, 5.8)
    paint(c, '#2c3f6e', dark, 0.6)
  } else {
    c.beginPath()
    c.moveTo(4.4, 6)
    c.quadraticCurveTo(5, 3, 8, 3)
    c.quadraticCurveTo(11, 3, 11.6, 6)
    c.quadraticCurveTo(8, 4.4, 4.4, 6)
    paint(c, '#6c3424', dark, 0.5)
    disc(c, 9.4, 2.4, 1.5, '#6c3424')
  }
  c.beginPath()
  for (const q of [6.6, 9.4]) {
    c.moveTo(q - 0.8, 7.2)
    c.lineTo(q + 0.8, 7.2)
  }
  c.moveTo(6.8, 9.4)
  c.quadraticCurveTo(8, 10, 9.2, 9.4)
  c.lineWidth = 0.8
  c.strokeStyle = dark
  c.stroke()
}

/** Baku's fire temple: a soot-dark hearth; A one round orange flame, B three slim blue gas flames */
function fireGuard(c: C, b: boolean, dark: string) {
  box(c, 0.9, 0.9, 14.2, 14.2, 1.8)
  c.fillStyle = b ? '#33406c' : '#6c3630'
  c.fill()
  disc(c, 8, 7.8, 6.2, b ? 'rgba(130,200,255,0.3)' : 'rgba(255,176,80,0.34)')
  const flame = (x: number, w: number, h: number, col: string) => {
    c.beginPath()
    c.moveTo(x, 12.6)
    c.bezierCurveTo(x - w * 1.3, 12.6, x - w * 1.1, 12.6 - h * 0.5, x - w * 0.2, 12.6 - h * 0.7)
    c.quadraticCurveTo(x + w * 0.1, 12.6 - h * 0.86, x, 12.6 - h)
    c.quadraticCurveTo(x + w * 1.1, 12.6 - h * 0.7, x + w * 1.05, 12.6 - h * 0.34)
    c.quadraticCurveTo(x + w, 12.6, x, 12.6)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  if (b) for (const [x, h] of [[4.4, 7.6], [11.6, 7.6], [8, 10.8]] as const) {
    flame(x, 1.9, h, '#58b0ff')
    flame(x, 1.1, h * 0.6, '#f0fbff')
  } else {
    flame(8, 4.5, 11.4, '#ff8a2c')
    flame(8, 3, 8, '#ffc848')
    flame(8, 1.6, 4.6, '#fffbe0')
  }
  box(c, 2.2, 12, 11.6, 2.4, 0.9)
  paint(c, b ? '#8c9cc4' : '#dc9c68', dark, 0.6)
}

/** Baku, burnt out: a cold bowl with one grey thread of smoke in the empty frame */
function coldHearth(c: C) {
  c.beginPath()
  c.moveTo(8, 11)
  c.bezierCurveTo(4.6, 8.8, 11.4, 7, 8, 3)
  c.lineWidth = 2
  c.strokeStyle = 'rgba(40,30,44,0.35)'
  c.stroke()
  c.lineWidth = 1
  c.strokeStyle = 'rgba(240,238,240,0.8)'
  c.stroke()
  box(c, 4.4, 11.6, 7.2, 1.9, 0.8)
  paint(c, 'rgba(84,72,86,0.8)', 'rgba(36,26,40,0.8)', 0.5)
}

/**
 * Nöbet taşı. `solid`: şimdi katı (dolu taş, parlak arma), değilse yalnız köşe köşe çerçeve ve armanın boş hattı.
 * `neon`: Osaka's version, a signboard: same crests and team colours, the solid stone is a lit panel in a dark metal frame.
 * `clay`: Xi'an's pits, the stone is a clay soldier's bust.
 * `fire`: Baku's fire temple, the solid stone burns, the empty one smokes.
 * `k` (0..1): son değişimden beri geçen kısa an: dolan taş yerine oturur, boşalan taş solup çerçeveye döner.
 */
export function drawGuardStone(c: C, x: number, y: number, sc: number, b: boolean, solid: boolean, k: number, style?: 'neon' | 'temple' | 'clay' | 'fire') {
  const neon = style === 'neon'
  const fill = b ? '#3f5f9c' : '#cf8347'
  const dark = b ? '#1c2b4d' : '#5e3216'
  const light = b ? '#8fb0e6' : '#f4bd84'
  begin(c, x, y, sc)
  if (!solid || k < 1) {
    // çerçeve: koyu altlık (her arka planda okunur) ve takım renginde dört köşe
    for (const [w, style] of [[2.2, 'rgba(24,18,26,0.5)'], [1.1, light]] as const) {
      c.lineWidth = w
      c.strokeStyle = style
      c.beginPath()
      for (const [qx, qy, dx, dy] of [[1, 1, 1, 1], [15, 1, -1, 1], [1, 15, 1, -1], [15, 15, -1, -1]]) {
        c.moveTo(qx + dx * 3.6, qy)
        c.lineTo(qx, qy)
        c.lineTo(qx, qy + dy * 3.6)
      }
      c.stroke()
    }
    if (style === 'fire') coldHearth(c)
    else {
      crest(c, b)
      c.lineWidth = 0.8
      c.strokeStyle = light
      c.globalAlpha = 0.6
      c.stroke()
      c.globalAlpha = 1
    }
  }
  if (solid || k < 1) {
    c.globalAlpha = solid ? 1 : (1 - k) * 0.6
    const s = solid ? 0.84 + 0.16 * k : 1 - 0.1 * k
    c.translate(8, 8)
    c.scale(s, s)
    c.translate(-8, -8)
    box(c, 0.3, 0.3, 15.4, 15.4, 2.2)
    paint(c, neon ? '#2a2648' : fill, neon ? '#16142c' : dark, 0.8)
    if (neon) {
      // lit panel: colour plate, wide glow, a bright tube along the edge
      const lit = b ? '#3f78e0' : '#f08030'
      box(c, 1.6, 1.6, 12.8, 12.8, 1.6)
      c.fillStyle = lit
      c.fill()
      disc(c, 8, 8, 5.8, b ? 'rgba(150,205,255,0.2)' : 'rgba(255,214,120,0.2)')
      box(c, 2.3, 2.3, 11.4, 11.4, 1.2)
      c.lineWidth = 1.5
      c.strokeStyle = b ? 'rgba(150,215,255,0.6)' : 'rgba(255,214,130,0.6)'
      c.stroke()
      c.lineWidth = 0.7
      c.strokeStyle = b ? '#e4f6ff' : '#fff4d4'
      c.stroke()
    }
    // oyulmuş iç yüz, üstte ılık ışık, altta serin gölge
    c.fillStyle = 'rgba(255,240,210,0.42)'
    c.fillRect(2, 1, 12, 1.2)
    c.fillStyle = `rgba(28,20,44,${neon ? 0 : 0.24})`
    c.fillRect(1.2, 12.9, 13.6, 2.1)
    c.fillRect(13.6, 2.4, 1.3, 10.5)
    crest(c, b)
    paint(c, neon ? (b ? '#d8f0ff' : '#fff0b8') : CREAM, dark, 0.8)
    if (style === 'clay') clayGuard(c, b, dark)
    if (style === 'temple') {
      // Siem Reap: the crest is a face; A a calm deva under a pointed crown, B a scowling asura under a helmet with a crest
      c.beginPath()
      if (b) {
        c.moveTo(3, 5)
        c.quadraticCurveTo(8, -1.4, 13, 5)
        c.lineTo(10.4, 5.4)
        c.lineTo(8, 3.4)
        c.lineTo(5.6, 5.4)
      } else {
        c.moveTo(4, 4.4)
        c.lineTo(5.6, 2.8)
        c.lineTo(8, -0.4)
        c.lineTo(10.4, 2.8)
        c.lineTo(12, 4.4)
      }
      c.closePath()
      paint(c, b ? '#9ab8ec' : '#ffd070', dark, 0.7)
      c.lineWidth = 0.8
      c.strokeStyle = dark
      c.beginPath()
      if (b) {
        c.moveTo(5.4, 6.2)
        c.lineTo(7.2, 7.2)
        c.moveTo(10.6, 6.2)
        c.lineTo(8.8, 7.2)
        c.moveTo(6.4, 10)
        c.lineTo(8, 9.2)
        c.lineTo(9.6, 10)
      } else {
        for (const q of [6.2, 9.8]) {
          c.moveTo(q - 1, 6.8)
          c.quadraticCurveTo(q, 7.6, q + 1, 6.8)
        }
        c.moveTo(6.4, 9.4)
        c.quadraticCurveTo(8, 10.8, 9.6, 9.4)
      }
      c.stroke()
    }
    if (style === 'fire') fireGuard(c, b, dark)
    else {
      // armanın gölgeli yarısı hacim verir
      c.save()
      crest(c, b)
      c.clip()
      c.fillStyle = b ? `rgba(63,95,156,${neon ? 0.14 : 0.35})` : `rgba(207,131,71,${neon ? 0.14 : 0.38})`
      c.fillRect(8, 2, 6, 12)
      c.restore()
    }
    if (solid && k < 1) {
      box(c, 0.3, 0.3, 15.4, 15.4, 2.2)
      c.fillStyle = `rgba(255,250,232,${(0.5 * (1 - k)).toFixed(2)})`
      c.fill()
    }
  }
  c.restore()
}

/**
 * Çan: pirinç gövde, önünde koyu yuvada kimlik biçimi. `lit`: doğru çalındı (ılık ışık halkası). `ring` (1 -> 0) sallanma,
 * `wrong` kısa ve sert titreme. `cord`: ipin asıldığı taşa uzaklığı (karo; 0: taş yok, çan kendi ahşap askısında durur).
 */
export function drawChimeBell(c: C, x: number, y: number, sc: number, t: number, kind: number, lit: boolean, ring: number, wrong: boolean, cord: number, skin: ChimeSkin = 'brass') {
  const steppe = skin === 'steppe'
  const khmer = skin === 'khmer'
  begin(c, x, y, sc)
  if (cord > 0) {
    c.lineWidth = 1.5
    c.strokeStyle = WOOD_DARK
    c.beginPath()
    c.moveTo(8, 1.4)
    c.lineTo(8, -cord * 16)
    c.stroke()
    c.lineWidth = 0.6
    c.strokeStyle = WOOD_LIGHT
    c.stroke()
  } else {
    box(c, 0, -2.4, 16, 2.6, 1)
    paint(c, WOOD, WOOD_DARK)
    c.fillStyle = 'rgba(255,228,180,0.45)'
    c.fillRect(1, -1.9, 14, 0.7)
  }
  if (lit) {
    const p = 0.5 + 0.5 * Math.sin(t * 2.6 + kind)
    disc(c, 8, 8.5, 12.5 + p, 'rgba(255,214,130,0.16)')
    disc(c, 8, 8.5, 10 + p * 0.6, 'rgba(255,224,150,0.26)')
  }
  const swing = wrong ? Math.sin(ring * 46) * ring * 0.16 : Math.sin(ring * 17) * ring * 0.42
  c.translate(8, 0.6)
  c.rotate(swing + Math.sin(t * 1.1 + kind * 1.9) * 0.018)
  c.translate(-8, -0.6)
  if (steppe || khmer) {
    // silk tassel: hangs below the clapper, leans with the wind (still air at Siem Reap: it hangs straight)
    const q = 8 - swing * 6
    const lean = khmer ? Math.sin(t * 1.2 + kind) * 0.4 : 1.6 + Math.sin(t * 1.7 + kind) * 0.8
    const [T0, T1, T2] = khmer ? ['#c85a14', '#ffb84a', '#f08a2c'] : ['#1f4f94', '#5aa6ec', '#2f74cc']
    for (const [dx, col] of [[-1.5, T0], [1.5, T1], [0, T2]] as const) {
      c.lineWidth = 1.7
      c.strokeStyle = col
      c.beginPath()
      c.moveTo(q, 17)
      c.quadraticCurveTo(q + dx * 0.6, 20, q + dx + lean, 24)
      c.stroke()
    }
  }
  // tokmak
  c.lineWidth = 1
  c.strokeStyle = BRASS_DARK
  c.beginPath()
  c.moveTo(8, 11)
  c.lineTo(8 - swing * 6, 16)
  c.stroke()
  disc(c, 8 - swing * 6, 16.2, 1.5, BRASS_DARK)
  // gövde
  c.beginPath()
  c.moveTo(8, 0.4)
  c.bezierCurveTo(13, 0.6, 13.2, 5.4, 13.8, 10)
  c.quadraticCurveTo(14.2, 12.6, 16, 14)
  c.lineTo(0, 14)
  c.quadraticCurveTo(1.8, 12.6, 2.2, 10)
  c.bezierCurveTo(2.8, 5.4, 3, 0.6, 8, 0.4)
  c.closePath()
  paint(c, lit ? '#dba148' : steppe ? '#8e6a3a' : khmer ? '#a87a3a' : BRASS, BRASS_DARK, 0.8)
  c.save()
  c.clip()
  c.fillStyle = 'rgba(70,36,20,0.28)'
  c.fillRect(11.6, 0, 5, 14)
  c.fillRect(0, 12, 16, 2)
  c.fillStyle = 'rgba(255,240,196,0.5)'
  c.fillRect(3.4, 1.4, 1.5, 10)
  c.restore()
  disc(c, 8, 0.8, 1.3, steppe ? '#2f74cc' : khmer ? '#f08a2c' : BRASS_LIGHT)
  if (steppe || khmer) {
    // bronze rim studs
    for (let k = 0; k < 5; k++) disc(c, 2.6 + k * 2.7, 13, 0.6, '#e8c078')
  }
  // kimlik
  disc(c, 8, 7.7, 4.9, '#2b2029')
  markPath(c, kind, 8, 7.7, 3.5)
  paint(c, CHIME_COLORS[kind], lit ? '#fff6dc' : 'rgba(255,246,220,0.55)', lit ? 0.9 : 0.5)
  c.restore()
}

/**
 * İpucu panosu: basılacak biçimler soldan sağa, aralarında küçük oklar; doğru çalınanın altındaki lamba yanar.
 * (x, y): pano karolarının ortası. `feet`: panonun altındaki zemine uzaklık (karo; 0: zemin yok, ayaksız çizilir).
 */
export function drawChimeBoard(c: C, x: number, y: number, sc: number, t: number, order: readonly number[], progress: number, solved: boolean, feet: number, skin: ChimeSkin = 'brass') {
  const steppe = skin === 'steppe'
  const khmer = skin === 'khmer'
  const post = steppe ? '#b03a2c' : khmer ? '#a8a890' : WOOD
  begin(c, x, y, sc)
  const n = order.length
  const step = 13.5
  const w = Math.max(20, n * step + 5)
  const l = -w / 2
  if (feet > 0)
    for (const px of [l + 5, -l - 5]) {
      c.fillStyle = WOOD_DARK
      c.fillRect(px - 1.5, 6, 3, feet * 16 - 13)
      c.fillStyle = post
      c.fillRect(px - 0.9, 6, 1.8, feet * 16 - 13)
    }
  // saçak
  c.beginPath()
  c.moveTo(l - 3.5, -9)
  c.quadraticCurveTo(0, -15.5, -l + 3.5, -9)
  c.lineTo(-l + 1.6, -7.4)
  c.lineTo(l - 1.6, -7.4)
  c.closePath()
  paint(c, steppe ? '#2f8a5c' : khmer ? '#c4c4a8' : '#a4452f', steppe ? '#123c2c' : khmer ? '#444c40' : '#451a12', 0.8)
  c.lineWidth = 0.8
  c.strokeStyle = 'rgba(255,214,170,0.55)'
  c.beginPath()
  c.moveTo(l, -9.8)
  c.quadraticCurveTo(0, -14.4, -l, -9.8)
  c.stroke()
  box(c, l, -8, w, 18, 2)
  paint(c, post, steppe ? '#4a1416' : khmer ? '#444c40' : WOOD_DARK, 0.9)
  box(c, l + 1.8, -6.2, w - 3.6, 14.4, 1.4)
  paint(c, '#f1e2bf', '#6d4a2a', 0.6)
  c.fillStyle = 'rgba(120,80,40,0.14)'
  c.fillRect(l + 2.2, 4.4, w - 4.4, 3.4)
  if (steppe) {
    // blue silk at both ends of the eaves
    for (const q of [l - 2.4, -l + 2.4]) {
      c.lineWidth = 1.5
      c.strokeStyle = '#2f74cc'
      c.beginPath()
      c.moveTo(q, -8.6)
      c.quadraticCurveTo(q + 1, -4, q + 2.4 + Math.sin(t * 1.5 + q) * 0.8, 1)
      c.stroke()
    }
  }
  for (let i = 0; i < n; i++) {
    const mx = l + 2.5 + step * (i + 0.5)
    const done = solved || i < progress
    markPath(c, order[i], mx, -0.8, 4)
    paint(c, CHIME_COLORS[order[i]], '#3a2618', 0.8)
    if (i < n - 1) {
      c.beginPath()
      c.moveTo(mx + 5.9, -2.2)
      c.lineTo(mx + 7.4, -0.8)
      c.lineTo(mx + 5.9, 0.6)
      c.lineWidth = 0.8
      c.strokeStyle = '#7a5a38'
      c.stroke()
    }
    if (done) disc(c, mx, 6, 2.6 + 0.3 * Math.sin(t * 3 + i), 'rgba(255,190,80,0.4)')
    disc(c, mx, 6, 1.3, done ? '#f59a22' : '#a58d6a')
  }
  c.restore()
}

/** çan kapısı karosu: pirinç kuşaklı koyu ahşap; `k` (0..1) çözülünce yukarı kayar, sonunda yalnız soluk raylar kalır */
export function drawChimeGate(c: C, x: number, y: number, sc: number, k: number, above: boolean, below: boolean, emblem: boolean, skin: ChimeSkin = 'brass') {
  const steppe = skin === 'steppe'
  const khmer = skin === 'khmer'
  begin(c, x, y, sc)
  if (k > 0) {
    c.fillStyle = 'rgba(255,226,170,0.26)'
    c.fillRect(1, 0, 0.9, 16)
    c.fillRect(14.1, 0, 0.9, 16)
  }
  if (k < 1) {
    c.beginPath()
    c.rect(-1, -0.2, 18, 16.4)
    c.clip()
    c.globalAlpha = 1 - k
    c.translate(0, -k * 16.4)
    c.fillStyle = steppe ? '#4a1418' : khmer ? '#5a2414' : WOOD_DARK
    c.fillRect(0.4, -0.2, 15.2, 16.4)
    for (let i = 0; i < 3; i++) {
      c.fillStyle = steppe ? (i === 1 ? '#c03c2e' : '#ac3228') : khmer ? (i === 1 ? '#e0a03c' : '#c88a30') : i === 1 ? '#80552f' : '#74492a'
      c.fillRect(1.3 + i * 4.6, -0.2, 4.1, 16.4)
      c.fillStyle = 'rgba(255,220,160,0.28)'
      c.fillRect(1.6 + i * 4.6, -0.2, 0.7, 16.4)
    }
    c.fillStyle = BRASS_DARK
    c.fillRect(0.4, 11.4, 15.2, 2.8)
    c.fillStyle = BRASS
    c.fillRect(0.4, 11.8, 15.2, 1.9)
    c.fillStyle = 'rgba(255,240,196,0.6)'
    c.fillRect(0.4, 11.9, 15.2, 0.6)
    if (khmer) {
      // gilded carving: a red lozenge between two leaves
      for (const [mx, r] of [[8, 3.4], [2.8, 1.7], [13.2, 1.7]] as const) {
        c.beginPath()
        c.moveTo(mx, 5.6 - r * 1.4)
        c.lineTo(mx + r, 5.6)
        c.lineTo(mx, 5.6 + r * 1.4)
        c.lineTo(mx - r, 5.6)
        c.closePath()
        paint(c, '#b83c34', '#6a2418', 0.6)
      }
      disc(c, 8, 5.6, 1.3, '#ffe08a')
    }
    if (steppe) for (const [sx, sy] of [[3.4, 3], [12.6, 3], [3.4, 8], [12.6, 8]] as const) {
      disc(c, sx, sy, 1.1, '#6a2a14')
      disc(c, sx - 0.2, sy - 0.2, 0.8, '#f0c050')
    }
    disc(c, 3.2, 12.8, 0.6, BRASS_DARK)
    disc(c, 12.8, 12.8, 0.6, BRASS_DARK)
    if (emblem) {
      // küçük çan arması: bu kapıyı çanlar açar
      c.beginPath()
      c.moveTo(8, 1.4)
      c.bezierCurveTo(11.4, 1.6, 11, 5.6, 12.6, 8.4)
      c.lineTo(3.4, 8.4)
      c.bezierCurveTo(5, 5.6, 4.6, 1.6, 8, 1.4)
      c.closePath()
      paint(c, BRASS_LIGHT, BRASS_DARK, 0.8)
      disc(c, 8, 9.2, 1.2, BRASS_DARK)
    }
    if (!above) {
      c.fillStyle = BRASS
      c.fillRect(0.4, -0.2, 15.2, 1.6)
    }
    if (!below) {
      c.fillStyle = BRASS
      c.fillRect(0.4, 14.6, 15.2, 1.6)
    }
  }
  c.restore()
}
