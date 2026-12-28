/**
 * Hâl kapıları, fare deliği, yaprak köprü, mıknatıs taşı, yankı plakası ve kapısı, kum saati, hafıza taşı çizimi (states.ts).
 * Vektör, boyalı görünüm: dolgunun koyusundan ince hat, yumuşak hacim, sol üstten ışık. Her şey saatten; `Math.random` ve gradyan
 * yok, yalnız görünen karolar çizilir. Birim: bir karo 16; her işlev kendi `sc` ölçeğini kurar (x, y ekran pikseli).
 * Renk körü güvenliği: hiçbir anlam yalnız renkle verilmez (ok, büyük/küçük halka, + ve −, daire/kare/üçgen/yıldız).
 */
import { CHIME_COLORS, markPath } from './guardDraw'
import { ECHO, FREEZE, MAGNET, memoryGlow, type EchoPlate, type StateKind } from './states'
import { ECHO_GATE, LEAF, MAGNET_BLUE, MAGNET_RED, MEM_FAKE, MEM_REAL, MOUSE_HOLE, PHYS, SKY_ROWS, World } from './sim'
import { T, type CityKey } from './types'

type C = CanvasRenderingContext2D

/** mekaniklerin şehre göre malzemesi: taş ya da ahşap gövde (orta, koyu, açık) ve kakma rengi */
interface Skin {
  body: string
  dark: string
  light: string
  inlay: string
  /** magnet stones sit in a bronze frame, echo gates are carved stone lids instead of strings (Xi'an) */
  bronze?: boolean
}
const STONE: Skin = { body: '#a8937c', dark: '#4a3a30', light: '#dccbb0', inlay: '#f2dfae' }
const SKINS: Partial<Record<CityKey, Skin>> = {
  // Carrara marble with green serpentine; painted toy wood with brass; molasse with watch gilt
  pisa: { body: '#c6c0ba', dark: '#4a4854', light: '#fbf4e4', inlay: '#4e8a78' },
  nurnberg: { body: '#8c5236', dark: '#3a1c1c', light: '#dc9c64', inlay: '#f0c450' },
  cenevre: { body: '#8e979c', dark: '#2e3a48', light: '#e2e6dc', inlay: '#eec056' },
  // rocket-panel grey with safety orange; salt block with rust; pampa stone with the pale line
  houston: { body: '#8894ac', dark: '#222a44', light: '#e8ecee', inlay: '#f4883c' },
  uyuni: { body: '#d2c4d8', dark: '#43345e', light: '#fffcf8', inlay: '#d4603e' },
  nazca: { body: '#b87450', dark: '#451e20', light: '#f6cc96', inlay: '#fff0c0' },
  // honey limestone with turquoise; terracotta with glaze green; Kaga violet silk with gold leaf (reads on dark timber, snow and white concrete); cave plaster with malachite
  baku: { body: '#cfa868', dark: '#4c3034', light: '#fceabc', inlay: '#1ca4ac' },
  sian: { body: '#a89480', dark: '#38222a', light: '#f0dcb4', inlay: '#4e9a74', bronze: true },
  kanazawa: { body: '#7a70ae', dark: '#231c3c', light: '#dcd6f8', inlay: '#f2c650' },
  dunhuang: { body: '#dcc8a8', dark: '#33244a', light: '#fffaf0', inlay: '#30b89e' },
  // lava stone with lemon majolica; bog oak with harp gold; honey stone with orange tile; lock steel with signal yellow; bath brick with balcony turquoise
  napoli: { body: '#767286', dark: '#241c30', light: '#d8d2de', inlay: '#f6d24a' },
  dublin: { body: '#6e5a48', dark: '#221a22', light: '#d8bc90', inlay: '#e8bc48' },
  valensiya: { body: '#d0a878', dark: '#4a2c2a', light: '#ffecc4', inlay: '#f08030' },
  panama: { body: '#7e929a', dark: '#1c2c38', light: '#dcecec', inlay: '#f8c43c' },
  tiflis: { body: '#bc805a', dark: '#40202a', light: '#f8d0a0', inlay: '#3cb0aa' },
  // sun-bleached plaster with hoop orange; rink grey with maple red; stair stone with lantern gold; andesite with batik gold; colonial brick with copper-dome green
  losangeles: { body: '#c0947e', dark: '#42243c', light: '#ffe4c4', inlay: '#f47c34' },
  montreal: { body: '#8a9cb4', dark: '#222f4c', light: '#f0f6fc', inlay: '#e0483c' },
  chongqing: { body: '#7e867c', dark: '#262a30', light: '#dce0c8', inlay: '#ffb83c' },
  yogyakarta: { body: '#867e8a', dark: '#2a2234', light: '#dcd0d4', inlay: '#e8b444' },
  kualalumpur: { body: '#b86c5c', dark: '#401c2c', light: '#fcd8bc', inlay: '#4cb890' },
  // fjord granite with knitted red; honey limestone with boat blue; green sandstone with gilt; sprudelstein with porcelain cobalt
  oslo: { body: '#92705f', dark: '#2a1a24', light: '#f0dccc', inlay: '#e4483c' },
  valletta: { body: '#d0a468', dark: '#4a2e26', light: '#ffeabc', inlay: '#3e8cc8' },
  bern: { body: '#84907a', dark: '#262e2a', light: '#e0e8cc', inlay: '#ecbc4c' },
  karlovyvary: { body: '#ac7460', dark: '#3a1c24', light: '#f8d8bc', inlay: '#3c64b0' },
  // sage sandstone with cut-paper pink
  guanajuato: { body: '#74886a', dark: '#26322c', light: '#dce4bc', inlay: '#ec6088' },
  // bleached lenga planks with lighthouse red
  ushuaia: { body: '#8c7c74', dark: '#2a2030', light: '#e4d8cc', inlay: '#e05444' },
  // river ice with lantern gold
  harbin: { body: '#7cb0d0', dark: '#1c3864', light: '#ecfaff', inlay: '#ffc05c' },
  // red lacquer with gold leaf
  chiangmai: { body: '#a43c38', dark: '#3c101c', light: '#f09468', inlay: '#f8c454' },
  // slate-blue quay stone with sunset coral; honey tenelija with river emerald; canal brick with belfry gold
  selanik: { body: '#64809c', dark: '#202c4c', light: '#c4d8e0', inlay: '#f0645c' },
  mostar: { body: '#b8905c', dark: '#48301c', light: '#f8dca8', inlay: '#1c9c80' },
  brugge: { body: '#8c4448', dark: '#341824', light: '#e0a090', inlay: '#e0ac44' },
  // white marble with red stone inlay
  agra: { body: '#c8b8bc', dark: '#4c3448', light: '#fff6ea', inlay: '#c8442c' },
  // red cart wood with the painters' teal
  sanjose: { body: '#a85438', dark: '#3c1820', light: '#f8bc84', inlay: '#2ca898' },
}
export const hallerSkin = (city?: CityKey) => (city && SKINS[city]) ?? STONE

/** kapıların renkleri: [zar, ışık, koyu] */
const GATE_TONE: Record<StateKind, readonly [string, string, string]> = {
  flip: ['#8d6fe0', '#e6dcff', '#33245f'],
  size: ['#4fae7a', '#d9ffe4', '#173f2c'],
  red: ['#dc5340', '#ffd9cf', '#5a1a14'],
  blue: ['#4380d8', '#d3e8ff', '#152c5a'],
}

function begin(c: C, x: number, y: number, sc: number) {
  c.save()
  c.translate(x, y)
  c.scale(sc, sc)
  c.lineCap = 'round'
  c.lineJoin = 'round'
}

function box(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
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

/** oyma taş: gövde, üstte ılık ışık, altta ve sağda serin gölge */
function slab(c: C, s: Skin) {
  box(c, 0.3, 0.3, 15.4, 15.4, 2)
  paint(c, s.body, s.dark, 0.8)
  c.fillStyle = 'rgba(255,240,210,0.38)'
  c.fillRect(2, 1, 12, 1.3)
  c.fillStyle = 'rgba(28,20,44,0.24)'
  c.fillRect(1.2, 12.8, 13.6, 2.2)
  c.fillRect(13.6, 2.4, 1.3, 10.4)
}

/** + ya da − işareti (mıknatıs kutbu) */
function sign(c: C, x: number, y: number, r: number, plus: boolean, col: string, w: number) {
  c.beginPath()
  c.moveTo(x - r, y)
  c.lineTo(x + r, y)
  if (plus) {
    c.moveTo(x, y - r)
    c.lineTo(x, y + r)
  }
  c.lineWidth = w
  c.strokeStyle = col
  c.stroke()
}

/**
 * Hâl kapısı: iki sütun arasında (yatay şeritte iki uç arasında) gerilmiş ışık zarı ve geçince ne olacağını söyleyen arma: yerçekimi
 * düşeceğin yönü gösteren tek ok, boy içe (küçülürsün) ya da dışa (büyürsün) iki ok, kutup + ya da −. Uzun kapıda arma iki uca yakın
 * da durur: yolcu yerde de tavanda da göz hizasında okur. `turned`: yolcu şimdi ters (yerçekimi) ya da küçük (boy). w, h karo.
 */
export function drawStateGate(c: C, x: number, y: number, sc: number, w: number, h: number, kind: StateKind, t: number, turned = false) {
  const [mid, light, dark] = GATE_TONE[kind]
  const W = w * T
  const H = h * T
  begin(c, x, y, sc)
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.6)
  // zar
  box(c, 1.5, 1.5, W - 3, H - 3, 4)
  c.globalAlpha = 0.32 + 0.1 * pulse
  c.fillStyle = mid
  c.fill()
  c.globalAlpha = 0.75
  // içinden akan ışık çizgileri: yerçekiminde düşülecek yöne ok uçları, ötekinde yavaş dalga
  c.lineWidth = kind === 'flip' ? 1.2 : 0.8
  c.strokeStyle = light
  const tall = H >= W
  const up = kind === 'flip' && !turned
  const n = kind === 'flip' ? Math.max(2, Math.round(h * 0.7)) : 3
  c.beginPath()
  for (let i = 0; i < n; i++) {
    const u = (t * (kind === 'flip' ? 1.1 / h : 0.28) + i / n) % 1
    if (kind === 'flip') {
      const yy = 5 + (up ? 1 - u : u) * (H - 10)
      const k = up ? 2.4 : -2.4
      c.moveTo(W / 2 - 3.4, yy + k)
      c.lineTo(W / 2, yy)
      c.lineTo(W / 2 + 3.4, yy + k)
    } else if (tall) {
      const yy = 3 + u * (H - 6)
      c.moveTo(4, yy)
      c.quadraticCurveTo(W / 2, yy + 2 * Math.sin(t * 2 + i), W - 4, yy)
    } else {
      const xx = 3 + u * (W - 6)
      c.moveTo(xx, 4)
      c.lineTo(xx, H - 4)
    }
  }
  c.globalAlpha = 0.34
  c.stroke()
  c.globalAlpha = 1
  // çerçeve: iki uç taşı ve ince kenar
  box(c, 1.5, 1.5, W - 3, H - 3, 4)
  c.lineWidth = 2.4
  c.strokeStyle = dark
  c.stroke()
  c.lineWidth = 1.2
  c.strokeStyle = mid
  c.stroke()
  for (const [px, py] of tall ? [[W / 2, 1.5], [W / 2, H - 1.5]] : [[1.5, H / 2], [W - 1.5, H / 2]]) {
    disc(c, px, py, 2.3, dark)
    disc(c, px, py, 1.5, light)
  }
  if (tall && h >= 7) for (const cy of [26, H - 26]) gateMark(c, W / 2, cy, kind, turned, pulse, dark, mid)
  else gateMark(c, W / 2, H / 2, kind, turned, pulse, dark, mid)
  c.restore()
}

/** Kapının arması: geçince ne olacağı */
function gateMark(c: C, cx: number, cy: number, kind: StateKind, turned: boolean, pulse: number, dark: string, mid: string) {
  disc(c, cx, cy, 7.4, dark)
  disc(c, cx, cy, 6.4, mid)
  c.strokeStyle = c.fillStyle = '#fffaf0'
  c.lineWidth = 1.8
  c.beginPath()
  if (kind === 'flip') {
    const d = turned ? 1 : -1
    const y = cy + d * pulse * 0.6
    c.moveTo(cx, y - d * 3.8)
    c.lineTo(cx, y + d * 3.4)
    c.moveTo(cx - 2.9, y + d * 0.7)
    c.lineTo(cx, y + d * 3.6)
    c.lineTo(cx + 2.9, y + d * 0.7)
    c.stroke()
  } else if (kind === 'size') {
    // köşegende iki ok: içe bakan küçültür, dışa bakan büyütür
    const o = 0.5 * pulse
    for (const d of [1, -1]) {
      const [a, b] = turned ? [1.2, 4 + o] : [4.6, 1.4 - o]
      c.moveTo(cx + d * a, cy - d * a)
      c.lineTo(cx + d * b, cy - d * b)
      const q = turned ? -2.6 : 2.6
      c.moveTo(cx + d * (b + q), cy - d * b)
      c.lineTo(cx + d * b, cy - d * b)
      c.lineTo(cx + d * b, cy - d * (b + q))
    }
    c.lineWidth = 1.4
    c.stroke()
  } else sign(c, cx, cy, 2.9, kind === 'red', '#fffaf0', 1.6)
}

/** Kapının yakınından geçince düşülecek yer: noktalı yol ve yüzeyde ayak bandı. Kör düşüş olmasın diye yalnız yaklaşırken görünür */
function drawTurnPath(c: C, w: World, g: { x: number; y: number; w: number; h: number }, cx: number, cy: number, sc: number, t: number) {
  const p = w.player
  const gx = g.x + g.w / 2
  const px = p.x + p.w / 2
  const near = Math.abs(gx - px) / T
  if (near > 7 || near < 0.6 || p.dead || p.gateLock >= 0 || p.y + p.h < g.y || p.y > g.y + g.h || g.h < T * 3) return
  const dir = Math.sign(gx - px)
  if (dir !== p.facing) return
  const d = p.inv ? 1 : -1
  const y0 = p.y + p.h / 2
  let x = gx
  let y = y0
  let vy = 0
  const dots: [number, number][] = []
  for (let i = 0; i < 90; i++) {
    vy = Math.min(PHYS.fallMax, vy + PHYS.gravity / 60)
    y += (d * vy) / 60
    const nx = x + (dir * PHYS.run) / 60
    if (!w.isSolid(Math.floor(nx / T), Math.floor(y / T))) x = nx
    if (i % 4 === 2) dots.push([x, y])
    const ty = Math.floor(y / T)
    if (!w.isSolid(Math.floor(x / T), ty)) continue
    const face = d < 0 ? (ty + 1) * T : ty * T
    const a = Math.min(1, (7 - near) / 2)
    begin(c, (x - cx) * sc, (face - cy) * sc, sc)
    c.globalAlpha = a * (0.6 + 0.2 * Math.sin(t * 4))
    box(c, -13, d < 0 ? 0 : -3, 26, 3, 1.5)
    paint(c, GATE_TONE.flip[1], GATE_TONE.flip[2], 0.8)
    c.restore()
    begin(c, -cx * sc, -cy * sc, sc)
    c.globalAlpha = a * 0.85
    for (const [qx, qy] of dots) if ((face - qy) * d > 5) {
      disc(c, qx, qy, 1.7, GATE_TONE.flip[2])
      disc(c, qx, qy, 1.1, GATE_TONE.flip[1])
    }
    c.restore()
    return
  }
}

/** Küçük yolcunun arkasındaki ılık ışık: koyu tuğla, raf ve kürsü önünde de seçilir. (x, y) gövdenin ortası, ekran pikseli */
export function drawSmallLight(c: C, x: number, y: number, sc: number) {
  for (let r = 16; r > 4; r -= 1.5) disc(c, x, y, r * sc, 'rgba(255,244,212,0.075)')
}

/** Yankı siluetinin yeri: içi serin ışık, çevresinde koyu altlıklı açık halka; koyu ahşapta da beyaz duvarda da görünür. Ekran pikseli */
export function drawEchoHalo(c: C, x: number, y: number, sc: number, t: number) {
  for (const [r, a] of [[14, 0.2], [10, 0.26]]) disc(c, x, y, r * sc, `rgba(214,232,255,${a})`)
  const r = (15 + Math.sin(t * 4) * 0.8) * sc
  for (const [w, col] of [[2.6, 'rgba(35,28,60,0.5)'], [1.2, 'rgba(236,240,255,0.95)']] as const) {
    c.beginPath()
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + 0.3
      c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
      c.arc(x, y, r, a, a + 1)
    }
    c.lineWidth = w * sc
    c.lineCap = 'round'
    c.strokeStyle = col
    c.stroke()
  }
}

/** Fare deliği: taş duvarın dibinde kemerli küçük oyuk. `left`/`right`: yanı açık mı (ağız kemeri orada çizilir) */
export function drawMouseHole(c: C, x: number, y: number, sc: number, left: boolean, right: boolean, s: Skin) {
  begin(c, x, y, sc)
  c.fillStyle = '#241a1c'
  c.fillRect(left ? 1.5 : 0, 5, 16 - (left ? 1.5 : 0) - (right ? 1.5 : 0), 11)
  c.fillStyle = 'rgba(255,214,150,0.14)'
  c.fillRect(0, 13.6, 16, 2.4)
  for (const [on, dir, ex] of [[left, 1, 0], [right, -1, 16]] as const) {
    if (!on) continue
    // ağız: oyuğun önünde kabartma kemer ve küçük pati izi
    c.beginPath()
    c.moveTo(ex + dir * 1.2, 16)
    c.lineTo(ex + dir * 1.2, 8.6)
    c.quadraticCurveTo(ex + dir * 1.6, 4.4, ex + dir * 6.2, 4.4)
    c.lineWidth = 2.6
    c.strokeStyle = s.dark
    c.stroke()
    c.lineWidth = 1.5
    c.strokeStyle = s.light
    c.stroke()
    disc(c, ex + dir * 8, 10.6, 1.3, s.inlay)
    for (const [dx, dy] of [[-1.7, -1.6], [0, -2.4], [1.7, -1.6]]) disc(c, ex + dir * 8 + dx, 10.6 + dy, 0.65, s.inlay)
  }
  c.restore()
}

/** Yaprak köprü: iki ince telin üstünde dizili yapraklar; küçük yolcu taşınır. `on`: şimdi taşıyor mu (küçükken dolgun, büyükken soluk) */
export function drawLeaf(c: C, x: number, y: number, sc: number, t: number, i: number, on: boolean) {
  begin(c, x, y, sc)
  c.globalAlpha = on ? 1 : 0.6
  const sway = Math.sin(t * 1.8 + i * 0.9) * 0.5
  c.beginPath()
  c.moveTo(0, 2.2)
  c.quadraticCurveTo(8, 3.2 + sway, 16, 2.2)
  c.lineWidth = 0.8
  c.strokeStyle = '#5c4326'
  c.stroke()
  for (const [px, dir] of [[4.2, -1], [11.8, 1]] as const) {
    c.beginPath()
    c.moveTo(px - 4 * dir, 1.4)
    c.quadraticCurveTo(px, -1 + sway, px + 4.2 * dir, 1.8 + sway)
    c.quadraticCurveTo(px + dir, 5.6, px - 4 * dir, 1.4)
    paint(c, (i + (dir > 0 ? 1 : 0)) % 2 ? '#7fb24e' : '#98c55e', '#2f4a1d', 0.6)
    c.beginPath()
    c.moveTo(px - 3 * dir, 1.6)
    c.lineTo(px + 3 * dir, 2 + sway)
    c.lineWidth = 0.45
    c.strokeStyle = 'rgba(240,255,210,0.75)'
    c.stroke()
  }
  c.restore()
}

/** Mıknatıs taşı: metal kasa içinde sargılı çekirdek, kırmızıda +, mavide −. `live`: yolcuyu şu an etkiliyor */
export function drawMagnet(c: C, x: number, y: number, sc: number, red: boolean, t: number, live: boolean, bronze = false) {
  const [mid, light, dark] = GATE_TONE[red ? 'red' : 'blue']
  begin(c, x, y, sc)
  box(c, 0.3, 0.3, 15.4, 15.4, 1.8)
  paint(c, bronze ? '#a87440' : '#59606c', bronze ? '#341a1c' : '#22262e', 0.8)
  c.fillStyle = 'rgba(255,255,255,0.28)'
  c.fillRect(1.8, 1, 12.4, 1.1)
  box(c, 2, 2.6, 12, 10.8, 1.6)
  paint(c, mid, dark, 0.8)
  c.fillStyle = 'rgba(255,240,220,0.3)'
  c.fillRect(3, 3.4, 10, 1.3)
  c.fillStyle = 'rgba(20,12,30,0.2)'
  c.fillRect(2.6, 10.6, 10.8, 2.2)
  if (live) {
    c.globalAlpha = 0.3 + 0.2 * Math.sin(t * 9)
    box(c, 2, 2.6, 12, 10.8, 1.6)
    c.fillStyle = light
    c.fill()
    c.globalAlpha = 1
  }
  sign(c, 8, 8, 3.1, red, dark, 3)
  sign(c, 8, 8, 3.1, red, '#fffaf0', 1.8)
  for (const [px, py] of [[1.7, 14.3], [14.3, 14.3]]) disc(c, px, py, 0.7, bronze ? '#f8d890' : '#a9b2c0')
  if (bronze) {
    // green age in the lower corners, a nail in each upper one
    c.fillStyle = 'rgba(92,164,132,0.6)'
    c.fillRect(3, 14.2, 3.4, 0.9)
    c.fillRect(11, 14.2, 2, 0.9)
    for (const px of [1.6, 14.4]) disc(c, px, 1.9, 0.7, '#f8d890')
  }
  c.restore()
}

/** Yankı plakasının ve kapısının çifti gösteren arması */
function pairMark(c: C, i: number, x: number, y: number, r: number, line: string) {
  markPath(c, i % 4, x, y, r)
  paint(c, CHIME_COLORS[i % 4], line, 0.6)
}

/**
 * Yankı plakası: yarım kabuk biçimli ses çanağı; basılınca halka yayılır. Üstünde yankı şeridi: 2,4 sn'lik pencere, basışlar soldan
 * girip sağdaki kulağa yürür; ışık kulağa varınca kapı açılır.
 */
export function drawEchoPlate(c: C, x: number, y: number, sc: number, q: Pick<EchoPlate, 'pressed' | 'log'>, i: number, clock: number, t: number, s: Skin) {
  begin(c, x, y, sc)
  const d = q.pressed ? 1.4 : 0
  // havada duran arma: küçük ekranda ve her zemin önünde plakanın yerini söyler; basılınca ses şeridi onun üstünde akar
  const bob = Math.sin(t * 2 + i) * 0.7
  disc(c, 8, 3 + bob, 5.6, 'rgba(255,250,232,0.9)')
  disc(c, 8, 3 + bob, 4.7, s.dark)
  pairMark(c, i, 8, 3 + bob, 2.9, '#fffaf0')
  box(c, -0.1, 11.1 + d, 16.2, 5.2 - d, 2.2)
  c.fillStyle = 'rgba(255,250,232,0.75)'
  c.fill()
  box(c, 0.8, 12 + d, 14.4, 4 - d, 1.6)
  paint(c, s.body, s.dark, 0.7)
  c.fillStyle = s.inlay
  c.fillRect(2.6, 12.6 + d, 10.8, 0.9)
  pairMark(c, i, 8, 14.6 + d * 0.4, 1.5, s.dark)
  if (q.pressed) {
    c.lineWidth = 0.8
    for (let k = 0; k < 2; k++) {
      const u = (t * 1.3 + k / 2) % 1
      c.globalAlpha = (1 - u) * 0.6
      c.strokeStyle = CHIME_COLORS[i % 4]
      c.beginPath()
      c.ellipse(8, 12, 4 + u * 9, 1.6 + u * 3.4, 0, Math.PI, Math.PI * 2)
      c.stroke()
    }
    c.globalAlpha = 1
  }
  c.restore()
  drawEchoBar(c, x + 8 * sc, y - 28 * sc, sc, q, i, clock)
}

/** Yankı şeridi (merkez x, y): bekleyen basış yoksa ve plaka boşsa çizilmez */
function drawEchoBar(c: C, x: number, y: number, sc: number, q: Pick<EchoPlate, 'log'>, i: number, clock: number) {
  if (q.log.length === 1 && !q.log[0][1]) return
  begin(c, x, y, sc)
  const W = 40
  box(c, -W / 2 - 1.6, -2.6, W + 3.2, 5.2, 2.6)
  paint(c, 'rgba(30,22,36,0.82)', '#17101e', 0.6)
  for (let k = 0; k < q.log.length; k++) {
    if (!q.log[k][1]) continue
    // yaş 0 solda, ECHO.delay sağda
    const from = k === 0 ? 1 : Math.min(1, (clock - q.log[k][0]) / ECHO.delay)
    const to = k + 1 < q.log.length ? Math.max(0, (clock - q.log[k + 1][0]) / ECHO.delay) : 0
    box(c, -W / 2 + to * W, -1.4, Math.max(1.4, (from - to) * W), 2.8, 1.2)
    c.fillStyle = CHIME_COLORS[i % 4]
    c.fill()
  }
  pairMark(c, i, W / 2 + 1, 0, 2.6, '#17101e')
  c.restore()
}

/** Yankı kapısının bir karosu: dikey ses telleri (Şian'da oymalı taş kapak); `k` 0 kapalı, 1 açık (teller yukarı toplanır). mark: çiftin arması bu karoda */
export function drawEchoGate(c: C, x: number, y: number, sc: number, k: number, plate: number, mark: boolean, t: number, s: Skin) {
  begin(c, x, y, sc)
  if (s.bronze) {
    // carved lid: closed it is one solid stone with a square spiral; opening, its two leaves slide into the sides and only the frame stays
    const w = 8 * (1 - k * 0.8)
    c.fillStyle = `rgba(28,20,34,${0.3 - k * 0.18})`
    c.fillRect(0, 0, 16, 16)
    for (const side of [0, 1]) {
      const a = side ? 16 - w : 0
      c.fillStyle = s.body
      c.fillRect(a, 0, w, 16)
      c.fillStyle = s.light
      c.fillRect(a, 0, w, 1.4)
      c.fillStyle = 'rgba(40,20,44,0.3)'
      c.fillRect(a, 13.4, w, 2.6)
      if (w < 5) continue
      const dir = side ? -1 : 1
      const ex = side ? 16 : 0
      c.beginPath()
      c.moveTo(ex + dir * 1.6, 3.6)
      c.lineTo(ex + dir * 6.4, 3.6)
      c.lineTo(ex + dir * 6.4, 11.6)
      c.lineTo(ex + dir * 2.4, 11.6)
      c.lineTo(ex + dir * 2.4, 6.4)
      c.lineTo(ex + dir * 4.4, 6.4)
      c.lineTo(ex + dir * 4.4, 9)
      c.lineWidth = 0.9
      c.strokeStyle = s.dark
      c.globalAlpha = 0.6
      c.stroke()
      c.globalAlpha = 1
    }
    c.lineWidth = 0.9
    c.strokeStyle = s.dark
    c.globalAlpha = 1 - k * 0.72
    c.strokeRect(0.4, 0.4, 15.2, 15.2)
    if (mark && plate >= 0) {
      disc(c, 8, 8, 5.2, s.dark)
      disc(c, 8, 8, 4.4, s.light)
      pairMark(c, plate, 8, 8, 2.7, s.dark)
    }
    c.restore()
    return
  }
  c.globalAlpha = 1 - k * 0.78
  c.fillStyle = 'rgba(28,20,34,0.55)'
  c.fillRect(1, 0, 14, 16)
  const n = 4
  for (let i = 0; i < n; i++) {
    const px = 2.4 + (i * 11.2) / (n - 1)
    const bow = k > 0 && k < 1 ? Math.sin(t * 40 + i) * 0.8 : 0
    for (const [w, col] of [[2.6, s.dark], [1.5, s.light]] as const) {
      c.beginPath()
      c.moveTo(px, 0)
      c.quadraticCurveTo(px + bow, 8, px, 16)
      c.lineWidth = w
      c.strokeStyle = col
      c.stroke()
    }
  }
  c.fillStyle = s.body
  c.fillRect(0.6, 0, 1, 16)
  c.fillRect(14.4, 0, 1, 16)
  if (mark && plate >= 0) {
    disc(c, 8, 8, 5.2, s.dark)
    disc(c, 8, 8, 4.4, s.body)
    pairMark(c, plate, 8, 8, 2.7, s.dark)
  }
  c.restore()
}

/** Kum saati: dolu iken kumu akar ve parlar; boşken soluk, çevresinde dolum halkası (`fill` 0..1) */
export function drawHourglass(c: C, x: number, y: number, sc: number, active: boolean, fill: number, t: number) {
  begin(c, x, y + (active ? Math.sin(t * 2.2) * 1.1 : 0) * sc, sc)
  // koyu madalyon ve açık halka: sarı kumda da gece göğünde de ilk bakışta seçilir
  disc(c, 8, 8, 13.4 + Math.sin(t * 3) * 0.7, `rgba(255,232,160,${active ? 0.3 : 0})`)
  disc(c, 8, 8, 11.4, active ? '#fff2c8' : 'rgba(255,242,200,0.3)')
  disc(c, 8, 8, 10.2, active ? '#2c2a5c' : 'rgba(44,42,92,0.6)')
  c.globalAlpha = active ? 1 : 0.42
  c.beginPath()
  c.moveTo(4, 2.8)
  c.lineTo(12, 2.8)
  c.quadraticCurveTo(11.8, 6.4, 8.8, 8)
  c.quadraticCurveTo(11.8, 9.6, 12, 13.2)
  c.lineTo(4, 13.2)
  c.quadraticCurveTo(4.2, 9.6, 7.2, 8)
  c.quadraticCurveTo(4.2, 6.4, 4, 2.8)
  paint(c, '#dff1f7', '#3d2a4a', 0.8)
  c.beginPath()
  c.moveTo(5.2, 5)
  c.lineTo(10.8, 5)
  c.quadraticCurveTo(10, 6.8, 8, 7.8)
  c.quadraticCurveTo(6, 6.8, 5.2, 5)
  c.moveTo(4.9, 12.6)
  c.quadraticCurveTo(8, 8.4, 11.1, 12.6)
  c.fillStyle = '#f0b648'
  c.fill()
  c.fillRect(7.7, 7.6, 0.6, 3)
  for (const yy of [1.2, 13]) {
    box(c, 3, yy, 10, 1.9, 0.9)
    paint(c, '#a9662f', '#3f2210', 0.6)
  }
  c.globalAlpha = 1
  if (!active) {
    c.beginPath()
    c.arc(8, 8, 10.8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fill)
    c.lineWidth = 1.8
    c.strokeStyle = '#ffe08a'
    c.stroke()
  }
  c.restore()
}

/**
 * Hafıza taşı. `glow` 0 iken gerçek ile sahte birebir aynıdır (ipucu sızmaz). Gösterirken (`glow` 0..1) gerçeğin gözü altın yanar,
 * sahte saydamlaşıp gözünü kapar. `seen`: basılmış gerçek
 * sönmez, içinden geçilen sahte kırık çerçeveye döner.
 */
export function drawMemoryStone(c: C, x: number, y: number, sc: number, real: boolean, seen: boolean, glow: number, s: Skin) {
  begin(c, x, y, sc)
  if (!real && seen) {
    c.globalAlpha = 0.55
    c.beginPath()
    for (const [a, b, d, e] of [[1, 5, 1, 1], [1, 1, 5.4, 1.4], [15, 4, 14.6, 1], [15, 11, 15, 15], [11, 15, 15, 15], [1, 12, 1.4, 15], [1.4, 15, 6, 14.6]]) {
      c.moveTo(a, b)
      c.lineTo(d, e)
    }
    c.lineWidth = 1.2
    c.strokeStyle = s.light
    c.stroke()
    c.restore()
    return
  }
  const shut = real ? 0 : glow
  c.globalAlpha = 1 - 0.62 * shut
  slab(c, s)
  if (shut > 0.5) {
    // kapalı göz: tek kapak çizgisi ve kirpikler
    c.beginPath()
    c.moveTo(3, 7.4)
    c.quadraticCurveTo(8, 11.6, 13, 7.4)
    for (const [a, b] of [[4.6, 3.8], [8, 8], [11.4, 12.2]]) {
      c.moveTo(a, 9)
      c.lineTo(b, 11.8)
    }
    c.lineWidth = 1.2
    c.strokeStyle = s.dark
    c.stroke()
    c.restore()
    return
  }
  const lit = real ? Math.max(glow, seen ? 0.85 : 0) : 0
  if (lit > 0) {
    // taşın gövdesi de altına döner: açık renkli taşta yalnız çerçeve yetmez
    box(c, 0.5, 0.5, 15, 15, 2)
    c.fillStyle = `rgba(255,190,60,${0.6 * lit})`
    c.fill()
  }
  // göz arması: badem hat ve iris; yanınca altın dolar
  c.beginPath()
  c.moveTo(2.8, 8)
  c.quadraticCurveTo(8, 3, 13.2, 8)
  c.quadraticCurveTo(8, 13, 2.8, 8)
  c.lineWidth = 1
  c.strokeStyle = s.dark
  c.stroke()
  disc(c, 8, 8, 2.1, s.dark)
  if (lit > 0) {
    c.globalAlpha = lit
    c.fillStyle = '#ffd86a'
    c.beginPath()
    c.moveTo(2.8, 8)
    c.quadraticCurveTo(8, 3, 13.2, 8)
    c.quadraticCurveTo(8, 13, 2.8, 8)
    c.fill()
    disc(c, 8, 8, 2.2, '#fffbe6')
    box(c, 0.3, 0.3, 15.4, 15.4, 2)
    c.lineWidth = 1.4
    c.strokeStyle = '#fff0b0'
    c.stroke()
  }
  c.restore()
}

/** Görünen bütün hâl mekanikleri; oyuncudan önce çizilir. `t` çizim saati, dünya saati `w.clock`. */
export function drawHaller(c: C, w: World, cx: number, cy: number, sc: number, viewW: number, viewH: number, t: number, city: CityKey) {
  const s = hallerSkin(city)
  const p = w.player
  const x0 = Math.max(0, Math.floor(cx / T))
  const x1 = Math.min(w.cols - 1, Math.floor((cx + viewW) / T))
  const y0 = Math.max(-SKY_ROWS, Math.floor(cy / T))
  const y1 = Math.min(w.rows - 1, Math.floor((cy + viewH) / T))
  const glow = w.hasMemory ? memoryGlow(w.clock) : 0
  const pcol = Math.floor((p.x + p.w / 2) / T)
  const prow = (p.y + p.h / 2) / T
  if (w.hasHallerTiles)
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = x0; tx <= x1; tx++) {
        // tepeye dayanan sütun göğe dek sürer (sim `tile`)
        const row = Math.max(0, ty)
        const r = w.raw(tx, row)
        if (r < ECHO_GATE || r > MEM_FAKE) continue
        const x = (tx * T - cx) * sc
        const y = (ty * T - cy) * sc
        if (r === MAGNET_RED || r === MAGNET_BLUE) drawMagnet(c, x, y, sc, r === MAGNET_RED, t, p.mag !== 0 && tx === pcol && Math.abs(ty - prow) <= MAGNET.range + 1, s.bronze)
        else if (r === MEM_REAL || (r === MEM_FAKE && ty >= 0)) drawMemoryStone(c, x, y, sc, r === MEM_REAL, w.memSeen.has(row * w.cols + tx), glow, s)
        else if (r === LEAF && ty >= 0) drawLeaf(c, x, y, sc, t, tx, p.small)
        else if (r === MOUSE_HOLE && ty >= 0) drawMouseHole(c, x, y, sc, w.raw(tx - 1, ty) !== MOUSE_HOLE && !w.isSolid(tx - 1, ty), w.raw(tx + 1, ty) !== MOUSE_HOLE && !w.isSolid(tx + 1, ty), s)
      }
  const seen = (x: number, y: number, bw: number, bh: number) => x + bw >= cx && x <= cx + viewW && y + bh >= cy && y <= cy + viewH
  for (const g of w.echoGates) {
    const mid = g.cells[Math.floor(g.cells.length / 2)]
    for (const q of g.cells)
      for (let ty = q.ty === 0 ? -SKY_ROWS : q.ty; ty <= q.ty; ty++)
        if (seen(q.tx * T, ty * T, T, T)) drawEchoGate(c, (q.tx * T - cx) * sc, (ty * T - cy) * sc, sc, g.slide, g.plate, q === mid && ty === q.ty, t, s)
  }
  for (const g of w.stateGates) if (seen(g.x, g.y, g.w, g.h)) drawStateGate(c, (g.x - cx) * sc, (g.y - cy) * sc, sc, g.w / T, g.h / T, g.kind, t, g.kind === 'size' ? p.small : p.inv)
  for (const g of w.stateGates) if (g.kind === 'flip' && seen(g.x - 8 * T, g.y, g.w + 16 * T, g.h)) drawTurnPath(c, w, g, cx, cy, sc, t)
  w.echoPlates.forEach((q, i) => {
    if (seen(q.x - T * 2, q.y - T * 3, T * 5, T * 4)) drawEchoPlate(c, (q.x - 1 - cx) * sc, (q.y - 12 - cy) * sc, sc, q, i, w.clock, t, s)
  })
  // kapının yanında da şerit: yolcu plakayı görmeden de yankının ne zaman varacağını okur
  for (const g of w.echoGates) {
    const q = w.echoPlates[g.plate]
    const a = g.cells[0]
    if (q && seen((a.tx - 1) * T, a.ty * T - T, 3 * T, T * 2) && Math.abs(q.x - a.tx * T) > 5 * T) drawEchoBar(c, (a.tx * T + 8 - cx) * sc, (Math.max(cy + 3 * T, a.ty * T - 7) - cy) * sc, sc, q, g.plate, w.clock)
  }
  for (const h of w.hourglasses)
    if (seen(h.x - 4, h.y - 4, h.w + 8, h.h + 8)) drawHourglass(c, (h.x - 2 - cx) * sc, (h.y - 2 - cy) * sc, sc, h.active, 1 - h.timer / (FREEZE.time + FREEZE.recharge), t)
}

/** Duran dünya: kenarda soğuk çerçeve, havada asılı kum taneleri; süre biterken taneler yeniden düşmeye başlar */
function stillAir(c: C, cx: number, cy: number, sc: number, viewW: number, viewH: number, k: number, left: number) {
  for (const w of [22, 13, 6]) {
    c.beginPath()
    c.rect(0, 0, viewW * sc, viewH * sc)
    c.rect(w * sc, w * sc, (viewW - w * 2) * sc, (viewH - w * 2) * sc)
    c.fillStyle = `rgba(196,220,255,${0.13 * k})`
    c.fill('evenodd')
  }
  const G = 44
  const fall = Math.max(0, FREEZE.warn - left) ** 2 * 60
  const dark = new Path2D()
  const lit = new Path2D()
  for (let j = Math.floor(cy / G) - 1; j * G < cy + viewH; j++)
    for (let i = Math.floor(cx / G); i * G < cx + viewW; i++) {
      const v = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1
      const x = (i * G + v * 40 - cx) * sc
      const y = (j * G + ((v * 17) % 1) * 40 + fall - cy) * sc
      const r = (0.8 + ((v * 7) % 1) * 0.7) * sc
      for (const [p, q] of [[dark, r + sc * 0.6], [lit, r]] as const) {
        p.moveTo(x + q, y)
        p.arc(x, y, q, 0, Math.PI * 2)
      }
    }
  c.fillStyle = `rgba(30,24,60,${0.4 * k})`
  c.fill(dark)
  c.fillStyle = `rgba(255,232,168,${0.95 * k})`
  c.fill(lit)
}

/** Yolcunun üstünde: kutbun işareti ve alan çizgileri, duran dünyanın soğuk tonu ve kalan süre halkası */
export function drawHallerOver(c: C, w: World, cx: number, cy: number, sc: number, viewW: number, viewH: number, t: number) {
  const p = w.player
  const x = (p.x + p.w / 2 - cx) * sc
  const mid = (p.y + p.h / 2 - cy) * sc
  if (w.freeze > 0) {
    const k = Math.min(1, w.freeze / 0.25)
    c.fillStyle = `rgba(104,150,240,${0.17 * k})`
    c.fillRect(0, 0, viewW * sc, viewH * sc)
    stillAir(c, cx, cy, sc, viewW, viewH, k, w.freeze)
    const blink = w.freeze < FREEZE.warn ? 0.55 + 0.45 * Math.sin(t * 22) : 1
    begin(c, x, mid - 5 * sc, sc)
    c.lineWidth = 3
    c.strokeStyle = 'rgba(30,24,52,0.5)'
    c.beginPath()
    c.arc(0, 0, 21, 0, Math.PI * 2)
    c.stroke()
    c.globalAlpha = blink
    c.lineWidth = 1.8
    c.strokeStyle = '#ffe08a'
    c.beginPath()
    c.arc(0, 0, 21, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * w.freeze) / FREEZE.time)
    c.stroke()
    c.restore()
  }
  if (p.dead || p.pole === 0) return
  const [mc, light, dark] = GATE_TONE[p.pole > 0 ? 'red' : 'blue']
  begin(c, x, (p.inv ? p.y + 34 - cy : p.y + p.h - 34 - cy) * sc, sc)
  disc(c, 0, 0, 4.2, dark)
  disc(c, 0, 0, 3.4, mc)
  sign(c, 0, 0, 1.9, p.pole > 0, '#fffaf0', 1.1)
  c.restore()
  if (p.mag === 0) return
  // itiş yönünde akan kısa yaylar
  const dir = (p.mag > 0 ? -1 : 1) * (p.inv ? -1 : 1)
  begin(c, x, mid, sc)
  c.lineWidth = 1.1
  c.strokeStyle = light
  for (let i = 0; i < 3; i++) {
    const u = (t * 1.9 + i / 3) % 1
    c.globalAlpha = Math.sin(u * Math.PI) * 0.7
    const yy = dir * (-14 + u * 34)
    c.beginPath()
    c.moveTo(-7, yy - dir * 2.4)
    c.quadraticCurveTo(0, yy + dir * 2.4, 7, yy - dir * 2.4)
    c.stroke()
  }
  c.restore()
}
