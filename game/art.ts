import type { CityKey } from './types'

/* ── Yardımcılar ──────────────────────────────────────────────── */
export type Ctx = CanvasRenderingContext2D

export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Katman kurulurken çözünürlük katı (`buildLayers(city, k)`): tam piksel yerine 1/k piksele oturur, daire gerçek yay olur */
let LK = 1

export function rect(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  if (LK > 1) {
    // kesirli hesaplanan şekiller (tepe, eğim, tel) k kat ince basamakla çizilir; tam sayılı piksel çizim aynı kalır
    const x0 = Math.round(x * LK) / LK
    const y0 = Math.round(y * LK) / LK
    c.fillRect(x0, y0, Math.max(1 / LK, Math.round((x + w) * LK) / LK - x0), Math.max(1 / LK, Math.round((y + h) * LK) / LK - y0))
    return
  }
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

/** Piksel daire (kenar yumuşatmasız) */
/**
 * Arka planda gerilmiş tel (teleferik): her sütunda tam piksele oturur, basamak aralarını doldurur.
 * Kesirli y'li 1x1 noktalar yarı saydam kesik çizgiye dönüşüyor, kamera kayınca tel kaybolup geri geliyordu.
 */
function wire(c: Ctx, x0: number, x1: number, yAt: (x: number) => number, color: string, thick = 2) {
  let prev = Math.round(yAt(x0))
  for (let x = x0; x < x1; x++) {
    const y = Math.round(yAt(x))
    const top = Math.min(y, prev)
    rect(c, x, top, 1, Math.abs(y - prev) + thick, color)
    prev = y
  }
}

let hiCtx: Ctx | null = null
/** Yüksek çözünürlüklü arka tampon: bu bağlama çizilen daireler piksel basamaklı değil, gerçek yay olur */
export function setHiCtx(c: Ctx | null) {
  hiCtx = c
}

export function disc(c: Ctx, cx: number, cy: number, r: number, color: string, top = false) {
  c.fillStyle = color
  if (c === hiCtx || LK > 1) {
    c.beginPath()
    c.arc(Math.round(cx) + 0.5, Math.round(cy) + 0.5, r + 0.5, top ? Math.PI : 0, Math.PI * 2)
    c.fill()
    return
  }
  for (let y = -r; y <= (top ? 0 : r); y++) {
    const hw = Math.round(Math.sqrt(Math.max(0, r * r - y * y)))
    c.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1)
  }
}

/** Kubbe: yarım daire + alem */
export function dome(c: Ctx, cx: number, base: number, r: number, color: string, finial = true) {
  disc(c, cx, base, r, color, true)
  if (finial) {
    rect(c, cx, base - r - 4, 1, 4, color)
    rect(c, cx - 1, base - r - 5, 3, 1, color)
  }
}

export function minaret(c: Ctx, x: number, base: number, h: number, color: string, w = 3) {
  rect(c, x, base - h, w, h, color)
  rect(c, x - 1, base - h * 0.62, w + 2, 2, color) // şerefe
  rect(c, x - 1, base - h * 0.85, w + 2, 1, color)
  // külah
  for (let i = 0; i < 7; i++) rect(c, x + w / 2 - Math.max(0, (w + 1) / 2 - i / 3), base - h - i, Math.max(1, w + 1 - (i * 2) / 3), 1, color)
}

export function sprite(c: Ctx, rows: string[], pal: Record<string, string>, x: number, y: number, flip = false) {
  const w = rows[0].length
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j]
    for (let i = 0; i < w; i++) {
      const ch = row[i]
      if (ch === '.' || ch === ' ') continue
      const col = pal[ch]
      if (!col) continue
      c.fillStyle = col
      c.fillRect(Math.round(x + (flip ? w - 1 - i : i)), Math.round(y + j), 1, 1)
    }
  }
}

/* ── Şehir stilleri ───────────────────────────────────────────── */
export interface CityStyle {
  sky: [string, string, string]
  sun: { x: number; y: number; r: number; color: string; glow: string } | null
  far: string
  mid: string
  near: string
  tileTop: string
  tile: string
  tileDark: string
  tileLight: string
  plank: string
  accent: string
  water: [string, string, string]
  spike: [string, string]
  weather: 'gulls' | 'dust' | 'petals' | 'leaves' | 'snow' | 'storm' | 'rain'
  enemyGround: string
  enemyFly: string
  animal: string
}

export const CITY: Record<CityKey, CityStyle> = {
  rize: {
    // Rize: yağmurlu yeşil, çay terasları
    sky: ['#4a6470', '#8eaab0', '#d6e2dc'],
    sun: null,
    far: '#6a9278',
    mid: '#3f6a50',
    near: '#264634',
    tileTop: '#5fae4a',
    tile: '#5a4c3c',
    tileDark: '#3c3228',
    tileLight: '#7c6650',
    plank: '#6a4c34',
    accent: '#c8302a',
    water: ['#3a7a80', '#245a62', '#b4e0e2'],
    spike: ['#3a5a2a', '#1e3216'],
    weather: 'rain',
    enemyGround: 'snake',
    enemyFly: 'mosquito',
    animal: 'cow',
  },
  artvin: {
    // Artvin: dik yamaçlar, Kafkasör çayırı, Çoruh mavisi
    sky: ['#5a7a9a', '#a8c0d0', '#e6eef0'],
    sun: { x: 0.7, y: 0.3, r: 13, color: '#fff4d8', glow: 'rgba(255,244,216,0.2)' },
    far: '#7a9a8a',
    mid: '#4c6e5a',
    near: '#2e4a3a',
    tileTop: '#6aa850',
    tile: '#6a5e52',
    tileDark: '#463e36',
    tileLight: '#8a7e70',
    plank: '#6e5038',
    accent: '#d6403a',
    water: ['#3a8aa0', '#286a80', '#c8eef4'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'raven',
    animal: 'horse',
  },
  kars: {
    // Kars: kar, Baltık taşı, Ani’nin kızıl tüfü
    sky: ['#4a5a7e', '#9cb0cc', '#e8eef6'],
    sun: { x: 0.3, y: 0.32, r: 12, color: '#fbfbf0', glow: 'rgba(240,245,255,0.3)' },
    far: '#b0bccc',
    mid: '#7a889e',
    near: '#4c586c',
    tileTop: '#f2f6fc',
    tile: '#6c6a72',
    tileDark: '#46444c',
    tileLight: '#8c8a92',
    plank: '#6a4c34',
    accent: '#c8302a',
    water: ['#4f8fb8', '#2f6890', '#d8f2ff'],
    spike: ['#dff3ff', '#8fc3e0'],
    weather: 'snow',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'cow',
  },
  bitlis: {
    // Bitlis: volkanik akşam, Ahlat taşı, krater gölü
    sky: ['#d08a5a', '#e8b88a', '#f6e2c4'],
    sun: { x: 0.75, y: 0.4, r: 15, color: '#fff0c8', glow: 'rgba(255,230,190,0.22)' },
    far: '#a88a7a',
    mid: '#7a5e52',
    near: '#4e3a34',
    tileTop: '#cbb8a0',
    tile: '#8a7462',
    tileDark: '#5c4a3e',
    tileLight: '#a89078',
    plank: '#6e4c34',
    accent: '#d6403a',
    water: ['#3a8a9a', '#246878', '#c8eef2'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'raven',
    animal: 'cat',
  },
  agri: {
    // Ağrı: dağın karlı zirvesi, sarayın kumtaşı
    sky: ['#3e5a8a', '#a0b6d8', '#eef2f8'],
    sun: { x: 0.78, y: 0.28, r: 13, color: '#fffbe8', glow: 'rgba(255,250,232,0.25)' },
    far: '#c8d0e0',
    mid: '#8a96b0',
    near: '#56607a',
    tileTop: '#f4f8ff',
    tile: '#7a6e66',
    tileDark: '#504840',
    tileLight: '#9a8e84',
    plank: '#7a5a40',
    accent: '#c8302a',
    water: ['#4f8fb8', '#2f6890', '#d8f2ff'],
    spike: ['#dff3ff', '#8fc3e0'],
    weather: 'snow',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  giresun: {
    // Giresun: puslu Karadeniz göğü, yeşil yamaç, yosunlu kale taşı, kiraz kırmızısı
    sky: ['#5a7a8e', '#a8c4cc', '#e4eee8'],
    sun: { x: 0.2, y: 0.32, r: 12, color: '#fff6dc', glow: 'rgba(255,246,220,0.2)' },
    far: '#8eaaa4',
    mid: '#5e8a6a',
    near: '#3a6446',
    tileTop: '#6aa84a',
    tile: '#7a7a6e',
    tileDark: '#4e5048',
    tileLight: '#9a9a8c',
    plank: '#6e4e34',
    accent: '#c8243a',
    water: ['#3e7e96', '#245a70', '#cdeef0'],
    spike: ['#e8e4d8', '#a8a090'],
    weather: 'rain',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cow',
  },
  tokat: {
    // Tokat: kızıl tuğla hanlar, kalenin gri kayası, yazmanın çivit ve kök boyası
    sky: ['#5a6aa0', '#c0b0c8', '#f4e2c8'],
    sun: { x: 0.74, y: 0.26, r: 13, color: '#fff0d0', glow: 'rgba(255,240,208,0.24)' },
    far: '#b8a4b0',
    mid: '#8a6a6e',
    near: '#5a4448',
    tileTop: '#c8b498',
    tile: '#a0584a',
    tileDark: '#6a3630',
    tileLight: '#c07a66',
    plank: '#6a4a32',
    accent: '#2e4a9a',
    water: ['#4a7aa0', '#2e5478', '#d0e8f4'],
    spike: ['#e8dcc8', '#a89880'],
    weather: 'leaves',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  denizli: {
    // Pamukkale: bembeyaz traverten, turkuaz havuzlar, Ege'nin açık göğü
    sky: ['#3e86c8', '#8cc4ea', '#eef8fc'],
    sun: { x: 0.8, y: 0.22, r: 15, color: '#fffbe6', glow: 'rgba(255,251,230,0.3)' },
    far: '#c4d4dc',
    mid: '#9ab0a8',
    near: '#6a8478',
    tileTop: '#ffffff',
    tile: '#e4e0d4',
    tileDark: '#b0a898',
    tileLight: '#f6f4ec',
    plank: '#8a6a48',
    accent: '#d0402a',
    water: ['#5cc8d4', '#38a4b8', '#e8fcff'],
    spike: ['#f4f0e8', '#b8b0a0'],
    weather: 'dust',
    enemyGround: 'snake',
    enemyFly: 'wasp',
    animal: 'turtle',
  },
  zonguldak: {
    // Zonguldak: yağmurlu Karadeniz griliği, kömür karası, koyu yeşil yamaçlar, madenci lambasının turuncusu
    sky: ['#4a5664', '#8a96a0', '#c6cac4'],
    sun: { x: 0.26, y: 0.3, r: 11, color: '#e6e2d2', glow: 'rgba(230,226,210,0.14)' },
    far: '#6e7e84',
    mid: '#3e5446',
    near: '#26282c',
    tileTop: '#4f7c3e',
    tile: '#5c5852',
    tileDark: '#2e2c2a',
    tileLight: '#7c776e',
    plank: '#6a4a30',
    accent: '#f2a12e',
    water: ['#3e6878', '#22465a', '#c4d8dc'],
    spike: ['#d8d4cc', '#8a8680'],
    weather: 'rain',
    enemyGround: 'rat',
    enemyFly: 'gull',
    animal: 'cat',
  },
  mersin: {
    // Mersin: Akdeniz mavisi, Toros’un mor silueti, kumtaşı sarısı, portakal ve limon; deniz feneri kırmızısı
    sky: ['#2e6eb0', '#7cc0e4', '#f6e2bc'],
    sun: { x: 0.7, y: 0.26, r: 15, color: '#fff4c8', glow: 'rgba(255,236,180,0.22)' },
    far: '#8c9cc0',
    mid: '#4e8a6a',
    near: '#2e4a44',
    tileTop: '#e2c48a',
    tile: '#c49a62',
    tileDark: '#7a5a36',
    tileLight: '#e8cc98',
    plank: '#8a5a32',
    accent: '#e8582e',
    water: ['#2a9ab4', '#1a6a8a', '#d4f2f4'],
    spike: ['#3a2a3e', '#1e1626'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'turtle',
  },
  karabuk: {
    // Karabük: Küre Dağları’nın ormanı, Safranbolu’nun kiremit çatılı ahşap konakları, haddehanenin bacaları; safran moru ve çelik grisi
    sky: ['#5a6c94', '#b4b8cc', '#f2dcc0'],
    sun: { x: 0.22, y: 0.3, r: 13, color: '#ffe9bc', glow: 'rgba(255,214,150,0.2)' },
    far: '#6e7e9c',
    mid: '#3e5c4a',
    near: '#33302e',
    tileTop: '#c8b088',
    tile: '#9a7a56',
    tileDark: '#5a4630',
    tileLight: '#d8c29a',
    plank: '#7a4e2c',
    accent: '#8a52a8',
    water: ['#4a9aa8', '#2a6a7e', '#cde8e8'],
    spike: ['#3a3040', '#1e1824'],
    weather: 'dust',
    enemyGround: 'rat',
    enemyFly: 'raven',
    animal: 'cat',
  },
  aydin: {
    // Aydın (Efes): mermer beyazı, Ege mavisi, zeytin yeşili ve incir moru
    sky: ['#3c82c4', '#8cc8ea', '#f8ecd2'],
    sun: { x: 0.74, y: 0.24, r: 14, color: '#fff6d2', glow: 'rgba(255,240,190,0.22)' },
    far: '#a0b4cc',
    mid: '#6e8c5a',
    near: '#3c5840',
    tileTop: '#f0ece2',
    tile: '#d2ccbe',
    tileDark: '#8a8476',
    tileLight: '#f8f6ee',
    plank: '#a8885a',
    accent: '#7a4a8c',
    water: ['#2a8ab4', '#1a5a8a', '#d4eef4'],
    spike: ['#4a3a4e', '#241a2a'],
    weather: 'leaves',
    enemyGround: 'lizard',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  balikesir: {
    // Balıkesir: Kaz Dağları’nın çam yeşili, Ayvalık zeytini, Ege’nin öğle göğü ve kekik moru
    sky: ['#4a8ccc', '#9cd0ee', '#fbeed0'],
    sun: { x: 0.7, y: 0.22, r: 15, color: '#fff4c8', glow: 'rgba(255,236,180,0.26)' },
    far: '#9ab4c8',
    mid: '#5e8a5a',
    near: '#36583c',
    tileTop: '#c8b48a',
    tile: '#a8946a',
    tileDark: '#6a5a40',
    tileLight: '#e4d4aa',
    plank: '#9a7448',
    accent: '#8a5aa8',
    water: ['#2e7aa8', '#1c4e78', '#cfe8f2'],
    spike: ['#4a3e34', '#241c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'raven',
    animal: 'cat',
  },
  bingol: {
    // Bingöl: yayla yeşili, göllerin koyu mavisi, bal sarısı ve dağ çiçeği moru
    sky: ['#3e78b8', '#94c4e8', '#f4ecd4'],
    sun: { x: 0.3, y: 0.22, r: 14, color: '#fff4cc', glow: 'rgba(255,240,190,0.22)' },
    far: '#8aa4c0',
    mid: '#5a8a5e',
    near: '#345a3e',
    tileTop: '#9a8a6a',
    tile: '#7a6a4e',
    tileDark: '#4a3e2c',
    tileLight: '#bcae8a',
    plank: '#8a6a40',
    accent: '#e8a43a',
    water: ['#2a6a9a', '#18466e', '#cfe6f2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'boar',
    enemyFly: 'bee',
    animal: 'horse',
  },
  adiyaman: {
    // Adıyaman: Nemrut'ta gün doğumu (morumsu gök, pembe orta, turuncu ufuk), kireçtaşı zemin, Fırat'ın yeşili, isot kızılı
    sky: ['#5e6aa8', '#d88e94', '#fbc896'],
    sun: { x: 0.24, y: 0.34, r: 16, color: '#fff0c4', glow: 'rgba(255,186,128,0.32)' },
    far: '#b48c9a',
    mid: '#8a8e58',
    near: '#4e6236',
    tileTop: '#ecd4a8',
    tile: '#d4b284',
    tileDark: '#8a6644',
    tileLight: '#f4e2c0',
    plank: '#8a5a36',
    accent: '#d8562e',
    water: ['#3a8a78', '#22605a', '#cfeee2'],
    spike: ['#4a3a34', '#241a18'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'wasp',
    animal: 'horse',
  },
  kastamonu: {
    // Kastamonu: serin sabah, Ilgaz karaçamı yeşili, kale taşının gri-bejı, kanyon suyunun yeşil-mavisi, hasır sarısı
    sky: ['#4a78a8', '#9cc0d8', '#f2dcb4'],
    sun: { x: 0.72, y: 0.24, r: 13, color: '#fff2d0', glow: 'rgba(255,232,190,0.22)' },
    far: '#8ea2b8',
    mid: '#4a7a5a',
    near: '#2a4e3a',
    tileTop: '#c4b8a0',
    tile: '#9a907c',
    tileDark: '#5a5244',
    tileLight: '#ddd2ba',
    plank: '#7e5a36',
    accent: '#d8a84a',
    water: ['#2e8a8e', '#1a5e66', '#d2eef0'],
    spike: ['#3a3a3e', '#1c1c20'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'raven',
    animal: 'cow',
  },
  afyon: {
    // Afyon: kara volkanik kaya, kaplıca buharının beyazı, termal havuzun turkuazı ve kaymak sarısı
    sky: ['#4a6aa8', '#a8c4e4', '#f6ead8'],
    sun: { x: 0.66, y: 0.24, r: 14, color: '#fff2d4', glow: 'rgba(255,238,200,0.22)' },
    far: '#a4aec4',
    mid: '#6e7a8a',
    near: '#3e4452',
    tileTop: '#8a8478',
    tile: '#5e5a54',
    tileDark: '#34322e',
    tileLight: '#aaa496',
    plank: '#a07a50',
    accent: '#3ab8c4',
    water: ['#3aa8b4', '#1e6e7a', '#d4f2f4'],
    spike: ['#3a3640', '#1c1a20'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  elazig: {
    // Elazığ: Harput’un bal rengi taşı, Buzluk’un buz mavisi, Hazar’ın lacivert suyu ve kayısı turuncusu
    sky: ['#3a4a7c', '#8ea4cc', '#eae2d6'],
    sun: { x: 0.28, y: 0.26, r: 13, color: '#fff0d8', glow: 'rgba(240,230,255,0.18)' },
    far: '#a8b0c8',
    mid: '#7a7a92',
    near: '#46465a',
    tileTop: '#d8c09a',
    tile: '#b49a74',
    tileDark: '#6e5a44',
    tileLight: '#ecdcbc',
    plank: '#8a6a48',
    accent: '#e08a3a',
    water: ['#2a5a94', '#1a3a6a', '#cfe2f4'],
    spike: ['#3e4458', '#1e2230'],
    weather: 'snow',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  kayseri: {
    // Erciyes’in karlı silueti, bazalt taş, Selçuklu kırmızısı
    sky: ['#4a5a86', '#a4b0d0', '#f2e8da'],
    sun: { x: 0.72, y: 0.34, r: 14, color: '#fff2d0', glow: 'rgba(255,240,210,0.18)' },
    far: '#b8bccc',
    mid: '#80829a',
    near: '#4c4c60',
    tileTop: '#d6cec2',
    tile: '#5e5a66',
    tileDark: '#3a3642',
    tileLight: '#7e7886',
    plank: '#6a4a30',
    accent: '#c8302a',
    water: ['#4a8ab8', '#2e6a98', '#d0ecfa'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'snow',
    enemyGround: 'lizard',
    enemyFly: 'raven',
    animal: 'horse',
  },
  hatay: {
    // sıcak güney akşamı, kireçtaşı, defne yeşili
    sky: ['#e89a62', '#f4cc9c', '#fff2da'],
    sun: { x: 0.22, y: 0.5, r: 16, color: '#fff4cc', glow: 'rgba(255,230,180,0.2)' },
    far: '#d6b494',
    mid: '#ae8868',
    near: '#785844',
    tileTop: '#e8d8b6',
    tile: '#c6a67e',
    tileDark: '#8a6a4a',
    tileLight: '#dec29a',
    plank: '#7a5234',
    accent: '#d6403a',
    water: ['#3a9ab0', '#2a7a90', '#d0f0f4'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'petals',
    enemyGround: 'scorpion',
    enemyFly: 'wasp',
    animal: 'cat',
  },
  eskisehir: {
    // açık gök, Porsuk mavisi, Odunpazarı’nın renkli cepheleri, tuğla
    sky: ['#68a6d6', '#b6daf0', '#f2f8ea'],
    sun: { x: 0.8, y: 0.3, r: 13, color: '#fff8d6', glow: 'rgba(255,250,220,0.18)' },
    far: '#a6c2c8',
    mid: '#7898a2',
    near: '#4c6876',
    tileTop: '#78b65a',
    tile: '#b06a4a',
    tileDark: '#7a4434',
    tileLight: '#cc8a66',
    plank: '#6a4a30',
    accent: '#e8794a',
    water: ['#4aa8c8', '#2e88a8', '#d4f2fa'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'leaves',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  trabzon: {
    sky: ['#3c5468', '#7e98a0', '#c8d6d0'],
    sun: null,
    far: '#7c9690',
    mid: '#4e6a62',
    near: '#2c4440',
    tileTop: '#6aa04a',
    tile: '#5c6670',
    tileDark: '#3a424c',
    tileLight: '#78828c',
    plank: '#6a4a32',
    accent: '#d6403a',
    water: ['#2e6a7a', '#1e4a58', '#a8d8e0'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'rain',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cow',
  },
  canakkale: {
    sky: ['#3a6ea8', '#8fc0e0', '#f4e6c0'],
    sun: { x: 0.78, y: 0.4, r: 15, color: '#fff2c8', glow: 'rgba(255,236,170,0.26)' },
    far: '#8fa6c0',
    mid: '#5e7896',
    near: '#3a5270',
    tileTop: '#ece2c8',
    tile: '#b8a888',
    tileDark: '#8a7a5e',
    tileLight: '#d4c6a4',
    plank: '#8a6240',
    accent: '#d6403a',
    water: ['#2e78a8', '#1f5a86', '#b8e6f5'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cat',
  },
  sinop: {
    sky: ['#34587a', '#7ea6c0', '#d8e4e0'],
    sun: null,
    far: '#6e8ea0',
    mid: '#44647a',
    near: '#2a4256',
    tileTop: '#6aa04a',
    tile: '#6a6e78',
    tileDark: '#444852',
    tileLight: '#8a8e98',
    plank: '#6a4a32',
    accent: '#e8a23a',
    water: ['#2a6a86', '#1c4c66', '#a8d8e8'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'rain',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cow',
  },
  diyarbakir: {
    sky: ['#5a4a7a', '#e09a6a', '#f6d6a0'],
    sun: { x: 0.24, y: 0.56, r: 17, color: '#ffe6b0', glow: 'rgba(255,200,130,0.28)' },
    far: '#b08a6a',
    mid: '#7a5a4a',
    near: '#4a3a36',
    tileTop: '#8e8a96',
    tile: '#56525e',
    tileDark: '#34303c',
    tileLight: '#76727e',
    plank: '#8a5a35',
    accent: '#e04a3a',
    water: ['#3c8a7a', '#2a6658', '#a8e0d0'],
    spike: ['#c9ced8', '#5c5868'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'pigeon',
    animal: 'partridge',
  },
  edirne: {
    sky: ['#4a6ea0', '#a8c4d8', '#f2e2c0'],
    sun: { x: 0.7, y: 0.42, r: 15, color: '#fff2c8', glow: 'rgba(255,236,170,0.26)' },
    far: '#9aaec0',
    mid: '#6a86a0',
    near: '#3e5a74',
    tileTop: '#7ab04e',
    tile: '#b4a48a',
    tileDark: '#86785e',
    tileLight: '#d0c2a6',
    plank: '#8a6240',
    accent: '#d6403a',
    water: ['#4a8a9a', '#2e6a7a', '#b8e6e8'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'leaves',
    enemyGround: 'frog',
    enemyFly: 'mosquito',
    animal: 'cat',
  },
  bursa: {
    sky: ['#3a7a6a', '#9ad0b0', '#eef2c8'],
    sun: { x: 0.22, y: 0.4, r: 14, color: '#fffbd8', glow: 'rgba(250,250,190,0.24)' },
    far: '#86b09a',
    mid: '#4e8a6e',
    near: '#2e5e48',
    tileTop: '#6aa84a',
    tile: '#a8a090',
    tileDark: '#787264',
    tileLight: '#c6beac',
    plank: '#7a5a3a',
    accent: '#e8794a',
    water: ['#3a8a8a', '#266a6a', '#b8e8e0'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'leaves',
    enemyGround: 'lizard',
    enemyFly: 'bee',
    animal: 'cat',
  },
  antalya: {
    sky: ['#2a70b8', '#7ac0e8', '#fde8b8'],
    sun: { x: 0.8, y: 0.36, r: 17, color: '#fff6c8', glow: 'rgba(255,240,170,0.3)' },
    far: '#8ab0d0',
    mid: '#5a86b0',
    near: '#346088',
    tileTop: '#e8d8b0',
    tile: '#d0a878',
    tileDark: '#a07a50',
    tileLight: '#e8c898',
    plank: '#9a6a3e',
    accent: '#f08a2a',
    water: ['#1e88c0', '#1668a0', '#b8ecf8'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cat',
  },
  sanliurfa: {
    sky: ['#6a5a86', '#e8a870', '#fadca8'],
    sun: { x: 0.2, y: 0.52, r: 17, color: '#ffe8b4', glow: 'rgba(255,206,136,0.28)' },
    far: '#caa47c',
    mid: '#b08456',
    near: '#7e5a36',
    tileTop: '#f2d49a',
    tile: '#d8b074',
    tileDark: '#a87c48',
    tileLight: '#f0cc8c',
    plank: '#9a6a3a',
    accent: '#c8302a',
    water: ['#3e8aa0', '#2a6680', '#a8e0ec'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'pigeon',
    animal: 'partridge',
  },
  van: {
    sky: ['#2e4a86', '#7aa0d8', '#e8eef8'],
    sun: { x: 0.74, y: 0.44, r: 15, color: '#fffbe8', glow: 'rgba(240,244,255,0.26)' },
    far: '#9ab0d0',
    mid: '#6682ac',
    near: '#3e5682',
    tileTop: '#e8eef4',
    tile: '#7a7480',
    tileDark: '#4e4a56',
    tileLight: '#9a94a0',
    plank: '#6a4a32',
    accent: '#3aa0c8',
    water: ['#2a8ac0', '#1c68a0', '#c8f0fc'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'gulls',
    enemyGround: 'snake',
    enemyFly: 'gull',
    animal: 'vanCat',
  },
  erzurum: {
    sky: ['#3a4a6e', '#8a9ec0', '#e4ecf6'],
    sun: null,
    far: '#a8b6cc',
    mid: '#7486a4',
    near: '#465674',
    tileTop: '#f4f9ff',
    tile: '#6e7686',
    tileDark: '#444c5c',
    tileLight: '#8e96a6',
    plank: '#5e4634',
    accent: '#e04a3a',
    water: ['#3a7ab0', '#285a90', '#c8e8fc'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'snow',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  konya: {
    sky: ['#34386a', '#d4866a', '#f6d49a'],
    sun: { x: 0.66, y: 0.6, r: 18, color: '#ffe2a6', glow: 'rgba(255,205,150,0.25)' },
    far: '#a08eaa',
    mid: '#6c6084',
    near: '#3e3656',
    tileTop: '#e0cca2',
    tile: '#ac8a5e',
    tileDark: '#6e5434',
    tileLight: '#ccaa7a',
    plank: '#2f9a94',
    accent: '#3fb8a8',
    water: ['#3a7a9a', '#24566e', '#a8d8e8'],
    spike: ['#e0d6c4', '#7a6e5e'],
    weather: 'petals',
    enemyGround: 'snake',
    enemyFly: 'raven',
    animal: 'cat',
  },
  nevsehir: {
    sky: ['#2c4c8c', '#e8a07a', '#ffe2b4'],
    sun: { x: 0.24, y: 0.7, r: 16, color: '#fff0c4', glow: 'rgba(255,220,170,0.3)' },
    far: '#dcae92',
    mid: '#b8826c',
    near: '#7a5048',
    tileTop: '#f4dcbc',
    tile: '#d8a87e',
    tileDark: '#9a6a4e',
    tileLight: '#f0c898',
    plank: '#8a5a3a',
    accent: '#e8604a',
    water: ['#3a6a8a', '#244a66', '#a8d0e8'],
    spike: ['#ecdcc4', '#8a6a50'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'pigeon',
    animal: 'horse',
  },
  gaziantep: {
    sky: ['#38284a', '#c8604a', '#f2b060'],
    sun: { x: 0.8, y: 0.56, r: 18, color: '#ffd890', glow: 'rgba(255,180,110,0.28)' },
    far: '#a87a6a',
    mid: '#7a5050',
    near: '#4a3038',
    tileTop: '#e8d2aa',
    tile: '#c09870',
    tileDark: '#7a5a3a',
    tileLight: '#dcbc8c',
    plank: '#b8682e',
    accent: '#d8862e',
    water: ['#3a6a8a', '#244a66', '#a8d0e8'],
    spike: ['#ecc890', '#8a5a30'],
    weather: 'dust',
    enemyGround: 'rat',
    enemyFly: 'wasp',
    animal: 'partridge',
  },
  istanbul: {
    sky: ['#2b2350', '#b0577a', '#f2a65a'],
    sun: { x: 0.72, y: 0.58, r: 18, color: '#ffd38a', glow: 'rgba(255,190,120,0.25)' },
    far: '#6b4f7a',
    mid: '#4a3760',
    near: '#2f2444',
    tileTop: '#9aa3b5',
    tile: '#5d6478',
    tileDark: '#3c4052',
    tileLight: '#7f889c',
    plank: '#8a5a3a',
    accent: '#e8794a',
    water: ['#2e5d8a', '#1f3f66', '#9fd0e8'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cat',
  },
  kocaeli: {
    sky: ['#2a3f6e', '#c47a7a', '#f2c08a'],
    sun: { x: 0.3, y: 0.55, r: 16, color: '#ffe2a8', glow: 'rgba(255,200,150,0.25)' },
    far: '#8892b4',
    mid: '#5a5878',
    near: '#363450',
    tileTop: '#c9a08a',
    tile: '#9a5a48',
    tileDark: '#6a3a30',
    tileLight: '#b87460',
    plank: '#6a6a78',
    accent: '#e8794a',
    water: ['#2e6a98', '#1f4f78', '#b0dcf0'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cat',
  },
  izmir: {
    sky: ['#2c4f86', '#e98f6a', '#ffd6a0'],
    sun: { x: 0.18, y: 0.62, r: 18, color: '#ffe0a0', glow: 'rgba(255,190,130,0.28)' },
    far: '#7d87ad',
    mid: '#55618a',
    near: '#33405e',
    tileTop: '#e2dccd',
    tile: '#aaa292',
    tileDark: '#7a7466',
    tileLight: '#c6beac',
    plank: '#8a6a4a',
    accent: '#e86a4a',
    water: ['#2e78a8', '#1f5a86', '#b8e6f5'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'flamingo',
  },
  ankara: {
    sky: ['#3f6fae', '#9cc0e2', '#efe4cc'],
    sun: { x: 0.72, y: 0.3, r: 14, color: '#fff4cc', glow: 'rgba(255,240,200,0.28)' },
    far: '#c4ae84',
    mid: '#8c7a68',
    near: '#5a4c46',
    tileTop: '#c2b0a6',
    tile: '#8a6c66',
    tileDark: '#5c4844',
    tileLight: '#a6887e',
    plank: '#7a4a2a',
    accent: '#c8302a',
    water: ['#3c7aa0', '#2a5878', '#a8dcef'],
    spike: ['#9aa3b0', '#5a606c'],
    weather: 'leaves',
    enemyGround: 'lizard',
    enemyFly: 'pigeon',
    animal: 'angora',
  },
  adana: {
    sky: ['#3f78b8', '#f0b070', '#ffe2a0'],
    sun: { x: 0.65, y: 0.3, r: 18, color: '#fff2b0', glow: 'rgba(255,220,140,0.32)' },
    far: '#c8a878',
    mid: '#9a7a5a',
    near: '#6a5040',
    tileTop: '#e8cfa0',
    tile: '#c4a070',
    tileDark: '#8a6a44',
    tileLight: '#dcbc8a',
    plank: '#8a5a34',
    accent: '#d9502a',
    water: ['#3a8a8a', '#256a6e', '#b8ecec'],
    spike: ['#e86a2a', '#8a3a1a'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'mosquito',
    animal: 'cat',
  },
  mardin: {
    sky: ['#3d6f9e', '#e9b07a', '#f7d9a4'],
    sun: { x: 0.2, y: 0.5, r: 16, color: '#fff0c2', glow: 'rgba(255,220,150,0.25)' },
    far: '#c9a27a',
    mid: '#b78655',
    near: '#8c613a',
    tileTop: '#f0cf95',
    tile: '#d4a868',
    tileDark: '#a87a45',
    tileLight: '#ecc684',
    plank: '#b07b45',
    accent: '#c8553d',
    water: ['#3c7aa0', '#2a5878', '#a8dcef'],
    spike: ['#5f6e3a', '#3b4625'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'gull',
    animal: 'cat',
  },
  malatya: {
    sky: ['#4f9bd6', '#9fd0ef', '#e7f3e0'],
    sun: { x: 0.8, y: 0.25, r: 14, color: '#fff6c8', glow: 'rgba(255,245,190,0.3)' },
    far: '#7aa7b8',
    mid: '#5f9a5a',
    near: '#3f7840',
    tileTop: '#6fbf4a',
    tile: '#8a5a3a',
    tileDark: '#66402a',
    tileLight: '#a8714a',
    plank: '#9b6b3e',
    accent: '#f28c28',
    water: ['#3a86b8', '#286490', '#b6e2f5'],
    spike: ['#3e5e2a', '#24381a'],
    weather: 'petals',
    enemyGround: 'scorpion',
    enemyFly: 'bee',
    animal: 'cat',
  },
  corum: {
    sky: ['#5a8fbf', '#d9b98a', '#efd9a8'],
    sun: { x: 0.55, y: 0.35, r: 15, color: '#fff3c4', glow: 'rgba(255,230,160,0.28)' },
    far: '#b39a72',
    mid: '#8f7552',
    near: '#6b5538',
    tileTop: '#c9b26a',
    tile: '#9a8a70',
    tileDark: '#6e6250',
    tileLight: '#b8a888',
    plank: '#8a6a44',
    accent: '#b5462f',
    water: ['#3c7aa0', '#2a5878', '#a8dcef'],
    spike: ['#6a5e4a', '#3e3628'],
    weather: 'leaves',
    enemyGround: 'scorpion',
    enemyFly: 'bee',
    animal: 'lion',
  },
  ordu: {
    sky: ['#46606e', '#86a2a6', '#cfdcd2'],
    sun: null,
    far: '#5c7e6c',
    mid: '#40624e',
    near: '#2a4436',
    tileTop: '#5aa04a',
    tile: '#5a4a3a',
    tileDark: '#3e3228',
    tileLight: '#7a6450',
    plank: '#6a5040',
    accent: '#d6403a',
    water: ['#2a5a6a', '#1c4250', '#a8d4dc'],
    spike: ['#3a5a2a', '#1e3216'],
    weather: 'rain',
    enemyGround: 'boar',
    enemyFly: 'gull',
    animal: 'cow',
  },
  sivas: {
    sky: ['#3a4a6e', '#8ea3c4', '#d8e2ee'],
    sun: null,
    far: '#a9b8d0',
    mid: '#6f7f9e',
    near: '#4b5874',
    tileTop: '#f4f8ff',
    tile: '#7b8091',
    tileDark: '#555a6a',
    tileLight: '#9a9fb0',
    plank: '#7a5a40',
    accent: '#3f8fc9',
    water: ['#4f8fb8', '#2f6890', '#d8f2ff'],
    spike: ['#dff3ff', '#8fc3e0'],
    weather: 'snow',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'kangal',
  },
  ardahan: {
    sky: ['#3a4a72', '#9aaccc', '#e4ecf6'],
    sun: { x: 0.25, y: 0.35, r: 12, color: '#fbfbf0', glow: 'rgba(240,245,255,0.3)' },
    far: '#b4c2da',
    mid: '#7a88a8',
    near: '#4c5670',
    tileTop: '#f6faff',
    tile: '#5a5868',
    tileDark: '#3c3a48',
    tileLight: '#77748a',
    plank: '#6a4a34',
    accent: '#4aa0d8',
    water: ['#6aa8cc', '#4a88b0', '#e4f6ff'],
    spike: ['#dff3ff', '#8fc3e0'],
    weather: 'snow',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  amasya: {
    // Yeşilırmak yeşili, Harşena’nın gri kayası, yalıboyu evlerinin ahşabı
    sky: ['#5a8ea8', '#a8cfd0', '#eef2dc'],
    sun: { x: 0.24, y: 0.3, r: 13, color: '#fff6d2', glow: 'rgba(255,246,214,0.18)' },
    far: '#82928c',
    mid: '#6e7c78',
    near: '#46564c',
    tileTop: '#b8b4a4',
    tile: '#7a7a78',
    tileDark: '#4e4e52',
    tileLight: '#9a9a94',
    plank: '#7a5234',
    accent: '#c8402e',
    water: ['#4a9a7a', '#2e7a5e', '#d2f2e0'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'leaves',
    enemyGround: 'snake',
    enemyFly: 'raven',
    animal: 'cat',
  },
  mugla: {
    // Ege mavisi, beyaz badana, begonvil pembesi (far / mid / near: katmanların dibindeki deniz tonları)
    sky: ['#3e94d8', '#9cd4f0', '#f4fbff'],
    sun: { x: 0.78, y: 0.26, r: 15, color: '#fffbe0', glow: 'rgba(255,252,224,0.2)' },
    far: '#3d9cd6',
    mid: '#3aa6d4',
    near: '#2f8cc4',
    tileTop: '#f6f2e6',
    tile: '#d8cdb8',
    tileDark: '#9a8e7a',
    tileLight: '#ece4d2',
    plank: '#7a5a3a',
    accent: '#d8408a',
    water: ['#2e9ad0', '#1a78b0', '#d6f4ff'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'petals',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'turtle',
  },
  bayburt: {
    sky: ['#121628', '#2c3550', '#5a6782'],
    sun: { x: 0.78, y: 0.22, r: 11, color: '#f1ead2', glow: 'rgba(230,230,255,0.18)' },
    far: '#3a4560',
    mid: '#2a324a',
    near: '#1c2236',
    tileTop: '#e6edf7',
    tile: '#4e4a58',
    tileDark: '#34313d',
    tileLight: '#686373',
    plank: '#5e4634',
    accent: '#d9a441',
    water: ['#355f80', '#223f58', '#bfe6ff'],
    spike: ['#dff3ff', '#8fc3e0'],
    weather: 'storm',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  kutahya: {
    // Kütahya: altın ikindi, çini mavisi ve firuze, kale taşının bal beji, kiremit ve lale kırmızısı
    sky: ['#3a6cb4', '#8ebee4', '#f6d8a8'],
    sun: { x: 0.24, y: 0.26, r: 14, color: '#fff2c8', glow: 'rgba(255,214,150,0.3)' },
    far: '#9aa2c4',
    mid: '#6a8a58',
    near: '#3e5a3a',
    tileTop: '#dccaa2',
    tile: '#b8a07a',
    tileDark: '#6a543c',
    tileLight: '#ead8b4',
    plank: '#8a5a36',
    accent: '#2a9ac8',
    water: ['#2e86b0', '#1c5e84', '#d4eef6'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'lizard',
    enemyFly: 'bee',
    animal: 'cat',
  },
  samsun: {
    // Samsun: nemli Karadeniz sabahı, yeşil-mavi deniz, delta sazının yeşili, ıslak liman taşının serin grisi, sıcak ışık
    sky: ['#3a72a6', '#88c2cc', '#f6d6a2'],
    sun: { x: 0.22, y: 0.26, r: 14, color: '#fff0c4', glow: 'rgba(255,210,150,0.3)' },
    far: '#86a8b4',
    mid: '#4e8a64',
    near: '#2e5a46',
    tileTop: '#b4b6aa',
    tile: '#848a84',
    tileDark: '#404846',
    tileLight: '#ccd0c4',
    plank: '#7a5434',
    accent: '#c07a3c',
    water: ['#2a7a8a', '#185664', '#cceee8'],
    spike: ['#3a3a3e', '#1c1c20'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'mosquito',
    animal: 'cat',
  },
  isparta: {
    // Isparta: altın saat, gül pembesi ve lavanta moru tarlalar, Eğirdir Gölü'nün mavi-yeşili, Davraz'ın karı; bahçe toprağı ve kireçtaşı
    sky: ['#4a74b4', '#a6c0e2', '#f8d4b4'],
    sun: { x: 0.26, y: 0.24, r: 14, color: '#fff0c8', glow: 'rgba(255,206,160,0.32)' },
    far: '#a2a2cc',
    mid: '#7a9a62',
    near: '#4e6e46',
    tileTop: '#d8c6a0',
    tile: '#b0906a',
    tileDark: '#5e4434',
    tileLight: '#e6d6b2',
    plank: '#8a5e3c',
    accent: '#e0607e',
    water: ['#3a9aa2', '#206a7a', '#d8f2ec'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'boar',
    enemyFly: 'bee',
    animal: 'horse',
  },
  kahramanmaras: {
    // Kahramanmaraş: ılık ikindi, Ahır Dağı'nın koyu çam ormanı, krem kale taşı ve taş evler, kurumaya asılmış kırmızı biber
    sky: ['#3c6aa6', '#9ebcdc', '#f6cc9e'],
    sun: { x: 0.24, y: 0.25, r: 14, color: '#fff0c4', glow: 'rgba(255,200,150,0.32)' },
    far: '#7e8aa6',
    mid: '#46664a',
    near: '#2e4a36',
    tileTop: '#e6d6b2',
    tile: '#cab08a',
    tileDark: '#6a5440',
    tileLight: '#f2e4c6',
    plank: '#7a4a2e',
    accent: '#c8382a',
    water: ['#3a7a9a', '#1e5470', '#d4ecf2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'bee',
    animal: 'horse',
  },
  manisa: {
    // Manisa: Ege'nin altın ikindisi; Spil'in mor pusu, zeytin ve asma yeşili, mermer kreması taş, olgun üzüm moru
    sky: ['#3a68ae', '#98c0e2', '#fad49c'],
    sun: { x: 0.24, y: 0.24, r: 15, color: '#fff0c0', glow: 'rgba(255,204,136,0.36)' },
    far: '#a69ac2',
    mid: '#7c8a4c',
    near: '#4e5c32',
    tileTop: '#e6d6b0',
    tile: '#dcc292',
    tileDark: '#6a5038',
    tileLight: '#fff0cc',
    plank: '#8a5a34',
    accent: '#7a3a78',
    water: ['#3a8aa6', '#22607a', '#d6eef0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'wasp',
    animal: 'cat',
  },
  bolu: {
    // Bolu: kış sabahı; gün doğumu pembesi ufuk, koyu göknar yeşili, buz mavisi göl, kar beyazı; ışık yine de ılık
    sky: ['#46659e', '#a6badc', '#f8cdbc'],
    sun: { x: 0.2, y: 0.3, r: 14, color: '#fff0d6', glow: 'rgba(255,188,168,0.34)' },
    far: '#a2aac8',
    mid: '#2e5a4a',
    near: '#1e3c34',
    tileTop: '#f4f8fc',
    tile: '#7a6e66',
    tileDark: '#463e3c',
    tileLight: '#a2968a',
    plank: '#7a4e32',
    accent: '#d8504a',
    water: ['#5a9ac0', '#34709a', '#e2f2fa'],
    spike: ['#c9ced8', '#6c7080'],
    weather: 'snow',
    enemyGround: 'boar',
    enemyFly: 'raven',
    animal: 'cow',
  },
  erzincan: {
    // Erzincan: ikindi kızıllığı; Munzur'un karı, Karanlık Kanyon'un kızıl-kahve kayası, Fırat'ın yeşili, dut moru
    sky: ['#3a5c9c', '#b0b4d0', '#f8c08e'],
    sun: { x: 0.22, y: 0.3, r: 15, color: '#ffe6b4', glow: 'rgba(255,170,110,0.36)' },
    far: '#a88ea6',
    mid: '#9a5a3e',
    near: '#5a3428',
    tileTop: '#d8a882',
    tile: '#a8644a',
    tileDark: '#5a3024',
    tileLight: '#e8c09c',
    plank: '#7a4a2e',
    accent: '#6a2a5a',
    water: ['#3e8a8a', '#22605e', '#d2eee6'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'snake',
    enemyFly: 'raven',
    animal: 'partridge',
  },
  tekirdag: {
    // Tekirdağ: Marmara'da gün batımı; deniz mavisi, bağ yeşili, Ganos'un lavanta pusu, kumtaşı ve kiremit sıcaklığı
    sky: ['#3a66ac', '#a0c2e2', '#fcc896'],
    sun: { x: 0.22, y: 0.32, r: 15, color: '#ffe8b4', glow: 'rgba(255,184,124,0.38)' },
    far: '#a294ba',
    mid: '#6e8a4a',
    near: '#3e5a32',
    tileTop: '#7aa04a',
    tile: '#c49a68',
    tileDark: '#6a4a32',
    tileLight: '#ecd2a4',
    plank: '#8a5a36',
    accent: '#e0502e',
    water: ['#3482b4', '#1c5888', '#d6eef4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'wasp',
    animal: 'cat',
  },

  gumushane: {
    // Gümüşhane: sisli dağ sabahı; Zigana'nın karı, koyu ladin yeşili, sarp vadide gri taş ve maden gümüşü; ufuk yine ılık
    sky: ['#3c6292', '#a6bcd2', '#f4d0a8'],
    sun: { x: 0.26, y: 0.24, r: 13, color: '#fff0cc', glow: 'rgba(255,212,158,0.32)' },
    far: '#8890b0',
    mid: '#3e6446',
    near: '#24402e',
    tileTop: '#f2f6fc',
    tile: '#5c5e66',
    tileDark: '#2a2a34',
    tileLight: '#8e929c',
    plank: '#6e4a2e',
    accent: '#c4d0e0',
    water: ['#4a8eae', '#2a6482', '#dceef4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'rat',
    enemyFly: 'raven',
    animal: 'horse',
  },

  tunceli: {
    // Tunceli: serin, berrak sabah; Munzur'un pembe-altın karı, kireçtaşı kreması, yeşil-mavi Munzur Çayı, yayla yeşili ve bal sarısı
    sky: ['#3a6aae', '#a4c8e6', '#f8d8b0'],
    sun: { x: 0.18, y: 0.36, r: 14, color: '#fff2d6', glow: 'rgba(255,212,168,0.32)' },
    far: '#8a8eb0',
    mid: '#6a7e56',
    near: '#3a5630',
    tileTop: '#6e9a52',
    tile: '#a8a294',
    tileDark: '#4e4c50',
    tileLight: '#d6d0bf',
    plank: '#7a5434',
    accent: '#eab03a',
    water: ['#3aa6a2', '#1e7476', '#d8f6ee'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'cow',
  },

  burdur: {
    // Burdur: göl kıyısında berrak ikindi; Salda'nın turkuazı ve bembeyaz kumsalı, Toros eteğinin lavanta pusu, Sagalassos mermerinin
    // kreması, flamingo pembesi; ufuk şeftaliye iner
    sky: ['#2a6cb0', '#86cce0', '#fbdcb0'],
    sun: { x: 0.24, y: 0.3, r: 15, color: '#fff0c4', glow: 'rgba(255,200,140,0.34)' },
    far: '#9c9cc4',
    mid: '#86965e',
    near: '#4a6a3c',
    tileTop: '#8aae4e',
    tile: '#f0dfc0',
    tileDark: '#9a8670',
    tileLight: '#fff8e4',
    plank: '#8a5e3a',
    accent: '#f07a8a',
    water: ['#36bcbc', '#1a8494', '#e0fbf4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'frog',
    enemyFly: 'gull',
    animal: 'flamingo',
  },
  aksaray: {
    // Aksaray: Tuz Gölü'nün pembe akşamı; Hasan Dağı'nın lavanta silueti, Ihlara'nın bej-pembe tüfü, Melendiz'in yeşili,
    // Taşpınar halısının kökboya kırmızısı
    sky: ['#4a5ea4', '#c4a8c8', '#fac4a0'],
    sun: { x: 0.2, y: 0.42, r: 16, color: '#ffe0b4', glow: 'rgba(255,160,140,0.38)' },
    far: '#a890b0',
    mid: '#c49a82',
    near: '#7a5446',
    tileTop: '#a4a05a',
    tile: '#e6aa90',
    tileDark: '#8e5444',
    tileLight: '#fad8c2',
    plank: '#7a5034',
    accent: '#b8302e',
    water: ['#4a9a8e', '#2a6a64', '#dcf2e8'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'pigeon',
    animal: 'partridge',
  },
  hakkari: {
    // Hakkari: yüksek dağın berrak sabahı; Cilo-Sat'ın keskin karı ve buzulu, Zap'ın süt-turkuaz suyu, koyu menekşe-gri şist,
    // Berçelan yaylasının yeşili, ters lalenin turuncu-kırmızısı; ufuk yine ılık
    sky: ['#24508e', '#7eb4dc', '#f6d4a4'],
    sun: { x: 0.3, y: 0.2, r: 13, color: '#fff4d8', glow: 'rgba(255,214,160,0.3)' },
    far: '#8e98c4',
    mid: '#4e7a5a',
    near: '#2e4a36',
    tileTop: '#7aa84e',
    tile: '#6c6270',
    tileDark: '#302a36',
    tileLight: '#9c92a0',
    plank: '#6e4a2e',
    accent: '#e0562a',
    water: ['#4aa4a8', '#26727a', '#dcf2f2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'goat',
    enemyFly: 'raven',
    animal: 'kangal',
  },
  sakarya: {
    // Sakarya: nemli bahar sabahı; Sapanca'nın göl mavisi ve sabah sisi, longozun koyu yeşili, Beşköprü'nün ılık kireçtaşı,
    // köz kırmızısı; ufuk sisin arkasından şeftaliye iner
    sky: ['#3a74ac', '#9cc8d8', '#f6dcb6'],
    sun: { x: 0.22, y: 0.3, r: 15, color: '#fff2d2', glow: 'rgba(255,214,170,0.3)' },
    far: '#8ea4bc',
    mid: '#4e7e52',
    near: '#2e5236',
    tileTop: '#76a84a',
    tile: '#9c8c66',
    tileDark: '#453f2c',
    tileLight: '#ccbc90',
    plank: '#7a5434',
    accent: '#d8582e',
    water: ['#3a8aa0', '#1e5e78', '#d4eef0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'frog',
    enemyFly: 'mosquito',
    animal: 'turtle',
  },
  usak: {
    // Uşak: kehribar ikindi; ovanın buğday sarısı, Ulubey Kanyonu'nun pembe-krem katmanları, Murat Dağı'nın lavantası,
    // halının kökboya kırmızısı ve çivit mavisi
    sky: ['#3e68a8', '#d2b6a4', '#fcd2a0'],
    sun: { x: 0.26, y: 0.36, r: 16, color: '#ffe8bc', glow: 'rgba(255,188,120,0.36)' },
    far: '#b49cb4',
    mid: '#a8905e',
    near: '#6a5634',
    tileTop: '#c8a24e',
    tile: '#f0c0a2',
    tileDark: '#a86a52',
    tileLight: '#fee2c8',
    plank: '#7a4e32',
    accent: '#b82a36',
    water: ['#4a9a9a', '#2a6a70', '#dcf2ea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'raven',
    animal: 'cat',
  },
  nigde: {
    // Niğde: berrak güz sabahı; Aladağlar'ın ilk karı ve soğuk mavisi, tüfün ılık bejı, elma kırmızısı ve kayısı turuncusu;
    // ufuk yine ılık
    sky: ['#2a5ca6', '#8cbee6', '#f6d8b0'],
    sun: { x: 0.28, y: 0.24, r: 13, color: '#fff4dc', glow: 'rgba(255,214,166,0.32)' },
    far: '#9aa2ca',
    mid: '#a08e74',
    near: '#5a5838',
    tileTop: '#f4f6fa',
    tile: '#c0a888',
    tileDark: '#5e4e4c',
    tileLight: '#e8d4b4',
    plank: '#7a5034',
    accent: '#d0382e',
    water: ['#4a9ac4', '#2a6a94', '#e0f2fa'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  siirt: {
    // Siirt: kuru, altın ikindi; Botan'ın bakır-kızıl yarları ve zümrüt yeşili suyu, fıstık bahçelerinin zeytin yeşili,
    // fıstık kabuğunun pembesi; ufuk sıcak altına iner
    sky: ['#4062a4', '#d4ae96', '#fcc890'],
    sun: { x: 0.2, y: 0.4, r: 16, color: '#ffe2b0', glow: 'rgba(255,170,110,0.38)' },
    far: '#c08a84',
    mid: '#b0704e',
    near: '#6a4a2e',
    tileTop: '#c4a048',
    tile: '#c8785a',
    tileDark: '#6e3a32',
    tileLight: '#f0b08a',
    plank: '#7a4a2e',
    accent: '#e05a3a',
    water: ['#3aa48a', '#1e7464', '#d8f6e6'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'wasp',
    animal: 'partridge',
  },
  kirklareli: {
    // Kırklareli: Karadeniz kıyısının serin, nemli sabahı; Yıldız Dağları'nın kayın yeşili ve kıyı sisi, longozun koyu suyu,
    // yosunlu kireçtaşı, hardaliyenin mor-kırmızısı; ufuk sisin ardından ılık şeftaliye iner
    sky: ['#386ca6', '#9cc4cc', '#f4d8b2'],
    sun: { x: 0.24, y: 0.3, r: 14, color: '#fff2d4', glow: 'rgba(255,218,172,0.3)' },
    far: '#8ea6b6',
    mid: '#467a52',
    near: '#2a4c34',
    tileTop: '#6aa448',
    tile: '#86846a',
    tileDark: '#3a3c30',
    tileLight: '#b4b090',
    plank: '#76523a',
    accent: '#a83a5a',
    water: ['#3a8292', '#1e586a', '#d2eaea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'mosquito',
    animal: 'cow',
  },
  yozgat: {
    // Yozgat: bozkırın altın ikindisi; ekin ve kuru ot sarısı, Çamlık'ın koyu yeşil karaçamları, Kerkenes'in ılık gri graniti,
    // Sorgun'un buğusu; ufuk bal rengine iner
    sky: ['#3a64a8', '#c2b89c', '#fcd6a0'],
    sun: { x: 0.26, y: 0.34, r: 15, color: '#fff0c8', glow: 'rgba(255,204,140,0.34)' },
    far: '#a8a0b6',
    mid: '#7e7a44',
    near: '#5e5a2e',
    tileTop: '#c4a24a',
    tile: '#aa9a86',
    tileDark: '#4c4238',
    tileLight: '#d8caae',
    plank: '#7a5232',
    accent: '#d0782e',
    water: ['#4a9aa8', '#2a6a7a', '#e2f2ee'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  karaman: {
    // Karaman: sıcak, tozlu ikindi; Karadağ'ın sönmüş volkanının kızıl-kahve ve mor yamaçları, ovanın buğday sarısı,
    // Taşkale'nin ılık tüf kayası; ufuk kayısıya iner
    sky: ['#3c5c9c', '#cea88c', '#f8c68e'],
    sun: { x: 0.28, y: 0.36, r: 16, color: '#ffe8bc', glow: 'rgba(255,184,120,0.36)' },
    far: '#a8807e',
    mid: '#b88e52',
    near: '#7a5a30',
    tileTop: '#d0a84a',
    tile: '#b47a5c',
    tileDark: '#583630',
    tileLight: '#e0aa88',
    plank: '#7a4c30',
    accent: '#e0a83a',
    water: ['#4a9aa0', '#2a6a74', '#dcf0ea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  batman: {
    // Batman: kavurucu altın akşamüstü; Hasankeyf'in bal rengi kireçtaşı, Dicle'nin yeşil-mavi suyu, Raman'ın kuru kum-altın
    // yamaçları, Zeynel Bey Türbesi'nin firuze çinisi; ufuk sıcak altına iner
    sky: ['#36609e', '#d6b694', '#fcca8a'],
    sun: { x: 0.22, y: 0.4, r: 16, color: '#ffe6b4', glow: 'rgba(255,186,120,0.38)' },
    far: '#bc9c92',
    mid: '#c49c64',
    near: '#7a6234',
    tileTop: '#c8a44c',
    tile: '#cc9e6a',
    tileDark: '#5e4430',
    tileLight: '#f4d09c',
    plank: '#7a4e30',
    accent: '#2ea8a0',
    water: ['#3a9e9a', '#1e6e70', '#d6f4ec'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'pigeon',
    animal: 'partridge',
  },
  bilecik: {
    // Bilecik: Sakarya vadisinin yumuşak yeşil ikindisi; Söğüt'ün çınar ve kavak yeşili, Osmaneli'nin ayva sarısı, ayva çiçeğinin
    // pembesi, kesme kalkerin ılık krem-bejı; ufuk bal sarısına iner
    sky: ['#4a7cb2', '#a8c8b4', '#f6daa0'],
    sun: { x: 0.26, y: 0.32, r: 15, color: '#fff2c4', glow: 'rgba(255,214,140,0.32)' },
    far: '#94a8b0',
    mid: '#5a8a4a',
    near: '#36583a',
    tileTop: '#7aa848',
    tile: '#c09e6e',
    tileDark: '#523f2c',
    tileLight: '#ead09c',
    plank: '#7a5434',
    accent: '#e8c03a',
    water: ['#4a8e86', '#2a6260', '#d8eee2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'boar',
    enemyFly: 'bee',
    animal: 'horse',
  },
  cankiri: {
    // Çankırı: kuru, aydınlık bozkır ikindisi; tuz kayasının pembe-beyaz parıltısı, Ilgaz'ın koyu karaçam yeşili ve karlı doruğu,
    // kalenin ılık gri taşı; ufuk pembe-şeftaliye iner
    sky: ['#3a5e9c', '#a8b8cc', '#f6d8c0'],
    sun: { x: 0.28, y: 0.3, r: 14, color: '#fff4dc', glow: 'rgba(255,224,190,0.3)' },
    far: '#a2a8be',
    mid: '#3e5e48',
    near: '#2a4430',
    tileTop: '#f2f4f6',
    tile: '#aa9c8c',
    tileDark: '#4a403a',
    tileLight: '#dacdbc',
    plank: '#6e4c34',
    accent: '#e6a6a0',
    water: ['#4a8aa0', '#2a5e74', '#e0f0f4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'rat',
    enemyFly: 'raven',
    animal: 'horse',
  },
  igdir: {
    // Iğdır: sıcak ova akşamüstü; Ağrı'nın soğuk mavi-mor kütlesi ve karlı iki doruğu, ovanın kayısı turuncusu ve pamuk akı,
    // Aras'ın bulanık yeşili, volkanik toprağın kızıl kahvesi; ufuk kayısıya iner
    sky: ['#3c5aa2', '#b0a8c6', '#fcc890'],
    sun: { x: 0.24, y: 0.36, r: 16, color: '#ffeac0', glow: 'rgba(255,190,120,0.36)' },
    far: '#9a94ba',
    mid: '#7a9446',
    near: '#4e5a2c',
    tileTop: '#8aa040',
    tile: '#b88a66',
    tileDark: '#56382a',
    tileLight: '#e6b88e',
    plank: '#7a4c30',
    accent: '#f08a2a',
    water: ['#6a9a88', '#3e6e62', '#e2eee2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'snake',
    enemyFly: 'wasp',
    animal: 'cow',
  },
  osmaniye: {
    // Osmaniye: Akdeniz'in sıcak, nemli ikindisi; Toros'un koyu çam yeşili ve Zorkun'un sisi, Ceyhan baraj gölünün yeşil-mavisi,
    // Karatepe bazaltının siyah vurgusu, yer fıstığı tarlasının kızıl toprağı; ufuk sıcak altına iner
    sky: ['#3a6aac', '#9cc0bc', '#f8d49a'],
    sun: { x: 0.28, y: 0.34, r: 16, color: '#ffeec0', glow: 'rgba(255,206,140,0.34)' },
    far: '#8aa0a8',
    mid: '#4a7a3e',
    near: '#2e4c2a',
    tileTop: '#7aa444',
    tile: '#bca684',
    tileDark: '#4a4034',
    tileLight: '#e4d4ae',
    plank: '#7a5232',
    accent: '#d8a040',
    water: ['#3a8e9a', '#1e6070', '#d4ecea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'snake',
    enemyFly: 'bee',
    animal: 'horse',
  },
  duzce: {
    // Düzce: yağmur sonrası parlak, nemli Karadeniz ikindisi; fındık bahçelerinin taze yeşili, Karadeniz'in koyu mavisi, yosun
    // tutmuş orman kayası, mısırın sarısı; ufuk ılık şeftaliye iner
    sky: ['#3a74b4', '#9cc6d2', '#f6dcae'],
    sun: { x: 0.26, y: 0.3, r: 15, color: '#fff2d0', glow: 'rgba(255,220,170,0.32)' },
    far: '#8aa8b8',
    mid: '#4e8a4e',
    near: '#2c5232',
    tileTop: '#6aac44',
    tile: '#7c8474',
    tileDark: '#30382e',
    tileLight: '#aab49e',
    plank: '#76523a',
    accent: '#e0b03a',
    water: ['#2e7e98', '#1a5470', '#d0ecf0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'frog',
    enemyFly: 'gull',
    animal: 'cat',
  },
  kirsehir: {
    // Kırşehir: bozkırın geniş akşamı; üstte yıldızlı mor gök, ufukta turuncu-altın, hasat edilmiş tarlanın kuru otu, bozkır
    // toprağının ılık okrası, Cacabey çinisinin firuzesi; ufuk sıcak turuncuya iner
    sky: ['#4a4c8e', '#d29c86', '#fcc480'],
    sun: { x: 0.24, y: 0.44, r: 17, color: '#ffe2b0', glow: 'rgba(255,170,110,0.4)' },
    far: '#a88ca4',
    mid: '#a88e56',
    near: '#6e5a32',
    tileTop: '#c8a44a',
    tile: '#bc9c74',
    tileDark: '#503c2e',
    tileLight: '#e6c89c',
    plank: '#7a5032',
    accent: '#3aa0a8',
    water: ['#5a9aa8', '#2e6a7c', '#e6f0ea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'lizard',
    enemyFly: 'pigeon',
    animal: 'flamingo',
  },
  mus: {
    // Muş: serin, berrak yayla baharı; Süphan'ın karlı doruğu ve soğuk mavi gök, ovanın taze yeşili, Muş lalesinin kırmızısı,
    // volkanik taşın ılık grisi; ufuk soluk şeftaliye iner
    sky: ['#2e5e9e', '#9cb8d4', '#f4d8bc'],
    sun: { x: 0.26, y: 0.3, r: 14, color: '#fff4dc', glow: 'rgba(255,224,190,0.3)' },
    far: '#9aa4c4',
    mid: '#6e8a4a',
    near: '#44582e',
    tileTop: '#7a9a44',
    tile: '#968a7c',
    tileDark: '#3c3632',
    tileLight: '#c6baa6',
    plank: '#6e4a32',
    accent: '#d8322a',
    water: ['#4a8aa4', '#26607a', '#e2f0f4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'wolf',
    enemyFly: 'raven',
    animal: 'horse',
  },
  kilis: {
    // Kilis: sıcak, kuru ikindi; zeytinliğin gümüşi yeşili, kesme kireçtaşının krem-bejı, toprağın ılık okrası, tava bakırı;
    // ufuk bal sarısına iner
    sky: ['#3e66a4', '#c4bc98', '#fad6a0'],
    sun: { x: 0.26, y: 0.36, r: 16, color: '#ffecc0', glow: 'rgba(255,200,140,0.36)' },
    far: '#a8a49a',
    mid: '#7a8a4a',
    near: '#4e5a2e',
    tileTop: '#e2d2ae',
    tile: '#cfb48a',
    tileDark: '#5a4834',
    tileLight: '#f2dcb0',
    plank: '#7a5232',
    accent: '#c8762a',
    water: ['#4a9aa0', '#2a6a74', '#dcf0ea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'bee',
    animal: 'cat',
  },
  yalova: {
    // Yalova: ılık, nemli Marmara ikindisi; ılık deniz mavisi, arboretumun yemyeşili, kaplıca buharının sütlü beyazı,
    // fidanlığın çiçek pembesi, Termal'in krem traverten taşı; ufuk ılık şeftaliye iner
    sky: ['#3a78b6', '#9cc8d8', '#f6dcb4'],
    sun: { x: 0.26, y: 0.32, r: 15, color: '#fff2d0', glow: 'rgba(255,222,176,0.32)' },
    far: '#8eaabc',
    mid: '#4e8a4a',
    near: '#2e5634',
    tileTop: '#6aac48',
    tile: '#c4ac86',
    tileDark: '#4c4032',
    tileLight: '#ecd6aa',
    plank: '#7a5434',
    accent: '#e8708e',
    water: ['#3a8eaa', '#1e5e7c', '#d8f0f0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cat',
  },
  bartin: {
    // Bartın: serin, berrak Karadeniz sabahı; Karadeniz'in yeşil-mavisi, ormanın koyu yeşili, Amasra kale taşının sarı-grisi,
    // balıkçı teknelerinin kırmızısı; ufuk soluk şeftaliye iner
    sky: ['#3a6ea6', '#9cc0c8', '#f2dab4'],
    sun: { x: 0.28, y: 0.3, r: 14, color: '#fff4d8', glow: 'rgba(255,226,186,0.3)' },
    far: '#7e9cac',
    mid: '#3e7a52',
    near: '#2a4e36',
    tileTop: '#6aa448',
    tile: '#bcaa82',
    tileDark: '#4e4636',
    tileLight: '#e2d2a6',
    plank: '#76503a',
    accent: '#d8463a',
    water: ['#2e7e90', '#1a5468', '#d4ecea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'cat',
  },
  kirikkale: {
    // Kırıkkale: sanayi şehrinin gün batımı; üstte dumanlı lila, ufukta turuncu, Kızılırmak'ın kızılı, fabrika tuğlasının isli
    // kırmızısı, döküm eriyiğinin turuncu ışığı, bozkırın kuru otu; ufuk sıcak turuncuya iner
    sky: ['#4a5890', '#d09a8a', '#fcbc7c'],
    sun: { x: 0.24, y: 0.46, r: 17, color: '#ffe0aa', glow: 'rgba(255,160,100,0.42)' },
    far: '#a88a98',
    mid: '#8a7a52',
    near: '#5a4a34',
    tileTop: '#c4a24a',
    tile: '#b88262',
    tileDark: '#4a2e26',
    tileLight: '#e0aa82',
    plank: '#6e4a32',
    accent: '#f07a2a',
    water: ['#6e8e86', '#41625c', '#ece2ce'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'horse',
  },
  sirnak: {
    // Şırnak: dağ akşamı; üstte sert dağ mavisi, Cudi'nin karına vuran akşam kızıllığı, Dicle'nin yeşili, Cizre taşının ılık
    // bal rengi, Kırmızı Medrese'nin kızılı; ufuk turuncu-pembeye iner
    sky: ['#2e4c8c', '#b8a0b4', '#f8b88c'],
    sun: { x: 0.22, y: 0.42, r: 16, color: '#ffe2b4', glow: 'rgba(255,170,120,0.4)' },
    far: '#8a86ac',
    mid: '#8e7c58',
    near: '#4e4a34',
    tileTop: '#bca252',
    tile: '#b48c6a',
    tileDark: '#4a3428',
    tileLight: '#dcb68e',
    plank: '#6e4a30',
    accent: '#c83a2a',
    water: ['#3a8a7a', '#1e5e54', '#d6ece2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'goat',
    enemyFly: 'raven',
    animal: 'partridge',
  },
  atina: {
    // Atina: Ege'nin berrak ikindisi; üstte koyu Ege mavisi, ufukta ılık bal; badana beyazı, Pentelikon mermerinin kreması,
    // zeytin yeşili, kuru Attika otu, mavi pancur ve bugenvil pembesi
    sky: ['#2c64b0', '#8cc0e6', '#fbdcaa'],
    sun: { x: 0.26, y: 0.24, r: 15, color: '#fff2c4', glow: 'rgba(255,214,150,0.34)' },
    far: '#b8a8c4',
    mid: '#8a9658',
    near: '#5a6438',
    tileTop: '#f0dcb2',
    tile: '#f0d4a0',
    tileDark: '#7a5a3e',
    tileLight: '#fff2cc',
    plank: '#8a5a34',
    accent: '#2a6ab8',
    water: ['#2a86b4', '#185a84', '#d6eef4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'gull',
    animal: 'cat',
  },
  roma: {
    // Roma: altın akşamüstü; üstte ılık lavanta-mavi, ufukta şeftali-turuncu; kiremit, okra ve pembe sıva, travertenin
    // kreması, Roma tuğlasının kızılı, şemsiye çamının koyu yeşili, Tiber'in yeşil-kahvesi
    sky: ['#4a66a6', '#d4a8a0', '#fcc282'],
    sun: { x: 0.22, y: 0.4, r: 17, color: '#ffe2a8', glow: 'rgba(255,170,100,0.42)' },
    far: '#b0949e',
    mid: '#9a7a4e',
    near: '#5a4a2e',
    tileTop: '#8a9a4a',
    tile: '#c4784e',
    tileDark: '#5a2e22',
    tileLight: '#eea878',
    plank: '#7a4a2e',
    accent: '#c8502e',
    water: ['#5a8a6a', '#3a6250', '#e2ead2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'gull',
    animal: 'horse',
  },
  paris: {
    // Paris: Seine üstünde altın akşamüstü; üstte serin Paris mavisi, ufukta lavanta pusundan şeftaliye; Haussmann cephelerinin
    // krem kesme taşı, çinko çatıların gri-mavisi, kestane yeşili, Seine'in yeşil-grisi, parke taşı; vurgu Fransız mavisi
    sky: ['#4e72b4', '#bcc0dc', '#fcd4b0'],
    sun: { x: 0.24, y: 0.32, r: 16, color: '#fff0c8', glow: 'rgba(255,198,150,0.38)' },
    far: '#aca4c2',
    mid: '#6e7e52',
    near: '#4a5236',
    tileTop: '#d8c6a4',
    tile: '#e4c894',
    tileDark: '#66503a',
    tileLight: '#fce4b2',
    plank: '#7a5a3e',
    accent: '#2e4e96',
    water: ['#5a8a90', '#36606a', '#dcecea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'poodle',
  },
  amsterdam: {
    // Amsterdam: kuzeyin berrak, serin öğleden sonrası; üstte yıkanmış mavi, ufukta ılık bulut kreması; kanal evlerinin koyu
    // kırmızı tuğlası, beyaz pencere çerçevesi, kanalın yeşil-grisi, polder yeşili, lale kırmızısı; vurgu Hollanda turuncusu
    sky: ['#4a74b0', '#a8c4dc', '#f6dcb6'],
    sun: { x: 0.26, y: 0.34, r: 15, color: '#fff2d2', glow: 'rgba(255,214,170,0.3)' },
    far: '#9ca8b4',
    mid: '#6a8458',
    near: '#3e4a34',
    tileTop: '#b8aca0',
    tile: '#a4523c',
    tileDark: '#3e2422',
    tileLight: '#d07a5c',
    plank: '#5e4432',
    accent: '#e8762a',
    water: ['#4e7672', '#2c4a4c', '#d8e8e2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'gull',
    animal: 'duck',
  },
  prag: {
    // Prag: alacakaranlık; üstte koyu mor-lacivert, ortada pembe-mor, ufukta şeftali-pembe; gotik kulelerin kara taşı,
    // kiremit denizinin kızılı, pastel barok cepheler, gaz lambasının ve Orloj'un altını, Vltava'nın lavanta-mavisi
    sky: ['#3a3a7a', '#a87aa8', '#f8b28e'],
    sun: { x: 0.2, y: 0.5, r: 16, color: '#ffdab2', glow: 'rgba(255,150,130,0.42)' },
    far: '#8a7aa2',
    mid: '#6a5a6a',
    near: '#3a3440',
    tileTop: '#a89684',
    tile: '#6e6460',
    tileDark: '#2a2428',
    tileLight: '#9a8e84',
    plank: '#5a3e2e',
    accent: '#e8b84a',
    water: ['#4a6a8e', '#2a4264', '#e2d8ea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'raven',
    animal: 'swan',
  },
  viyana: {
    // Viyana: saray bahçesinin parlak, ılık öğleden sonrası; üstte barok mavi, ufukta bal; açık granit, Schönbrunn sarısı,
    // budanmış çitlerin koyu yeşili, bakır kubbelerin yeşil pası, yaldız; vurgu altın
    sky: ['#3a6cb4', '#9cc4e4', '#fbdeae'],
    sun: { x: 0.28, y: 0.26, r: 15, color: '#fff4cc', glow: 'rgba(255,222,160,0.34)' },
    far: '#a2aec4',
    mid: '#6e8a4e',
    near: '#3e5232',
    tileTop: '#7e9e48',
    tile: '#cabfac',
    tileDark: '#565048',
    tileLight: '#eee4d0',
    plank: '#7a5636',
    accent: '#d8a838',
    water: ['#4a8aa0', '#2a5e74', '#dcecf0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'squirrel',
    enemyFly: 'wasp',
    animal: 'peacock',
  },
  barselona: {
    // Barselona: Akdeniz'in sıcak ikindisi; üstte derin Akdeniz mavisi, ufukta şeftali-bal; Montjuïc kumtaşının bal rengi,
    // Eixample sıvasının okra ve pembesi, trencadís'in mavi-turkuazı, palmiye yeşili; deniz kıyısı (martı süzülür)
    sky: ['#2e68b4', '#8ec0e8', '#fcd6a2'],
    sun: { x: 0.24, y: 0.3, r: 16, color: '#fff0c4', glow: 'rgba(255,206,140,0.38)' },
    far: '#b0a2bc',
    mid: '#b49c7c',
    near: '#7a6a4e',
    tileTop: '#ecc890',
    tile: '#dca872',
    tileDark: '#6a4430',
    tileLight: '#f6cc96',
    plank: '#8a5a36',
    accent: '#2e7ab8',
    water: ['#2e86b8', '#18587e', '#d4eef4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  lizbon: {
    // Lizbon: Tejo üstünde altın ikindi; üstte berrak Atlas mavisi, ufukta şeftali-bal; lioz kireçtaşının kreması, pastel
    // cepheler (hardal sarısı, gül pembesi, gök mavisi), kiremit kızılı, azulejo mavisi, jakaranda moru (taç yaprağı süzülür)
    sky: ['#3470b8', '#98c6e8', '#fcd8ac'],
    sun: { x: 0.26, y: 0.3, r: 16, color: '#fff2cc', glow: 'rgba(255,210,156,0.38)' },
    far: '#aaa4c0',
    mid: '#a08a6e',
    near: '#6e604e',
    tileTop: '#f2ebdc',
    tile: '#e6d2ae',
    tileDark: '#6e5844',
    tileLight: '#fcecc8',
    plank: '#7a5434',
    accent: '#2e5aa8',
    water: ['#3a88aa', '#1e5a78', '#d8ecf0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'lizard',
    enemyFly: 'gull',
    animal: 'peacock',
  },
  londra: {
    // Londra: Thames üstünde yumuşak gri-mavi gök, bulut aralarından ılık ışık; ufukta soluk şeftali; London stock tuğlasının
    // sarı-grisi, granit bordür, Portland taşının kreması, kırmızı otobüs ve kulübe kırmızısı, çınar yeşili (yaprak süzülür)
    sky: ['#5a78a6', '#a8b6ca', '#f2d0ac'],
    sun: { x: 0.24, y: 0.4, r: 15, color: '#fff0d4', glow: 'rgba(255,214,170,0.3)' },
    far: '#a0a4b8',
    mid: '#6e8288',
    near: '#4a4e44',
    tileTop: '#b0aca6',
    tile: '#c49c6a',
    tileDark: '#4a3a2e',
    tileLight: '#e2bc8a',
    plank: '#6a4a32',
    accent: '#c8202a',
    water: ['#5e8088', '#3a5a62', '#dce6e2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'squirrel',
    enemyFly: 'pigeon',
    animal: 'swan',
  },
  berlin: {
    // Berlin: Spree üstünde yumuşak yaz sonu ışığı; üstte açık Prusya mavisi, ufukta soluk şeftali; iri granit kaldırım
    // levhalarının ılık grisi, kumtaşı cephelerin kreması, ıhlamurların gri-yeşili, Kuadriga'nın ve Viktorya'nın yaldızı
    // (ıhlamur yaprağı süzülür)
    sky: ['#4a7cbc', '#a6c8e4', '#f6d6b0'],
    sun: { x: 0.26, y: 0.34, r: 15, color: '#fff2cc', glow: 'rgba(255,214,160,0.34)' },
    far: '#a8aec2',
    mid: '#7e8a76',
    near: '#4e5448',
    tileTop: '#bdb8ae',
    tile: '#aaa496',
    tileDark: '#48443e',
    tileLight: '#d0cab8',
    plank: '#6a5038',
    accent: '#d8a830',
    water: ['#5a8296', '#365a6e', '#d8e6ea'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'raven',
    animal: 'duck',
  },
  venedik: {
    // Venedik: lagünün altın-pembe akşamüstü; üstte lavanta-mavi, ortada gül pembesi, ufukta bal; masegni'nin ılık gri trakit
    // döşemesi, kenarında Istria taşının ak silmesi, pastel sıvalar (gül, okra, kayısı), San Marco tuğlası, lagünün yeşili
    // (martı süzülür)
    sky: ['#5c7ab8', '#dcaab6', '#fcd29c'],
    sun: { x: 0.22, y: 0.46, r: 16, color: '#fff0c8', glow: 'rgba(255,186,150,0.42)' },
    far: '#c4aab8',
    mid: '#b48c7e',
    near: '#7a5a50',
    tileTop: '#f2eadc',
    tile: '#a29a90',
    tileDark: '#403a38',
    tileLight: '#ccc2b2',
    plank: '#5a3a28',
    accent: '#c8a040',
    water: ['#4e8c8a', '#2a5c62', '#eee2c8'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  budapeste: {
    // Budapeşte: Tuna üstünde ılık ikindi; üstte berrak mavi, ufukta şeftali-bal; Buda kireçtaşının kreması, Zsolnay çinisinin
    // yeşil-altın-kiremit sırrı, Parlamento'nun ak gotiği ve kızıl kubbesi, Széchenyi sarısı (taç yaprağı süzülür)
    sky: ['#4470b0', '#a4c2dc', '#f6cfa8'],
    sun: { x: 0.3, y: 0.34, r: 15, color: '#fff0c8', glow: 'rgba(255,206,150,0.36)' },
    far: '#a2a8bc',
    mid: '#8a9474',
    near: '#4e5444',
    tileTop: '#e8dabc',
    tile: '#d2c2a0',
    tileDark: '#544636',
    tileLight: '#f0e0be',
    plank: '#6e4c30',
    accent: '#2e8a5a',
    water: ['#5a8a8e', '#345e66', '#dceae6'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'squirrel',
    enemyFly: 'gull',
    animal: 'horse',
  },
  newyork: {
    // New York: East River üstünde altın saat; üstte lavanta mavisi, ufukta şeftali; kahverengi kumtaşı (brownstone) ve
    // tuğla, demir yangın merdiveninin koyu yeşili, sarı taksi (vurgu), gingko yaprağı süzülür
    sky: ['#5a6ea8', '#b0a8c8', '#fcc89a'],
    sun: { x: 0.72, y: 0.44, r: 16, color: '#fff0c8', glow: 'rgba(255,196,140,0.36)' },
    far: '#8c94b4',
    mid: '#8a5a4a',
    near: '#4a4a52',
    tileTop: '#b89478',
    tile: '#8a6450',
    tileDark: '#4a3428',
    tileLight: '#c89c80',
    plank: '#5a4a3a',
    accent: '#f2c232',
    water: ['#4a7a9a', '#2a4e6e', '#d4e4ee'],
    spike: ['#3a3a40', '#1e1e22'],
    weather: 'leaves',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'poodle',
  },
  meksiko: {
    // Meksiko: yaylanın berrak, yüksek mavisi; ufukta volkanların lavantası ve sabah şeftalisi; tezontle volkan taşının
    // kızılı, koloni cephelerinin Meksika pembesi (vurgu), Xochimilco'nun yeşil suyu; kadife çiçeği yaprağı süzülür
    sky: ['#2e7ac8', '#8cc8ea', '#fce0b4'],
    sun: { x: 0.3, y: 0.2, r: 17, color: '#fff6d4', glow: 'rgba(255,230,180,0.32)' },
    far: '#b4a6c4',
    mid: '#c47a6a',
    near: '#6a4a3a',
    tileTop: '#d4a088',
    tile: '#a85a46',
    tileDark: '#5a2a22',
    tileLight: '#c87a62',
    plank: '#7a4a2e',
    accent: '#e8467a',
    water: ['#3a9a8a', '#1e6a5e', '#d4f0e8'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'petals',
    enemyGround: 'scorpion',
    enemyFly: 'wasp',
    animal: 'duck',
  },
  havana: {
    // Havana: Karayip öğleden sonrası, parlak gök mavisi, ufukta ılık krem; mercan kireçtaşının (piedra de cantería) kremi,
    // pastel cepheler, turkuaz deniz (vurgu); martılar süzülür
    sky: ['#2a8ad0', '#9ad4f0', '#fff0c8'],
    sun: { x: 0.64, y: 0.24, r: 17, color: '#fffbe0', glow: 'rgba(255,240,190,0.34)' },
    far: '#9ac0c8',
    mid: '#e8a0b4',
    near: '#7a6a5a',
    tileTop: '#f2e6c8',
    tile: '#dcc8a0',
    tileDark: '#7a6448',
    tileLight: '#f8ecd0',
    plank: '#8a5a3a',
    accent: '#2aa8b8',
    water: ['#3ab0c4', '#1a7a92', '#e0f8fa'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'lizard',
    enemyFly: 'gull',
    animal: 'cat',
  },
  rio: {
    // Rio de Janeiro: tropik öğleden sonra, berrak gök mavisi, ufukta şeftali; Şeker Somunu'nun ılık gri granitinin üstünde
    // Copacabana'nın siyah-beyaz calçada'sı, Atlantik ormanının yeşili, bondinho sarısı (vurgu); körfezde martılar
    sky: ['#2a7ec8', '#8ccaec', '#ffe6c0'],
    sun: { x: 0.7, y: 0.2, r: 17, color: '#fff8dc', glow: 'rgba(255,236,180,0.34)' },
    far: '#7a9ab8',
    mid: '#3e7a5a',
    near: '#2e5a3e',
    tileTop: '#d8cec0',
    tile: '#a89a8c',
    tileDark: '#5a4e46',
    tileLight: '#d0c4b4',
    plank: '#8a5a3a',
    accent: '#f2c232',
    water: ['#2aa4bc', '#16708e', '#dcf6f8'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'gulls',
    enemyGround: 'crab',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  buenosaires: {
    // Buenos Aires: Río de la Plata üstünde ılık öğleden sonra; tepede Arjantin bayrağının açık mavisi (celeste), ufukta şeftali;
    // La Boca ve Puerto Madero'nun kızıl tuğlası, teneke evlerin canlı renkleri, mor jakaranda yaprakları süzülür
    sky: ['#4a8ad0', '#a8d0ee', '#fcd8b0'],
    sun: { x: 0.68, y: 0.3, r: 16, color: '#fff2cc', glow: 'rgba(255,214,160,0.34)' },
    far: '#a4a8c4',
    mid: '#d8443a',
    near: '#5a4a4c',
    tileTop: '#cc8c6c',
    tile: '#a8543e',
    tileDark: '#5a2a24',
    tileLight: '#cc735a',
    plank: '#6a4a34',
    accent: '#74acdf',
    water: ['#5a8a8e', '#2e5a62', '#d8ece8'],
    spike: ['#3e3a3c', '#1e1c1e'],
    weather: 'petals',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'poodle',
  },
  cusco: {
    // Cusco: 3.400 metrede ince havanın koyu kobalt göğü, ufukta ılık krem; And dağlarının mor-mavi sıraları, yeşil yamaçlar
    // ve kiremit damlı badanalı şehir; İnka duvarlarının serin gri andeziti, San Blas'ın mavi boyalı ahşap balkonları,
    // vurgu And dokumasının kırmızısı; dağdan inen rüzgârda toz savrulur
    sky: ['#1c58b0', '#76b2e6', '#f8e6c4'],
    sun: { x: 0.68, y: 0.17, r: 16, color: '#fffbe6', glow: 'rgba(255,246,214,0.36)' },
    far: '#8a8eb8',
    mid: '#6e9656',
    near: '#5a4a3e',
    tileTop: '#aaa496',
    tile: '#86807a',
    tileDark: '#3a3634',
    tileLight: '#bcb6a8',
    plank: '#3e6e9e',
    accent: '#d63a3a',
    water: ['#4a8ab8', '#26587e', '#d8ecf4'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'dust',
    enemyGround: 'snake',
    enemyFly: 'pigeon',
    animal: 'llama',
  },

  tokyo: {
    // Tokyo: bahar alacakaranlığı (hanami akşamı); tepede çivit, ortada kiraz pembesi, ufukta şeftali. Edo surlarının açık gri
    // granitine kiraz yaprağı dökülmüş; tapınakların kızılı (vurgu), Sumida'nın göğü yansıtan pembe-çivit suyu; yaprak süzülür
    sky: ['#33407e', '#c68cb2', '#ffd4a8'],
    sun: { x: 0.8, y: 0.78, r: 17, color: '#ffe2b8', glow: 'rgba(255,170,150,0.32)' },
    far: '#8c78a8',
    mid: '#54466a',
    near: '#2e2638',
    tileTop: '#dcd4d0',
    tile: '#9c96a2',
    tileDark: '#4c465a',
    tileLight: '#c6c0ca',
    plank: '#6a4234',
    accent: '#e0402e',
    water: ['#4a5a92', '#2a3462', '#f6c8d8'],
    spike: ['#4a4452', '#221e2a'],
    weather: 'petals',
    enemyGround: 'rat',
    enemyFly: 'raven',
    animal: 'cat',
  },
  kyoto: {
    // TASLAK: Kyoto paleti (artist ajanı şehre göre ayarlar; weather süzülenleri ve doğa sesini, sky + sun ışığı seçer)
    sky: ['#3e78b8', '#94c4e8', '#f4ecd4'],
    sun: { x: 0.3, y: 0.22, r: 14, color: '#fff4cc', glow: 'rgba(255,240,190,0.22)' },
    far: '#8aa4c0',
    mid: '#5a8a5e',
    near: '#345a3e',
    tileTop: '#9a8a6a',
    tile: '#7a6a4e',
    tileDark: '#4a3e2c',
    tileLight: '#bcae8a',
    plank: '#8a6a40',
    accent: '#e8a43a',
    water: ['#2a6a9a', '#18466e', '#cfe6f2'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'boar',
    enemyFly: 'bee',
    animal: 'horse',
  },
  seul: {
    // Seul: güz sonu ikindisi; üstte berrak sonbahar mavisi, ufukta bal-şeftali; Bukhansan graniti, saray avlusunun açık
    // granit döşemesi (bakseok), koyu ahşap, dancheong'un kızılı (vurgu); ginkgo ve akçaağaç yaprağı süzülür
    sky: ['#3a6cb0', '#9cbcdc', '#f6d6aa'],
    sun: { x: 0.74, y: 0.36, r: 15, color: '#fff2cc', glow: 'rgba(255,210,150,0.34)' },
    far: '#8e9ab6',
    mid: '#7a6a52',
    near: '#3e3430',
    tileTop: '#dcd2c0',
    tile: '#aa9e8c',
    tileDark: '#564c44',
    tileLight: '#d2c6b2',
    plank: '#6e3e2a',
    accent: '#c83a2e',
    water: ['#4a86a4', '#2c5e7a', '#d8ecf0'],
    spike: ['#3e3a34', '#1e1c18'],
    weather: 'leaves',
    enemyGround: 'squirrel',
    enemyFly: 'raven',
    animal: 'cat',
  },
  pekin: {
    // Pekin: bahar başı ikindisi, uçurtma mevsimi; tepede kuzeyin sert, berrak mavisi, ufukta Gobi tozunun bal rengi pusu.
    // Hutong'un gri tuğlası (qingzhuan) zemin, sarayın kızıl lakeli ahşabı kalas, imparatorluk sarısı vurgu; söğüt pamuğu
    // ve elma çiçeği süzülür, güvercinlerin kuyruk düdükleri ötede
    sky: ['#3a72b8', '#9ec4e2', '#f4e2c0'],
    sun: { x: 0.68, y: 0.3, r: 15, color: '#fff0c8', glow: 'rgba(255,220,160,0.3)' },
    far: '#9aa6bc',
    mid: '#8a5a4a',
    near: '#3e3a3c',
    tileTop: '#a4a6aa',
    tile: '#7c7e84',
    tileDark: '#45464c',
    tileLight: '#c6c8cc',
    plank: '#9a2e24',
    accent: '#e8b030',
    water: ['#4a8c8c', '#2a5c62', '#d4ecea'],
    spike: ['#3a3a3e', '#1c1c20'],
    weather: 'petals',
    enemyGround: 'rat',
    enemyFly: 'pigeon',
    animal: 'cat',
  },
  bangkok: {
    // Bangkok: Şafak Tapınağı'nın şehri; nemli, puslu tropik akşamüstü. Tepede derin mavi, ufukta şeftali ve altın; tapınak
    // kiremidinin kızılı, tik ağacının balı, Chao Phraya'nın yeşil-kahve suyu, altın chofa vurgusu; frangipani yaprakları süzülür
    sky: ['#3a74b8', '#e8b49a', '#ffe2b4'],
    sun: { x: 0.74, y: 0.3, r: 19, color: '#fff0c8', glow: 'rgba(255,214,150,0.36)' },
    far: '#b49aa8',
    mid: '#6a8a5a',
    near: '#3a5432',
    tileTop: '#e4c89a',
    tile: '#b06a4a',
    tileDark: '#6a3a2a',
    tileLight: '#d8946a',
    plank: '#8a5a32',
    accent: '#f2c232',
    water: ['#7a8a54', '#4a5a34', '#ecdcb0'],
    spike: ['#4a3a30', '#221a16'],
    weather: 'petals',
    enemyGround: 'lizard',
    enemyFly: 'mosquito',
    animal: 'cat',
  },

  semerkant: {
    // Semerkant: ikindi güneşinde pişmiş tuğla ve bal rengi toz, Registan'ın turkuaz kubbeleri, Zerefşan dağlarının karı
    sky: ['#2f62a4', '#86bcdc', '#f6dcae'],
    sun: { x: 0.72, y: 0.26, r: 15, color: '#fff2cc', glow: 'rgba(255,224,168,0.26)' },
    far: '#b4a6a4',
    mid: '#9a7656',
    near: '#5e4632',
    tileTop: '#e2c48a',
    tile: '#b8865a',
    tileDark: '#7e5638',
    tileLight: '#dcae7c',
    plank: '#7a5434',
    accent: '#1e94a8',
    water: ['#2a8a9a', '#1a6272', '#c8eef0'],
    spike: ['#dccaa6', '#8a7254'],
    weather: 'dust',
    enemyGround: 'scorpion',
    enemyFly: 'wasp',
    animal: 'horse',
  },
}

/* ── Arka plan katmanları (bir kez çizilir, yatayda tekrarlanır) ── */
export const LAYER_W = 640
export const LAYER_H = 300

export interface Layers {
  far: HTMLCanvasElement
  mid: HTMLCanvasElement
  near: HTMLCanvasElement
}

function layer(draw: (c: Ctx) => void): HTMLCanvasElement {
  const cv = document.createElement('canvas')
  cv.width = LAYER_W * LK
  cv.height = LAYER_H * LK
  const c = cv.getContext('2d')!
  c.scale(LK, LK)
  draw(c)
  return cv
}

function hills(c: Ctx, color: string, base: number, amp: number, freq: number, seed: number) {
  const r = rng(seed)
  const ph = r() * 10
  const ph2 = r() * 10
  for (let x = 0; x < LAYER_W; x++) {
    const t = (x / LAYER_W) * Math.PI * 2
    const h = base - amp * (0.6 * Math.sin(t * freq + ph) + 0.4 * Math.sin(t * freq * 2.3 + ph2))
    rect(c, x, h, 1, LAYER_H - h, color)
  }
}

function snowCaps(c: Ctx, color: string, base: number, amp: number, freq: number, seed: number) {
  const r = rng(seed)
  const ph = r() * 10
  const ph2 = r() * 10
  for (let x = 0; x < LAYER_W; x++) {
    const t = (x / LAYER_W) * Math.PI * 2
    const v = 0.6 * Math.sin(t * freq + ph) + 0.4 * Math.sin(t * freq * 2.3 + ph2)
    if (v > 0.45) {
      const h = base - amp * v
      rect(c, x, h, 1, Math.max(1, (v - 0.45) * 18), color)
    }
  }
}

function house(c: Ctx, x: number, base: number, w: number, h: number, color: string, win: string | null, r: () => number, roof: 'flat' | 'gable' = 'gable') {
  rect(c, x, base - h, w, h, color)
  if (roof === 'gable') {
    for (let i = 0; i < w / 2; i++) rect(c, x + i, base - h - i / 2, w - i * 2, 1, color)
  }
  if (win) {
    for (let wy = base - h + 3; wy < base - 4; wy += 6)
      for (let wx = x + 2; wx < x + w - 3; wx += 5) if (r() > 0.35) rect(c, wx, wy, 2, 3, win)
  }
}

function palm(c: Ctx, x: number, base: number, color: string) {
  for (let i = 0; i < 34; i++) rect(c, x + Math.round(Math.sin(i / 10) * 3), base - i, 3, 1, color)
  const tx = x + 3
  const ty = base - 34
  for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 0.6], [1, 0.6], [-0.4, -0.6], [0.4, -0.6]] as const)
    for (let k = 0; k < 14; k++) rect(c, tx + dx * k, ty + dy * k + (k * k) / 28, 2, 2, color)
}

/** Şehrin üç parallax katmanı; `k` çözünürlük katı (oyun arka tamponunun katı; küçük resim ve düzenleyici 1 kullanır) */
export function buildLayers(city: CityKey, k = 1): Layers {
  LK = k
  try {
    return buildLayersAt(city)
  } finally {
    LK = 1
  }
}

function buildLayersAt(city: CityKey): Layers {
  const s = CITY[city]
  const B = LAYER_H
  switch (city) {
    case 'giresun':
      return {
        far: layer((c) => {
          // puslu Karadeniz: ufukta kıyı dağları, denizde tek başına yeşil Giresun Adası
          const sea = B - 84
          hills(c, '#a4bcbc', B - 150, 22, 2, 2801)
          hills(c, s.far, B - 118, 26, 3, 2802)
          rect(c, 0, sea, LAYER_W, B - sea, '#5e8c9a')
          rect(c, 0, sea, LAYER_W, 1, '#d2e4e2')
          rect(c, 0, sea + 1, LAYER_W, 6, '#76a2ac')
          for (let i = 0; i < 40; i++) rect(c, (i * 71) % LAYER_W, sea + 4 + ((i * 17) % 60), 6 + (i % 4) * 5, 1, i % 3 ? 'rgba(214,234,232,0.45)' : 'rgba(255,255,255,0.6)')
          // ada: yuvarlak, ormanlı; tepesinde yıkık bir duvar
          const ix = 470
          for (let x = -40; x <= 40; x++) {
            const h = Math.round(20 * Math.sqrt(1 - (x * x) / 1600) + Math.sin(x * 0.5) * 1.2)
            rect(c, ix + x, sea - h, 1, h + 1, '#3e6a4a')
            if (x < 0) rect(c, ix + x, sea - h, 1, 2, '#5e8e5a')
          }
          for (const [dx, dy, r] of [[-22, -12, 5], [-10, -18, 6], [4, -19, 6], [18, -14, 5], [28, -8, 4], [-30, -6, 4]] as const) {
            disc(c, ix + dx, sea + dy, r, '#36603e')
            rect(c, ix + dx - 2, sea + dy - r + 1, 3, 1, '#6a9a5e')
          }
          rect(c, ix - 4, sea - 25, 8, 4, '#8a8a80')
          rect(c, ix - 4, sea - 27, 2, 2, '#8a8a80')
          rect(c, ix + 2, sea - 26, 2, 1, '#8a8a80')
          rect(c, ix - 40, sea, 81, 1, 'rgba(230,244,240,0.7)')
          // uzak bir yelken
          for (let i = 0; i < 6; i++) rect(c, 180 + 5 - i, sea - 6 + i, i + 1, 1, '#f4f2ea')
          rect(c, 178, sea, 10, 1, '#4a5a60')
          // pus şeritleri
          for (let i = 0; i < 18; i++) rect(c, (i * 89) % LAYER_W, B - 170 + ((i * 37) % 80), 40 + (i % 3) * 26, 2, 'rgba(232,240,236,0.35)')
        }),
        mid: layer((c) => {
          const r = rng(2803)
          const base = B - 60
          // Kale tepesi: soldaki yeşil sırt, üstünde Giresun Kalesi; yamaçta fındık bahçesi sıraları
          const top = (x: number) => base - Math.max(0, Math.min(80, 104 - Math.abs(x - 150) * 0.62)) - (Math.abs(x - 150) < 40 ? 0 : 4 * Math.sin(x / 23))
          for (let x = 0; x < LAYER_W; x++) {
            const y = Math.round(Math.min(base, top(x)))
            rect(c, x, y, 1, B - y, s.mid)
            rect(c, x, y, 1, 1, '#7aa47e')
          }
          for (let y = base - 66; y < base - 4; y += 7)
            for (let x = 26 + ((y / 7) % 2) * 6; x < 280; x += 12) if (y - 4 > top(x) && (x < 116 || x > 186 || y > base - 50)) {
              disc(c, x, y, 4, '#3e6a42')
              rect(c, x - 2, y - 3, 2, 1, '#6a9a56')
            }
          const STONE = '#8a8c80'
          const DARK = '#666a60'
          rect(c, 112, base - 92, 76, 14, STONE)
          rect(c, 112, base - 80, 76, 3, DARK)
          for (let x = 112; x < 188; x += 6) rect(c, x, base - 95, 3, 3, STONE)
          for (const [tx, h] of [[116, 22], [146, 30], [176, 20]] as const) {
            rect(c, tx, base - 78 - h, 12, h, STONE)
            rect(c, tx, base - 78 - h, 2, h, '#a6a89a')
            rect(c, tx + 10, base - 78 - h, 2, h, DARK)
            for (let x = tx; x < tx + 12; x += 4) rect(c, x, base - 81 - h, 2, 3, STONE)
            rect(c, tx + 5, base - 72 - h, 2, 4, '#3a3e3a')
          }
          rect(c, 151, base - 124, 1, 16, '#3a3e3a')
          rect(c, 152, base - 124, 9, 5, '#c8243a')
          rect(c, 154, base - 123, 2, 2, '#fff4e8')
          for (let i = 0; i < 9; i++) rect(c, 112 + i * 8, base - 79, 4, 1, 'rgba(110,160,90,0.8)')
          // Zeytinlik: yamaca dizilmiş ahşap çatkılı eski konaklar, kırma kiremit çatı, çıkma pencere
          for (let x = 300; x < 620; x += 30 + Math.floor(r() * 10)) {
            const w = 22 + Math.floor(r() * 6)
            const h = 22 + Math.floor(r() * 10)
            const y = base - Math.floor(r() * 6)
            rect(c, x, y - h, w, h, '#ece4d2')
            rect(c, x, y - h, w, 1, '#fff8ea')
            rect(c, x - 2, y - h + 9, w + 4, 1, '#7a5a42')
            rect(c, x - 2, y - h + 10, w + 4, h - 10, '#e2d8c4')
            for (let wx = x; wx < x + w; wx += 7) rect(c, wx, y - h, 1, h, '#8a6a4e')
            for (let wx = x + 2; wx < x + w - 3; wx += 7) {
              rect(c, wx + 1, y - h + 3, 3, 4, '#46586a')
              rect(c, wx + 1, y - h + 13, 3, 5, '#46586a')
            }
            for (let i = 0; i < 6; i++) rect(c, x - 3 + i, y - h - 1 - i, w + 6 - i * 2, 1, i % 2 ? '#a24a36' : '#8e3e2e')
            rect(c, x + w - 6, y - h - 9, 3, 4, '#6a4a3a')
            if (r() > 0.5) {
              disc(c, x + w + 5, y - 6, 6, '#3e6a42')
              rect(c, x + w + 4, y - 1, 2, 2, '#4a3a2a')
            }
          }
        }),
        near: layer((c) => {
          const r = rng(2804)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          rect(c, 0, base, LAYER_W, 2, '#b8ae96')
          for (let x = 0; x < LAYER_W; x += 22 + Math.floor(r() * 26)) {
            const k = Math.floor(r() * 4)
            if (k === 0) {
              // kıyıya çekilmiş kayık: boyalı tahta tekne, kalkık burun
              const hull = ['#2e6aa0', '#c8402e', '#e8b84a'][Math.floor(r() * 3)]
              rect(c, x, base - 13, 3, 4, hull)
              rect(c, x + 31, base - 12, 3, 3, hull)
              for (let i = 0; i < 8; i++) {
                const ins = Math.round(i * 0.5 + (i > 5 ? i - 5 : 0))
                rect(c, x + ins, base - 9 + i, 34 - ins * 2, 1, i === 0 ? '#f4efe2' : i === 7 ? '#2e2620' : i === 3 ? '#f4efe2' : hull)
              }
              rect(c, x + 4, base - 8, 26, 1, '#4a3a2e')
              rect(c, x + 17, base - 18, 1, 10, '#5a3a28')
              x += 14
            } else if (k === 1) {
              // kiraz ağacı: yuvarlak tepe, kırmızı benekler
              rect(c, x + 6, base - 12, 3, 12, '#4a3424')
              disc(c, x + 7, base - 18, 9, '#2e5a36')
              disc(c, x + 5, base - 21, 5, '#3e7044')
              for (let i = 0; i < 7; i++) rect(c, x + 1 + Math.floor(r() * 12), base - 24 + Math.floor(r() * 12), 2, 2, '#d0283a')
            } else {
              // fındık ocağı
              disc(c, x + 8, base - 7, 8, '#2a4e32')
              for (let i = 0; i < 3; i++) rect(c, x + 3 + Math.floor(r() * 10), base - 12 + Math.floor(r() * 6), 2, 2, '#9a6a34')
            }
          }
        }),
      }
    case 'tokat':
      return {
        far: layer((c) => {
          hills(c, '#c8b4bc', B - 150, 26, 2, 6001)
          hills(c, s.far, B - 116, 30, 3, 6002)
          for (let i = 0; i < 12; i++) rect(c, (i * 113) % LAYER_W, B - 176 + ((i * 41) % 50), 36 + (i % 3) * 20, 2, 'rgba(250,236,220,0.3)')
        }),
        mid: layer((c) => {
          const base = B - 58
          rect(c, 0, base - 6, LAYER_W, B - base + 6, s.mid)
          // kayalık tepede Tokat Kalesi: dik yamaç, katman katman kaya, sur ve burçlar
          const crag = (x: number) => base - 6 - Math.max(0, 96 - Math.abs(x - 470) * 1.1 - Math.max(0, x - 500) * 0.5) + (x % 7 < 2 ? 2 : 0)
          for (let x = 360; x < 620; x++) {
            const y = Math.round(crag(x))
            if (y >= base - 6) continue
            rect(c, x, y, 1, base - y, '#7a6468')
            rect(c, x, y, 1, 2, '#9a8486')
            for (let yy = y + 8; yy < base - 6; yy += 9) if ((x + yy) % 11 < 6) rect(c, x, yy, 1, 1, '#5e4a50')
          }
          const STONE = '#8e7e78'
          const DARK = '#6a5a56'
          rect(c, 430, base - 110, 74, 14, STONE)
          rect(c, 430, base - 98, 74, 2, DARK)
          for (let x = 430; x < 504; x += 6) rect(c, x, base - 113, 3, 3, STONE)
          for (const [tx, h] of [[424, 20], [458, 30], [496, 18]] as const) {
            rect(c, tx, base - 96 - h, 12, h, STONE)
            rect(c, tx, base - 96 - h, 2, h, '#a89a92')
            rect(c, tx + 10, base - 96 - h, 2, h, DARK)
            for (let x = tx; x < tx + 12; x += 4) rect(c, x, base - 99 - h, 2, 3, STONE)
            rect(c, tx + 5, base - 90 - h, 2, 4, '#3a2e30')
          }
          rect(c, 463, base - 146, 1, 16, '#3a2e30')
          rect(c, 464, base - 146, 10, 6, '#c8302a')
          rect(c, 466, base - 144, 2, 2, '#fff4e8')
          // Gök Medrese: taç kapı, içinde sivri kemerli niş, firuze çini kuşak; yanında kubbeler
          const mx = 120
          rect(c, mx - 20, base - 40, 40, 34, '#c8b49a')
          rect(c, mx - 20, base - 40, 40, 2, '#e0d0b8')
          rect(c, mx - 12, base - 34, 24, 28, '#a8927a')
          for (let i = 0; i < 8; i++) rect(c, mx - 12 + i, base - 34 - i, 24 - i * 2, 1, '#a8927a')
          rect(c, mx - 7, base - 26, 14, 20, '#4a3a3e')
          for (let i = 0; i < 5; i++) rect(c, mx - 7 + i, base - 26 - i, 14 - i * 2, 1, '#4a3a3e')
          rect(c, mx - 20, base - 36, 40, 2, '#3a9aa4')
          for (let x = mx - 18; x < mx + 18; x += 4) rect(c, x, base - 36, 2, 1, '#8ad4d4')
          for (let y = base - 32; y < base - 8; y += 4) {
            rect(c, mx - 17, y, 2, 2, '#3a9aa4')
            rect(c, mx + 15, y, 2, 2, '#3a9aa4')
          }
          dome(c, mx - 40, base - 6, 14, '#9a8a84')
          dome(c, mx + 44, base - 6, 12, '#9a8a84')
          minaret(c, mx + 62, base - 6, 46, '#b4a49a')
          dome(c, 250, base - 6, 18, '#8e7e7a')
          rect(c, 232, base - 8, 36, 2, '#7a6a66')
          minaret(c, 274, base - 6, 54, '#b4a49a')
          // Yeşilırmak: şehrin içinden geçen ırmak
          const river = base + 4
          rect(c, 0, river - 1, LAYER_W, 1, '#4a3a3e')
          rect(c, 0, river, LAYER_W, 9, '#5a8aa4')
          rect(c, 0, river, LAYER_W, 2, '#7aaec0')
          for (let i = 0; i < 38; i++) rect(c, (i * 43) % LAYER_W, river + 3 + ((i * 5) % 5), 4 + (i % 3) * 4, 1, 'rgba(232,246,250,0.6)')
          rect(c, 0, river + 9, LAYER_W, 1, '#4a3a3e')
        }),
        near: layer((c) => {
          const r = rng(6003)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Taşhan: iki katlı kesme taş ve tuğla han; altta ve üstte revak kemerleri
          const tx = 40
          rect(c, tx, base - 40, 150, 40, '#a05a48')
          rect(c, tx, base - 40, 150, 2, '#c47a62')
          rect(c, tx - 2, base - 42, 154, 2, '#d8c4a4')
          rect(c, tx, base - 21, 150, 2, '#d8c4a4')
          for (let x = tx + 3; x < tx + 146; x += 12) {
            for (const [y0, h] of [[base - 36, 12], [base - 16, 16]] as const) {
              rect(c, x + 2, y0 + 3, 8, h - 3, '#3e2a2a')
              for (let i = 0; i < 3; i++) rect(c, x + 2 + i, y0 + 2 - i, 8 - i * 2, 1, '#3e2a2a')
              rect(c, x + 1, y0 - 1, 1, h + 1, '#d8c4a4')
            }
          }
          rect(c, tx + 64, base - 18, 22, 18, '#2e2020')
          for (let i = 0; i < 6; i++) rect(c, tx + 64 + i, base - 18 - i, 22 - i * 2, 1, '#2e2020')
          // saat kulesi
          const cx = 232
          rect(c, cx, base - 64, 12, 64, '#c8b49a')
          rect(c, cx, base - 64, 2, 64, '#e0d0b8')
          rect(c, cx + 10, base - 64, 2, 64, '#9a8670')
          rect(c, cx - 1, base - 66, 14, 2, '#8a7660')
          for (let i = 0; i < 8; i++) rect(c, cx + i * 0.75, base - 67 - i, 12 - i * 1.5, 1, '#6a5a6a')
          disc(c, cx + 6, base - 54, 4, '#f4ead8')
          rect(c, cx + 6, base - 57, 1, 3, '#2a2420')
          rect(c, cx + 6, base - 54, 3, 1, '#2a2420')
          rect(c, cx + 4, base - 30, 4, 6, '#3e2a2a')
          // söğütler: Yeşilırmak kıyısında sarkık dallar
          for (let x = 270; x < LAYER_W - 10; x += 34 + Math.floor(r() * 22)) {
            rect(c, x + 7, base - 14, 3, 14, '#4a3828')
            disc(c, x + 8, base - 22, 10, '#5a7a3e')
            disc(c, x + 5, base - 25, 6, '#7a9a4e')
            for (let i = -10; i <= 10; i += 2) {
              const len = 10 + Math.floor(r() * 8) - Math.abs(i) / 2
              rect(c, x + 8 + i, base - 22 + Math.floor(Math.sqrt(Math.max(0, 100 - i * i)) * 0.6), 1, len, i % 4 ? '#6a8a44' : '#8aaa5a')
            }
          }
        }),
      }
    case 'zonguldak':
      return zonguldakLayers(s, B)
    case 'mersin':
      return mersinLayers(s, B)
    case 'karabuk':
      return karabukLayers(s, B)
    case 'aydin':
      return aydinLayers(s, B)
    case 'balikesir':
      return balikesirLayers(s, B)
    case 'bingol':
      return bingolLayers(s, B)
    case 'adiyaman':
      return adiyamanLayers(s, B)
    case 'kutahya':
      return kutahyaLayers(s, B)
    case 'manisa':
      return manisaLayers(s, B)
    case 'bolu':
      return boluLayers(s, B)
    case 'tekirdag':
      return tekirdagLayers(s, B)
    case 'gumushane':
      return gumushaneLayers(s, B)
    case 'burdur':
      return burdurLayers(s, B)
    case 'aksaray':
      return aksarayLayers(s, B)
    case 'yalova':
      return yalovaLayers(s, B)
    case 'bartin':
      return bartinLayers(s, B)
    case 'kirikkale':
      return kirikkaleLayers(s, B)
    case 'atina':
      return atinaLayers(s, B)
    case 'paris':
      return parisLayers(s, B)
    case 'amsterdam':
      return amsterdamLayers(s, B)
    case 'prag':
      return pragLayers(s, B)
    case 'barselona':
      return barselonaLayers(s, B)
    case 'lizbon':
      return lizbonLayers(s, B)
    case 'berlin':
      return berlinLayers(s, B)
    case 'venedik':
      return venedikLayers(s, B)
    case 'budapeste':
      return budapesteLayers(s, B)
    case 'londra':
      return londraLayers(s, B)
    case 'viyana':
      return viyanaLayers(s, B)
    case 'roma':
      return romaLayers(s, B)
    case 'rio':
      return rioLayers(s, B)
    case 'newyork':
      return newyorkLayers(s, B)
    case 'meksiko':
      return meksikoLayers(s, B)
    case 'buenosaires':
      return buenosairesLayers(s, B)
    case 'cusco':
      return cuscoLayers(s, B)
    case 'havana':
      return havanaLayers(s, B)
    case 'seul':
      return seulLayers(s, B)
    case 'bangkok':
      return bangkokLayers(s, B)
    case 'semerkant':
      return semerkantLayers(s, B)
    case 'pekin':
      return pekinLayers(s, B)
    case 'kyoto': // TASLAK: artist ajanı kendi katmanını yazar
    case 'tokyo': // TASLAK: artist ajanı kendi katmanını yazar
    case 'sirnak':
      return sirnakLayers(s, B)
    case 'hakkari':
      return hakkariLayers(s, B)
    case 'sakarya':
      return sakaryaLayers(s, B)
    case 'usak':
      return usakLayers(s, B)
    case 'nigde':
      return nigdeLayers(s, B)
    case 'siirt':
      return siirtLayers(s, B)
    case 'kirklareli':
      return kirklareliLayers(s, B)
    case 'yozgat':
      return yozgatLayers(s, B)
    case 'karaman':
      return karamanLayers(s, B)
    case 'batman':
      return batmanLayers(s, B)
    case 'bilecik':
      return bilecikLayers(s, B)
    case 'cankiri':
      return cankiriLayers(s, B)
    case 'duzce':
      return duzceLayers(s, B)
    case 'kirsehir':
      return kirsehirLayers(s, B)
    case 'mus':
      return musLayers(s, B)
    case 'kilis':
      return kilisLayers(s, B)
    case 'igdir':
      return igdirLayers(s, B)
    case 'osmaniye':
      return osmaniyeLayers(s, B)
    case 'tunceli':
      return tunceliLayers(s, B)
    case 'erzincan':
      return erzincanLayers(s, B)
    case 'kahramanmaras':
      return kahramanmarasLayers(s, B)
    case 'isparta':
      return ispartaLayers(s, B)
    case 'samsun':
      return samsunLayers(s, B)
    case 'kastamonu':
      return kastamonuLayers(s, B)
    case 'afyon':
      return afyonLayers(s, B)
    case 'elazig':
      return elazigLayers(s, B)
    case 'denizli':
      return {
        far: layer((c) => {
          // Honaz Dağı: karlı doruk, önünde yumuşak tepeler
          hills(c, '#b0c4d4', B - 160, 44, 2, 2001)
          snowCaps(c, '#f6fafc', B - 160, 44, 2, 2001)
          hills(c, s.far, B - 116, 22, 3, 2002)
        }),
        mid: layer((c) => {
          const r = rng(2003)
          const base = B - 56
          rect(c, 0, base - 4, LAYER_W, B - base + 4, s.mid)
          // Hierapolis tiyatrosu: yamaca oyulmuş yay biçimli oturma sıraları, önünde kemerli sahne binası
          const hx = 120
          for (let x = hx - 116; x <= hx + 116; x++) {
            const k = (x - hx) / 116
            const y = Math.round(base - 4 - 80 * (1 - k * k))
            rect(c, x, y, 1, base - y, '#a4b08c')
            rect(c, x, y, 1, 1, '#bcc6a0')
          }
          for (let i = 0; i < 10; i++) {
            const y = base - 22 - i * 4
            const w = 30 + i * 4
            for (let x = -w; x <= w; x++) {
              const dy = Math.round(((x * x) / (w * w)) * (6 + i * 0.6))
              rect(c, hx + x, y + dy, 1, 3, i % 2 ? '#e6d8ba' : '#d2c2a2')
              rect(c, hx + x, y + dy + 3, 1, 1, '#9a8a6e')
            }
          }
          rect(c, hx - 54, base - 22, 108, 18, '#d8c8a6')
          rect(c, hx - 54, base - 22, 108, 2, '#eee2c8')
          rect(c, hx - 54, base - 6, 108, 2, '#b4a484')
          for (let x = hx - 50; x < hx + 50; x += 10) {
            rect(c, x + 2, base - 15, 6, 9, '#6e6050')
            for (let i = 0; i < 3; i++) rect(c, x + 2 + i, base - 16 - i, 6 - i * 2, 1, '#6e6050')
            rect(c, x, base - 20, 2, 14, '#f0e6cc')
          }
          // Pamukkale: bembeyaz traverten yamacı; basamak basamak turkuaz havuzlar, kenarlarından sarkan kireç perdesi
          const pk = 470
          const slope = (x: number) => {
            const k = (x - pk) / (x < pk ? 190 : 165)
            return Math.abs(k) >= 1 ? base : Math.round(base - 4 - 92 * Math.cos((k * Math.PI) / 2) ** 1.6 - 3 * Math.sin(x * 0.11))
          }
          for (let x = 270; x < LAYER_W; x++) {
            const y = slope(x)
            if (y >= base) continue
            rect(c, x, y, 1, base - y, x > pk ? '#eceeec' : '#f8f8f4')
            rect(c, x, y, 1, 1, '#ffffff')
          }
          for (let k = 0; k < 10; k++) {
            const y = base - 10 - k * 9
            let x = 270
            while (x < LAYER_W) {
              if (slope(x) > y - 4 || slope(x + 8) > y - 4) {
                x++
                continue
              }
              const pw = 12 + Math.floor(r() * 20)
              let e = x
              while (e < x + pw && slope(e + 3) <= y - 4 && e < LAYER_W - 1) e++
              if (e - x > 5) {
                // havuz: turkuaz su, ışıklı kenar; altında beyaz set ve dikine damlalar
                rect(c, x + 1, y - 3, e - x - 2, 3, '#62cad8')
                rect(c, x, y - 2, e - x, 2, '#62cad8')
                rect(c, x + 1, y - 3, e - x - 2, 1, '#aaeef2')
                rect(c, x, y, e - x, 1, '#ffffff')
                for (let dx = x + 1; dx < e - 1; dx += 2) rect(c, dx, y + 1, 1, 2 + ((dx * 7 + k * 3) % 4), '#d6dcde')
              }
              x = e + 3 + Math.floor(r() * 3)
            }
          }
          // yamaçtaki ağaçlar
          for (const x of [262, 250, 636]) disc(c, x, base - 8, 6, '#6a8a6a')
        }),
        near: layer((c) => {
          const r = rng(2004)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Laodikeia: mermer sütun sırası; birinin üstünde arşitrav, kimi yarıda kırık
          const column = (x: number, h: number, cap: boolean) => {
            rect(c, x - 1, base - 3, 8, 3, '#d4ccb8')
            rect(c, x, base - 3 - h, 6, h, '#ece6d6')
            rect(c, x, base - 3 - h, 1, h, '#fffaf0')
            rect(c, x + 2, base - 3 - h, 1, h, '#cfc6b2')
            rect(c, x + 4, base - 3 - h, 1, h, '#cfc6b2')
            rect(c, x + 5, base - 3 - h, 1, h, '#b8ae98')
            if (cap) {
              rect(c, x - 1, base - 6 - h, 8, 3, '#e2dac6')
              rect(c, x - 2, base - 7 - h, 10, 1, '#f4eee0')
            } else {
              rect(c, x + 1, base - 4 - h, 3, 1, '#ece6d6')
            }
          }
          for (const g of [40, 330]) {
            rect(c, g - 6, base - 3, 120, 3, '#c4bca8')
            const hs = [46, 46, 46, 30, 46, 18]
            for (let i = 0; i < 6; i++) column(g + i * 18, hs[i], hs[i] === 46)
            rect(c, g - 3, base - 58, 48, 5, '#e2dac6')
            rect(c, g - 3, base - 58, 48, 1, '#fffaf0')
            rect(c, g - 3, base - 54, 48, 1, '#b8ae98')
            for (let x = g; x < g + 44; x += 4) rect(c, x, base - 56, 2, 1, '#c8bea8')
            rect(c, g + 68, base - 6, 12, 6, '#d8d0bc')
          }
          // zeytin ve beyaz traverten kayaları
          for (let x = 170; x < LAYER_W; x += 26 + Math.floor(r() * 18)) {
            if (x > 310 && x < 460) continue
            if (r() > 0.4) {
              rect(c, x + 6, base - 10, 2, 10, '#5a4a3a')
              disc(c, x + 7, base - 14, 7, '#6e8a5e')
              disc(c, x + 4, base - 16, 4, '#8aa46e')
            } else {
              disc(c, x + 6, base - 2, 5, '#eeeee8', true)
              rect(c, x + 3, base - 6, 4, 1, '#ffffff')
            }
          }
        }),
      }
    case 'rize':
      return {
        far: layer((c) => {
          // sisli, ormanlı Kaçkar eteği
          hills(c, s.far, B - 128, 44, 3, 1301)
          for (let i = 0; i < 30; i++) rect(c, (i * 67) % LAYER_W, B - 160 + ((i * 23) % 70), 34 + (i % 4) * 16, 3, 'rgba(226,236,232,0.4)')
        }),
        mid: layer((c) => {
          const base = B - 56
          // yamaç: üstünde sıra sıra çay terasları
          for (let x = 0; x < LAYER_W; x++) {
            const t = (x / LAYER_W) * Math.PI * 2
            const h = base - 46 - 22 * Math.sin(t * 2 + 0.6)
            rect(c, x, h, 1, B - h, s.mid)
            for (let y = h + 4; y < base + 10; y += 6) if ((x + Math.floor(y / 6) * 3) % 7 < 5) rect(c, x, y, 1, 3, '#4f8a5c')
          }
          // Zil Kale: ormandan yükselen kaya, üstünde yuvarlak burç ve mazgallar
          for (let x = 450; x < 550; x++) rect(c, x, base - 68 + ((x - 500) / 50) ** 2 * 70, 1, 120, '#355a44')
          for (const [tx, ty] of [[462, -40], [474, -56], [526, -56], [538, -40], [452, -22], [548, -22]] as const) disc(c, tx, base + ty, 6, '#2e5a3a')
          rect(c, 484, base - 104, 30, 36, '#5a5e58')
          rect(c, 494, base - 126, 14, 24, '#5a5e58')
          for (let x = 484; x < 514; x += 6) rect(c, x, base - 108, 3, 4, '#5a5e58')
          for (let x = 494; x < 508; x += 5) rect(c, x, base - 130, 3, 4, '#5a5e58')
          rect(c, 498, base - 116, 3, 5, '#2a2e2a')
          rect(c, 490, base - 92, 3, 5, '#2a2e2a')
          rect(c, 504, base - 92, 3, 5, '#2a2e2a')
          // sis şeritleri kalenin önünden geçer
          for (let i = 0; i < 12; i++) rect(c, (i * 97) % LAYER_W, base - 80 + ((i * 29) % 60), 50 + (i % 3) * 24, 2, 'rgba(226,236,232,0.35)')
        }),
        near: layer((c) => {
          const r = rng(1302)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // dere ve taş kemer köprü
          rect(c, 180, base, 140, 40, '#2e5a62')
          for (let i = 0; i < 10; i++) rect(c, 186 + ((i * 37) % 120), base + 4 + ((i * 7) % 14), 8, 1, 'rgba(200,236,236,0.5)')
          for (let x = 180; x < 320; x++) {
            const k = (x - 250) / 70
            const top = base - 30 + k * k * 8
            const under = base + 8 - Math.sqrt(Math.max(0, 1 - k * k * 1.6)) * 32
            rect(c, x, top, 1, Math.max(2, under - top), '#6e6a5e')
          }
          for (let x = 180; x < 320; x += 1) rect(c, x, base - 31 + ((x - 250) / 70) ** 2 * 8, 1, 1, '#8e8a7c')
          // çay çalıları
          for (let x = 0; x < LAYER_W; x += 9) {
            if (x > 170 && x < 330) continue
            disc(c, x + 4, base - 3 - Math.floor(r() * 2), 5, '#2e5a38')
            rect(c, x + 2, base - 7, 2, 1, '#6aa24e')
          }
        }),
      }
    case 'artvin':
      return {
        far: layer((c) => {
          // Kaçkarlar: dik, sivri sırtlar; tepede kar
          hills(c, '#9ab0b8', B - 150, 46, 5, 1311)
          snowCaps(c, '#f4f8fa', B - 150, 46, 5, 1311)
          hills(c, s.far, B - 112, 38, 4, 1312)
        }),
        mid: layer((c) => {
          const r = rng(1313)
          const base = B - 56
          // dik yamaç: soldan sağa düşen, yamaca yapışık evler
          const slope = (x: number) => base - 110 + x * 0.17 + Math.sin(x / 40) * 6
          for (let x = 0; x < LAYER_W; x++) {
            const h = Math.min(slope(x), base)
            rect(c, x, h, 1, B - h, s.mid)
          }
          // Çoruh: vadinin dibinde turkuaz, hızlı akan nehir; ön katmanın (kıyı ağaçları) üstünde görünür kalır.
          // Eskiden ön katmanın en altındaydı ve zeminin arkasında kalıyordu.
          const river = base + 8
          rect(c, 0, river - 1, LAYER_W, 1, '#2a4a40')
          rect(c, 0, river, LAYER_W, 11, '#3a9aa8')
          rect(c, 0, river, LAYER_W, 2, '#5cc0c8')
          rect(c, 0, river + 11, LAYER_W, 1, '#2a4a40')
          for (let i = 0; i < 46; i++) rect(c, (i * 37) % LAYER_W, river + 3 + ((i * 5) % 7), 5 + (i % 3) * 4, 1, 'rgba(230,252,252,0.7)')
          for (let x = 10; x < 560; x += 30 + Math.floor(r() * 20)) {
            const y = slope(x) + 8 + Math.floor(r() * 14)
            rect(c, x, y - 10, 14, 10, '#e6e0d2')
            for (let i = 0; i < 8; i++) rect(c, x - 1 + i, y - 10 - i / 2, 16 - i * 2, 1, '#8a3a2a')
            rect(c, x + 3, y - 7, 2, 3, '#3a3a40')
            rect(c, x + 9, y - 7, 2, 3, '#3a3a40')
            rect(c, x + 1, y, 12, 1, '#5a4030')
          }
          // köy teleferiği: vadinin üstünden gerilmiş iki kalın tel, sepetli vagon
          const cable = (x: number) => base - 104 + (x - 40) * 0.12 + ((x - 320) / 280) ** 2 * -14 + 14
          wire(c, 40, 600, cable, '#1e2622')
          wire(c, 40, 600, (x) => cable(x) + 4, '#3a4640', 1)
          for (const cx of [210, 430]) {
            const y = Math.round(cable(cx)) + 2
            rect(c, cx, y, 1, 4, '#1e2622')
            rect(c, cx - 5, y + 4, 11, 7, '#1e2622')
            rect(c, cx - 4, y + 5, 9, 5, '#d8a838')
            rect(c, cx - 3, y + 6, 7, 2, '#3a3a40')
          }
          rect(c, 36, base - 108, 4, 16, '#1e2622')
          rect(c, 598, base - 46, 4, 20, '#1e2622')
        }),
        near: layer((c) => {
          const r = rng(1314)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // kıyıda çam ve kayın
          for (let x = 4; x < LAYER_W; x += 18 + Math.floor(r() * 16)) {
            const h = 14 + Math.floor(r() * 12)
            rect(c, x + 3, base - 2, 2, 4, '#3a2a20')
            for (let i = 0; i < h; i += 3) rect(c, x + 4 - (h - i) / 4, base - 2 - i, (h - i) / 2, 2, '#24402e')
          }
        }),
      }
    case 'kars':
      return {
        far: layer((c) => {
          // karlı yayla; ufukta Ani katedrali (kızıl tüf)
          hills(c, s.far, B - 100, 16, 2, 1321)
          snowCaps(c, '#f6f9fd', B - 100, 16, 2, 1321)
          const ax = 120
          const ab = B - 98
          rect(c, ax, ab - 26, 44, 26, '#9a7a72')
          rect(c, ax + 14, ab - 38, 16, 12, '#9a7a72')
          for (let i = 0; i < 9; i++) rect(c, ax + 14 + i, ab - 38 - i, 16 - i * 2, 1, '#9a7a72')
          for (const wx of [ax + 6, ax + 20, ax + 34]) rect(c, wx, ab - 20, 3, 8, '#6e5450')
          rect(c, ax + 21, ab - 34, 2, 5, '#6e5450')
        }),
        mid: layer((c) => {
          const base = B - 60
          // Kars Kalesi: kayalık tepe, sur ve burçlar, üstleri karlı
          for (let x = 300; x < 560; x++) rect(c, x, base - 40 + Math.max(0, Math.abs(x - 430) - 60) * 0.5, 1, 100, s.mid)
          rect(c, 360, base - 66, 140, 26, '#5e6a7e')
          for (let x = 360; x < 500; x += 7) rect(c, x, base - 70, 4, 4, '#5e6a7e')
          for (const tx of [360, 420, 486]) {
            rect(c, tx, base - 84, 16, 20, '#5e6a7e')
            for (let x = tx; x < tx + 16; x += 5) rect(c, x, base - 88, 3, 4, '#5e6a7e')
            rect(c, tx, base - 88, 16, 1, '#f6f9fd')
            rect(c, tx + 6, base - 78, 3, 5, '#2e3446')
          }
          rect(c, 360, base - 70, 140, 1, '#f6f9fd')
          // Türk bayrağı
          rect(c, 427, base - 104, 1, 18, '#2e3446')
          rect(c, 428, base - 104, 10, 6, '#c8302a')
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(1322)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, '#e6edf6')
          // Baltık taş binalar: iki katlı bazalt cephe, uzun kemerli pencere, saçakta kar
          for (let x = 0; x < LAYER_W; x += 70 + Math.floor(r() * 30)) {
            const w = 40 + Math.floor(r() * 10)
            rect(c, x, base - 34, w, 34, '#3e4656')
            rect(c, x - 2, base - 36, w + 4, 3, '#4e5668')
            rect(c, x - 2, base - 38, w + 4, 2, '#f6f9fd')
            rect(c, x, base - 18, w, 1, '#4e5668')
            for (let wx = x + 4; wx < x + w - 5; wx += 9)
              for (const wy of [base - 31, base - 15]) {
                rect(c, wx, wy, 4, 9, '#a8b8cc')
                rect(c, wx + 1, wy - 1, 2, 1, '#a8b8cc')
                rect(c, wx, wy + 9, 4, 1, '#f6f9fd')
              }
            // yanında karlı çam
            const px = x + w + 10
            const h = 20 + Math.floor(r() * 8)
            rect(c, px + 3, base - 4, 2, 4, '#3a2a20')
            for (let i = 0; i < h; i += 4) {
              rect(c, px + 4 - (h - i) / 4, base - 4 - i, (h - i) / 2, 3, '#2e4a46')
              rect(c, px + 4 - (h - i) / 4, base - 4 - i, (h - i) / 2, 1, '#f6f9fd')
            }
          }
        }),
      }
    case 'bitlis':
      return {
        far: layer((c) => {
          // Nemrut: geniş, tepesi çökük volkan; kraterde göl ışıltısı
          hills(c, s.far, B - 90, 12, 2, 1331)
          for (let x = 280; x < 600; x++) {
            const k = Math.abs(x - 440) / 160
            const dip = Math.abs(x - 440) < 46 ? Math.cos(((x - 440) / 46) * Math.PI * 0.5) * 8 : 0
            const h = B - 186 + k * k * 96 + dip
            rect(c, x, h, 1, B - h, s.far)
          }
          rect(c, 410, B - 182, 60, 2, '#7ab0b8')
        }),
        mid: layer((c) => {
          const r = rng(1332)
          const base = B - 56
          // dar vadi: iki dik yamaç, yamaçlarda taş evler
          for (let x = 0; x < LAYER_W; x++) {
            const d = Math.abs(((x + 160) % LAYER_W) - 320) / 320
            const h = base - 10 - d * d * 76
            rect(c, x, h, 1, B - h, s.mid)
          }
          for (let i = 0; i < 26; i++) {
            const x = Math.floor(r() * LAYER_W)
            const d = Math.abs(((x + 160) % LAYER_W) - 320) / 320
            const y = base - 4 - d * d * 70 + Math.floor(r() * 8)
            rect(c, x, y - 9, 12, 9, '#b09a84')
            rect(c, x - 1, y - 10, 14, 1, '#8a7462')
            rect(c, x + 3, y - 6, 2, 3, '#3a2e28')
            rect(c, x + 8, y - 6, 2, 3, '#3a2e28')
          }
          // vadinin ortasında kale kayası ve Bitlis Kalesi
          for (let x = 116; x < 204; x++) rect(c, x, base - 48 + Math.max(0, Math.abs(x - 160) - 24) * 2.2, 1, 80, '#5e463e')
          rect(c, 138, base - 70, 44, 22, '#8a7462')
          for (let x = 138; x < 182; x += 6) rect(c, x, base - 74, 3, 4, '#8a7462')
          rect(c, 166, base - 86, 12, 16, '#8a7462')
          rect(c, 170, base - 80, 3, 4, '#3a2e28')
        }),
        near: layer((c) => {
          const r = rng(1333)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Ahlat mezar taşları: ince uzun, sivri ya da yuvarlak tepeli, oyma süslü
          for (let x = 6; x < LAYER_W; x += 22 + Math.floor(r() * 18)) {
            const h = 18 + Math.floor(r() * 16)
            const w = 7 + Math.floor(r() * 3)
            rect(c, x, base - h, w, h, '#7e6050')
            if (r() > 0.5) for (let i = 0; i < 4; i++) rect(c, x + i, base - h - i, w - i * 2, 1, '#7e6050')
            else disc(c, x + w / 2, base - h, w / 2, '#7e6050', true)
            rect(c, x + 2, base - h + 4, w - 4, 1, '#5a4236')
            rect(c, x + 2, base - h + 6, w - 4, 1, '#5a4236')
            // yanında kavak
            if (r() > 0.65) {
              rect(c, x + w + 6, base - 4, 1, 4, '#3a2a20')
              for (let i = 0; i < 22; i++) rect(c, x + w + 5 - Math.round(Math.sin((i / 22) * Math.PI) * 2), base - 4 - i, 3 + Math.round(Math.sin((i / 22) * Math.PI) * 4), 1, '#5a6a3a')
            }
          }
        }),
      }
    case 'agri':
      return {
        far: layer((c) => {
          // Ağrı Dağı: geniş Büyük Ağrı, sağında sivri Küçük Ağrı; ikisinin de tepesi karlı
          const cone = (cx: number, top: number, half: number, snow: number) => {
            for (let x = cx - half; x < cx + half; x++) {
              const k = Math.abs(x - cx) / half
              const h = top + Math.pow(k, 1.4) * (B - 60 - top)
              rect(c, x, h, 1, B - h, '#a8b0c4')
              const sn = Math.max(0, snow * (1 - k * 1.6) + Math.sin(x * 0.9) * 3)
              rect(c, x, h, 1, sn, '#f6f9fe')
            }
          }
          cone(490, B - 150, 96, 18)
          cone(250, B - 196, 190, 46)
          hills(c, s.far, B - 74, 8, 2, 1341)
        }),
        mid: layer((c) => {
          const base = B - 56
          // tepe, üstünde İshak Paşa Sarayı: sur, kubbe, minare, taç kapı
          for (let x = 0; x < LAYER_W; x++) {
            const h = base - 6 - Math.max(0, 24 - Math.max(0, Math.abs(x - 130) - 66) * 0.3)
            rect(c, x, h, 1, B - h, s.mid)
          }
          const sx = 70
          const sb = base - 30
          const stone = '#b8987a'
          rect(c, sx, sb - 24, 120, 24, stone)
          for (let x = sx; x < sx + 120; x += 6) rect(c, x, sb - 28, 3, 4, stone)
          rect(c, sx + 4, sb - 40, 20, 16, stone)
          for (let x = sx + 4; x < sx + 24; x += 5) rect(c, x, sb - 43, 3, 3, stone)
          // taç kapı
          rect(c, sx + 36, sb - 34, 18, 34, stone)
          rect(c, sx + 41, sb - 22, 8, 22, '#5a4434')
          disc(c, sx + 45, sb - 22, 4, '#5a4434', true)
          // kubbe ve minare
          dome(c, sx + 80, sb - 24, 13, stone)
          minaret(c, sx + 104, sb - 24, 40, stone, 4)
          for (let x = sx + 60; x < sx + 120; x += 8) rect(c, x, sb - 16, 3, 5, '#5a4434')
        }),
        near: layer((c) => {
          const r = rng(1342)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, '#e8eef6')
          // karlı bozkır: alçak toprak damlı evler, önlerinde tezek yığınları, çit
          for (let x = 0; x < LAYER_W; x += 60 + Math.floor(r() * 40)) {
            const w = 26 + Math.floor(r() * 10)
            rect(c, x, base - 12, w, 12, '#7a6656')
            rect(c, x - 2, base - 14, w + 4, 3, '#f6f9fe')
            rect(c, x + 5, base - 8, 4, 8, '#3a2e28')
            rect(c, x + w - 9, base - 9, 4, 3, 'rgba(255,200,110,0.75)')
            for (let i = 0; i < 4; i++) rect(c, x + w + 6 + i, base - 8 + i * 2, 10 - i * 2, 2, '#5a4234')
          }
          for (let x = 3; x < LAYER_W; x += 12) rect(c, x, base - 6, 2, 6, '#5a4a3c')
          for (let x = 0; x < LAYER_W; x += 1) rect(c, x, base - 4, 1, 1, '#5a4a3c')
        }),
      }
    case 'trabzon':
      return {
        far: layer((c) => {
          // sisli, sık ormanlı dağlar; zirvede bulut
          hills(c, s.far, B - 130, 46, 3, 61)
          for (let i = 0; i < 24; i++) rect(c, (i * 71) % LAYER_W, B - 150 + ((i * 17) % 40), 40 + (i % 3) * 20, 3, 'rgba(230,240,240,0.35)')
        }),
        mid: layer((c) => {
          const r = rng(611)
          const base = B - 56
          // çay terasları: yamaçta yatay şeritler
          for (let row = 0; row < 5; row++) for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 40 - row * 10 + Math.round(Math.sin((x + row * 30) / 40) * 3), 4, 3, '#3e5e48')
          // Sümela: dik kayalığa oyulmuş manastır, pencere sıraları
          rect(c, 420, base - 120, 70, 120, '#3e4e4a')
          rect(c, 430, base - 92, 50, 34, '#c8b898')
          for (let i = 0; i < 6; i++) rect(c, 434 + i * 8, base - 86, 3, 5, '#3a2a24')
          for (let i = 0; i < 6; i++) rect(c, 434 + i * 8, base - 74, 3, 5, '#3a2a24')
          rect(c, 428, base - 96, 54, 4, '#8a6a4a')
          // Karadeniz evleri: beyaz duvar, kırmızı kiremit, ahşap balkon
          for (let x = 0; x < LAYER_W; x += 26 + Math.floor(r() * 16)) {
            if (x > 400 && x < 500) continue
            const h = 14 + Math.floor(r() * 12)
            rect(c, x, base - h, 18, h, '#d8d4c8')
            for (let i = 0; i < 9; i++) rect(c, x - 1 + i, base - h - i / 2, 20 - i * 2, 1, '#a8402a')
            rect(c, x + 2, base - h + 6, 14, 1, '#6a4a32')
            rect(c, x + 4, base - h + 3, 3, 3, '#3a3a40')
            rect(c, x + 11, base - h + 3, 3, 3, '#3a3a40')
          }
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(612)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // çay çalıları: yuvarlak, sıra sıra
          for (let x = 0; x < LAYER_W; x += 9) disc(c, x + 4, base - 3 - Math.floor(r() * 2), 5, '#2e5236')
          for (let x = 0; x < LAYER_W; x += 9) rect(c, x + 2, base - 7, 2, 1, '#5a8a4a')
        }),
      }
    case 'canakkale':
      return {
        far: layer((c) => {
          // Boğaz'ın karşı yakası: Gelibolu sırtları, tepede Şehitler Abidesi
          hills(c, s.far, B - 78, 10, 2, 171)
          const ax = 430
          for (const k of [0, 9, 18, 27]) rect(c, ax + k, B - 128, 4, 40, s.far)
          rect(c, ax - 3, B - 132, 37, 5, s.far)
        }),
        mid: layer((c) => {
          const r = rng(172)
          const base = B - 58
          for (let x = 0; x < LAYER_W; x += 11 + Math.floor(r() * 9)) house(c, x, base, 10 + Math.floor(r() * 8), 10 + Math.floor(r() * 10), s.mid, null, r)
          // Saat Kulesi: beş katlı, saatli
          const gx = 150
          rect(c, gx - 6, base - 46, 12, 46, s.mid)
          rect(c, gx - 4, base - 58, 8, 12, s.mid)
          for (let i = 0; i < 5; i++) rect(c, gx - 4 + i, base - 62 - i, 8 - i * 2, 1, s.mid)
          disc(c, gx, base - 38, 3, s.near)
          // Truva atı: iskelede duran tahta at
          const hx = 330
          rect(c, hx, base - 30, 30, 16, s.mid)
          rect(c, hx + 2, base - 14, 4, 14, s.mid)
          rect(c, hx + 24, base - 14, 4, 14, s.mid)
          rect(c, hx + 24, base - 46, 8, 18, s.mid)
          rect(c, hx + 28, base - 50, 12, 8, s.mid)
          for (let i = 0; i < 5; i++) rect(c, hx + 22, base - 46 + i * 3, 3, 2, s.near)
          rect(c, hx - 4, base - 28, 5, 2, s.mid)
          // Çimenlik Kalesi: alçak, mazgallı
          rect(c, 480, base - 20, 90, 20, s.mid)
          for (let x = 480; x < 570; x += 8) rect(c, x, base - 24, 5, 4, s.mid)
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // kordon korkuluğu, feribot iskelesi babaları
          for (let x = 0; x < LAYER_W; x += 5) rect(c, x, base - 5, 1, 5, s.near)
          rect(c, 0, base - 6, LAYER_W, 1, s.near)
          for (let x = 30; x < LAYER_W; x += 90) {
            rect(c, x, base - 10, 5, 10, s.near)
            rect(c, x - 1, base - 11, 7, 2, s.near)
          }
        }),
      }
    case 'sinop':
      return {
        far: layer((c) => {
          // Boztepe yarımadası denize uzanır; ucunda İnceburun feneri
          hills(c, s.far, B - 84, 16, 2, 571)
          rect(c, 520, B - 126, 5, 34, s.far)
          rect(c, 518, B - 130, 9, 5, s.far)
          for (let i = 0; i < 18; i++) rect(c, (i * 83) % LAYER_W, B - 140 + ((i * 19) % 36), 36 + (i % 3) * 18, 3, 'rgba(228,238,240,0.3)')
        }),
        mid: layer((c) => {
          const r = rng(572)
          const base = B - 56
          // kırmızı kiremitli evler
          for (let x = 0; x < LAYER_W; x += 22 + Math.floor(r() * 14)) {
            const h = 12 + Math.floor(r() * 10)
            rect(c, x, base - h, 16, h, '#c8ccc4')
            for (let i = 0; i < 8; i++) rect(c, x - 1 + i, base - h - i / 2, 18 - i * 2, 1, '#a8442e')
            rect(c, x + 3, base - h + 4, 3, 3, '#34404a')
            rect(c, x + 10, base - h + 4, 3, 3, '#34404a')
          }
          // Sinop Kalesi: denize inen sur, kare burçlar
          rect(c, 180, base - 26, 220, 26, s.mid)
          for (let x = 180; x < 400; x += 7) rect(c, x, base - 30, 4, 4, s.mid)
          for (const tx of [180, 250, 330, 392]) {
            rect(c, tx - 4, base - 42, 16, 42, s.mid)
            for (let k = 0; k < 3; k++) rect(c, tx - 4 + k * 6, base - 46, 4, 4, s.mid)
          }
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(573)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // balıkçı tekneleri: direk ve gövde
          for (let x = 40; x < LAYER_W; x += 110 + Math.floor(r() * 30)) {
            rect(c, x, base - 6, 26, 5, s.near)
            rect(c, x + 3, base - 1, 20, 2, s.near)
            rect(c, x + 12, base - 24, 1, 18, s.near)
            rect(c, x + 13, base - 22, 7, 1, s.near)
            rect(c, x + 4, base - 9, 8, 3, s.near)
          }
        }),
      }
    case 'diyarbakir':
      return {
        far: layer((c) => {
          // Karacadağ: alçak, yayvan volkan
          hills(c, s.far, B - 70, 9, 1, 211)
          for (let i = 0; i < 90; i++) rect(c, 240 + i, B - 70 - 30 + Math.round(Math.abs(i - 45) * 0.6), 1, 34, s.far)
        }),
        mid: layer((c) => {
          const r = rng(212)
          const base = B - 56
          // bazalt surlar: yuvarlak burçlar, mazgallar
          rect(c, 0, base - 30, LAYER_W, 30, s.mid)
          for (let x = 0; x < LAYER_W; x += 7) rect(c, x, base - 34, 4, 4, s.mid)
          for (let x = 30; x < LAYER_W; x += 96) {
            rect(c, x - 9, base - 46, 22, 46, s.mid)
            disc(c, x + 2, base - 46, 11, s.mid, true)
            for (let k = 0; k < 3; k++) rect(c, x - 7 + k * 7, base - 60, 4, 4, s.mid)
            rect(c, x, base - 32, 3, 7, s.near)
          }
          // Ulu Cami'nin kare minaresi
          rect(c, 250, base - 84, 12, 40, s.mid)
          rect(c, 248, base - 88, 16, 4, s.mid)
          for (let i = 0; i < 6; i++) rect(c, 252 + i, base - 94 - i, 8 - i * 2 + 4, 1, s.mid)
          // Dört Ayaklı Minare
          rect(c, 440, base - 76, 10, 34, s.mid)
          for (const k of [0, 3, 6, 9]) rect(c, 440 + k, base - 44, 1, 8, s.mid)
          rect(c, 439, base - 80, 12, 4, s.mid)
          void r
        }),
        near: layer((c) => {
          const r = rng(213)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Hevsel Bahçeleri: kavaklar ve bostan
          for (let x = 0; x < LAYER_W; x += 14 + Math.floor(r() * 10)) {
            const h = 16 + Math.floor(r() * 14)
            rect(c, x + 2, base - h, 2, h, s.near)
            for (let i = 0; i < h - 4; i++) rect(c, x + 1 - (i % 3 === 0 ? 1 : 0), base - h + i, 4 + (i % 3 === 0 ? 2 : 0), 1, '#3a4a34')
          }
        }),
      }
    case 'edirne':
      return {
        far: layer((c) => {
          // Trakya ovası: alçak tepeler, ayçiçeği tarlaları
          hills(c, s.far, B - 66, 8, 2, 221)
          for (let i = 0; i < 60; i++) rect(c, (i * 37) % LAYER_W, B - 58 + ((i * 11) % 14), 2, 2, '#e8c84a')
        }),
        mid: layer((c) => {
          const r = rng(222)
          const base = B - 56
          for (let x = 0; x < LAYER_W; x += 12 + Math.floor(r() * 9)) house(c, x, base, 10 + Math.floor(r() * 8), 9 + Math.floor(r() * 9), s.mid, null, r)
          // Selimiye: koca kubbe, dört ince minare
          const sx = 300
          rect(c, sx - 34, base - 30, 68, 30, s.mid)
          dome(c, sx, base - 30, 26, s.mid)
          for (const k of [-22, 22]) dome(c, sx + k, base - 30, 9, s.mid, false)
          for (const k of [-44, -34, 34, 44]) minaret(c, sx + k, base, 92, s.mid, 3)
          // Meriç Köprüsü kemerleri
          rect(c, 470, base - 12, 150, 5, s.mid)
          for (let x = 474; x < 616; x += 24) {
            rect(c, x, base - 8, 6, 8, s.mid)
            disc(c, x + 15, base - 7, 8, s.near, true)
          }
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(223)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // ayçiçekleri
          for (let x = 4; x < LAYER_W; x += 11 + Math.floor(r() * 6)) {
            const h = 8 + Math.floor(r() * 8)
            rect(c, x, base - h, 1, h, '#2e4a34')
            disc(c, x, base - h, 2, '#e8c84a')
            rect(c, x, base - h, 1, 1, '#6a4a2a')
          }
        }),
      }
    case 'eskisehir':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 92, 16, 2, 901)
          // Sazova Masal Şatosu: sivri külahlı kuleler
          const sx = 440
          rect(c, sx - 30, B - 120, 60, 120, s.far)
          for (let x = sx - 30; x < sx + 30; x += 6) rect(c, x, B - 124, 3, 4, s.far)
          for (const [dx, w, h] of [[-34, 10, 52], [-12, 8, 62], [6, 12, 76], [28, 10, 54]] as const) {
            rect(c, sx + dx, B - 90 - h, w, h + 90, s.far)
            for (let i = 0; i < w * 1.6; i++) rect(c, sx + dx - 1 + i * 0.36, B - 90 - h - i, w + 2 - i * 0.72, 1, '#8aa6b6')
            rect(c, sx + dx + w / 2 - 1, B - 90 - h + 8, 2, 4, '#6a8aa0')
          }
        }),
        mid: layer((c) => {
          const r = rng(902)
          const base = B - 62
          // Odunpazarı: renkli, cumbalı, kiremit çatılı evler
          const colors = ['#e8a8a0', '#f0d48a', '#a8cce0', '#b8d8a0', '#e8b890', '#d8b8e0']
          for (let x = 0; x < LAYER_W; x += 22 + Math.floor(r() * 8)) {
            if (x > 300 && x < 380) continue
            const h = 18 + Math.floor(r() * 8)
            const col = colors[Math.floor(r() * colors.length)]
            rect(c, x + 2, base - h, 14, h, col)
            rect(c, x, base - h + 3, 18, 8, col)
            rect(c, x, base - h + 11, 18, 1, '#6a4a34')
            for (let i = 0; i < 10; i++) rect(c, x - 1 + i, base - h - i / 2, 20 - i * 2, 1, '#b0503a')
            rect(c, x + 3, base - h + 5, 3, 4, '#3a3440')
            rect(c, x + 12, base - h + 5, 3, 4, '#3a3440')
            rect(c, x + 7, base - 6, 4, 6, '#5a3a2a')
          }
          // Porsuk Çayı, kemerli yaya köprüsü ve gondol
          rect(c, 0, base, LAYER_W, 16, s.water[1])
          for (let x = 0; x < LAYER_W; x += 19) rect(c, x + ((x * 5) % 9), base + 5 + ((x * 3) % 8), 7, 1, s.water[2])
          const bx = 340
          for (let x = bx - 36; x < bx + 36; x++) {
            const d = (x - bx) / 36
            const top = base - 12 + Math.round(d * d * 8)
            rect(c, x, top, 1, 3, '#d8d0c0')
            if ((x - bx) % 6 === 0) rect(c, x, top - 5, 1, 5, '#d8d0c0')
          }
          rect(c, bx - 36, base - 10, 72, 1, '#d8d0c0')
          const gx = 200
          rect(c, gx - 12, base + 4, 24, 3, '#3a2a30')
          rect(c, gx - 14, base + 2, 3, 3, '#3a2a30')
          rect(c, gx + 11, base + 1, 3, 4, '#3a2a30')
          rect(c, gx - 4, base + 1, 8, 3, '#c83a34')
          rect(c, gx + 6, base - 10, 2, 12, '#3a2a30')
          disc(c, gx + 7, base - 12, 2, '#3a2a30')
          rect(c, gx + 5, base - 15, 5, 1, '#e8d8a0')
          rect(c, gx + 9, base - 8, 1, 14, '#6a4a34')
          rect(c, 0, base + 16, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(903)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // kıyı korkuluğu ve sarkık dallı söğütler
          for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 5, 1, 5, s.near)
          rect(c, 0, base - 6, LAYER_W, 1, s.near)
          for (let x = 14; x < LAYER_W; x += 44 + Math.floor(r() * 24)) {
            rect(c, x + 4, base - 16, 3, 16, '#3a3a34')
            disc(c, x + 5, base - 22, 9, '#4e7a4a')
            for (let k = -8; k <= 8; k += 2) rect(c, x + 5 + k, base - 20, 1, 8 + Math.abs(k % 4) * 2 - Math.abs(k) * 0.4, '#5e8a54')
          }
        }),
      }
    case 'bursa':
      return {
        far: layer((c) => {
          // Uludağ: karlı zirve, yamaçta teleferik hattı
          hills(c, s.far, B - 96, 26, 1, 161)
          for (let i = 0; i < 180; i++) {
            const y = B - 156 + Math.round(Math.abs(i - 90) * 0.8)
            rect(c, 215 + i, y, 1, B - y, s.far)
            if (y < B - 128) rect(c, 215 + i, y, 1, Math.min(12, B - 126 - y + ((i * 7) % 5)), '#f4f8fa')
          }
          wire(c, 120, 300, (x) => B - 70 - (x - 120) * 0.4, '#3a5046', 1)
          rect(c, 200, B - 100, 6, 5, '#d6403a')
        }),
        mid: layer((c) => {
          const r = rng(162)
          const base = B - 56
          // cumbalı Cumalıkızık evleri
          for (let x = 0; x < LAYER_W; x += 20 + Math.floor(r() * 12)) {
            const h = 14 + Math.floor(r() * 10)
            const col = ['#d8c8a0', '#c8a8b0', '#a8b8c8', '#e0d0a8'][Math.floor(r() * 4)]
            rect(c, x, base - h, 15, h, col)
            rect(c, x - 2, base - h + 4, 19, 6, col)
            for (let i = 0; i < 9; i++) rect(c, x - 2 + i, base - h - i / 2, 19 - i * 2, 1, '#8a4a34')
            rect(c, x + 2, base - h + 5, 3, 4, '#3a3440')
            rect(c, x + 10, base - h + 5, 3, 4, '#3a3440')
          }
          // Ulu Cami: çok kubbeli, iki minare
          rect(c, 250, base - 24, 80, 24, s.mid)
          for (let k = 0; k < 5; k++) dome(c, 258 + k * 16, base - 24, 7, s.mid, false)
          minaret(c, 244, base, 62, s.mid, 3)
          minaret(c, 334, base, 62, s.mid, 3)
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(163)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // kestane ağaçları
          for (let x = 10; x < LAYER_W; x += 34 + Math.floor(r() * 16)) {
            rect(c, x + 5, base - 16, 3, 16, '#3a2a20')
            disc(c, x + 6, base - 20, 9, '#2e5e3a')
            disc(c, x + 2, base - 16, 6, '#3a7046')
          }
        }),
      }
    case 'antalya':
      return {
        far: layer((c) => {
          // Beydağları: denizin ardında sivri, mavi dağlar
          hills(c, s.far, B - 104, 30, 3, 71)
          rect(c, 0, B - 60, LAYER_W, 60, '#3a8ac8')
          for (let i = 0; i < 40; i++) rect(c, (i * 61) % LAYER_W, B - 56 + ((i * 7) % 30), 8 + (i % 3) * 4, 1, 'rgba(255,255,255,0.4)')
        }),
        mid: layer((c) => {
          const r = rng(72)
          const base = B - 56
          // falezler ve Kaleiçi: kırmızı kiremitli taş evler
          for (let x = 0; x < LAYER_W; x += 16 + Math.floor(r() * 10)) {
            const h = 12 + Math.floor(r() * 10)
            rect(c, x, base - h, 13, h, '#e8dcc4')
            for (let i = 0; i < 7; i++) rect(c, x - 1 + i, base - h - i / 2, 15 - i * 2, 1, '#b85a3a')
            rect(c, x + 4, base - h + 4, 4, 4, '#4a6a8a')
          }
          // Yivli Minare
          rect(c, 210, base - 70, 8, 70, '#b86a4a')
          for (let k = 0; k < 4; k++) rect(c, 210 + k * 2, base - 70, 1, 60, '#8a4a34')
          rect(c, 208, base - 74, 12, 4, '#8a4a34')
          rect(c, 212, base - 84, 4, 10, '#b86a4a')
          // Hadrian Kapısı: üç kemer
          rect(c, 400, base - 34, 66, 34, '#d8c8a8')
          for (const k of [6, 26, 46]) {
            rect(c, 400 + k, base - 20, 14, 20, s.near)
            disc(c, 407 + k, base - 20, 7, s.near, true)
          }
          rect(c, 398, base - 38, 70, 4, '#b8a888')
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 24; x < LAYER_W; x += 76) palm(c, x, base, s.near)
        }),
      }
    case 'sanliurfa':
      return {
        far: layer((c) => {
          // Harran ovası: düz ufuk, kümbet evler
          hills(c, s.far, B - 60, 6, 1, 631)
          for (let x = 60; x < 260; x += 16) {
            disc(c, x + 6, B - 62, 7, s.far, true)
            rect(c, x, B - 62, 13, 8, s.far)
            rect(c, x + 6, B - 72, 1, 3, s.far)
          }
        }),
        mid: layer((c) => {
          const r = rng(632)
          const base = B - 56
          for (let x = 0; x < LAYER_W; x += 12 + Math.floor(r() * 8)) house(c, x, base, 11 + Math.floor(r() * 8), 9 + Math.floor(r() * 10), s.mid, null, r, 'flat')
          // Balıklıgöl: revaklı cami, kubbe ve minare
          rect(c, 180, base - 18, 90, 18, s.mid)
          for (let x = 184; x < 266; x += 12) {
            rect(c, x, base - 12, 8, 12, s.near)
            disc(c, x + 4, base - 12, 4, s.near, true)
          }
          dome(c, 225, base - 18, 14, s.mid)
          minaret(c, 276, base, 56, s.mid, 3)
          // Urfa Kalesi'nin iki sütunu
          rect(c, 430, base - 30, 80, 30, s.mid)
          rect(c, 452, base - 62, 5, 32, s.mid)
          rect(c, 472, base - 62, 5, 32, s.mid)
          rect(c, 450, base - 65, 9, 3, s.mid)
          rect(c, 470, base - 65, 9, 3, s.mid)
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Göbeklitepe'nin T biçimli dikilitaşları
          for (let x = 30; x < LAYER_W; x += 84) {
            rect(c, x + 3, base - 22, 6, 22, s.near)
            rect(c, x, base - 26, 12, 5, s.near)
          }
        }),
      }
    case 'van':
      return {
        far: layer((c) => {
          // Süphan Dağı: karlı koni, önünde göl
          hills(c, s.far, B - 92, 18, 2, 651)
          for (let i = 0; i < 110; i++) rect(c, 360 + i, B - 160 + Math.round(Math.abs(i - 55) * 1.1), 1, 60, s.far)
          for (let i = 0; i < 50; i++) rect(c, 390 + i, B - 160 + Math.round(Math.abs(i - 25) * 1.1), 1, 8, '#f8fbff')
          rect(c, 0, B - 62, LAYER_W, 62, '#3a8ad0')
          for (let i = 0; i < 44; i++) rect(c, (i * 59) % LAYER_W, B - 58 + ((i * 7) % 32), 10 + (i % 3) * 5, 1, 'rgba(255,255,255,0.45)')
        }),
        mid: layer((c) => {
          const base = B - 56
          // Van Kalesi: uzun kayalığın üstünde surlar
          for (let x = 60; x < 330; x++) rect(c, x, base - 30 - Math.round(Math.sin(((x - 60) / 270) * Math.PI) * 26), 1, 60, s.mid)
          for (let x = 110; x < 290; x += 9) rect(c, x, base - 58 - Math.round(Math.sin(((x - 60) / 270) * Math.PI) * 4), 6, 8, s.mid)
          rect(c, 190, base - 76, 12, 18, s.mid)
          // Akdamar Adası ve kilisesi
          for (let x = 440; x < 560; x++) rect(c, x, base - 8 - Math.round(Math.sin(((x - 440) / 120) * Math.PI) * 14), 1, 30, s.mid)
          rect(c, 492, base - 36, 18, 14, '#d8b48a')
          for (let i = 0; i < 9; i++) rect(c, 496 + i / 2, base - 44 - i, 10 - i, 1, '#b8845a')
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // sazlıklar
          for (let x = 2; x < LAYER_W; x += 7) rect(c, x, base - 6 - ((x * 7) % 8), 1, 6 + ((x * 7) % 8), '#3a5a6a')
        }),
      }
    case 'erzurum':
      return {
        far: layer((c) => {
          // Palandöken: karlı sırtlar, kayak pistleri
          hills(c, '#e8eef6', B - 104, 26, 2, 251)
          hills(c, s.far, B - 74, 14, 3, 252)
          for (let i = 0; i < 60; i++) rect(c, 200 + i * 2, B - 150 + i, 2, 1, 'rgba(120,140,170,0.5)')
        }),
        mid: layer((c) => {
          const r = rng(253)
          const base = B - 56
          for (let x = 0; x < LAYER_W; x += 13 + Math.floor(r() * 9)) {
            const h = 10 + Math.floor(r() * 10)
            house(c, x, base, 11 + Math.floor(r() * 7), h, s.mid, null, r, 'flat')
            rect(c, x, base - h - 2, 12, 2, '#f4f9ff')
          }
          // Çifte Minareli Medrese: taç kapı, iki yivli minare
          rect(c, 260, base - 40, 70, 40, s.mid)
          rect(c, 284, base - 26, 22, 26, s.near)
          disc(c, 295, base - 26, 11, s.near, true)
          for (const k of [270, 316]) {
            rect(c, k, base - 92, 6, 52, '#8a5a4a')
            rect(c, k - 1, base - 96, 8, 4, '#3aa0b0')
            for (let i = 0; i < 6; i++) rect(c, k + i / 2, base - 102 - i, 6 - i, 1, s.mid)
          }
          rect(c, 258, base - 43, 74, 3, '#f4f9ff')
          // Üç Kümbetler
          for (const k of [470, 500, 530]) {
            rect(c, k, base - 22, 16, 22, s.mid)
            for (let i = 0; i < 12; i++) rect(c, k + i / 2 + 1, base - 22 - i, 14 - i, 1, s.mid)
          }
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(254)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, '#e8eef6')
          for (let x = 8; x < LAYER_W; x += 26 + Math.floor(r() * 14)) {
            const h = 16 + Math.floor(r() * 10)
            rect(c, x + 3, base - 4, 2, 4, '#3a2a20')
            for (let i = 0; i < h; i += 4) rect(c, x + 4 - (h - i) / 4, base - 4 - i, (h - i) / 2, 3, '#2e4a46')
            rect(c, x + 2, base - h - 2, 4, 2, '#f8fbff')
          }
        }),
      }
    case 'konya':
      return {
        far: layer((c) => {
          // bozkır: alçak, geniş tepeler; ufukta Takkeli Dağ
          hills(c, s.far, B - 66, 8, 1, 42)
          for (let i = 0; i < 40; i++) rect(c, 300 + i, B - 66 - 26 + Math.abs(i - 20), 1, 30, s.far)
        }),
        mid: layer((c) => {
          const r = rng(421)
          const base = B - 54
          for (let x = 0; x < LAYER_W; x += 10 + Math.floor(r() * 10)) house(c, x, base, 10 + Math.floor(r() * 10), 8 + Math.floor(r() * 10), s.mid, null, r, 'flat')
          // Mevlâna Türbesi: dilimli turkuaz külah
          const mx = 200
          rect(c, mx - 30, base - 18, 60, 18, s.mid)
          dome(c, mx - 18, base - 18, 8, s.mid, false)
          dome(c, mx + 18, base - 18, 8, s.mid, false)
          rect(c, mx - 7, base - 46, 14, 28, '#2f9a94')
          for (let i = 0; i < 14; i++) rect(c, mx - 7 + i / 2, base - 46 - i, 14 - i, 1, '#2f9a94')
          for (let k = 0; k < 4; k++) rect(c, mx - 6 + k * 4, base - 46, 1, 28, '#24807a')
          rect(c, mx - 1, base - 66, 2, 6, '#f2c14e')
          minaret(c, mx + 40, base, 50, s.mid)
          // Alaeddin Tepesi ve camisi
          for (let x = 380; x < 520; x++) rect(c, x, base - 10 - Math.round(Math.sin(((x - 380) / 140) * Math.PI) * 14), 1, 30, s.mid)
          rect(c, 420, base - 38, 50, 14, s.mid)
          dome(c, 445, base - 38, 7, s.mid)
          minaret(c, 476, base - 14, 34, s.mid)
        }),
        near: layer((c) => {
          const r = rng(422)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // buğday tarlası ve leylek yuvalı direkler
          for (let x = 0; x < LAYER_W; x += 2) rect(c, x, base - 3 - Math.floor(r() * 4), 1, 4, s.near)
          for (let x = 60; x < LAYER_W; x += 150 + Math.floor(r() * 50)) {
            rect(c, x, base - 46, 2, 46, s.near)
            rect(c, x - 5, base - 50, 12, 4, s.near)
            rect(c, x - 2, base - 56, 4, 6, s.near)
          }
        }),
      }
    case 'nevsehir':
      return {
        far: layer((c) => {
          // Erciyes ufukta, karlı
          hills(c, s.far, B - 80, 12, 2, 50)
          for (let i = 0; i < 70; i++) rect(c, 420 + i, B - 160 + Math.abs(i - 35) * 2, 1, 120, s.far)
          for (let i = 0; i < 20; i++) rect(c, 445 + i, B - 160 + Math.abs(i - 10) * 2, 1, 6, '#f6f2ec')
        }),
        mid: layer((c) => {
          const r = rng(501)
          const base = B - 50
          // peri bacaları: gövde + şapka taşı
          for (let x = 0; x < LAYER_W; x += 22 + Math.floor(r() * 26)) {
            const h = 30 + Math.floor(r() * 50)
            const w = 8 + Math.floor(r() * 6)
            for (let i = 0; i < h; i++) rect(c, x + Math.round((i / h) * 2), base - i, w - Math.round((i / h) * 4), 1, s.mid)
            rect(c, x - 2, base - h - 4, w + 2, 5, '#8a5a50')
            if (r() > 0.5) rect(c, x + 3, base - h / 2, 2, 3, '#4a2e2a')
          }
          // Uçhisar Kalesi
          for (let x = 560; x < 630; x++) rect(c, x, base - 70 + Math.abs(x - 595) * 1.2, 1, 90, s.mid)
          for (let i = 0; i < 6; i++) rect(c, 575 + i * 7, base - 50 + (i % 2) * 8, 3, 4, '#4a2e2a')
          rect(c, 0, base, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(502)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 20; x < LAYER_W; x += 60 + Math.floor(r() * 40)) {
            // asma kütükleri ve kaya evlerin kapı-pencereleri
            rect(c, x, base - 8, 2, 8, s.near)
            rect(c, x - 3, base - 10, 8, 3, '#5a7a3a')
          }
        }),
      }
    case 'gaziantep':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 72, 10, 2, 27)
          // fıstık bahçeleri: yuvarlak ağaç sıraları
          for (let x = 0; x < LAYER_W; x += 16) disc(c, x + 6, B - 74 + ((x * 7) % 9), 6, '#8a7a5a')
        }),
        mid: layer((c) => {
          const r = rng(271)
          const base = B - 56
          for (let x = 0; x < LAYER_W; x += 10 + Math.floor(r() * 8)) house(c, x, base, 10 + Math.floor(r() * 8), 10 + Math.floor(r() * 16), s.mid, null, r, 'flat')
          // Gaziantep Kalesi: höyük üstünde yuvarlak burçlar
          for (let x = 60; x < 300; x++) rect(c, x, base - 14 - Math.round(Math.sin(((x - 60) / 240) * Math.PI) * 18), 1, 40, s.mid)
          rect(c, 100, base - 58, 160, 26, s.mid)
          for (const bx of [100, 150, 200, 250]) {
            rect(c, bx - 6, base - 70, 16, 40, s.mid)
            for (let k = 0; k < 16; k += 4) rect(c, bx - 6 + k, base - 74, 2, 4, s.mid)
          }
          // çarşı kubbeleri ve minare
          for (const cx of [380, 420, 460]) dome(c, cx, base - 16, 10, s.mid, false)
          rect(c, 360, base - 16, 120, 16, s.mid)
          minaret(c, 520, base, 54, s.mid)
        }),
        near: layer((c) => {
          const r = rng(272)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // bakırcı tezgâhları: asılı kazanlar
          for (let x = 30; x < LAYER_W; x += 80 + Math.floor(r() * 30)) {
            rect(c, x, base - 30, 40, 2, s.near)
            for (let k = 0; k < 4; k++) disc(c, x + 5 + k * 10, base - 22, 4, '#6a4a3a')
            rect(c, x, base - 30, 2, 30, s.near)
            rect(c, x + 38, base - 30, 2, 30, s.near)
          }
        }),
      }
    case 'istanbul':
      return {
        far: layer((c) => {
          // Anadolu yakası tepeleri + köprü
          hills(c, s.far, B - 70, 10, 2, 11)
          const by = B - 92
          rect(c, 120, by, 260, 2, s.far)
          for (const tx of [170, 330]) {
            rect(c, tx, by - 30, 3, 50, s.far)
            for (let i = 0; i < 80; i += 4) {
              const k = i / 80
              rect(c, tx - 80 + i, by - 30 + Math.round(k * k * 30), 1, 1, s.far)
              rect(c, tx + 3 + i, by - Math.round((1 - k) * (1 - k) * 30), 1, 1, s.far)
            }
          }
        }),
        mid: layer((c) => {
          const r = rng(34)
          const base = B - 60
          // tarihi yarımada silueti
          for (let x = 0; x < LAYER_W; x += 6 + Math.floor(r() * 8)) house(c, x, base, 8 + Math.floor(r() * 8), 10 + Math.floor(r() * 14), s.mid, null, r)
          // Süleymaniye: tepede tek büyük kubbe, dört minare (ikisi uzun)
          {
            const cx = 90
            rect(c, cx - 26, base - 22, 52, 22, s.mid)
            dome(c, cx, base - 22, 16, s.mid)
            dome(c, cx - 20, base - 22, 7, s.mid, false)
            dome(c, cx + 20, base - 22, 7, s.mid, false)
            minaret(c, cx - 34, base, 62, s.mid)
            minaret(c, cx + 32, base, 62, s.mid)
            minaret(c, cx - 28, base, 48, s.mid)
            minaret(c, cx + 26, base, 48, s.mid)
          }
          // Sultanahmet: basamak basamak inen kubbeler, altı minare (yalnız onda altı)
          {
            const cx = 330
            rect(c, cx - 30, base - 18, 60, 18, s.mid)
            dome(c, cx, base - 30, 15, s.mid)
            rect(c, cx - 15, base - 30, 30, 12, s.mid)
            for (const dx of [-17, 17]) dome(c, cx + dx, base - 22, 9, s.mid, false)
            for (const dx of [-27, 27]) dome(c, cx + dx, base - 18, 6, s.mid, false)
            for (const dx of [-44, -36, 34, 42]) minaret(c, cx + dx, base, dx === -44 || dx === 42 ? 50 : 64, s.mid)
            minaret(c, cx - 62, base, 44, s.mid)
            minaret(c, cx + 60, base, 44, s.mid)
          }
          // Ayasofya: basık geniş kubbe, iri payandalar, dört farklı minare
          {
            const cx = 520
            rect(c, cx - 30, base - 20, 60, 20, s.mid)
            rect(c, cx - 22, base - 30, 44, 10, s.mid)
            disc(c, cx, base - 30, 18, s.mid, true)
            rect(c, cx - 24, base - 34, 6, 14, s.mid)
            rect(c, cx + 18, base - 34, 6, 14, s.mid)
            for (const dx of [-30, 26]) dome(c, cx + dx + 2, base - 20, 8, s.mid, false)
            minaret(c, cx - 40, base, 52, s.mid, 4)
            minaret(c, cx + 37, base, 56, s.mid)
            minaret(c, cx - 48, base, 44, s.mid)
            minaret(c, cx + 45, base, 46, s.mid)
          }
          // Galata Kulesi
          const gx = 220
          rect(c, gx, base - 70, 14, 70, s.mid)
          rect(c, gx - 2, base - 74, 18, 4, s.mid)
          for (let i = 0; i < 14; i++) rect(c, gx + i / 2, base - 74 - i, 14 - i, 1, s.mid)
          rect(c, gx + 6, base - 92, 2, 5, s.mid)
          // Kız Kulesi
          rect(c, 430, base + 18, 26, 6, s.mid)
          rect(c, 438, base + 2, 10, 16, s.mid)
          dome(c, 443, base + 2, 5, s.mid)
        }),
        near: layer((c) => {
          const r = rng(341)
          const base = B - 30
          // Balat'ın renkli evleri: koyu ön sırada her ev kendi soluk boyasıyla, üst katta cumba çıkıntısı
          const paint = ['#4a2f4c', '#3a3658', '#523640', '#2f3a52', '#4c3a34', '#38404c']
          for (let x = 0; x < LAYER_W; x += 14 + Math.floor(r() * 10)) {
            const w = 14 + Math.floor(r() * 10)
            const h = 16 + Math.floor(r() * 26)
            const col = paint[Math.floor(r() * paint.length)]
            house(c, x, base, w, h, col, 'rgba(255,200,120,0.55)', r)
            if (h > 24) {
              rect(c, x - 1, base - h + 6, w + 2, 6, col)
              rect(c, x - 1, base - h + 12, w + 2, 1, 'rgba(10,6,16,0.35)')
            }
          }
          rect(c, 0, base, LAYER_W, 40, s.near)
        }),
      }
    case 'kocaeli':
      return {
        far: layer((c) => {
          // Kartepe: karlı dağlar, önünde körfez
          hills(c, s.far, B - 110, 30, 2, 41)
          snowCaps(c, '#f4f8ff', B - 110, 30, 2, 41)
          rect(c, 0, B - 78, LAYER_W, 78, '#3e6a98')
          for (let i = 0; i < 30; i++) rect(c, (i * 47) % LAYER_W, B - 74 + ((i * 13) % 30), 10 + (i % 3) * 6, 1, 'rgba(255,220,180,0.35)')
        }),
        mid: layer((c) => {
          const base = B - 62
          const r = rng(411)
          for (let x = 0; x < LAYER_W; x += 12 + Math.floor(r() * 8)) house(c, x, base, 10 + Math.floor(r() * 8), 10 + Math.floor(r() * 10), s.mid, null, r, 'flat')
          // SEKA: testere dişi çatılı fabrika ve bacalar
          rect(c, 120, base - 30, 120, 30, s.mid)
          for (let i = 0; i < 6; i++) for (let k = 0; k < 10; k++) rect(c, 120 + i * 20 + k, base - 30 - k, 1, k, s.mid)
          for (const bx of [140, 190, 230]) rect(c, bx, base - 78, 8, 50, s.mid)
          for (const bx of [140, 190, 230]) rect(c, bx - 1, base - 80, 10, 3, s.mid)
          // İzmit Saat Kulesi
          const tx = 420
          rect(c, tx - 6, base - 46, 12, 46, s.mid)
          rect(c, tx - 8, base - 52, 16, 6, s.mid)
          disc(c, tx, base - 38, 3, s.near)
          for (let i = 0; i < 8; i++) rect(c, tx - 7 + i, base - 52 - i, 14 - i * 2, 1, s.mid)
          // liman vinci
          rect(c, 540, base - 70, 4, 70, s.mid)
          rect(c, 520, base - 72, 60, 3, s.mid)
          rect(c, 576, base - 70, 1, 22, s.mid)
        }),
        near: layer((c) => {
          const r = rng(412)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 0; x < LAYER_W; x += 4) rect(c, x, base - 6, 1, 6, s.near)
          rect(c, 0, base - 7, LAYER_W, 1, s.near)
          for (let x = 30; x < LAYER_W; x += 90 + Math.floor(r() * 40)) {
            rect(c, x + 6, base - 14, 3, 14, s.near)
            disc(c, x + 7, base - 20, 9, s.near)
          }
        }),
      }
    case 'izmir':
      return {
        far: layer((c) => {
          // körfezin karşı yakası + Kadifekale tepesi
          hills(c, s.far, B - 74, 12, 2, 35)
          const r = rng(351)
          for (let x = 380; x < 560; x += 6) rect(c, x, B - 120 + Math.floor(r() * 6), 4, 40, s.far)
          for (let x = 400; x < 540; x += 22) rect(c, x, B - 150 + Math.floor(r() * 20), 8, 60, s.far) // Bayraklı kuleleri
        }),
        mid: layer((c) => {
          const r = rng(352)
          const base = B - 62
          for (let x = 0; x < LAYER_W; x += 10 + Math.floor(r() * 8)) house(c, x, base, 10 + Math.floor(r() * 8), 12 + Math.floor(r() * 12), s.mid, null, r, 'flat')
          // Saat Kulesi: kademeli, saatli, kubbeli
          const gx = 160
          rect(c, gx - 10, base - 10, 20, 10, s.mid)
          rect(c, gx - 7, base - 40, 14, 30, s.mid)
          rect(c, gx - 5, base - 58, 10, 18, s.mid)
          rect(c, gx - 4, base - 70, 8, 12, s.mid)
          dome(c, gx, base - 70, 5, s.mid)
          disc(c, gx, base - 50, 3, s.near)
          for (const k of [-9, 9]) rect(c, gx + k - 1, base - 44, 2, 34, s.mid)
          // Tarihi Asansör: tuğla kule + köprü
          const ax = 420
          rect(c, ax, base - 80, 14, 80, s.mid)
          rect(c, ax - 4, base - 92, 22, 12, s.mid)
          rect(c, ax + 18, base - 90, 30, 4, s.mid)
          for (let y = base - 76; y < base; y += 8) rect(c, ax + 3, y, 8, 2, s.near)
          // Konak Yalı Camii
          rect(c, 250, base - 12, 18, 12, s.mid)
          dome(c, 259, base - 12, 8, s.mid)
          minaret(c, 272, base, 30, s.mid, 2)
        }),
        near: layer((c) => {
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Kordon korkuluğu ve palmiyeler
          for (let x = 0; x < LAYER_W; x += 4) rect(c, x, base - 6, 1, 6, s.near)
          rect(c, 0, base - 7, LAYER_W, 1, s.near)
          for (let x = 20; x < LAYER_W; x += 70) palm(c, x, base, s.near)
        }),
      }
    case 'ankara':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 96, 14, 2, 6)
          // Anıtkabir: uzun sütunlu yapı tepede
          const ax = 140
          const top = B - 118
          rect(c, ax - 50, top + 10, 100, 8, s.mid)
          rect(c, ax - 36, top - 6, 72, 16, s.mid)
          rect(c, ax - 38, top - 9, 76, 3, s.mid)
          for (let i = -34; i < 34; i += 4) rect(c, ax + i, top - 4, 2, 13, s.far)
        }),
        mid: layer((c) => {
          // Kale tepesi
          const r = rng(61)
          const top = B - 96
          for (let x = 240; x < 420; x++) {
            const h = top + Math.abs(x - 330) * 0.35
            rect(c, x, h, 1, B - h, s.mid)
          }
          rect(c, 280, top - 14, 100, 14, s.mid)
          for (let x = 280; x < 380; x += 6) rect(c, x, top - 18, 3, 4, s.mid)
          for (const tx of [276, 318, 362]) rect(c, tx, top - 26, 12, 26, s.mid)
          for (let x = 250; x < 410; x += 9) house(c, x, top + 30 + Math.abs(x - 330) * 0.3, 8, 10, s.mid, null, r)
          // Atakule
          const ak = 520
          rect(c, ak - 3, B - 170, 6, 110, s.mid)
          rect(c, ak - 11, B - 182, 22, 12, s.mid)
          disc(c, ak, B - 182, 9, s.mid, true)
          rect(c, ak, B - 200, 1, 10, s.mid)
          hills(c, s.mid, B - 56, 4, 3, 62)
        }),
        near: layer((c) => {
          const r = rng(63)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // Hamamönü cumbalı evleri
          for (let x = 0; x < LAYER_W; x += 34 + Math.floor(r() * 10)) {
            rect(c, x, base - 20, 24, 20, '#d9c8b0')
            rect(c, x - 3, base - 34, 30, 14, '#e8dcc6')
            rect(c, x - 3, base - 34, 30, 1, '#7a4a2a')
            rect(c, x - 3, base - 21, 30, 2, '#7a4a2a')
            for (let k = 0; k < 3; k++) rect(c, x + 1 + k * 9, base - 31, 5, 7, '#7a4a2a')
            for (let i = 0; i < 15; i++) rect(c, x - 4 + i * 2, base - 36 - Math.floor(i < 8 ? i / 2 : (15 - i) / 2), 2, 2, '#9a3a2a')
          }
        }),
      }
    case 'hatay':
      return {
        far: layer((c) => {
          // Amanoslar uzakta; önde Habib-i Neccar Dağı, yamaçta zeytinlikler
          hills(c, s.far, B - 140, 20, 2, 1051)
          hills(c, '#c4a284', B - 104, 30, 1, 1052)
          const r = rng(1053)
          for (let i = 0; i < 90; i++) {
            const x = Math.floor(r() * LAYER_W)
            const t = (x / LAYER_W) * Math.PI * 2
            const y = B - 96 + Math.floor(r() * 40)
            if (y < B - 104 - 30 * Math.sin(t) + 6) continue
            disc(c, x, y, 2, '#a88a68')
          }
        }),
        mid: layer((c) => {
          const r = rng(1054)
          const base = B - 66
          const stone = s.mid
          // yamaca basamak basamak tırmanan taş evler: düz dam, kemerli pencere
          for (let row = 2; row >= 0; row--) {
            for (let x = row * 30; x < 400 - row * 40; x += 15 + Math.floor(r() * 8)) {
              const h = 9 + Math.floor(r() * 7)
              const y = base - row * 14
              rect(c, x, y - h, 13, h, stone)
              rect(c, x - 1, y - h - 1, 15, 1, '#c8a684')
              if (r() > 0.3) {
                rect(c, x + 4, y - h + 3, 3, 4, '#5a4434')
                rect(c, x + 5, y - h + 2, 1, 1, '#5a4434')
              }
            }
          }
          // çan kulesi ve minare yan yana
          rect(c, 150, base - 56, 10, 28, stone)
          for (let i = 0; i < 6; i++) rect(c, 150 + i * 0.8, base - 56 - i, 10 - i * 1.6, 1, stone)
          rect(c, 154, base - 50, 2, 4, '#5a4434')
          rect(c, 154, base - 66, 1, 4, stone)
          rect(c, 152, base - 64, 5, 1, stone)
          minaret(c, 250, base - 14, 50, stone)
          // Asi Nehri ve su dolabı
          rect(c, 0, base, LAYER_W, 14, s.water[1])
          for (let x = 0; x < LAYER_W; x += 23) rect(c, x + ((x * 7) % 11), base + 4 + ((x * 3) % 7), 8, 1, s.water[2])
          const nx = 500
          const ny = base - 10
          for (let a = 0; a < 120; a++) {
            const an = (a / 120) * Math.PI * 2
            rect(c, nx + Math.cos(an) * 20, ny + Math.sin(an) * 20, 2, 2, '#6a4a32')
            if (a % 10 === 0) for (let k = 3; k < 20; k += 2) rect(c, nx + Math.cos(an) * k, ny + Math.sin(an) * k, 1, 1, '#6a4a32')
            if (a % 10 === 5) rect(c, nx + Math.cos(an) * 21, ny + Math.sin(an) * 21, 3, 3, '#6a4a32')
          }
          rect(c, nx - 2, ny - 2, 5, 5, '#4a3424')
          // dolabın taş ayağı ve su kemeri
          rect(c, nx - 30, base - 8, 6, 22, stone)
          rect(c, nx + 24, base - 34, 50, 6, stone)
          for (let x = nx + 28; x < nx + 74; x += 12) rect(c, x, base - 28, 5, 42, stone)
          rect(c, 0, base + 14, LAYER_W, 60, s.mid)
        }),
        near: layer((c) => {
          const r = rng(1055)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // boğumlu gövdeli zeytinler ve sık defne çalıları
          for (let x = 0; x < LAYER_W; x += 30 + Math.floor(r() * 18)) {
            if (r() > 0.45) {
              rect(c, x + 5, base - 12, 3, 12, '#4a3626')
              rect(c, x + 3, base - 8, 2, 3, '#4a3626')
              rect(c, x + 8, base - 10, 2, 3, '#4a3626')
              disc(c, x + 2, base - 16, 6, '#6e7a52')
              disc(c, x + 11, base - 15, 6, '#6e7a52')
              disc(c, x + 6, base - 20, 6, '#7e8a60')
            } else {
              disc(c, x + 4, base - 5, 7, '#2e5a32')
              disc(c, x + 12, base - 7, 8, '#3a6a3a')
              for (let i = 0; i < 4; i++) rect(c, x + 2 + i * 4, base - 10 - (i % 2) * 3, 2, 1, '#5a8a4e')
            }
          }
        }),
      }
    case 'adana':
      return {
        far: layer((c) => {
          // Toroslar uzakta, önde Çukurova düzlüğü
          hills(c, s.far, B - 120, 22, 3, 1)
          rect(c, 0, B - 96, LAYER_W, 96, '#b89a6a')
        }),
        mid: layer((c) => {
          const base = B - 66
          // Seyhan ve Taşköprü kemerleri
          rect(c, 0, base, LAYER_W, 66, '#3a7a80')
          rect(c, 0, base - 14, LAYER_W, 6, s.mid)
          for (let x = 8; x < LAYER_W; x += 40) {
            rect(c, x, base - 8, 30, 8, s.mid)
            disc(c, x + 35, base, 8, '#3a7a80', true)
          }
          // Sabancı Merkez Camii: büyük kubbe ve altı minare
          const cx = 360
          rect(c, cx - 40, base - 44, 80, 30, s.mid)
          dome(c, cx, base - 44, 22, s.mid)
          dome(c, cx - 26, base - 44, 9, s.mid, false)
          dome(c, cx + 26, base - 44, 9, s.mid, false)
          for (const mx of [-58, -48, 46, 56]) minaret(c, cx + mx, base - 14, 72, s.mid)
          for (const mx of [-70, 68]) minaret(c, cx + mx, base - 14, 56, s.mid)
        }),
        near: layer((c) => {
          const r = rng(12)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // portakal bahçeleri ve palmiyeler
          for (let x = 0; x < LAYER_W; x += 22 + Math.floor(r() * 12)) {
            rect(c, x + 5, base - 10, 3, 10, '#4a3020')
            disc(c, x + 6, base - 16, 8, '#3f6a34')
            for (let i = 0; i < 5; i++) rect(c, x + Math.floor(r() * 12), base - 22 + Math.floor(r() * 12), 2, 2, '#f2a030')
          }
          for (let x = 60; x < LAYER_W; x += 160) palm(c, x, base, s.near)
        }),
      }
    case 'mardin':
      return mardinLayers(B)
    case 'malatya':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 120, 28, 3, 44)
          snowCaps(c, '#e8f1f6', B - 120, 28, 3, 44)
        }),
        mid: layer((c) => {
          hills(c, s.mid, B - 70, 14, 2, 440)
          const r = rng(441)
          // bahçe sıraları: kayısı ağaçları
          for (let x = 4; x < LAYER_W; x += 12) {
            const t = (x / LAYER_W) * Math.PI * 2
            const y = B - 70 - 14 * (0.6 * Math.sin(t * 2 + 0) + 0.4 * Math.sin(t * 4.6)) + 8 + r() * 4
            disc(c, x, y, 4, '#4f8a45')
            if (r() > 0.3) rect(c, x - 2 + Math.floor(r() * 4), y - 1 + Math.floor(r() * 3), 1, 1, '#f39a2e')
            if (r() > 0.4) rect(c, x - 1 + Math.floor(r() * 3), y - 2 + Math.floor(r() * 3), 1, 1, '#f7b04a')
          }
        }),
        near: layer((c) => {
          const r = rng(4402)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 0; x < LAYER_W; x += 26 + Math.floor(r() * 12)) {
            rect(c, x + 6, base - 14, 3, 14, '#3b2a1e')
            disc(c, x + 7, base - 20, 10, s.near)
            for (let i = 0; i < 8; i++) rect(c, x + Math.floor(r() * 16) - 1, base - 28 + Math.floor(r() * 14), 2, 2, '#f28c28')
          }
        }),
      }
    case 'corum':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 100, 16, 2, 19)
          // Yazılıkaya: kaya açık hava tapınağının yuvarlak kaya kümeleri
          for (const [x, r] of [[80, 18], [104, 14], [122, 20], [380, 16], [402, 22]] as const) disc(c, x, B - 100, r, s.far)
        }),
        mid: layer((c) => {
          hills(c, s.mid, B - 64, 10, 3, 190)
          // Hattuşa surları ve kuleler
          const base = B - 70
          rect(c, 0, base - 10, LAYER_W, 10, s.mid)
          for (let x = 0; x < LAYER_W; x += 40) {
            rect(c, x, base - 22, 14, 22, s.mid)
            for (let i = 0; i < 14; i += 4) rect(c, x + i, base - 25, 2, 3, s.mid)
          }
          // Aslanlı Kapı: parabolik kemer
          const gx = 300
          rect(c, gx - 22, base - 34, 44, 34, s.mid)
          for (let y = 0; y < 26; y++) {
            const hw = Math.round(8 * Math.sqrt(y / 26))
            rect(c, gx - hw, base - 26 + y, hw * 2, 1, s.far)
          }
          // aslanlar kapının iki yanında
          for (const lx of [gx - 20, gx + 12]) {
            rect(c, lx, base - 14, 8, 6, s.near)
            rect(c, lx + (lx < gx ? 6 : 0), base - 18, 3, 4, s.near)
          }
          // Çorum Saat Kulesi: kare gövde, kadranlı üst, kurşun külah
          const tx = 520
          rect(c, tx - 7, base - 78, 14, 78, s.mid)
          rect(c, tx - 9, base - 84, 18, 6, s.mid)
          disc(c, tx, base - 70, 4, '#e8dcc0')
          rect(c, tx, base - 72, 1, 2, '#3a2a24')
          rect(c, tx, base - 70, 2, 1, '#3a2a24')
          dome(c, tx, base - 84, 8, s.mid)
        }),
        near: layer((c) => {
          const r = rng(1902)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // yıkık temel duvarları
          for (let x = 0; x < LAYER_W; x += 30 + Math.floor(r() * 30)) {
            const w = 20 + Math.floor(r() * 30)
            const h = 4 + Math.floor(r() * 10)
            rect(c, x, base - h, w, h, s.near)
            for (let i = 0; i < w; i += 7) rect(c, x + i, base - h - 1 - Math.floor(r() * 3), 5, 2, s.near)
          }
        }),
      }
    case 'ordu':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 120, 40, 3, 52)
          rect(c, 0, B - 74, LAYER_W, 74, '#2f5866')
          for (let i = 0; i < 26; i++) rect(c, (i * 53) % LAYER_W, B - 70 + ((i * 11) % 40), 14 + (i % 3) * 8, 1, 'rgba(220,240,240,0.35)')
        }),
        mid: layer((c) => {
          // Boztepe ve teleferik hattı
          const r = rng(521)
          for (let x = 0; x < LAYER_W; x++) {
            const h = B - 70 - Math.max(0, 70 - Math.abs(x - 470) * 0.5)
            rect(c, x, h, 1, B - h, s.mid)
          }
          wire(c, 60, 470, (x) => B - 120 - (x - 60) * 0.08, '#22302a')
          rect(c, 57, B - 122, 3, 30, '#22302a')
          rect(c, 469, B - 154, 3, 16, '#22302a')
          for (const cx of [160, 300]) {
            const y = Math.round(B - 120 - (cx - 60) * 0.08)
            rect(c, cx, y, 1, 6, '#22302a')
            rect(c, cx - 5, y + 6, 11, 8, '#d6403a')
            rect(c, cx - 4, y + 8, 9, 3, '#cfe8f0')
          }
          // fındık bahçesi sıraları
          for (let row = 0; row < 4; row++) for (let x = (row * 13) % 20; x < 360; x += 14) disc(c, x, B - 60 + row * 10 + Math.floor(r() * 3), 5, '#3a6a3a')
          // Yason Burnu kilisesi
          rect(c, 560, B - 92, 20, 18, s.mid)
          for (let i = 0; i < 8; i++) rect(c, 560 + i * 1.2, B - 92 - i, 20 - i * 2.4, 1, s.mid)
          rect(c, 569, B - 108, 2, 8, s.mid)
          rect(c, 566, B - 105, 8, 2, s.mid)
        }),
        near: layer((c) => {
          const r = rng(522)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 0; x < LAYER_W; x += 16 + Math.floor(r() * 10)) {
            disc(c, x + 8, base - 8, 9, s.near)
            for (let i = 0; i < 4; i++) rect(c, x + 2 + Math.floor(r() * 12), base - 14 + Math.floor(r() * 8), 2, 2, '#8a5a2a')
          }
        }),
      }
    case 'kayseri':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 92, 14, 3, 581)
          // Erciyes: tek başına yükselen karlı volkan konisi, omzunda ikinci tepe
          const px = 330
          for (let x = 40; x < 620; x++) {
            const d = x - px
            const shoulder = d < 0 && d > -70 ? Math.max(0, 12 - Math.abs(d + 44) * 0.5) : 0
            const top = B - 196 + Math.abs(d) * (Math.abs(d) < 40 ? 0.9 : 0.55) + (Math.abs(d) >= 40 ? 14 : 0) - shoulder
            if (top > B - 92) continue
            rect(c, x, top, 1, B - top, s.far)
            // kar örtüsü: zirveden yamaca dil dil iner
            const snow = B - 152 + Math.round(5 * Math.sin(x * 0.19) + 3 * Math.sin(x * 0.53) + 9 * Math.max(0, Math.sin(x * 0.11)) ** 3)
            if (top < snow) rect(c, x, top, 1, snow - top, x < px ? '#f6f8ff' : '#dde4f2')
          }
        }),
        mid: layer((c) => {
          const r = rng(582)
          const base = B - 64
          const basalt = '#5c5c70'
          // Kayseri Kalesi: kara bazalt sur, yuvarlak burçlar, mazgallar
          rect(c, 40, base - 22, 220, 22, basalt)
          for (let x = 40; x < 260; x += 6) rect(c, x, base - 26, 4, 4, basalt)
          for (const tx of [40, 96, 152, 208, 252]) {
            rect(c, tx - 7, base - 34, 16, 34, basalt)
            rect(c, tx - 6, base - 34, 2, 34, '#74748a')
            for (let i = 0; i < 16; i += 5) rect(c, tx - 7 + i, base - 38, 3, 4, basalt)
          }
          rect(c, 140, base - 14, 10, 14, '#3a3a48')
          disc(c, 145, base - 14, 5, '#3a3a48', true)
          // Döner Kümbet: on iki köşeli gövde, kör kemerler, sivri külah
          const kx = 420
          rect(c, kx - 11, base - 30, 22, 30, s.mid)
          rect(c, kx - 13, base - 4, 26, 4, s.mid)
          for (let i = 0; i < 4; i++) {
            rect(c, kx - 9 + i * 5, base - 24, 3, 14, '#9a9cb2')
            rect(c, kx - 9 + i * 5 + 1, base - 26, 1, 2, '#9a9cb2')
          }
          rect(c, kx - 12, base - 32, 24, 2, s.mid)
          for (let i = 0; i < 22; i++) rect(c, kx - 12 + i * 0.55, base - 32 - i, 24 - i * 1.1, 1, s.mid)
          // küçük kümbet
          const k2 = 540
          rect(c, k2 - 7, base - 20, 14, 20, s.mid)
          for (let i = 0; i < 14; i++) rect(c, k2 - 8 + i * 0.57, base - 20 - i, 16 - i * 1.14, 1, s.mid)
          // düz damlı taş evler
          for (let x = 280; x < LAYER_W; x += 16 + Math.floor(r() * 10)) {
            if (x > 396 && x < 446) continue
            if (x > 526 && x < 556) continue
            house(c, x, base, 12 + Math.floor(r() * 6), 8 + Math.floor(r() * 8), s.mid, null, r, 'flat')
          }
          rect(c, 0, base, LAYER_W, 64, s.mid)
        }),
        near: layer((c) => {
          const r = rng(583)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // kavaklar ve bazalt taş duvar
          for (let x = 0; x < LAYER_W; x += 4) rect(c, x, base - 5 + ((x / 4) % 2), 3, 5, s.near)
          for (let x = 8; x < LAYER_W; x += 26 + Math.floor(r() * 30)) {
            const h = 30 + Math.floor(r() * 16)
            rect(c, x + 2, base - 6, 2, 6, '#3a3040')
            for (let i = 0; i < h; i++) {
              const hw = Math.round(Math.sin((i / h) * Math.PI) * 4)
              rect(c, x + 3 - hw, base - 6 - i, hw * 2 + 1, 1, s.near)
            }
            for (let i = 6; i < h - 6; i += 5) rect(c, x + 1, base - 6 - i, 1, 2, '#6a6a80')
          }
        }),
      }
    case 'sivas':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 120, 34, 3, 58)
          snowCaps(c, '#f4f8ff', B - 120, 34, 3, 58)
        }),
        mid: layer((c) => {
          const base = B - 70
          hills(c, s.mid, base + 6, 6, 2, 580)
          // Çifte Minareli Medrese: taç kapı + iki minare
          const gx = 200
          rect(c, gx - 30, base - 30, 60, 30, s.mid)
          rect(c, gx - 10, base - 44, 20, 44, s.mid)
          rect(c, gx - 5, base - 26, 10, 26, s.near)
          disc(c, gx, base - 26, 5, s.near, true)
          for (const mx of [gx - 10, gx + 7]) {
            rect(c, mx, base - 82, 4, 40, s.mid)
            rect(c, mx - 1, base - 70, 6, 2, s.mid)
          }
          // Divriği kubbeli yapı
          rect(c, 460, base - 20, 50, 20, s.mid)
          for (let i = 0; i < 12; i++) rect(c, 466 + i, base - 20 - i, 38 - i * 2, 1, s.mid)
          // kümbet
          rect(c, 360, base - 26, 14, 26, s.mid)
          for (let i = 0; i < 9; i++) rect(c, 360 + i * 0.8, base - 26 - i, 14 - i * 1.6, 1, s.mid)
        }),
        near: layer((c) => {
          const r = rng(5802)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 0; x < LAYER_W; x += 18 + Math.floor(r() * 14)) {
            // karlı çam
            const h = 18 + Math.floor(r() * 14)
            for (let i = 0; i < h; i++) {
              const hw = Math.floor((i / h) * 7)
              rect(c, x - hw, base - h + i, hw * 2 + 1, 1, s.near)
              if (i % 5 === 1) rect(c, x - hw, base - h + i, hw * 2 + 1, 1, '#c9d6ea')
            }
          }
        }),
      }
    case 'ardahan':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 110, 26, 2, 75)
          snowCaps(c, '#f8fbff', B - 110, 26, 2, 75)
          // donmuş Çıldır Gölü
          rect(c, 0, B - 84, LAYER_W, 84, '#cfe2f2')
          for (let i = 0; i < 24; i++) rect(c, (i * 61) % LAYER_W, B - 80 + ((i * 17) % 40), 18 + (i % 4) * 8, 1, '#a8c8e2')
        }),
        mid: layer((c) => {
          const base = B - 70
          // kayalık üstünde Şeytan Kalesi
          for (let x = 380; x < 560; x++) {
            const h = base - 40 + Math.abs(x - 470) * 0.45
            rect(c, x, h, 1, B - h, s.mid)
          }
          rect(c, 430, base - 62, 80, 22, s.mid)
          for (let x = 430; x < 510; x += 6) rect(c, x, base - 66, 3, 4, s.mid)
          rect(c, 440, base - 80, 14, 18, s.mid)
          rect(c, 488, base - 74, 12, 12, s.mid)
          // atlı kızak gölge silueti
          rect(c, 120, base + 30, 30, 3, s.mid)
          rect(c, 116, base + 33, 38, 1, s.mid)
          rect(c, 156, base + 20, 14, 8, s.mid)
          rect(c, 166, base + 14, 4, 8, s.mid)
          rect(c, 158, base + 28, 2, 6, s.mid)
          rect(c, 166, base + 28, 2, 6, s.mid)
        }),
        near: layer((c) => {
          const r = rng(752)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          // ahşap köy evleri, bacadan duman
          for (let x = 0; x < LAYER_W; x += 40 + Math.floor(r() * 20)) {
            rect(c, x, base - 14, 22, 14, '#5a4030')
            for (let i = 0; i < 12; i++) rect(c, x - 2 + i, base - 14 - Math.floor(i / 2), 26 - i * 2, 1, '#e6edf7')
            rect(c, x + 4, base - 10, 3, 4, 'rgba(255,200,110,0.75)')
            rect(c, x + 16, base - 24, 3, 6, '#3a2a20')
            for (let k = 0; k < 4; k++) rect(c, x + 16 + k, base - 28 - k * 3, 3, 2, 'rgba(230,236,245,0.5)')
          }
        }),
      }
    case 'amasya':
      return {
        far: layer((c) => {
          // iki kat uzak sırt, önünde Harşena
          hills(c, '#b6c4bc', B - 122, 20, 2, 501)
          hills(c, '#a4b2aa', B - 96, 12, 3, 504)
          const r = rng(505)
          const px = 310
          const LIT = '#9fad9f'
          const DARK = '#6c7c77'
          const crest = (x: number) => B - 168 + Math.max(0, Math.abs(x - px) - 46) * 0.52 + Math.round(4 * Math.sin(x * 0.19) + 2.5 * Math.sin(x * 0.53))
          // Harşena Dağı: düz zirveli dik kaya; sol yüzü ışıkta, sağ yüzü gölgede, dikey yarıklı
          for (let x = 96; x < 524; x++) {
            const top = crest(x)
            if (top > B - 92) continue
            rect(c, x, top, 1, B - top, s.far)
            const face = Math.sin(x * 0.11) + Math.sin(x * 0.047 + 1.3)
            if (x < px + 30 && face > 0.2) rect(c, x, top, 1, 14 + Math.round(face * 16), LIT)
            if (x > px - 10 && face < 0.4) rect(c, x, top + 6, 1, 30 + Math.round((1 - face) * 14), DARK)
            if (r() > 0.86) rect(c, x, top + 3 + Math.floor(r() * 20), 1, 8 + Math.floor(r() * 26), DARK)
          }
          // etekte makilik
          for (let i = 0; i < 70; i++) {
            const x = 120 + Math.floor(r() * 380)
            const y = B - 110 + Math.floor(r() * 18)
            if (y < crest(x) + 26) continue
            disc(c, x, y, 1 + Math.floor(r() * 2), '#6f8a74')
          }
          // zirvede kale: sırtı izleyen sur, üç burç, sancak
          for (let x = 262; x < 362; x++) {
            const y = crest(x)
            rect(c, x, y - 5, 1, 5, '#b9c2b4')
            if (x % 4 < 2) rect(c, x, y - 7, 1, 2, '#b9c2b4')
          }
          for (const [tx, h] of [[266, 10], [304, 15], [350, 11]] as const) {
            const y = crest(tx + 3)
            rect(c, tx, y - h, 8, h, '#c3ccbc')
            rect(c, tx + 6, y - h, 2, h, '#9ba79f')
            for (let i = 0; i < 8; i += 3) rect(c, tx + i, y - h - 2, 2, 2, '#c3ccbc')
            rect(c, tx + 3, y - h + 4, 2, 3, '#6f7d79')
          }
          rect(c, 308, crest(307) - 27, 1, 10, '#6f7d79')
          rect(c, 309, crest(307) - 27, 5, 3, '#c8402e')
          // kral kaya mezarları: açık renkli yalçın kuşakta beş kemerli oyuk
          for (let x = 244; x < 404; x++) {
            const y0 = B - 142 + Math.round(3 * Math.sin(x * 0.31) + 2 * Math.sin(x * 0.83))
            const y1 = B - 108 + Math.round(3 * Math.sin(x * 0.23 + 2))
            rect(c, x, y0, 1, y1 - y0, x > 370 ? '#9aa69c' : '#b3bdae')
            if (x % 9 === 3) rect(c, x, y0 + 4, 1, y1 - y0 - 8, '#9aa69c')
          }
          for (const [tx, ty, w, h] of [[254, 126, 9, 12], [276, 132, 11, 15], [301, 129, 13, 18], [329, 133, 11, 15], [353, 127, 9, 12], [376, 130, 8, 11]] as const) {
            const cx = tx + (w - 1) / 2
            const hw = (w - 1) / 2
            rect(c, tx - 1, B - ty, w + 2, h, '#ced6c6')
            disc(c, cx, B - ty, hw + 1, '#ced6c6', true)
            rect(c, tx, B - ty, w, h, '#56625e')
            disc(c, cx, B - ty, hw, '#56625e', true)
            rect(c, tx + 2, B - ty + 3, w - 4, h - 3, '#3e4a48')
            rect(c, tx - 2, B - ty + h, w + 4, 1, '#ced6c6')
            rect(c, tx, B - ty + h + 1, w, 1, '#8b9993')
          }
          // mezarlara çıkan basamaklı yol
          for (let i = 0; i < 26; i++) rect(c, 236 - i * 3, B - 108 + i, 3, 1, '#b3bdae')
        }),
        mid: layer((c) => {
          const r = rng(502)
          const base = B - 62
          const TIMBER = '#6a4a34'
          const TILE = '#b45c3e'
          // evlerin ardında kavaklar, II. Bayezid Camii ve saat kulesi
          for (let x = 4; x < LAYER_W; x += 9 + Math.floor(r() * 14)) {
            const h = 34 + Math.floor(r() * 14)
            for (let i = 0; i < h; i++) rect(c, x - Math.min(2, Math.floor(i / 4)), base - h + i, 1 + Math.min(2, Math.floor(i / 4)) * 2, 1, i % 7 === 2 ? '#5c7c62' : '#4a6a54')
          }
          const mx = 452
          rect(c, mx - 18, base - 52, 36, 32, '#d9d2c0')
          rect(c, mx + 12, base - 52, 6, 32, '#b9b2a0')
          dome(c, mx, base - 52, 13, '#72868a')
          dome(c, mx - 22, base - 44, 5, '#72868a')
          dome(c, mx + 22, base - 44, 5, '#72868a')
          rect(c, mx - 7, base - 60, 4, 1, '#9fb2b4')
          minaret(c, mx - 31, base - 20, 62, '#e2dccc')
          minaret(c, mx + 30, base - 20, 62, '#e2dccc')
          const sx = 176
          rect(c, sx - 4, base - 52, 8, 32, '#cfc8b6')
          rect(c, sx + 2, base - 52, 2, 32, '#aaa494')
          rect(c, sx - 5, base - 54, 10, 2, TIMBER)
          disc(c, sx, base - 46, 2, '#f6f2e4')
          rect(c, sx, base - 47, 1, 2, '#3a3a40')
          for (let i = 0; i < 6; i++) rect(c, sx - 5 + i, base - 55 - i, 10 - i * 2, 1, TILE)
          // yalıboyu evleri: taş rıhtım, beyaz badana, ahşap hatıl, ırmağa taşan cumba, kiremit çatı
          for (let x = -4; x < LAYER_W; ) {
            const w = 20 + Math.floor(r() * 3) * 2
            const h = 24 + Math.floor(r() * 3) * 3
            const wall = ['#f4eee0', '#f4eee0', '#efe3c6', '#e9d6a8'][Math.floor(r() * 4)]
            const y = base - 6
            // alt kat
            rect(c, x + 2, y - 10, w - 4, 10, '#e2dccc')
            rect(c, x + 2, y - 10, w - 4, 1, TIMBER)
            rect(c, x + 5, y - 7, 3, 7, '#5a4034')
            rect(c, x + w - 9, y - 7, 3, 4, '#4e3c34')
            // payandalar (eli böğründe)
            for (let k = 0; k < 3; k++) {
              rect(c, x + k, y - 11 - k, 1, 1, TIMBER)
              rect(c, x + w - 1 - k, y - 11 - k, 1, 1, TIMBER)
            }
            // cumbalı üst kat
            const uy = y - h
            rect(c, x, uy, w, h - 13, wall)
            rect(c, x + w - 2, uy, 2, h - 13, '#d6cdb8')
            rect(c, x, y - 14, w, 1, TIMBER)
            rect(c, x, uy, 1, h - 13, TIMBER)
            rect(c, x + w - 1, uy, 1, h - 13, TIMBER)
            for (let wx = x + 3; wx < x + w - 4; wx += 5) {
              rect(c, wx, uy + 3, 3, h - 19, '#4e3c34')
              rect(c, wx, uy + 3, 3, 1, '#8a6a52')
              rect(c, wx - 1, uy + h - 16, 5, 1, TIMBER)
            }
            // saçaklı kiremit çatı ve baca
            rect(c, x - 2, uy - 1, w + 4, 1, '#8a4630')
            for (let i = 0; i < 5; i++) rect(c, x - 1 + i * 2, uy - 2 - i, w + 2 - i * 4, 1, i % 2 ? '#c46a48' : TILE)
            if (r() > 0.4) rect(c, x + 4 + Math.floor(r() * (w - 10)), uy - 8, 2, 4, '#8c8a80')
            x += w + 2 + Math.floor(r() * 3)
          }
          // taş rıhtım
          rect(c, 0, base - 6, LAYER_W, 6, '#8e8c80')
          rect(c, 0, base - 6, LAYER_W, 1, '#b4b2a2')
          for (let x = 0; x < LAYER_W; x += 7) rect(c, x + ((x * 3) % 5), base - 3, 3, 1, '#77756a')
          // Yeşilırmak: evlerin beyaz yansıması, akıntı çizgileri, bir kayık
          rect(c, 0, base, LAYER_W, 24, s.water[1])
          rect(c, 0, base, LAYER_W, 2, '#256a52')
          for (let x = 0; x < LAYER_W; x += 3) if ((x * 7) % 11 < 6) rect(c, x, base + 3 + ((x * 5) % 4), 1, 5 + ((x * 3) % 6), 'rgba(226,240,222,0.3)')
          for (let x = 0; x < LAYER_W; x += 13) rect(c, x + ((x * 5) % 9), base + 12 + ((x * 3) % 10), 7 + ((x * 7) % 5), 1, s.water[2])
          for (let x = 5; x < LAYER_W; x += 29) rect(c, x + ((x * 3) % 13), base + 7 + ((x * 11) % 14), 10, 1, s.water[0])
          rect(c, 232, base + 14, 16, 2, '#6a4a34')
          rect(c, 230, base + 13, 20, 1, '#8a6a4a')
          rect(c, 238, base + 10, 2, 3, '#c8402e')
          rect(c, 238, base + 9, 2, 1, '#e8c8a0')
          rect(c, 234, base + 16, 12, 1, 'rgba(20,50,40,0.35)')
          rect(c, 0, base + 24, LAYER_W, 60, s.mid)
          rect(c, 0, base + 24, LAYER_W, 1, '#8e9c90')
        }),
        near: layer((c) => {
          const r = rng(503)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          // kıyı korkuluğu
          for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 5, 1, 5, s.near)
          for (let x = 0; x < LAYER_W; x += 36) rect(c, x - 1, base - 7, 3, 7, s.near)
          rect(c, 0, base - 6, LAYER_W, 1, s.near)
          // elma ağaçları: iki tonlu yaprak, al misketler; aralarında fenerler
          for (let x = 12; x < LAYER_W; x += 40 + Math.floor(r() * 26)) {
            rect(c, x + 5, base - 13, 2, 13, '#3a3a34')
            rect(c, x + 3, base - 15, 2, 3, '#3a3a34')
            rect(c, x + 8, base - 16, 2, 3, '#3a3a34')
            disc(c, x + 1, base - 19, 6, '#446e46')
            disc(c, x + 11, base - 19, 6, '#446e46')
            disc(c, x + 6, base - 23, 7, '#4e7a4a')
            disc(c, x + 4, base - 25, 3, '#64925a')
            for (const [dx, dy] of [[-3, -1], [3, -6], [10, 1], [-1, 4], [13, -3], [6, 0]] as const) rect(c, x + 2 + dx, base - 21 + dy, 2, 2, dx % 2 ? '#d8402e' : '#e8c44a')
            rect(c, x + 24, base - 18, 1, 18, '#2e3a34')
            rect(c, x + 23, base - 21, 3, 3, '#2e3a34')
            rect(c, x + 24, base - 20, 1, 1, '#f6dc8a')
          }
        }),
      }
    case 'mugla':
      return {
        far: layer((c) => {
          // Ege: solda Babadağ ve yamaç paraşütleri, ufukta adalar, yarımadada Bodrum Kalesi
          const sea = B - 92
          const mound = (cx: number, hw: number, hh: number, color: string) => {
            for (let x = -hw; x <= hw; x++) {
              const h = Math.round(hh * Math.sqrt(1 - (x * x) / (hw * hw)))
              rect(c, cx + x, sea - h, 1, h, color)
            }
          }
          for (let x = 0; x < 230; x++) {
            const top = sea - 86 + Math.round(Math.abs(x - 96) * 0.62 + 3 * Math.sin(x * 0.17) + 2 * Math.sin(x * 0.41))
            if (top >= sea) continue
            rect(c, x, top, 1, sea - top, '#a9c8e6')
            if (x < 96) rect(c, x, top, 1, Math.min(12, sea - top), '#bcd6ee')
          }
          mound(250, 60, 12, '#9cc2e2')
          mound(596, 70, 20, '#9cc2e2')
          mound(520, 34, 9, '#a9c8e6')
          const glider = (x: number, y: number, a: string, b2: string) => {
            rect(c, x - 4, y, 9, 1, a)
            rect(c, x - 6, y + 1, 13, 1, a)
            rect(c, x - 7, y + 2, 3, 1, b2)
            rect(c, x + 5, y + 2, 3, 1, b2)
            rect(c, x - 2, y + 1, 5, 1, b2)
            for (let k = 0; k < 5; k++) {
              rect(c, x - 6 + k, y + 3 + k, 1, 1, 'rgba(60,80,110,0.5)')
              rect(c, x + 6 - k, y + 3 + k, 1, 1, 'rgba(60,80,110,0.5)')
            }
            rect(c, x - 1, y + 8, 2, 3, '#3a4a6a')
          }
          glider(150, B - 196, '#f26a4a', '#ffd86a')
          glider(206, B - 168, '#ffd86a', '#f26a4a')
          glider(64, B - 160, '#e85aa0', '#fff4e0')
          glider(262, B - 206, '#4ac0a8', '#fff4e0')
          // kale: bal rengi taş, mazgallı sur, dört kule, sancak; eteğinde beyaz evler
          const kx = 404
          mound(kx, 104, 15, '#a8be9c')
          const STONE = '#e2d4b4'
          const LIT = '#f0e6cc'
          const DARK = '#bfae8c'
          rect(c, kx - 56, sea - 31, 112, 18, STONE)
          rect(c, kx - 56, sea - 31, 112, 1, LIT)
          rect(c, kx - 56, sea - 17, 112, 4, DARK)
          for (let x = kx - 56; x < kx + 56; x += 5) rect(c, x, sea - 34, 3, 3, STONE)
          for (const [dx, w, h] of [[-62, 13, 34], [-22, 15, 54], [10, 12, 44], [46, 14, 36]] as const) {
            const ty = sea - 14 - h
            rect(c, kx + dx, ty, w, h, STONE)
            rect(c, kx + dx, ty, 3, h, LIT)
            rect(c, kx + dx + w - 3, ty, 3, h, DARK)
            rect(c, kx + dx - 1, ty, w + 2, 2, STONE)
            for (let i = 0; i < w + 1; i += 4) rect(c, kx + dx - 1 + i, ty - 3, 2, 3, STONE)
            rect(c, kx + dx + Math.floor(w / 2) - 1, ty + 8, 2, 4, '#8a7a5e')
            if (h > 40) rect(c, kx + dx + Math.floor(w / 2) - 1, ty + 22, 2, 4, '#8a7a5e')
          }
          rect(c, kx - 15, sea - 84, 1, 14, '#8a7a5e')
          rect(c, kx - 14, sea - 84, 7, 4, '#d6403a')
          rect(c, kx - 12, sea - 83, 2, 2, '#fff4e0')
          for (let i = 0; i < 16; i++) {
            const x = kx - 96 + i * 12 + ((i * 7) % 5)
            if (Math.abs(x - kx) < 60) continue
            rect(c, x, sea - 8 - (i % 3) * 2, 6, 5, '#fbfaf4')
            rect(c, x + 4, sea - 8 - (i % 3) * 2, 2, 5, '#d8e2ea')
          }
          // deniz: ufukta açık, kıyıya doğru koyulaşan şeritler; pırıltı ve uzak yelkenler
          rect(c, 0, sea, LAYER_W, 92, '#3d9cd6')
          rect(c, 0, sea, LAYER_W, 1, '#d6f0fa')
          rect(c, 0, sea + 1, LAYER_W, 7, '#6cbce6')
          rect(c, 0, sea + 8, LAYER_W, 12, '#52aede')
          for (let x = 0; x < LAYER_W; x += 4) {
            if ((x * 7) % 13 < 6) rect(c, x, sea + 8, 4, 1, '#6cbce6')
            if ((x * 5) % 11 < 5) rect(c, x, sea + 20, 4, 1, '#52aede')
          }
          for (let i = 0; i < 34; i++) rect(c, (i * 67) % LAYER_W, sea + 3 + ((i * 19) % 46), 8 + (i % 4) * 5, 1, i % 3 ? '#a8dcf4' : '#e6f8ff')
          for (const [x, h] of [[300, 7], [318, 5], [560, 6], [36, 6]] as const) {
            for (let i = 0; i < h; i++) rect(c, x + h - i - 1, sea + 3 - h + i, i + 1, 1, '#ffffff')
            rect(c, x - 1, sea + 3, h + 2, 1, '#e8f0f4')
          }
        }),
        mid: layer((c) => {
          const r = rng(482)
          const base = B - 44
          const top = (x: number) => base - 40 - Math.round(9 * Math.sin((x / LAYER_W) * Math.PI * 4 + 0.6) + 3 * Math.sin((x / LAYER_W) * Math.PI * 10))
          // güneşte ağarmış makilik yamaç: zeytin ve çalı, taş sekiler
          for (let x = 0; x < LAYER_W; x++) {
            const y = top(x)
            rect(c, x, y, 1, B - y, '#a0b688')
            rect(c, x, y, 1, 2, '#c2d2a0')
          }
          for (let i = 0; i < 150; i++) {
            const x = Math.floor(r() * LAYER_W)
            const y = top(x) + 4 + Math.floor(r() * 34)
            const k = r()
            if (k > 0.6) {
              disc(c, x, y, 2, '#6f9864')
              rect(c, x - 1, y - 2, 2, 1, '#8cb47a')
            } else if (k > 0.25) rect(c, x, y, 2, 1, '#7ea470')
            else rect(c, x, y, 5 + Math.floor(r() * 5), 1, '#c2cc98')
          }
          // sırtta yel değirmenleri: yuvarlak beyaz kule, saz külah, sekiz kollu yelken çark
          for (const [wx, ph] of [[66, 0.2], [112, 0.6], [150, 0.1], [520, 0.5], [566, 0.3]] as const) {
            const y = top(wx) + 1
            rect(c, wx - 5, y - 15, 11, 15, '#f8f5ea')
            rect(c, wx - 5, y - 15, 3, 15, '#ffffff')
            rect(c, wx + 4, y - 15, 2, 15, '#d2dae0')
            rect(c, wx - 1, y - 6, 3, 6, '#3f7fd0')
            rect(c, wx - 3, y - 11, 2, 2, '#3f7fd0')
            for (let i = 0; i < 6; i++) rect(c, wx - 6 + i, y - 16 - i, 13 - i * 2, 1, i % 2 ? '#a07a4c' : '#8a6a4a')
            const hx = wx + 7
            const hy = y - 15
            // çark hafif yandan görünür (yatayda basık): dört kolda dolu üçgen yelken, aradaki kollar ince
            for (let k = 0; k < 8; k++) {
              const an = ph + (k * Math.PI) / 4
              if (k % 2) {
                for (let q = 2; q <= 10; q += 2) rect(c, hx + Math.round(Math.cos(an) * q * 0.6), hy + Math.round(Math.sin(an) * q), 1, 1, '#a08a6c')
                continue
              }
              for (let q = 3; q <= 11; q++)
                for (let da = 0.06; da < 0.1 + q * 0.06; da += 0.06) rect(c, hx + Math.round(Math.cos(an + da) * q * 0.6), hy + Math.round(Math.sin(an + da) * q), 1, 1, da > q * 0.06 - 0.02 ? '#b4c6d6' : '#ffffff')
              for (let q = 1; q <= 11; q++) rect(c, hx + Math.round(Math.cos(an) * q * 0.6), hy + Math.round(Math.sin(an) * q), 1, 1, '#6a5238')
            }
            rect(c, hx, hy, 1, 1, '#3a2e22')
          }
          // yamaca basamak basamak dizilen badanalı evler: düz dam, mavi kapı ve kepenk, duvardan taşan begonvil
          for (let row = 0; row < 3; row++) {
            for (let x = 176 + row * 9; x < 486; ) {
              const w = 12 + Math.floor(r() * 4) * 2
              const h = 9 + Math.floor(r() * 5)
              const y = base - 26 + row * 12 + Math.round(3 * Math.sin(x * 0.05 + row))
              rect(c, x, y - h, w, h, '#fbfaf4')
              rect(c, x - 1, y - h - 1, w + 2, 1, '#ffffff')
              rect(c, x + w - 3, y - h, 3, h, '#d5dfe8')
              rect(c, x, y - 1, w, 1, '#c3d0dc')
              if (r() > 0.35) {
                rect(c, x + 2, y - 5, 3, 5, '#3f7fd0')
                rect(c, x + 2, y - 5, 3, 1, '#2a5ea8')
              }
              rect(c, x + w - 8, y - h + 3, 3, 3, '#3f7fd0')
              if (r() > 0.5) {
                rect(c, x + 3, y - h - 4, 4, 3, '#fbfaf4')
                rect(c, x + 2, y - h - 5, 6, 1, '#ffffff')
              }
              if (r() > 0.45) {
                // duvarın köşesinden salkım salkım sarkan begonvil
                const side = r() > 0.5 ? x - 1 : x + w - 4
                for (let k = 0; k < 9; k++) {
                  const dy = Math.floor(r() * (h - 2))
                  rect(c, side + Math.floor(r() * (5 - dy / 3)), y - h - 1 + dy, 2, 2, k % 3 ? '#d8408a' : '#ee7ab4')
                }
                rect(c, side + 2, y - h - 2, 2, 1, '#5a9a4a')
              }
              if (r() > 0.7) {
                rect(c, x + w + 1, y - 9, 1, 9, '#4e7a52')
                disc(c, x + w + 1, y - 10, 2, '#4e7a52')
              }
              x += w + 2 + Math.floor(r() * 7)
            }
          }
          // rıhtım, kumsal ve sığ turkuaz su
          for (let x = 0; x < LAYER_W; x++) {
            const sh = base + 6 + Math.round(2 * Math.sin(x * 0.045) + Math.sin(x * 0.13))
            rect(c, x, sh - 3, 1, 3, '#f0e2bc')
            rect(c, x, sh, 1, B - sh, '#56c4dc')
            rect(c, x, sh, 1, 1, '#e6fafc')
            rect(c, x, sh + 6 + Math.round(Math.sin(x * 0.07) * 2), 1, B - sh, '#3aa6d4')
          }
          for (let x = 3; x < LAYER_W; x += 19) rect(c, x + ((x * 7) % 11), base + 16 + ((x * 3) % 12), 9, 1, '#9fe0f0')
          // kumsalda şemsiyeler
          for (let x = 20; x < LAYER_W; x += 46 + ((x * 7) % 23)) {
            if (x > 170 && x < 490) continue
            const y = base + 4 + Math.round(2 * Math.sin(x * 0.045))
            rect(c, x, y - 6, 1, 6, '#8a6a4a')
            rect(c, x - 3, y - 7, 7, 1, x % 2 ? '#e8504a' : '#3f7fd0')
            rect(c, x - 2, y - 8, 5, 1, '#fff8ea')
          }
        }),
        near: layer((c) => {
          const r = rng(484)
          const base = B - 24
          rect(c, 0, base, LAYER_W, 40, s.near)
          rect(c, 0, base, LAYER_W, 1, '#7cc4e6')
          for (let x = 0; x < LAYER_W; x += 23) rect(c, x + ((x * 3) % 11), base + 4 + ((x * 7) % 12), 8, 1, '#69b4dc')
          // koyda demirli guletler: kıçı yüksek ahşap tekne, beyaz kamara, iki direk, sarılı yelken, flama
          for (let x = 24; x < LAYER_W - 40; x += 84 + Math.floor(r() * 40)) {
            rect(c, x + 2, base - 4, 28, 4, '#7a5234')
            rect(c, x, base - 6, 34, 2, '#9a6e44')
            rect(c, x - 2, base - 8, 5, 2, '#9a6e44')
            rect(c, x + 31, base - 7, 5, 1, '#9a6e44')
            rect(c, x, base - 4, 32, 1, '#f4f0e4')
            rect(c, x + 6, base - 10, 12, 4, '#f8f5ea')
            rect(c, x + 5, base - 11, 14, 1, '#d8c8a8')
            for (let k = 0; k < 3; k++) rect(c, x + 8 + k * 3, base - 9, 2, 2, '#3f7fd0')
            rect(c, x + 12, base - 32, 1, 22, '#4a3a2e')
            rect(c, x + 25, base - 25, 1, 19, '#4a3a2e')
            rect(c, x + 13, base - 13, 11, 2, '#f4ecd8')
            rect(c, x + 26, base - 9, 8, 1, '#f4ecd8')
            for (let k = 0; k < 9; k++) rect(c, x + 13 + k, base - 30 + k * 2, 1, 1, 'rgba(60,50,40,0.5)')
            rect(c, x + 13, base - 32, 4, 2, '#d6403a')
            rect(c, x + 4, base + 1, 26, 1, 'rgba(20,60,100,0.35)')
          }
        }),
      }
    case 'bayburt':
      return {
        far: layer((c) => {
          hills(c, s.far, B - 120, 40, 2, 69)
          snowCaps(c, '#9aa9c6', B - 120, 40, 2, 69)
        }),
        mid: layer((c) => {
          // kale sırtı + surlar
          hills(c, s.mid, B - 80, 26, 1, 690)
          const r = rng(691)
          for (let x = 0; x < LAYER_W; x += 2) {
            const t = (x / LAYER_W) * Math.PI * 2
            const v = 0.6 * Math.sin(t + r() * 0) + 0.4 * Math.sin(t * 2.3)
            if (x > 200 && x < 470) {
              const top = B - 80 - 26 * v
              rect(c, x, top - 8, 2, 8, s.mid)
              if ((x / 2) % 3 === 0) rect(c, x, top - 10, 2, 2, s.mid)
            }
          }
          for (const tx of [230, 300, 380, 450]) {
            const t = (tx / LAYER_W) * Math.PI * 2
            const top = B - 80 - 26 * (0.6 * Math.sin(t) + 0.4 * Math.sin(t * 2.3))
            rect(c, tx, top - 22, 12, 22, s.mid)
            for (let i = 0; i < 12; i += 4) rect(c, tx + i, top - 25, 2, 3, s.mid)
          }
        }),
        near: layer((c) => {
          const r = rng(6902)
          const base = B - 26
          rect(c, 0, base, LAYER_W, 40, s.near)
          for (let x = 0; x < LAYER_W; x += 22 + Math.floor(r() * 16)) {
            const w = 12 + Math.floor(r() * 8)
            const h = 10 + Math.floor(r() * 8)
            rect(c, x, base - h, w, h, s.near)
            rect(c, x - 1, base - h - 2, w + 2, 2, '#d8e2f0')
            if (r() > 0.5) rect(c, x + 3, base - h + 3, 2, 3, 'rgba(255,200,110,0.7)')
          }
        }),
      }
  }
}

/** piksel doğru (arka plan çizgisi): uçtan uca adım adım */
/** Mardin: arkada Mezopotamya ovası (tarla şeritleri, ufukta pus); ortada kalenin oturduğu tepe, yamaçtan basamak basamak
 *  inen bal rengi taş evler (bir evin damı öbürünün terası), Ulu Cami'nin oluklu minaresi ve dilimli kubbesi, Zinciriye'nin
 *  ak kubbeleri, kale surları ve beyaz radar kubbeleri; önde abbaralı, kemer pencereli, damında kerevet olan taş evler */
function mardinLayers(B: number): Layers {
  const TAU = Math.PI * 2
  // kemer pencere: koyu boşluk, tepede yarım yuvarlak; ışıklı taş söve
  const archWin = (c: Ctx, x: number, y: number, w: number, h: number, dark: string, frame: string | null) => {
    if (frame) rect(c, x - 1, y - 1, w + 2, h + 1, frame)
    rect(c, x, y + 1, w, h - 1, dark)
    rect(c, x + 1, y, Math.max(1, w - 2), 1, dark)
  }
  // yamaç evi: ışıkta açık gövde, sağ yüz gölgede, damda açık korkuluk çizgisi, alt komşunun damına düşen gölge
  const stoneHouse = (c: Ctx, x: number, top: number, w: number, h: number, body: string, side: string, lip: string, dark: string, r: () => number) => {
    rect(c, x, top, w, h, body)
    rect(c, x + w - 2, top, 2, h, side)
    rect(c, x, top, w, 1, lip)
    rect(c, x, top + h, w, 2, 'rgba(90,50,30,0.28)')
    const n = Math.max(1, Math.floor((w - 3) / 5))
    for (let i = 0; i < n; i++) if (r() > 0.55) archWin(c, x + 2 + i * 5, top + 3, 2, 4, dark, null)
  }
  return {
    far: layer((c) => {
      const r = rng(4710)
      const hz = B - 132
      // ova: ufukta lila pus, aşağı indikçe ılık toprak; perspektifle kalınlaşan tarla şeritleri
      rect(c, 0, hz, LAYER_W, B - hz, '#c79a6c')
      const fields = ['#d6b47c', '#bf9464', '#b0a06a', '#cfa774', '#a89466', '#dcbc86']
      let y = hz + 2
      for (let row = 0; y < B; row++) {
        const h = 1 + Math.floor(row * 0.6)
        for (let x = Math.floor(r() * -30); x < LAYER_W; ) {
          const w = 16 + Math.floor(r() * (30 + row * 6))
          rect(c, x, y, w, h, fields[Math.floor(r() * fields.length)])
          if (h > 2 && r() > 0.7) rect(c, x, y, 1, h, 'rgba(110,80,50,0.35)')
          x += w
        }
        y += h
      }
      // köy öbekleri ve tek tük ağaç: ufka yakın küçük ılık noktalar
      for (let i = 0; i < 26; i++) {
        const vx = Math.floor(r() * LAYER_W)
        const vy = hz + 4 + Math.floor(r() * 30)
        for (let k = 0; k < 4; k++) rect(c, vx + k * 2, vy - (k % 2), 2, 1 + (k % 2), k % 2 ? '#e8d2a6' : '#9a7a58')
        if (r() > 0.5) disc(c, vx - 3, vy - 1, 1, '#7a7a4e')
      }
      // ufuk: ılık parlak çizgi ve üstünde pus
      rect(c, 0, hz, LAYER_W, 1, '#f6dcb0')
      mist(c, hz - 24, hz + 1, '246,214,176', 0, 0.55)
      mist(c, hz + 1, hz + 46, '238,206,170', 0.5, 0)
    }),
    mid: layer((c) => {
      const r = rng(4711)
      const hill = (x: number) => {
        const t = (x / LAYER_W) * TAU
        return B - 94 - 58 * (0.5 + 0.5 * Math.sin(t + 0.4)) - 9 * Math.sin(t * 2 + 1) - 2 * Math.sin(t * 7)
      }
      // kalker tepe: ışıkta bal, gölgede serin pembe
      ridgeFill(c, hill, B, '#c99a64', '#a77e62', '#f2d39c', 0, LAYER_W, 6, '#b58a5e', 14)
      // tepenin doruğu
      let peak = 0
      for (let x = 0; x < LAYER_W; x++) if (hill(x) < hill(peak)) peak = x
      // yamaç evleri: her sıra bir öncekinin damına basar
      const tones = ['#e0b67c', '#d6aa70', '#cc9e66', '#e6c08a']
      for (let x = 0; x < LAYER_W; ) {
        const w = 9 + Math.floor(r() * 8)
        const cx = x + w / 2
        if (Math.abs(((cx - peak + LAYER_W * 1.5) % LAYER_W) - LAYER_W / 2) > 34) {
          let top = Math.round(hill(cx)) + 6 + Math.floor(r() * 3)
          for (let row = 0; top < B - 36; row++) {
            const h = 9 + Math.floor(r() * 4)
            stoneHouse(c, x, top, w, h, tones[Math.floor(r() * tones.length)], '#b0845a', '#f6dca6', '#6e4a2e', r)
            // abbara: iki evin altından geçen kemerli tünel
            if (row > 0 && r() > 0.82) {
              disc(c, x + w, top + h - 3, 3, '#5a3a24', true)
              rect(c, x + w - 3, top + h - 3, 7, 3, '#5a3a24')
            }
            top += h + 2
          }
        }
        x += w + (r() > 0.85 ? 2 : 0)
      }
      // Mardin Kalesi: doruğu izleyen sur, mazgallar, beyaz radar kubbeleri
      for (let dx = -34; dx <= 34; dx++) {
        const x = (peak + dx + LAYER_W) % LAYER_W
        const y = Math.round(hill(x))
        rect(c, x, y - 11, 1, 13, dx < 0 ? '#d4a670' : '#b88a62')
        if ((dx + 40) % 5 < 3) rect(c, x, y - 14, 1, 3, dx < 0 ? '#d4a670' : '#b88a62')
        if (dx < 0) rect(c, x, y - 11, 1, 1, '#f6dca6')
      }
      const ky = Math.round(hill(peak))
      dome(c, peak - 8, ky - 14, 6, '#f2efe8', false)
      dome(c, peak + 9, ky - 14, 4, '#f2efe8', false)
      rect(c, peak - 12, ky - 14, 26, 1, '#d8d4cc')
      rect(c, peak + 2, ky - 26, 1, 12, '#e8e4dc')
      // Ulu Cami: dilimli kubbe ve oluklu minare (şerefe, korkuluk, külah)
      const ux = (peak + 120) % LAYER_W
      const uy = Math.round(hill(ux)) + 22
      rect(c, ux - 16, uy - 10, 24, 10, '#e6c08a')
      disc(c, ux - 4, uy - 10, 8, '#d8ac70', true)
      for (let k = -3; k <= 3; k++) rect(c, ux - 4 + k * 2, uy - 17 + Math.abs(k), 1, 7 - Math.abs(k), '#b88a58')
      rect(c, ux - 4, uy - 22, 1, 4, '#d8ac70')
      const mx = ux + 12
      rect(c, mx, uy - 62, 5, 62, '#e8c68e')
      for (let k = 0; k < 62; k += 3) rect(c, mx + 3, uy - 62 + k, 1, 2, '#b88a58')
      rect(c, mx + 4, uy - 62, 1, 62, '#a87c50')
      for (const f of [0.55, 0.8]) {
        rect(c, mx - 2, uy - Math.round(62 * f), 9, 2, '#f2d6a2')
        rect(c, mx - 2, uy - Math.round(62 * f) + 2, 9, 1, '#9a6e46')
      }
      for (let i = 0; i < 8; i++) rect(c, mx + 2 - Math.floor((7 - i) / 3), uy - 62 - 8 + i, 1 + Math.floor((7 - i) / 3) * 2 + (i > 4 ? 1 : 0), 1, i < 3 ? '#c09060' : '#d8ac70')
      // Zinciriye Medresesi: iki ak kubbe ve uzun avlu duvarı
      const zx = (peak + LAYER_W - 130) % LAYER_W
      const zy = Math.round(hill(zx)) + 18
      rect(c, zx - 18, zy - 9, 36, 9, '#ecd2a2')
      rect(c, zx - 18, zy - 9, 36, 1, '#fbe8c0')
      for (const d of [-8, 8]) {
        disc(c, zx + d, zy - 9, 6, '#f2dcb0', true)
        rect(c, zx + d + 2, zy - 14, 2, 4, '#d8bc8c')
      }
      for (let k = 0; k < 5; k++) archWin(c, zx - 15 + k * 7, zy - 6, 3, 5, '#6e4a2e', null)
    }),
    near: layer((c) => {
      const r = rng(4712)
      const base = B - 26
      const body = ['#a8784a', '#9c6e42', '#b2824f']
      for (let x = -6; x < LAYER_W; ) {
        const w = 24 + Math.floor(r() * 14)
        const h = 22 + Math.floor(r() * 26)
        const top = base - h
        const col = body[Math.floor(r() * body.length)]
        rect(c, x, top, w, h, col)
        rect(c, x + w - 3, top, 3, h, '#7e5634')
        // dam korkuluğu ve taş saçak
        rect(c, x, top - 2, w, 2, '#c6955e')
        rect(c, x, top - 2, w - 3, 1, '#e8bd84')
        for (let k = 2; k < w - 3; k += 4) rect(c, x + k, top - 4, 2, 2, '#c6955e')
        // sivri kemerli pencereler, açık taş söveli
        for (let k = 4; k < w - 6; k += 9) archWin(c, x + k, top + 6, 3, 7, '#4e3220', '#d9a86c')
        // abbara: alt katta derin kemer ve kemer taşları
        if (r() > 0.55 && h > 30) {
          const ax = x + Math.floor(w / 2)
          disc(c, ax, base - 10, 7, '#d9a86c', true)
          disc(c, ax, base - 10, 6, '#3e2818', true)
          rect(c, ax - 6, base - 10, 13, 10, '#3e2818')
          rect(c, ax - 7, base - 10, 1, 10, '#d9a86c')
        } else if (r() > 0.5) {
          rect(c, x + 5, base - 9, 5, 9, '#5a3a22')
          rect(c, x + 5, base - 10, 5, 1, '#d9a86c')
        }
        // damda kerevet (yaz geceleri damda yatılır) ya da kuruyan biber dizisi
        if (r() > 0.6) {
          rect(c, x + 6, top - 9, 12, 1, '#6a4428')
          rect(c, x + 6, top - 8, 1, 4, '#6a4428')
          rect(c, x + 17, top - 8, 1, 4, '#6a4428')
          rect(c, x + 7, top - 10, 10, 1, '#e8dcc4')
        } else if (r() > 0.5) {
          for (let k = 0; k < 8; k++) rect(c, x + 4 + k * 2, top - 6 + (k % 2), 1, 2, '#c8402a')
        }
        x += w + (r() > 0.7 ? 3 + Math.floor(r() * 6) : 0)
      }
      rect(c, 0, base, LAYER_W, B - base, '#8a5e38')
      rect(c, 0, base, LAYER_W, 1, '#c6955e')
    }),
  }
}

function seg(c: Ctx, x0: number, y0: number, x1: number, y1: number, color: string, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
  for (let i = 0; i <= n; i++) rect(c, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w, color)
}

/** Zonguldak: yağmurlu Karadeniz, yamaçta evler, maden kuyusu kuleleri, kömür yığınları; önde liman vinci ve vagonlar */
function zonguldakLayers(s: CityStyle, B: number): Layers {
  // maden kuyusu kulesi: iki ayaklı kafes çerçeve, tepede iki çark, arkada eğik payanda; altında kuyu binası
  const headframe = (c: Ctx, x: number, base: number, h: number, col: string, lit: string, t: number) => {
    const top = base - h
    const w = Math.round(h * 0.34)
    // eğik payanda (vinç dairesine doğru)
    seg(c, x + w / 2, top + 6, x + w / 2 + h * 0.55, base - 4, col, 2)
    seg(c, x + w / 2 - 3, top + 10, x + w / 2 + h * 0.45, base - 4, col, 1)
    // iki ayak: aşağı açılır
    for (const k of [0, 1]) seg(c, x + k * w, top + 4, x - 6 + k * (w + 12), base, col, 2)
    // kafes: yatay kirişler ve çaprazlar
    for (let y = top + 10, i = 0; y < base - 4; y += 12, i++) {
      const spread = ((y - top) / h) * 6
      const xl = x - spread
      const xr = x + w + spread
      rect(c, xl, y, xr - xl + 1, 1, col)
      const ny = Math.min(base - 4, y + 12)
      const nspread = ((ny - top) / h) * 6
      if (i % 2) seg(c, xl, y, x + w + nspread, ny, col)
      else seg(c, xr, y, x - nspread, ny, col)
    }
    // tepe platformu ve iki çark
    rect(c, x - 3, top + 3, w + 7, 2, col)
    for (const [cx, r] of [[x + 3, Math.round(h * 0.09)], [x + w - 3, Math.round(h * 0.09)]] as const) {
      for (let a = 0; a < 40; a++) {
        const an = (a / 40) * Math.PI * 2
        rect(c, cx + Math.cos(an) * r, top + Math.sin(an) * r, 1, 1, col)
      }
      for (let k = 0; k < 4; k++) {
        const an = (k / 4) * Math.PI + t
        seg(c, cx - Math.cos(an) * r, top - Math.sin(an) * r, cx + Math.cos(an) * r, top + Math.sin(an) * r, col)
      }
      rect(c, cx - 1, top - 1, 2, 2, col)
    }
    // halat: çarktan payandanın dibine
    seg(c, x + 3 + h * 0.09, top, x + w / 2 + h * 0.55 - 2, base - 12, 'rgba(30,30,34,0.7)')
    // kuyu binası, ışıklı pencereler
    rect(c, x - 10, base - 14, w + 20, 14, col)
    for (let wx = x - 6; wx < x + w + 8; wx += 6) rect(c, wx, base - 10, 3, 4, lit)
  }
  return {
    far: layer((c) => {
      // puslu Karadeniz: arkada yağmura gömülü sırtlar, önde gri-yeşil deniz; ufukta kömür gemisi
      const sea = B - 92
      hills(c, '#8e9ca2', B - 158, 22, 2, 3901)
      hills(c, s.far, B - 128, 28, 3, 3902)
      for (let i = 0; i < 26; i++) rect(c, (i * 97) % LAYER_W, B - 190 + ((i * 29) % 70), 1, 9 + (i % 3) * 4, 'rgba(220,228,232,0.22)')
      rect(c, 0, sea, LAYER_W, B - sea, '#4e6c78')
      rect(c, 0, sea, LAYER_W, 1, '#b6c6ca')
      rect(c, 0, sea + 1, LAYER_W, 5, '#5e7c86')
      for (let i = 0; i < 44; i++) rect(c, (i * 67) % LAYER_W, sea + 5 + ((i * 13) % 50), 5 + (i % 4) * 4, 1, i % 3 ? 'rgba(200,218,222,0.4)' : 'rgba(240,246,246,0.55)')
      // kömür gemisi: koyu gövde, kıç köşkü, iki vinç
      const gx = 400
      rect(c, gx, sea - 5, 60, 5, '#2e3438')
      rect(c, gx + 2, sea - 1, 56, 1, '#8a3a2a')
      rect(c, gx + 48, sea - 13, 9, 8, '#d8d6cc')
      rect(c, gx + 50, sea - 11, 5, 1, '#3e4a52')
      rect(c, gx + 52, sea - 17, 2, 4, '#2e3438')
      for (const dx of [14, 30]) {
        rect(c, gx + dx, sea - 16, 1, 11, '#2e3438')
        seg(c, gx + dx, sea - 16, gx + dx + 7, sea - 8, '#2e3438')
      }
      // pus şeritleri
      for (let i = 0; i < 16; i++) rect(c, (i * 83) % LAYER_W, B - 172 + ((i * 31) % 70), 42 + (i % 3) * 24, 2, 'rgba(214,222,222,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(3903)
      const base = B - 58
      // koyu yeşil yamaç: soldan yükselen sırt, yamaca tutunmuş evler
      const top = (x: number) => base - Math.max(0, 74 - Math.abs(x - 110) * 0.42) - 6 * Math.sin(x / 31) - 8
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(Math.min(base - 4, top(x)))
        rect(c, x, y, 1, B - y, s.mid)
        rect(c, x, y, 1, 1, '#5e7a5c')
        if (x % 9 < 4) rect(c, x, y + 1, 1, 2, '#4a6650')
      }
      // yamaçta ağaç kümeleri
      for (let i = 0; i < 26; i++) {
        const x = 6 + ((i * 53) % 290)
        const y = Math.round(top(x)) + 6 + ((i * 7) % 10)
        disc(c, x, y, 4, '#2e4436')
        rect(c, x - 2, y - 3, 2, 1, '#557a54')
      }
      // yamaç evleri: basamak basamak, beyaz ve pastel cephe, kiremit çatı, sarı ışıklı pencere
      const FACE = ['#e8e4da', '#d8c8a8', '#c8d4d0', '#e0c8b8']
      for (let x = 16; x < 300; x += 18 + Math.floor(r() * 8)) {
        const w = 12 + Math.floor(r() * 6)
        const h = 10 + Math.floor(r() * 8)
        const y = Math.round(top(x + w / 2)) + 10 + Math.floor(r() * 10)
        rect(c, x, y - h, w, h + 6, FACE[Math.floor(r() * FACE.length)])
        rect(c, x + w - 2, y - h, 2, h + 6, 'rgba(40,40,50,0.25)')
        for (let i = 0; i < 4; i++) rect(c, x - 1 + i, y - h - 1 - i, w + 2 - i * 2, 1, i % 2 ? '#9a4232' : '#8a3a2c')
        for (let wx = x + 2; wx < x + w - 2; wx += 4) rect(c, wx, y - h + 3, 2, 3, r() > 0.45 ? '#f2c860' : '#3e4a58')
      }
      // Çatalağzı bacası: kırmızı-beyaz kuşaklı, tepesinden duman
      const cx = 620
      for (let y = base - 120; y < base; y++) {
        const hw = 3 + Math.round((y - (base - 120)) / 40)
        rect(c, cx - hw, y, hw * 2, 1, Math.floor((y - (base - 120)) / 10) % 2 ? '#e8e4dc' : '#b83a2e')
      }
      for (let i = 0; i < 7; i++) disc(c, cx - 8 - i * 9, base - 128 - i * 3, 5 + i, `rgba(196,200,204,${0.55 - i * 0.06})`)
      // kömür yığınları: kara tepeler, üstünde parlak kırıntı
      for (const [hx, hw, hh] of [[300, 46, 22], [452, 34, 16], [560, 52, 26]] as const) {
        for (let x = -hw; x <= hw; x++) {
          const yy = Math.round(hh * (1 - (x * x) / (hw * hw)) + Math.sin(x * 0.7) * 1.2)
          rect(c, hx + x, base - yy, 1, yy + 4, '#1c1c20')
          if (x < 0 && (x * 7) % 5 === 0) rect(c, hx + x, base - yy + 1, 1, 1, '#6a6a72')
        }
        for (let i = 0; i < 6; i++) rect(c, hx - hw / 2 + ((i * 11) % hw), base - hh * 0.5 + ((i * 5) % 8), 1, 1, '#9a9aa4')
      }
      // maden kuyusu kuleleri (Kozlu, Üzülmez): koyu demir kafes, pencerelerde lamba ışığı
      headframe(c, 370, base, 108, '#2a2e32', '#f2b04a', 0.4)
      headframe(c, 505, base, 76, '#363a3e', '#f2b04a', 1.1)
      // bant konveyör: kuleden yığına eğik
      seg(c, 352, base - 30, 300, base - 22, '#2a2e32', 2)
      for (let x = 304; x < 350; x += 8) rect(c, x, base - 24 - (x - 304) * 0.15, 1, 24 + (x - 304) * 0.15, '#2a2e32')
      rect(c, 0, base, LAYER_W, B - base, s.mid)
      rect(c, 0, base, LAYER_W, 1, '#5a6e5a')
    }),
    near: layer((c) => {
      const r = rng(3904)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#4a4c52')
      // dekovil: iki ray, traversler
      for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 2, 4, 2, '#4a3a2e')
      rect(c, 0, base - 3, LAYER_W, 1, '#8a8e96')
      // liman vinci: kafes kule, makine dairesi, öne uzanan bom, sarkan kanca
      const vx = 470
      const VC = '#3a3e44'
      for (const k of [0, 1]) seg(c, vx + k * 22, base - 3, vx + 6 + k * 10, base - 70, VC, 2)
      for (let y = base - 66; y < base - 6; y += 10) {
        const f = (base - y) / 70
        seg(c, vx + f * 6, y, vx + 22 - f * 12, y + 10, VC)
        rect(c, vx + f * 6, y, 22 - f * 18, 1, VC)
      }
      rect(c, vx + 2, base - 84, 24, 14, '#d89a2a')
      rect(c, vx + 2, base - 84, 24, 2, '#f2c050')
      rect(c, vx + 18, base - 80, 5, 4, '#3e4a58')
      seg(c, vx + 14, base - 84, vx + 14, base - 100, VC, 2)
      seg(c, vx + 4, base - 80, vx - 70, base - 104, VC, 2)
      seg(c, vx + 14, base - 100, vx - 70, base - 104, VC)
      seg(c, vx + 14, base - 100, vx + 34, base - 82, VC)
      rect(c, vx + 32, base - 84, 6, 6, VC)
      rect(c, vx - 70, base - 104, 1, 46, '#2a2c30')
      rect(c, vx - 72, base - 58, 5, 2, '#2a2c30')
      rect(c, vx - 72, base - 56, 1, 3, '#2a2c30')
      // vagonetler: kömürle dolu, ray üstünde
      for (const x of [40, 72, 104, 250, 282]) {
        rect(c, x + 2, base - 4, 3, 2, '#1a1a1e')
        rect(c, x + 17, base - 4, 3, 2, '#1a1a1e')
        rect(c, x, base - 14, 22, 10, '#5a3e2e')
        rect(c, x, base - 14, 22, 1, '#7a5a42')
        rect(c, x + 1, base - 11, 20, 1, '#3e2a1e')
        for (let i = 0; i < 6; i++) disc(c, x + 3 + i * 3.2, base - 15, 2, '#1c1c20')
        rect(c, x + 5, base - 17, 1, 1, '#8a8a94')
        rect(c, x + 22, base - 9, 4, 1, '#2a2a2e')
      }
      // maden lambalı direkler: turuncu ışık
      for (const x of [170, 360, 600]) {
        rect(c, x, base - 34, 2, 34, '#2a2c30')
        rect(c, x - 3, base - 36, 8, 2, '#2a2c30')
        rect(c, x - 2, base - 34, 6, 3, '#f2a12e')
        disc(c, x + 1, base - 31, 6, 'rgba(242,170,60,0.18)')
      }
      // kıyı kayaları ve yabani otlar
      for (let x = 130; x < LAYER_W; x += 30 + Math.floor(r() * 20)) {
        if (x > 230 && x < 320) continue
        if (x > 440 && x < 500) continue
        disc(c, x, base - 1, 4 + Math.floor(r() * 3), '#34363c', true)
        rect(c, x - 2, base - 5, 3, 1, '#565a60')
        for (let i = 0; i < 3; i++) rect(c, x + 5 + i * 2, base - 3 - (i % 2) * 2, 1, 3 + (i % 2) * 2, '#3e5a36')
      }
    }),
  }
}

/** Aydın: Efes. Uzakta Panayır Dağı'nın yamacına oyulmuş Büyük Tiyatro ve Selçuk'taki tek Artemis sütunu (tepesinde leylek yuvası),
 * ortada Celsus Kütüphanesi'nin iki katlı cephesi ve zeytinlik, önde devrik sütun kaideleri, incir ağaçları ve selvi */
function aydinLayers(s: CityStyle, B: number): Layers {
  const MARBLE = '#f0ece2'
  const MARBLE_SH = '#c4beb0'
  const MARBLE_DK = '#8c8678'
  // yivli sütun: gövde, sağda gölge, tepede başlık, altta kaide
  const column = (c: Ctx, x: number, base: number, h: number, w: number) => {
    rect(c, x - 1, base - 2, w + 2, 2, MARBLE_SH)
    rect(c, x, base - h, w, h - 2, MARBLE)
    rect(c, x + w - 1, base - h, 1, h - 2, MARBLE_SH)
    for (let fx = x + 1; fx < x + w - 1; fx += 2) rect(c, fx, base - h + 2, 1, h - 5, 'rgba(120,112,98,0.25)')
    rect(c, x - 1, base - h - 2, w + 2, 2, MARBLE)
    rect(c, x - 2, base - h - 3, w + 4, 1, MARBLE_SH)
  }
  return {
    far: layer((c) => {
      // Aydın Dağları: mavi-gri sırtlar, ardında daha açık
      hills(c, '#c4d2e0', B - 176, 36, 2, 9101)
      hills(c, s.far, B - 140, 26, 3, 9102)
      // Panayır Dağı yamacına oyulmuş Büyük Tiyatro: yarım daire basamaklar, ortada sahne yapısı
      const tx = 300
      const ty = B - 100
      for (let r = 10; r <= 40; r += 3) {
        for (let a = 0; a <= 180; a += 2) {
          const rad = (a * Math.PI) / 180
          rect(c, tx + Math.cos(rad) * r * 1.5, ty - Math.sin(rad) * r * 0.85, 2, 1, r % 6 === 1 ? MARBLE : MARBLE_SH)
        }
      }
      rect(c, tx - 20, ty, 40, 3, MARBLE_SH)
      rect(c, tx - 26, ty - 6, 8, 9, MARBLE)
      rect(c, tx + 18, ty - 6, 8, 9, MARBLE)
      for (let i = 0; i < 5; i++) rect(c, tx - 14 + i * 7, ty - 5, 2, 7, MARBLE_DK)
      // Selçuk'taki tek Artemis sütunu: yüksek, tepesinde dal yığınından leylek yuvası ve bir leylek
      const ax = 110
      const ab = B - 96
      column(c, ax, ab, 62, 7)
      rect(c, ax - 2, ab - 66, 11, 1, MARBLE)
      for (let i = 0; i < 9; i++) rect(c, ax - 3 + i * 1.3, ab - 69 - (i % 3), 3, 2, '#7a5a3a')
      rect(c, ax + 1, ab - 76, 2, 7, '#f4f0ea')
      rect(c, ax + 1, ab - 77, 4, 1, '#e8582e')
      rect(c, ax + 3, ab - 78, 1, 1, '#1c1a20')
      // kıyıda Efes ovası: düz, açık yeşil
      rect(c, 0, B - 78, LAYER_W, B - (B - 78), '#9ab07a')
    }),
    mid: layer((c) => {
      const r = rng(9103)
      const base = B - 58
      rect(c, 0, base - 3, LAYER_W, B - base + 3, s.mid)
      // zeytinlik: gümüş yeşili yuvarlak ağaçlar, gövdeleri çarpık
      for (let x = 6; x < LAYER_W; x += 17 + Math.floor(r() * 12)) {
        if (x > 392 && x < 520) continue
        const y = base + 4 + Math.floor(r() * 8)
        rect(c, x, y - 4, 2, 8, '#5e4c3a')
        disc(c, x + 1, y - 8, 7, '#7e9a6a')
        disc(c, x - 1, y - 10, 4, '#a0b88a')
        for (let i = 0; i < 3; i++) rect(c, x - 4 + ((i * 5) % 9), y - 9 + ((i * 3) % 5), 1, 1, '#4e6a3e')
      }
      // Celsus Kütüphanesi: iki katlı sütunlu cephe, ortada kapılar, üstte alınlıklar
      const lx = 400
      const lw = 112
      const lh = 50
      rect(c, lx - 6, base - 4, lw + 12, 4, MARBLE_SH)
      rect(c, lx, base - lh, lw, lh - 4, '#e4dccb')
      rect(c, lx, base - lh, lw, 1, MARBLE)
      rect(c, lx + lw - 3, base - lh, 3, lh - 4, MARBLE_SH)
      // alt kat: sütunlar, üç kapı
      for (let i = 0; i < 6; i++) column(c, lx + 6 + i * 18, base - 4, 22, 5)
      for (const dx of [26, 50, 74]) rect(c, lx + dx, base - 24, 8, 20, '#3a3226')
      rect(c, lx, base - 28, lw, 2, MARBLE)
      // üst kat: daha ince sütunlar, nişler
      for (let i = 0; i < 6; i++) column(c, lx + 9 + i * 18, base - 28, 16, 4)
      for (const dx of [26, 50, 74]) {
        rect(c, lx + dx, base - 42, 8, 11, '#4e4234')
        rect(c, lx + dx + 1, base - 43, 6, 1, '#4e4234')
      }
      // alınlıklar
      for (let i = 0; i < 3; i++) {
        const px = lx + 14 + i * 36
        for (let k = 0; k < 8; k++) rect(c, px + k, base - 47 - Math.min(k, 7 - k), 20 - k * 2, 1, MARBLE)
      }
      // yıkık sütun sırası: Mermer Cadde
      for (let i = 0; i < 4; i++) column(c, 40 + i * 28, base - 2, 26 - ((i * 7) % 11), 5)
      rect(c, 0, base + 14, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // devrik sütun kütükleri ve kaideler
      for (const x of [30, 190, 340, 470, 590]) {
        rect(c, x, base - 8, 26, 8, MARBLE)
        rect(c, x, base - 8, 26, 1, '#fffcf4')
        rect(c, x + 22, base - 8, 4, 8, MARBLE_SH)
        for (let k = 0; k < 4; k++) rect(c, x + 3 + k * 6, base - 7, 1, 6, 'rgba(120,112,98,0.3)')
        rect(c, x + 28, base - 5, 7, 5, MARBLE)
        rect(c, x + 28, base - 5, 7, 1, '#fffcf4')
      }
      // incir ağaçları: geniş, parçalı yapraklı taç, morarmış meyveler
      for (const x of [110, 250, 410, 530]) {
        rect(c, x, base - 16, 3, 16, '#6a5438')
        rect(c, x - 3, base - 12, 3, 2, '#6a5438')
        disc(c, x + 1, base - 24, 10, '#4a7a3a')
        disc(c, x - 6, base - 20, 7, '#5a8a46')
        disc(c, x + 8, base - 20, 7, '#3e6a30')
        for (let i = 0; i < 5; i++) rect(c, x - 6 + i * 4, base - 22 + ((i * 3) % 7), 2, 2, i % 2 ? '#6a3a7a' : '#8a5a9a')
      }
      // selvi
      for (const x of [75, 300, 560]) {
        for (let y = 0; y < 38; y++) rect(c, x - Math.round(Math.sin((y / 38) * Math.PI) * 4), base - y, Math.round(Math.sin((y / 38) * Math.PI) * 8) + 1, 1, '#2e4a34')
        rect(c, x, base - 2, 2, 2, '#4a3a2a')
      }
    }),
  }
}

/** Mersin: Toroslar, denizde Kızkalesi, kıyıda Metropol kulesi ve apartmanlar, önde marina: yelkenli direkleri, palmiyeler */
function mersinLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      // Toroslar: mor-mavi sırtlar, tepelerinde ince kar
      hills(c, '#a8b2d2', B - 170, 40, 2, 3301)
      snowCaps(c, '#f2f4fa', B - 170, 40, 2, 3301)
      hills(c, s.far, B - 132, 26, 3, 3302)
      // Akdeniz: ufuk çizgisi, ışıltılar
      const sea = B - 96
      rect(c, 0, sea, LAYER_W, B - sea, '#3a8ab4')
      rect(c, 0, sea, LAYER_W, 1, '#d6f0f6')
      rect(c, 0, sea + 1, LAYER_W, 4, '#4c9cc4')
      for (let i = 0; i < 52; i++) rect(c, (i * 71) % LAYER_W, sea + 4 + ((i * 17) % 54), 4 + (i % 4) * 3, 1, i % 3 ? 'rgba(214,240,246,0.45)' : 'rgba(255,255,255,0.7)')
      // Kızkalesi: denizdeki adacıkta surlar ve burçlar
      const kx = 430
      const ky = sea + 14
      for (let x = -40; x <= 40; x++) rect(c, kx + x, ky - Math.round(5 * (1 - (x * x) / 1600)), 1, 6, '#8a7656')
      const WALL = '#d8c8a4'
      const SH = '#a8946e'
      rect(c, kx - 30, ky - 18, 60, 14, WALL)
      rect(c, kx + 22, ky - 18, 8, 14, SH)
      for (let x = kx - 30; x < kx + 30; x += 4) rect(c, x, ky - 21, 2, 3, WALL)
      for (const tx of [kx - 34, kx - 6, kx + 24]) {
        rect(c, tx, ky - 28, 10, 24, WALL)
        rect(c, tx + 8, ky - 28, 2, 24, SH)
        for (let x = tx; x < tx + 10; x += 4) rect(c, x, ky - 31, 2, 3, WALL)
        rect(c, tx + 4, ky - 20, 2, 4, '#4a3a2e')
      }
      rect(c, kx - 30, ky - 4, 60, 1, 'rgba(255,255,255,0.6)')
      // açıkta bir yelkenli
      rect(c, 150, sea + 9, 18, 3, '#f4f0e6')
      rect(c, 158, sea - 7, 1, 16, '#5a4a3a')
      for (let i = 0; i < 14; i++) rect(c, 159, sea - 6 + i, Math.round(i * 0.6), 1, '#fbf8f0')
    }),
    mid: layer((c) => {
      const r = rng(3303)
      const base = B - 58
      rect(c, 0, base - 4, LAYER_W, B - base + 4, s.mid)
      // kıyı şeridinin apartmanları: beyaz ve pastel, balkonlu
      const FACE = ['#f2ece0', '#e8d8b8', '#d8e4e4', '#f0d4bc', '#e4e0ec']
      for (let x = 0; x < LAYER_W; x += 16 + Math.floor(r() * 10)) {
        if (x > 236 && x < 300) continue
        const w = 14 + Math.floor(r() * 8)
        const h = 26 + Math.floor(r() * 34)
        rect(c, x, base - h, w, h, FACE[Math.floor(r() * FACE.length)])
        rect(c, x + w - 2, base - h, 2, h, 'rgba(40,40,60,0.2)')
        for (let wy = base - h + 4; wy < base - 4; wy += 6) {
          rect(c, x + 1, wy + 3, w - 3, 1, 'rgba(60,60,80,0.35)')
          for (let wx = x + 2; wx < x + w - 3; wx += 4) rect(c, wx, wy, 2, 3, r() > 0.3 ? '#4a6a8a' : '#f2d27a')
        }
      }
      // Mersin Metropol kulesi: ince, yüksek cam kule, tepesinde anten
      const mx = 268
      rect(c, mx - 8, base - 150, 16, 150, '#7aa4c4')
      rect(c, mx - 8, base - 150, 3, 150, '#b4d4ea')
      rect(c, mx + 5, base - 150, 3, 150, '#4a7494')
      for (let y = base - 146; y < base; y += 5) rect(c, mx - 8, y, 16, 1, 'rgba(30,60,90,0.35)')
      for (let i = 0; i < 6; i++) rect(c, mx - 8 + i, base - 151 - i, 16 - i * 2, 1, '#5a84a4')
      rect(c, mx, base - 172, 1, 16, '#3a4a5a')
      rect(c, mx - 1, base - 174, 3, 2, '#e8582e')
      // portakal bahçeleri: yuvarlak koyu yeşil ağaçlar, turuncu noktalar
      for (let x = 6; x < LAYER_W; x += 22 + Math.floor(r() * 14)) {
        const y = base + 8 + Math.floor(r() * 10)
        disc(c, x, y, 7, '#2e5a3a')
        disc(c, x - 2, y - 2, 4, '#3e7048')
        for (let i = 0; i < 4; i++) rect(c, x - 4 + ((i * 5) % 9), y - 3 + ((i * 3) % 6), 2, 2, '#f29a2a')
      }
      rect(c, 0, base + 20, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // marina iskelesi: tahta kalaslar
      rect(c, 0, base - 4, LAYER_W, 4, '#8a5a32')
      for (let x = 0; x < LAYER_W; x += 8) rect(c, x, base - 4, 1, 4, '#5e3a1e')
      // yelkenliler: beyaz gövde, ince direk, sarılı yelken; mavi bant
      for (const x of [30, 96, 330, 410, 520]) {
        rect(c, x, base - 12, 34, 8, '#f6f4ee')
        rect(c, x + 2, base - 5, 30, 1, '#2a6aa0')
        for (let i = 0; i < 4; i++) rect(c, x + i, base - 12 + i * 2, 1, 8 - i * 2, s.near)
        rect(c, x + 16, base - 70, 1, 58, '#d8d6d0')
        rect(c, x + 10, base - 20, 18, 3, '#e8e2d4')
        rect(c, x + 14, base - 26, 8, 6, '#2a6aa0')
        seg(c, x + 16, base - 70, x + 33, base - 12, 'rgba(220,220,220,0.6)')
      }
      // palmiyeler
      for (const x of [200, 260, 470, 600]) palm(c, x, base - 2, '#2a3a2e')
      // deniz feneri: beyaz-kırmızı kuşaklı, kıyının ucunda
      const fx = 160
      for (let y = base - 64; y < base - 4; y++) {
        const hw = 4 + Math.round((y - (base - 64)) / 20)
        rect(c, fx - hw, y, hw * 2, 1, Math.floor((y - (base - 64)) / 10) % 2 ? '#f4f0ea' : '#d0402a')
      }
      rect(c, fx - 5, base - 72, 10, 8, '#3a3a44')
      rect(c, fx - 3, base - 70, 6, 4, '#ffe08a')
      disc(c, fx, base - 68, 8, 'rgba(255,230,140,0.2)')
      // kumsal şemsiyeleri
      for (let x = 290; x < 320; x += 24) {
        rect(c, x, base - 18, 1, 14, '#5a4a3a')
        for (let i = 0; i < 7; i++) rect(c, x - Math.round(i * 1.5), base - 24 + i, Math.round(i * 3) + 1, 1, i % 2 ? '#f4f0ea' : '#e8582e')
      }
    }),
  }
}

/** Balıkesir: Kaz Dağları’nın çamlı sırtı, gökte pelikanlar ve leylekler, Manyas’ın sazlığı; Ayvalık’ın taş evleri, zeytinlik ve Saat Kulesi */
function balikesirLayers(s: CityStyle, B: number): Layers {
  // gökte süzülen kuş: açık kanat, gövde, gaga; pelikanda turuncu gaga ve kara kanat ucu, leylekte kırmızı gaga
  const bird = (c: Ctx, x: number, y: number, k: number, pelican: boolean) => {
    const W = pelican ? '#f4f4f0' : '#f8f6f2'
    const TIP = '#24262c'
    for (let i = 0; i <= k; i++) {
      const dy = Math.round((i * i) / (k * 1.6))
      rect(c, x - i, y - dy, 1, 2, i > k - 3 ? TIP : W)
      rect(c, x + 4 + i, y - dy, 1, 2, i > k - 3 ? TIP : W)
    }
    rect(c, x - 1, y, 7, 2, W)
    if (pelican) {
      rect(c, x + 6, y, 5, 1, '#f29a3a')
      rect(c, x + 6, y + 1, 3, 1, '#e87a2a')
    } else {
      rect(c, x + 6, y, 3, 1, '#d8402a')
      rect(c, x - 5, y + 1, 4, 1, '#d8402a')
    }
  }
  return {
    far: layer((c) => {
      // Kaz Dağları: mavi-gri sırtlar, ardında daha açık; sırt boyunca çam ormanı
      hills(c, '#b8cadc', B - 178, 42, 2, 1001)
      hills(c, s.far, B - 138, 28, 3, 1002)
      const r = rng(1003)
      for (let x = 0; x < LAYER_W; x += 4 + Math.floor(r() * 4)) {
        const t = (x / LAYER_W) * Math.PI * 2
        if (Math.sin(t * 3 + 1.1) < -0.2) continue
        const y = B - 112 - Math.floor(r() * 10)
        for (let i = 0; i < 10; i++) rect(c, x - Math.floor(i / 2), y + i, 1 + i, 1, i % 3 === 2 ? '#3e6248' : '#4a7054')
      }
      // Manyas Gölü: ufukta parlak şerit, kıyısında sazlık
      const lake = B - 92
      rect(c, 0, lake, LAYER_W, B - lake, '#7aa8c4')
      rect(c, 0, lake, LAYER_W, 1, '#e4f2f8')
      for (let i = 0; i < 30; i++) rect(c, (i * 83) % LAYER_W, lake + 3 + ((i * 13) % 14), 4 + (i % 3) * 3, 1, 'rgba(230,244,250,0.55)')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 3 + Math.floor(r() * 5)
        rect(c, x, lake + 18 - h, 1, h, x % 6 ? '#8a9a5a' : '#a8a86a')
      }
      // gökte süzülen pelikanlar ve leylekler
      bird(c, 120, B - 186, 9, true)
      bird(c, 150, B - 176, 8, true)
      bird(c, 96, B - 170, 7, true)
      bird(c, 420, B - 192, 8, false)
      bird(c, 448, B - 182, 6, false)
      bird(c, 560, B - 166, 7, true)
    }),
    mid: layer((c) => {
      const r = rng(1004)
      const base = B - 58
      rect(c, 0, base - 3, LAYER_W, B - base + 3, s.mid)
      // zeytinlik: gümüş yeşili yuvarlak tepeler, çarpık gövdeler
      for (let x = 4; x < LAYER_W; x += 15 + Math.floor(r() * 12)) {
        if (x > 200 && x < 420) continue
        const y = base + 6 + Math.floor(r() * 8)
        rect(c, x, y - 4, 2, 8, '#5e4c3a')
        disc(c, x + 1, y - 8, 7, '#7e9a6a')
        disc(c, x - 1, y - 10, 4, '#a0b88a')
        for (let i = 0; i < 3; i++) rect(c, x - 4 + ((i * 5) % 9), y - 9 + ((i * 3) % 5), 1, 1, '#2e3a2a')
      }
      // Ayvalık taş evleri: kesme taş, kiremit çatı, pencere söveleri ve renkli kepenkler
      const STONE = ['#d8c8a8', '#cbb894', '#e2d4b6']
      const SHUT = ['#3a7a8a', '#8a3a3a', '#4a6a3a', '#3a5a8a']
      for (let x = 200; x < 420; x += 24 + Math.floor(r() * 6)) {
        if (x > 286 && x < 330) continue
        const w = 20 + Math.floor(r() * 4)
        const h = 24 + Math.floor(r() * 12)
        rect(c, x, base - h, w, h, STONE[Math.floor(r() * 3)])
        rect(c, x + w - 2, base - h, 2, h, 'rgba(90,70,40,0.25)')
        for (let ky = base - h + 4; ky < base; ky += 5) rect(c, x, ky, w, 1, 'rgba(120,96,60,0.18)')
        const sc = SHUT[Math.floor(r() * SHUT.length)]
        for (const wy of [base - h + 5, base - h + 15]) {
          if (wy > base - 10) continue
          for (let wx = x + 3; wx < x + w - 5; wx += 7) {
            rect(c, wx - 1, wy - 1, 5, 7, '#f0e6d0')
            rect(c, wx, wy, 3, 5, sc)
          }
        }
        rect(c, x + Math.floor(w / 2) - 2, base - 8, 4, 8, '#5a3e2a')
        for (let i = 0; i < 6; i++) rect(c, x - 2 + i, base - h - 1 - i, w + 4 - i * 2, 1, i % 2 ? '#a8462e' : '#b85a3a')
      }
      // Saat Kulesi: Galata’yı andıran yuvarlak taş gövde, şerefe, sivri külah, saat yüzü
      const tx = 308
      rect(c, tx - 9, base - 4, 18, 4, '#9a8a70')
      rect(c, tx - 7, base - 62, 14, 58, '#d8c4a0')
      rect(c, tx - 7, base - 62, 3, 58, '#ecdcbc')
      rect(c, tx + 4, base - 62, 3, 58, '#a8946e')
      for (const dy of [-22, -40]) rect(c, tx - 7, base + dy, 14, 1, '#b09a78')
      for (const dy of [-16, -32, -50]) rect(c, tx - 1, base + dy, 2, 4, '#4a3a2e')
      rect(c, tx - 9, base - 64, 18, 2, '#8a7660')
      rect(c, tx - 9, base - 68, 18, 4, '#d8c4a0')
      for (let x = tx - 9; x < tx + 9; x += 3) rect(c, x, base - 70, 2, 2, '#d8c4a0')
      for (let i = 0; i < 16; i++) rect(c, tx - 8 + Math.round(i / 2), base - 71 - i, 16 - i, 1, i % 4 === 1 ? '#6e788c' : '#5a6478')
      rect(c, tx, base - 91, 1, 4, '#f2c14e')
      disc(c, tx, base - 56, 3, '#f4ead8')
      rect(c, tx, base - 58, 1, 2, '#2a2420')
      rect(c, tx, base - 56, 2, 1, '#2a2420')
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // Manyas sazlığı: uzun kamışlar, kahverengi püsküllü saz başları
      const r = rng(1005)
      for (let x = 0; x < LAYER_W; x += 2) {
        if ((x > 120 && x < 200) || (x > 360 && x < 450)) continue
        const h = 10 + Math.floor(r() * 16)
        const bend = r() > 0.5 ? 1 : 0
        rect(c, x, base - h, 1, h, x % 4 ? '#6e8a4a' : '#8aa25a')
        if (bend) rect(c, x + 1, base - h - 1, 1, 2, '#6e8a4a')
        if (r() > 0.78) rect(c, x, base - h - 4, 2, 5, '#7a4e2a')
      }
      // zeytin ağaçları: geniş, gümüşî taç
      for (const x of [150, 400]) {
        rect(c, x, base - 18, 4, 18, '#5a4632')
        rect(c, x - 3, base - 14, 4, 2, '#5a4632')
        rect(c, x + 3, base - 16, 4, 2, '#5a4632')
        disc(c, x + 2, base - 26, 11, '#6e8a5e')
        disc(c, x - 6, base - 22, 7, '#86a074')
        disc(c, x + 10, base - 22, 7, '#5e7a50')
        for (let i = 0; i < 6; i++) rect(c, x - 6 + i * 3, base - 26 + ((i * 5) % 8), 2, 1, i % 2 ? '#2e3a2a' : '#a8bc94')
      }
      // sazlıkta bir leylek: uzun kırmızı bacaklar
      const sx = 446
      rect(c, sx, base - 10, 1, 10, '#d8402a')
      rect(c, sx + 2, base - 10, 1, 10, '#d8402a')
      rect(c, sx - 3, base - 17, 9, 7, '#f4f2ee')
      rect(c, sx - 4, base - 15, 5, 4, '#24262c')
      rect(c, sx + 4, base - 24, 2, 8, '#f4f2ee')
      rect(c, sx + 4, base - 25, 3, 2, '#f4f2ee')
      rect(c, sx + 7, base - 24, 4, 1, '#d8402a')
    }),
  }
}

/** Elazığ: karlı dağlar ve Hazar Gölü, kayalık tepede Harput Kalesi ve surları, eğri tuğla minare, Buzluk Mağarası’nın buzlu ağzı; önde bağlar */
function elazigLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      // Doğu Toroslar: karlı sıra
      hills(c, '#b4bcd4', B - 176, 44, 2, 2301)
      snowCaps(c, '#f4f6fc', B - 176, 44, 2, 2301)
      hills(c, s.far, B - 136, 26, 3, 2302)
      snowCaps(c, '#e8ecf6', B - 136, 26, 3, 2302)
      // Hazar Gölü: koyu lacivert, ışıltılı; kıyıda yeşil şerit
      const lake = B - 94
      rect(c, 0, lake, LAYER_W, B - lake, '#3a5a94')
      rect(c, 0, lake, LAYER_W, 1, '#cfe2f4')
      rect(c, 0, lake + 1, LAYER_W, 3, '#4a6aa4')
      for (let i = 0; i < 40; i++) rect(c, (i * 67) % LAYER_W, lake + 5 + ((i * 19) % 26), 3 + (i % 4) * 2, 1, i % 3 ? 'rgba(207,226,244,0.4)' : 'rgba(255,255,255,0.6)')
      rect(c, 0, lake + 30, LAYER_W, 4, '#6a7a5a')
    }),
    mid: layer((c) => {
      const r = rng(2303)
      const base = B - 58
      rect(c, 0, base - 4, LAYER_W, B - base + 4, s.mid)
      // Harput: kayalık tepe; bal rengi taş katmanları
      const hx = 150
      for (let x = -112; x <= 112; x++) {
        const ax = Math.abs(x)
        // düz tepeli kayalık: ortası yayla, yamaçlar kırık kırık iner
        const slope = ax < 54 ? 0 : (ax - 54) / 58
        const jag = ((x * 37) % 7) - 3 + (((x >> 3) * 13) % 5)
        const h = Math.max(0, Math.round(72 * (1 - slope * slope * 0.9) - slope * 6 + (ax < 54 ? 0 : jag * 0.8)))
        rect(c, hx + x, base - h, 1, h, x > 18 ? '#8e7858' : '#a08a6a')
        if (h > 4) rect(c, hx + x, base - h, 1, 2, x > 18 ? '#ae9876' : '#c8b08a')
        // kaya katmanları: yatay kırık çizgiler, gölgeli yüzler
        for (let ly = 14; ly < h - 4; ly += 13) {
          const o = ((Math.floor((x + ly * 3) / 9) * 7) % 5) - 2
          if ((x + ly) % 11 < 8) rect(c, hx + x, base - ly + o, 1, 2, '#6e5a42')
        }
      }
      // kale surları ve burçlar: tepenin üstünde
      const WALL = '#d8c09a'
      const WSH = '#9a8262'
      const top = base - 70
      rect(c, hx - 56, top - 2, 112, 4, '#8e7a5c')
      rect(c, hx - 48, top - 14, 96, 14, WALL)
      rect(c, hx - 48, top - 2, 96, 2, WSH)
      for (let x = hx - 48; x < hx + 48; x += 4) rect(c, x, top - 17, 2, 3, WALL)
      for (const tx of [hx - 54, hx - 18, hx + 14, hx + 44]) {
        rect(c, tx, top - 26, 12, 26, WALL)
        rect(c, tx + 10, top - 26, 2, 26, WSH)
        for (let x = tx; x < tx + 12; x += 4) rect(c, x, top - 29, 2, 3, WALL)
        rect(c, tx + 5, top - 18, 2, 4, '#4a3a2e')
      }
      rect(c, hx - 4, top - 10, 7, 10, '#4a3a2e')
      // Ulu Cami'nin eğri tuğla minaresi: tepenin yamacında, sağa yatık
      const mx = 260
      for (let i = 0; i < 46; i++) {
        const lean = Math.round(i * 0.14)
        rect(c, mx + lean, base - i, 7, 1, i % 5 === 0 ? '#8a4a2e' : '#b4643e')
        rect(c, mx + lean + 5, base - i, 2, 1, '#8a4a2e')
      }
      rect(c, mx + 5, base - 49, 11, 3, '#cc7c52')
      for (let i = 0; i < 7; i++) rect(c, mx + 7 + Math.round(i / 2), base - 50 - i, 7 - i, 1, '#6a6a74')
      rect(c, mx + 6, base - 18, 9, 18, '#c8a07a')
      rect(c, mx + 6, base - 18, 9, 1, '#9a7454')
      // eski Harput evleri: düz damlı, kerpiç ve taş
      for (let x = 300; x < LAYER_W - 10; x += 22 + Math.floor(r() * 10)) {
        if (x > 440 && x < 560) continue
        house(c, x, base, 16 + Math.floor(r() * 6), 14 + Math.floor(r() * 10), r() > 0.5 ? '#c8b090' : '#b49a7a', '#3a3040', r, 'flat')
      }
      // Buzluk Mağarası: kaya yüzünde karanlık ağız, kenarında buz sarkıtları ve kırağı
      const cx = 500
      for (let x = -56; x <= 56; x++) {
        const h = Math.round(48 * Math.pow(1 - (x / 56) ** 2, 0.6))
        rect(c, cx + x, base - h, 1, h, '#8a7e76')
        if (h > 4) rect(c, cx + x, base - h, 1, 2, '#e8f2fa')
      }
      for (let y = 0; y < 26; y++) {
        const hw = Math.round(14 * Math.sqrt(Math.max(0, 1 - ((y - 26) / 26) ** 2)))
        rect(c, cx - hw, base - y, hw * 2, 1, '#1e2a3a')
      }
      rect(c, cx - 15, base - 27, 30, 2, '#d8eefa')
      for (let i = 0; i < 9; i++) {
        const ix = cx - 13 + i * 3
        const len = 3 + ((i * 5) % 6)
        for (let k = 0; k < len; k++) rect(c, ix + (k > len / 2 ? 1 : 0), base - 26 + k, k > len - 2 ? 1 : 2, 1, k < 2 ? '#eaf8ff' : '#9cd4f0')
      }
      for (let i = 0; i < 6; i++) rect(c, cx - 10 + i * 4, base - 3, 3, 3, '#cfe8f6')
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // öküzgözü bağları: kazıklara sarılı asmalar, koyu mor salkımlar
      for (let x = 0; x < LAYER_W; x += 12) {
        if ((x > 190 && x < 300) || (x > 470 && x < 540)) continue
        rect(c, x + 5, base - 14, 1, 14, '#5a4632')
        disc(c, x + 5, base - 13, 4, '#4e6a36')
        disc(c, x + 3, base - 11, 3, '#5e7a40')
        rect(c, x + 6, base - 10, 2, 3, '#4a2a5a')
        rect(c, x + 7, base - 7, 1, 1, '#4a2a5a')
      }
      rect(c, 0, base - 12, LAYER_W, 1, 'rgba(90,70,50,0.5)')
      // kavaklar
      for (const x of [210, 250, 290, 505]) {
        for (let y = 0; y < 50; y++) {
          const w = Math.round(Math.sin((y / 50) * Math.PI) * 4)
          rect(c, x - w, base - y, w * 2 + 1, 1, y % 5 === 0 ? '#5a7a3a' : '#4a6a30')
        }
        rect(c, x, base - 3, 1, 3, '#5a4632')
      }
      // kayısı ağacı: çiçekli değil meyveli, turuncu benekli
      const ax = 520
      rect(c, ax + 6, base - 16, 3, 16, '#5a4030')
      disc(c, ax + 7, base - 24, 10, '#4e7a3a')
      disc(c, ax + 1, base - 21, 6, '#5e8a44')
      for (let i = 0; i < 7; i++) rect(c, ax + i * 3, base - 28 + ((i * 7) % 11), 2, 2, '#f29a3a')
    }),
  }
}

/** Afyon: ufukta yayla ve Frig Vadisi'nin peri bacaları; ortada sarp kara volkanik kayanın tepesinde Afyon Kalesi,
 *  eteğinde kubbeli kaplıcalar ve termal oteller, yükselen buhar; yanda Aslantaş; önde mermer ocağı, çınar ve söğüt */
function afyonLayers(s: CityStyle, B: number): Layers {
  // buhar bulutu: üst üste binen soluk diskler (aşağıda yoğun, yukarı inceler)
  const steamCloud = (c: Ctx, x: number, y: number, h: number, seed: number) => {
    const r = rng(seed)
    for (let i = 0; i < h; i += 3) {
      const k = i / h
      const dx = Math.round(Math.sin(i * 0.18 + seed) * (2 + k * 5))
      const rad = Math.round(2 + k * 5 + r() * 2)
      disc(c, x + dx, y - i, rad, k < 0.5 ? 'rgba(250,250,252,0.5)' : 'rgba(250,250,252,0.32)')
    }
  }
  return {
    far: layer((c) => {
      // Emir Dağları: soluk mavi sırt, önünde yayla
      hills(c, '#c0c8dc', B - 168, 30, 2, 4501)
      hills(c, s.far, B - 128, 18, 3, 4502)
      // Frig Vadisi: tüf kayalar ve peri bacası gibi sivri kuleler (krem-pembe), tepelerinde koyu şapka
      const r = rng(4503)
      for (let x = 0; x < LAYER_W; x += 7 + Math.floor(r() * 12)) {
        const t = (x / LAYER_W) * Math.PI * 2
        if (Math.sin(t * 2 + 0.6) < 0.1) continue
        const h = 10 + Math.floor(r() * 20)
        const w = 3 + Math.floor(r() * 3)
        const lean = (r() - 0.5) * 0.12
        const base = B - 100
        for (let i = 0; i < h; i++) {
          // tabanı geniş, ucu yuvarlak sivri tüf kule; yer yer hafif eğik
          const hw = Math.max(1, Math.round(w * Math.sqrt(1 - (i / h) ** 1.6)))
          const cx = x + Math.round(i * lean * 4)
          rect(c, cx - hw, base - i, hw * 2, 1, '#d8c4ae')
          rect(c, cx + hw - 1, base - i, 1, 1, '#b8a08c')
        }
        // bazılarının tepesinde bazalt şapka
        if (r() > 0.55) rect(c, x + Math.round(h * lean * 4) - 2, base - h - 1, 4, 2, '#6a5e5a')
      }
      rect(c, 0, B - 100, LAYER_W, B, '#b6b4c0')
      rect(c, 0, B - 100, LAYER_W, 1, '#cfccd6')
    }),
    mid: layer((c) => {
      const r = rng(4504)
      const base = B - 58
      rect(c, 0, base - 4, LAYER_W, B - base + 4, s.mid)
      // Afyon Kalesi: ovadan birden yükselen sarp, kara volkanik kaya; dik yüzler ve kırık dişli sırt
      const kx = 300
      const ROCK = '#2c2a30'
      const ROCK_L = '#4a4650'
      const ROCK_D = '#1c1a20'
      for (let x = -48; x <= 48; x++) {
        const ax = Math.abs(x)
        // dik yamaç: tepede dar düzlük (surun oturduğu), etek hızla genişler; yamaçta kırık dişler
        const slope = ax < 15 ? 0 : (ax - 15) / 33
        const jag = ((x * 53) % 9) - 4 + (((x >> 2) * 17) % 5)
        const h = Math.max(0, Math.round(ax < 15 ? 92 + Math.abs(jag) * 0.3 : 92 * (1 - Math.pow(slope, 1.4) * 0.94) + jag * 0.9))
        rect(c, kx + x, base - h, 1, h, x > 6 ? ROCK_D : ROCK)
        // sol üstten ışık: sol yüzde açık kenar
        if (x < 0 && h > 3) rect(c, kx + x, base - h, 1, 2, ROCK_L)
        // kaya çatlakları: dikey sütunlar (bazalt), yer yer yatay kırık
        if (x % 7 === 0 && h > 12) rect(c, kx + x, base - h + 6, 1, h - 10, x > 6 ? '#121016' : '#3a3640')
        for (let ly = 18; ly < h - 6; ly += 17) if ((x + ly) % 9 < 5) rect(c, kx + x, base - ly + (((x + ly) * 3) % 4), 1, 1, '#4e4a56')
      }
      // tepedeki sur: dar sırta oturan burçlar ve mazgallı duvar, kayaya kaynaşmış kahverengi-gri taş
      const WALL = '#8a7e70'
      const WSH = '#5e544a'
      const peak = base - 91
      rect(c, kx - 18, peak - 9, 36, 10, WALL)
      rect(c, kx + 8, peak - 9, 10, 10, WSH)
      for (let x = kx - 18; x < kx + 18; x += 4) rect(c, x, peak - 12, 2, 3, WALL)
      for (const tx of [kx - 22, kx - 3, kx + 14]) {
        rect(c, tx, peak - 18, 8, 19, WALL)
        rect(c, tx + 6, peak - 18, 2, 19, WSH)
        for (let x = tx; x < tx + 8; x += 3) rect(c, x, peak - 20, 2, 2, WALL)
        rect(c, tx + 3, peak - 13, 2, 3, '#2a2420')
      }
      // tepede bayrak
      rect(c, kx + 1, peak - 30, 1, 12, '#3a3030')
      rect(c, kx + 2, peak - 30, 6, 4, '#d0302a')
      rect(c, kx + 4, peak - 29, 1, 1, '#ffffff')
      // Aslantaş: Frig kaya mezarı; üçgen alınlıklı kaya yüzü, kapının iki yanında şaha kalkmış aslan kabartması
      const ax = 108
      for (let x = -26; x <= 26; x++) {
        const h = Math.round(46 - Math.abs(x) * 0.5 - ((x * 29) % 5))
        rect(c, ax + x, base - h, 1, h, x > 8 ? '#a89480' : '#c4ae98')
        if (h > 3 && x < 8) rect(c, ax + x, base - h, 1, 1, '#dcc8b0')
      }
      rect(c, ax - 14, base - 30, 28, 30, '#b8a28c')
      for (let i = 0; i < 7; i++) rect(c, ax - 14 + i * 2, base - 31 - i, 28 - i * 4, 1, '#ccb69e')
      rect(c, ax - 3, base - 20, 6, 20, '#3a3028')
      rect(c, ax - 3, base - 20, 6, 1, '#7a6a58')
      for (const k of [-1, 1]) {
        const lx = ax + k * 9
        // aslan: gövde dik, ön ayaklar kapıya doğru, kabarık yele
        rect(c, lx - 2, base - 22, 4, 14, '#8e7a66')
        disc(c, lx - k, base - 23, 3, '#8e7a66')
        rect(c, lx - k * 4, base - 21, 3, 2, '#8e7a66')
        rect(c, lx - k * 4, base - 16, 3, 2, '#8e7a66')
        rect(c, lx - 2, base - 8, 4, 8, '#8e7a66')
        rect(c, lx + k * 2, base - 12, 2, 6, '#7a6656')
        rect(c, lx - k * 2, base - 25, 1, 1, '#4a3a2e')
      }
      // kaplıca ve termal oteller: kayanın eteğinde kubbeli hamamlar, birkaç katlı otel blokları
      const DOME = ['#e8e4dc', '#d8d2c6', '#f0ece4']
      for (let x = 190; x < 450; x += 22 + Math.floor(r() * 10)) {
        if (x > 262 && x < 340) continue
        if (r() > 0.45) {
          // hamam: alçak taş gövde, büyük kurşun kubbe, tepesinde yıldız penceresi
          const w = 18
          rect(c, x, base - 12, w, 12, '#d4c8b4')
          rect(c, x + w - 2, base - 12, 2, 12, '#a89c88')
          dome(c, x + w / 2, base - 12, 8, '#8a96a4')
          disc(c, x + w / 2 - 2, base - 17, 2, '#a8b4c2', true)
          for (let k = 0; k < 3; k++) rect(c, x + w / 2 - 4 + k * 4, base - 16, 1, 1, '#f6f2c8')
          rect(c, x + w / 2 - 2, base - 7, 4, 7, '#4a3a2e')
          steamCloud(c, x + w / 2, base - 26, 30 + Math.floor(r() * 16), x)
        } else {
          // termal otel: açık renk blok, sıra sıra balkon ve pencere
          const w = 16 + Math.floor(r() * 6)
          const h = 26 + Math.floor(r() * 16)
          const col = DOME[Math.floor(r() * 3)]
          rect(c, x, base - h, w, h, col)
          rect(c, x + w - 2, base - h, 2, h, 'rgba(80,80,100,0.25)')
          for (let wy = base - h + 3; wy < base - 5; wy += 5) {
            rect(c, x + 1, wy + 3, w - 2, 1, '#9ab0c0')
            for (let wx = x + 2; wx < x + w - 3; wx += 4) rect(c, wx, wy, 2, 3, '#3a7a8a')
          }
          rect(c, x - 1, base - h - 1, w + 2, 1, '#8a8a94')
          if (r() > 0.5) steamCloud(c, x + w - 4, base - h - 4, 18, x + 7)
        }
      }
      // Ulu Cami'nin minaresi: eski şehirde ince taş gövde
      minaret(c, 470, base, 52, '#d8ccb8', 4)
      for (let x = 482; x < LAYER_W - 6; x += 18 + Math.floor(r() * 8)) house(c, x, base, 14 + Math.floor(r() * 4), 12 + Math.floor(r() * 8), r() > 0.5 ? '#e4d8c4' : '#cdbca2', '#3a3040', r)
      for (let x = 8; x < 70; x += 18 + Math.floor(r() * 8)) house(c, x, base, 14 + Math.floor(r() * 4), 12 + Math.floor(r() * 8), r() > 0.5 ? '#e4d8c4' : '#cdbca2', '#3a3040', r)
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(4505)
      // mermer ocağı: kesilmiş beyaz ve kaymaktaşı bloklar, gri damarlı; üst üste ve yan yana
      const MARBLE = ['#f2f0ec', '#e6e2da', '#ece4d4']
      for (const [x0, n] of [[20, 3], [250, 4], [470, 3]] as const) {
        let x = x0
        for (let i = 0; i < n; i++) {
          const w = 14 + Math.floor(r() * 8)
          const h = 9 + Math.floor(r() * 6)
          const col = MARBLE[Math.floor(r() * 3)]
          rect(c, x, base - h, w, h, col)
          rect(c, x, base - h, w, 1, '#ffffff')
          rect(c, x + w - 2, base - h + 1, 2, h - 1, '#b8b4ac')
          for (let k = 0; k < 2; k++) {
            const vy = base - h + 2 + Math.floor(r() * (h - 3))
            for (let j = 0; j < w - 4; j += 2) rect(c, x + 1 + j, vy + ((j >> 1) % 2), 2, 1, '#a8a4a0')
          }
          // ikinci kat blok
          if (i === 1) {
            const w2 = w - 4
            rect(c, x + 2, base - h - 8, w2, 8, MARBLE[(i + 1) % 3])
            rect(c, x + 2, base - h - 8, w2, 1, '#ffffff')
            rect(c, x + w2, base - h - 7, 2, 7, '#b8b4ac')
          }
          x += w + 1
        }
      }
      // çınar: kalın, alacalı gövde, geniş yuvarlak taç
      for (const x of [140, 400]) {
        rect(c, x, base - 22, 5, 22, '#b4a48c')
        for (let k = 0; k < 4; k++) rect(c, x + (k % 2) * 2, base - 20 + k * 5, 2, 2, '#ddd0b8')
        rect(c, x - 4, base - 18, 5, 2, '#9a8a72')
        disc(c, x + 2, base - 32, 13, '#4e7a3a')
        disc(c, x - 8, base - 26, 8, '#5e8a44')
        disc(c, x + 12, base - 27, 8, '#46703a')
        disc(c, x - 2, base - 38, 7, '#6e9a50')
        for (let i = 0; i < 8; i++) rect(c, x - 9 + i * 3, base - 34 + ((i * 7) % 10), 2, 1, i % 2 ? '#2e4a26' : '#8aae64')
      }
      // söğüt: çay kıyısında sarkık dallar
      for (const x of [200, 340, 560]) {
        rect(c, x + 6, base - 14, 3, 14, '#5a4a36')
        disc(c, x + 7, base - 22, 9, '#6a8e4a')
        disc(c, x + 4, base - 25, 5, '#86a65a')
        for (let i = -9; i <= 9; i += 2) {
          const len = 9 + Math.floor(r() * 7) - Math.abs(i) / 2
          rect(c, x + 7 + i, base - 22 + Math.floor(Math.sqrt(Math.max(0, 81 - i * i)) * 0.6), 1, len, i % 4 ? '#7a9a52' : '#9ab866')
        }
      }
    }),
  }
}

/** Adıyaman: gün doğumunda Nemrut Dağı, tepesinde çakıl tümülüs, terasta taş heykeller ve dibine düşmüş başları; Fırat vadisi;
 * Cendere'nin tek kemerli Roma köprüsü ve sütunları, Perre'nin kaya mezarları, düz damlı evler; önde tütün dizileri ve fıstık ağaçları */
function adiyamanLayers(s: CityStyle, B: number): Layers {
  // Nemrut'un taş başı: sivri külahlı (tiara) yüz, sol yüz ılık, sağ yüz gölge; h: yüz boyu
  const head = (c: Ctx, x: number, base: number, h: number, lit: string, mid: string, dark: string) => {
    const w = Math.max(3, Math.round(h * 0.7))
    rect(c, x, base - h, w, h, mid)
    rect(c, x, base - h, Math.max(1, Math.round(w * 0.4)), h, lit)
    rect(c, x + w - 1, base - h, 1, h, dark)
    const cap = Math.round(h * 0.9)
    for (let i = 0; i < cap; i++) {
      const k = i / cap
      const iw = Math.max(1, Math.round(w * (1 - k * 0.8)))
      rect(c, x + Math.round((w - iw) * 0.35), base - h - 1 - i, iw, 1, i % 3 === 0 ? dark : k < 0.5 ? mid : lit)
    }
    if (h >= 5) {
      rect(c, x + 1, base - h + Math.round(h * 0.35), 1, 1, dark)
      rect(c, x + w - 2, base - h + Math.round(h * 0.35), 1, 1, dark)
      rect(c, x + Math.floor(w / 2), base - h + Math.round(h * 0.45), 1, Math.max(1, Math.round(h * 0.25)), dark)
    }
  }
  return {
    far: layer((c) => {
      // Toros sırtları: gün doğumunun pembesine bürünmüş, arkada daha soluk
      hills(c, '#d6aab0', B - 140, 22, 2, 5101)
      hills(c, '#c0949e', B - 122, 14, 3, 5102)
      // Nemrut Dağı katman boyunca iki kez (doğu ve batı terası): uzak katman 0,12 hızla kaydığından tek tümülüs
      // bölümün yarısında kadraj dışında kalıyordu; 320 piksel arayla kamera hemen her yerde birini görür
      const wrap = (x: number) => ((x % LAYER_W) + LAYER_W) % LAYER_W
      const nemrut = (cx: number, terrace: -1 | 1) => {
        // geniş omuzlu kütle, sol yamaç ışıkta, sağ yamaç gölgede; katman kenarından taşan yamaç öbür uca sarar
        const top = B - 146
        for (let x = -150; x <= 150; x++) {
          const ax = Math.abs(x)
          const y = Math.round(top + 18 + ax * 0.3 + Math.sin(x * 0.11) * 2 + Math.sin(x * 0.37) * 1.2)
          rect(c, wrap(cx + x), y, 1, B - y, x < -20 ? '#b08a92' : x < 30 ? '#a07e8a' : '#8c6c7c')
          if (x < -10 && (x * 7) % 11 === 0) rect(c, wrap(cx + x), y + 2, 1, 6 + (ax % 7), '#c49ca0')
        }
        // tümülüs: tepede yığma çakıl konisi, ışıklı sol yüz, ince çakıl benekleri
        for (let x = -42; x <= 42; x++) {
          const y = Math.round(top + Math.abs(x) * 0.42 + (Math.abs(x) > 34 ? (Math.abs(x) - 34) * 0.5 : 0))
          rect(c, cx + x, y, 1, top + 24 - y, x < -6 ? '#e4c8b0' : x < 10 ? '#d2b6a2' : '#b49a90')
          if ((x * 13) % 5 === 0) rect(c, cx + x, y + 3 + ((x * 7) % 9 + 9) % 9, 1, 1, x < 0 ? '#f4dcc4' : '#9a8078')
        }
        rect(c, cx - 3, top, 6, 1, '#f6e2cc')
        // teras: sırt sırta oturan taş heykeller (başsız gövdeler), önlerinde yere düşmüş başlar
        const tx = terrace < 0 ? cx - 92 : cx + 26
        const ty = top + 40
        rect(c, tx - 6, ty, 74, 3, '#c8a49c')
        rect(c, tx - 6, ty, 74, 1, '#e8cec0')
        for (let i = 0; i < 5; i++) {
          const bx = tx + i * 13
          const bh = 10 + ((i * 5) % 4)
          rect(c, bx, ty - bh, 8, bh, '#d4b4a6')
          rect(c, bx, ty - bh, 3, bh, '#ecd2c0')
          rect(c, bx + 7, ty - bh, 1, bh, '#9a7c80')
          rect(c, bx - 1, ty - 3, 10, 3, '#b8968e')
        }
        for (let i = 0; i < 4; i++) head(c, tx + 3 + i * 16, ty + 9, 5, '#f0d6c4', '#d0b0a4', '#8e7078')
      }
      nemrut(70, 1)
      nemrut(390, -1)
      // önde yumuşak vadi sırtları
      hills(c, s.far, B - 92, 8, 3, 5103)
      // Fırat: vadinin dibinden akan yeşil su; parlak üst kenar, ışıltılar
      const river = B - 80
      rect(c, 0, river, LAYER_W, B - river, '#4e8e7c')
      rect(c, 0, river, LAYER_W, 1, '#f4dcc0')
      rect(c, 0, river + 1, LAYER_W, 3, '#6aa490')
      for (let i = 0; i < 30; i++) rect(c, (i * 79) % LAYER_W, river + 4 + ((i * 11) % 9), 3 + (i % 4) * 2, 1, i % 3 ? 'rgba(250,220,190,0.5)' : 'rgba(220,244,236,0.55)')
      // kıyı bahçeleri: suyun kenarında koyu yeşil benekler
      const r = rng(5104)
      rect(c, 0, river + 15, LAYER_W, B - river, '#7a8a52')
      for (let x = 0; x < LAYER_W; x += 3) rect(c, x, river + 13 - Math.floor(r() * 3), 3, 3, r() > 0.5 ? '#5a7a4a' : '#6e8a52')
    }),
    mid: layer((c) => {
      const r = rng(5105)
      const base = B - 58
      rect(c, 0, base - 3, LAYER_W, B - base + 3, s.mid)
      // Cendere Çayı: köprünün altından akan yeşil su
      const bx = 180
      rect(c, bx - 70, base - 6, 140, 9, '#3e8676')
      rect(c, bx - 70, base - 6, 140, 1, '#d8f0e4')
      for (let i = 0; i < 10; i++) rect(c, bx - 62 + i * 13, base - 3 + (i % 3), 4, 1, 'rgba(230,248,240,0.6)')
      // kıyı kayaları: köprünün iki ayağı
      for (const k of [-1, 1]) {
        for (let i = 0; i < 18; i++) rect(c, bx + k * (40 + i) - (k < 0 ? 1 : 0), base - 18 + Math.round(i * 0.6), 1, 22 - Math.round(i * 0.6), k < 0 ? '#a89070' : '#8a7458')
      }
      // tek kemer: kireçtaşı bloklar, iç kenarı gölgede, kemer taşları belli; üstte hafif kamburlu köprü yolu
      const R = 40
      const Ri = 33
      for (let x = -48; x <= 48; x++) {
        const deck = Math.round(base - R - 6 + Math.abs(x) * 0.08)
        const outer = Math.abs(x) <= R ? Math.round(base - Math.sqrt(R * R - x * x)) : base
        const inner = Math.abs(x) < Ri ? Math.round(base - Math.sqrt(Ri * Ri - x * x)) : base
        const col = x < -16 ? '#e4d2ae' : x < 18 ? '#d4c09a' : '#b8a27e'
        rect(c, bx + x, deck, 1, inner - deck, col)
        if (Math.abs(x) < R + 1) rect(c, bx + x, outer, 1, Math.max(1, inner - outer), x < 0 ? '#c8b28c' : '#a89272')
        if (Math.abs(x) < Ri) rect(c, bx + x, inner, 1, 1, '#6e5a44')
        if (x % 6 === 0 && Math.abs(x) < R) rect(c, bx + x, outer, 1, inner - outer, '#9a8466')
      }
      for (let x = -48; x <= 48; x += 7) rect(c, bx + x, base - R - 5, 1, 6, 'rgba(120,96,70,0.35)')
      rect(c, bx - 48, base - R - 8, 97, 2, '#ece0c4')
      rect(c, bx - 48, base - R - 6, 97, 1, '#9a8466')
      // sütunlar: iki uçta ikişer olmalıydı, biri eksik; yivli gövde, kaide, başlık
      for (const px of [bx - 46, bx - 38, bx + 42]) {
        const ph = 26
        const y0 = base - R - 8 - ph
        rect(c, px - 1, base - R - 10, 6, 2, '#d8c8a8')
        rect(c, px, y0, 4, ph, '#ecdcbc')
        rect(c, px, y0, 1, ph, '#fff4dc')
        rect(c, px + 3, y0, 1, ph, '#b8a282')
        rect(c, px + 2, y0 + 2, 1, ph - 4, 'rgba(140,116,90,0.3)')
        rect(c, px - 1, y0 - 2, 6, 2, '#d8c8a8')
      }
      // Perre: katmanlı kireçtaşı yar, kayaya oyulmuş kapı biçimli mezarlar
      const px0 = 290
      const px1 = 440
      for (let x = px0; x < px1; x++) {
        const t = (x - px0) / (px1 - px0)
        const h = Math.round(40 + Math.sin(t * Math.PI) * 18 + Math.sin(x * 0.4) * 2)
        rect(c, x, base - h, 1, h, t < 0.35 ? '#d8bc94' : t < 0.7 ? '#c8aa82' : '#ac906c')
        for (let ly = base - h + 6; ly < base; ly += 7) rect(c, x, ly, 1, 1, 'rgba(110,80,50,0.28)')
        rect(c, x, base - h, 1, 1, '#f0dcb8')
      }
      for (const [tx, ty] of [[304, -30], [326, -42], [350, -28], [372, -46], [396, -32], [418, -24]] as const) {
        rect(c, tx - 1, base + ty - 1, 9, 11, '#e8d4ae')
        rect(c, tx, base + ty, 7, 10, '#4a3428')
        rect(c, tx + 1, base + ty + 1, 5, 9, '#36261e')
        for (let i = 0; i < 3; i++) rect(c, tx - 1 + i, base + ty - 2 - i, 9 - i * 2, 1, '#e8d4ae')
      }
      // düz damlı kerpiç-taş evler, ince minareli Ulu Cami
      const WALL = ['#d8c09a', '#c8ac86', '#e2cca6']
      for (let x = 456; x < LAYER_W - 6; x += 22 + Math.floor(r() * 8)) {
        if (x > 548 && x < 572) continue
        const w = 16 + Math.floor(r() * 6)
        const h = 12 + Math.floor(r() * 10)
        rect(c, x, base - h, w, h, WALL[Math.floor(r() * 3)])
        rect(c, x, base - h, 2, h, '#f0dcb8')
        rect(c, x + w - 2, base - h, 2, h, 'rgba(90,60,40,0.3)')
        rect(c, x - 1, base - h - 2, w + 2, 2, '#9a7a58')
        rect(c, x + 3, base - h + 4, 3, 4, '#4a3a30')
        if (w > 18) rect(c, x + w - 7, base - h + 4, 3, 4, '#4a3a30')
        rect(c, x + Math.floor(w / 2) - 1, base - 7, 3, 7, '#5a3e2a')
        // damda kuruyan isot: kızıl benekler
        if (r() > 0.5) for (let k = 0; k < 4; k++) rect(c, x + 2 + k * 3, base - h - 3, 2, 1, k % 2 ? '#c83a24' : '#e0502e')
      }
      const mx = 560
      rect(c, mx - 9, base - 18, 22, 18, '#dcc6a0')
      disc(c, mx + 2, base - 18, 9, '#8e98a2', true)
      rect(c, mx - 4, base - 25, 3, 2, '#b4bec8')
      rect(c, mx + 14, base - 52, 5, 52, '#e8d6b4')
      rect(c, mx + 14, base - 52, 2, 52, '#f6e8cc')
      rect(c, mx + 13, base - 38, 7, 2, '#c4ae8a')
      for (let i = 0; i < 9; i++) rect(c, mx + 14 + Math.round(i * 0.3), base - 53 - i, 5 - Math.round(i * 0.55), 1, '#7a8692')
      rect(c, mx + 16, base - 65, 1, 3, '#f2c14e')
      // köprü ile yar arasında servi ve kavaklar
      for (const x of [252, 268, 446]) {
        for (let y = 0; y < 30; y++) {
          const w = Math.round(Math.sin((y / 30) * Math.PI) * 3)
          rect(c, x - w, base - y, w * 2 + 1, 1, y % 4 === 0 ? '#7a8a4a' : '#5a6e3a')
        }
      }
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(5106)
      // kuru ot ve kekik tutamları
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 5)
        rect(c, x, base - h, 1, h, x % 6 ? '#6e7a40' : '#a09450')
      }
      // tütün dizileri: iki direk, üstte sırık, iplere dizilmiş sararan yapraklar (taze yeşil, sarı, kahve)
      const LEAF = ['#b89a4a', '#9a7a38', '#7e8a3e', '#c4a656', '#8a6a30']
      for (const fx of [36, 268, 500]) {
        rect(c, fx, base - 34, 2, 34, '#5a3e26')
        rect(c, fx + 58, base - 34, 2, 34, '#5a3e26')
        rect(c, fx, base - 35, 60, 2, '#6e4c2e')
        rect(c, fx, base - 35, 60, 1, '#8e6a44')
        for (let k = 0; k < 7; k++) {
          const sx = fx + 6 + k * 8
          const len = 12 + ((k * 7) % 8)
          rect(c, sx, base - 33, 1, len, '#d8ccb0')
          for (let j = 1; j < len - 1; j += 3) {
            const col = LEAF[(k * 3 + j) % LEAF.length]
            rect(c, sx - 1, base - 32 + j, 3, 2, col)
            rect(c, sx - 1, base - 32 + j, 1, 1, 'rgba(255,240,200,0.3)')
          }
        }
      }
      // tütün tarlası: geniş yapraklı fideler, tepede pembe çiçek
      for (let x = 110; x < 250; x += 9) {
        const h = 10 + Math.floor(r() * 6)
        rect(c, x, base - h, 1, h, '#5e7a34')
        for (let j = 2; j < h; j += 4) {
          rect(c, x - 4, base - j - 1, 4, 2, '#6e9a3e')
          rect(c, x + 1, base - j - 3, 4, 2, '#5a8434')
        }
        rect(c, x - 1, base - h - 2, 3, 2, '#e88aa0')
      }
      // fıstık ve ceviz ağaçları: yuvarlak, iki tonlu taç
      for (const x of [16, 344, 430, 600]) {
        rect(c, x, base - 14, 3, 14, '#5a4030')
        disc(c, x + 1, base - 22, 10, '#5e7a3e')
        disc(c, x - 2, base - 25, 6, '#7e9a4e')
        disc(c, x + 5, base - 19, 5, '#4e6a34')
        for (let i = 0; i < 5; i++) rect(c, x - 5 + i * 3, base - 24 + ((i * 5) % 7), 1, 1, i % 2 ? '#c84a5a' : '#e8d8a8')
      }
    }),
  }
}

/** Kastamonu: Ilgaz'ın karlı doruklarının önünde karaçam ormanı, kayalık tepede burçlu Kastamonu Kalesi, Nasrullah'ın
 * çıkmalı konakları ve kurşun kubbeli camisi; önde Horma Kanyonu'nun yarları, kayaya çakılmış ahşap yol ve şelale */
function kastamonuLayers(s: CityStyle, B: number): Layers {
  // karaçam: kat kat üçgen dal kümeleri, sol yanı ışıkta; h: boy
  const pine = (c: Ctx, x: number, base: number, h: number, lit: string, dark: string, deep: string) => {
    rect(c, x, base - Math.round(h * 0.25), 2, Math.round(h * 0.25), '#4a3626')
    const tiers = Math.max(3, Math.round(h / 7))
    for (let t = 0; t < tiers; t++) {
      const y0 = base - Math.round(h * 0.18) - Math.round((t * h * 0.82) / tiers)
      const tw = Math.round((h * 0.34) * (1 - t / (tiers + 1)))
      const th = Math.round(h * 0.82 / tiers) + 3
      for (let i = 0; i < th; i++) {
        const w = Math.round((tw * (i + 1)) / th)
        const yy = y0 - th + i
        rect(c, x + 1 - w, yy, w, 1, lit)
        rect(c, x + 1, yy, w + 1, 1, i === th - 1 ? deep : dark)
      }
    }
    rect(c, x, base - h - 1, 2, 2, lit)
  }
  return {
    far: layer((c) => {
      // Ilgaz Dağları: arkada mavi-mor, önde gri-mavi; ikisinde de geniş kar örtüsü. Karlı tepeler katmanın 140. satırının
      // altında kalır: oyunun kadrajında ekranın üstündeki göstergelerin altında görünsünler
      hills(c, '#b4c0d6', B - 126, 34, 2, 3701)
      snowCaps(c, '#f8f8fc', B - 126, 34, 2, 3701)
      snowCaps(c, '#dfe6f2', B - 126 + 3, 34, 2, 3701)
      hills(c, '#94a8c0', B - 112, 22, 3, 3702)
      snowCaps(c, '#eef2f8', B - 112, 22, 3, 3702)
      // ormanlı ön sırt: sık karaçam tepeleri
      hills(c, s.far, B - 100, 10, 4, 3703)
      const r = rng(3704)
      for (let x = 0; x < LAYER_W; x += 3 + Math.floor(r() * 3)) {
        const tt = (x / LAYER_W) * Math.PI * 2
        const y = Math.round(B - 100 - 10 * (0.6 * Math.sin(tt * 4) + 0.2)) + Math.floor(r() * 6)
        for (let i = 0; i < 9; i++) rect(c, x - Math.floor(i / 2), y + i, 1 + i, 1, i % 3 === 2 ? '#5e7a7a' : '#6e8a88')
      }
      rect(c, 0, B - 86, LAYER_W, B, '#6e8a88')
      for (let x = 0; x < LAYER_W; x += 2 + Math.floor(r() * 3)) {
        const y = B - 90 + Math.floor(r() * 8)
        for (let i = 0; i < 7; i++) rect(c, x - Math.floor(i / 2), y + i, 1 + i, 1, i % 2 ? '#587470' : '#64807c')
      }
    }),
    mid: layer((c) => {
      const r = rng(3705)
      const base = B - 58
      rect(c, 0, base - 3, LAYER_W, B - base + 3, s.mid)
      // karaçam ormanı: solda sık, sağda seyrek
      for (let x = 4; x < 220; x += 9 + Math.floor(r() * 7)) pine(c, x, base + 2, 26 + Math.floor(r() * 16), '#5e8a62', '#3e664a', '#2e5038')
      // kale tepesi: kayalık, katman katman; sol yamaç ışıkta
      const kx = 320
      for (let x = -100; x <= 100; x++) {
        const ax = Math.abs(x)
        const h = Math.round(Math.max(0, 48 - ax * 0.1 - (ax > 50 ? (ax - 50) * 1.15 : 0) + Math.sin(x * 0.5) * 2 + ((x * 17) % 5)))
        if (h <= 0) continue
        rect(c, kx + x, base - h, 1, h, x < -30 ? '#8e8c82' : x < 20 ? '#7e7c74' : '#66645e')
        for (let ly = base - h + 9; ly < base; ly += 10) if ((x + ly) % 9 < 6) rect(c, kx + x, ly, 1, 1, '#5e584e')
        if (x % 5 === 0 && h > 6) rect(c, kx + x, base - h, 1, 2, '#5e8a4a')
      }
      // yamaçta tutunmuş çalılar ve genç çamlar
      for (const [dx, dy] of [[-84, 8], [-62, 18], [-40, 30], [-18, 22], [30, 26], [56, 14], [78, 6], [-70, 4], [44, 34]] as const) {
        disc(c, kx + dx, base - dy, 3, '#3e6440')
        disc(c, kx + dx - 1, base - dy - 1, 2, '#4e744a')
      }
      // surlar ve burçlar: kesme taş, mazgal dişleri, en yüksek burçta bayrak
      const wy = base - 48
      rect(c, kx - 46, wy - 10, 92, 10, '#c4b8a0')
      rect(c, kx - 46, wy - 10, 92, 2, '#ddd2ba')
      for (let x = kx - 46; x < kx + 46; x += 4) rect(c, x, wy - 13, 2, 3, '#c4b8a0')
      for (let y = wy - 8; y < wy; y += 3) rect(c, kx - 46, y, 92, 1, 'rgba(90,80,64,0.22)')
      for (const [tx, th, tw] of [[kx - 50, 22, 12], [kx - 6, 32, 14], [kx + 38, 20, 12]] as const) {
        rect(c, tx, wy - th, tw, th, '#cbbfa6')
        rect(c, tx, wy - th, 3, th, '#e2d8c0')
        rect(c, tx + tw - 2, wy - th, 2, th, '#968a74')
        for (let x = tx; x < tx + tw; x += 4) rect(c, x, wy - th - 3, 2, 3, '#cbbfa6')
        rect(c, tx + Math.floor(tw / 2) - 1, wy - th + 7, 2, 4, '#3e362e')
      }
      rect(c, kx + 1, wy - 46, 1, 11, '#4a3e34')
      rect(c, kx + 2, wy - 46, 6, 4, '#d8302a')
      rect(c, kx + 4, wy - 45, 1, 2, '#f4f0e6')
      // Nasrullah konakları: beyaz sıva, koyu ahşap kirişler, çıkma üst kat, kiremit çatı
      for (let x = 430; x < 580; x += 26 + Math.floor(r() * 6)) {
        const w = 20 + Math.floor(r() * 4)
        rect(c, x + 2, base - 14, w - 4, 14, '#ece2cc')
        rect(c, x, base - 28, w, 14, '#f2e8d4')
        rect(c, x, base - 28, 3, 14, '#fffaf0')
        for (let k = 0; k <= w - 1; k += 5) rect(c, x + k, base - 28, 1, 14, '#5e4430')
        rect(c, x, base - 15, w, 1, '#5e4430')
        rect(c, x + 3, base - 25, 3, 5, '#3a4250')
        rect(c, x + w - 7, base - 25, 3, 5, '#3a4250')
        rect(c, x + Math.floor(w / 2) - 2, base - 8, 4, 8, '#5e4430')
        for (let i = 0; i < 6; i++) rect(c, x - 2 + i, base - 29 - i, w + 4 - i * 2, 1, i % 2 ? '#a8462e' : '#bc5a3a')
      }
      // Nasrullah Camii: kurşun kubbe, ince minare
      const mx = 596
      rect(c, mx - 12, base - 18, 24, 18, '#e2d8c2')
      disc(c, mx, base - 18, 10, '#8a96a6', true)
      rect(c, mx - 5, base - 26, 3, 2, '#b0bccc')
      rect(c, mx + 14, base - 54, 5, 54, '#ece4d0')
      rect(c, mx + 14, base - 54, 2, 54, '#fbf6ea')
      rect(c, mx + 13, base - 40, 7, 2, '#c8bea8')
      for (let i = 0; i < 9; i++) rect(c, mx + 14 + Math.round(i * 0.3), base - 55 - i, 5 - Math.round(i * 0.55), 1, '#7a8696')
      rect(c, mx + 16, base - 67, 1, 3, '#f2c14e')
      for (let x = 616; x < LAYER_W; x += 10) pine(c, x, base + 2, 30, '#5e8a62', '#3e664a', '#2e5038')
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(3706)
      // Horma Kanyonu: iki yanda dik yar, dikey çatlaklar, yosun; sağ yarda kayaya çakılmış ahşap yol
      const cliff = (x0: number, x1: number, peak: number) => {
        for (let x = x0; x < x1; x++) {
          const t = (x - x0) / (x1 - x0)
          const h = Math.round(peak * (0.75 + 0.25 * Math.sin(t * Math.PI)) + Math.sin(x * 0.7) * 2)
          rect(c, x, base - h, 1, h, t < 0.3 ? '#7e7464' : t < 0.75 ? '#6a6256' : '#544e46')
          if ((x * 7) % 9 === 0) rect(c, x, base - h + 4, 1, h - 6, '#4a443c')
          rect(c, x, base - h, 1, 2, '#5e8a4a')
          if ((x * 5) % 7 === 0) rect(c, x, base - h + 6 + (x % 13), 1, 3, '#4e7a40')
        }
      }
      cliff(0, 70, 64)
      cliff(560, LAYER_W, 58)
      // şelale: yarın kenarından dökülen beyaz su, dipte köpük ve yeşil göl
      const wx = 50
      for (let y = base - 60; y < base; y++) {
        rect(c, wx - 4, y, 9, 1, '#e4f2f4')
        rect(c, wx - 2 + ((y * 5) % 5) - 2, y, 1, 2, '#ffffff')
        rect(c, wx + 3, y, 2, 1, '#b4d8dc')
      }
      rect(c, wx - 18, base - 3, 50, 5, '#2e8a8e')
      rect(c, wx - 18, base - 3, 50, 1, '#d2eef0')
      for (let i = 0; i < 7; i++) disc(c, wx - 8 + i * 3, base - 3 - (i % 2), 2, '#f4fbfc')
      // ahşap yol: kayaya tutturulmuş tahtalar, ince dikmeler ve korkuluk
      const by = base - 30
      rect(c, 560, by, 80, 3, '#9a6e44')
      rect(c, 560, by, 80, 1, '#c49a6a')
      for (let x = 562; x < LAYER_W; x += 6) rect(c, x, by, 1, 3, '#6a4a2e')
      for (let x = 564; x < LAYER_W; x += 12) {
        rect(c, x, by - 8, 1, 8, '#7a5634')
        rect(c, x + 1, by + 3, 1, 6, '#5a3e26')
      }
      rect(c, 560, by - 8, 80, 1, '#8a6440')
      // karaçamlar ve eğrelti otları
      for (let x = 70; x < 560; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 6 ? '#3e6a44' : '#4e7a4e')
      }
      for (const x of [110, 150, 300, 340, 480, 520]) pine(c, x, base + 1, 46 + Math.floor(r() * 14), '#4e7a52', '#2e543c', '#1e3e2c')
      for (const x of [200, 410]) {
        for (let k = -3; k <= 3; k++) {
          for (let i = 0; i < 6; i++) rect(c, x + k * 2 + Math.round(k * i * 0.25), base - i - 1, 1, 1, k % 2 ? '#5e8a4e' : '#6e9a58')
        }
      }
    }),
  }
}

/** Kütahya: uzakta Aizanoi'nin Zeus Tapınağı sütunları; ortada kale tepesinin yuvarlak burçlu surları, çini atölyelerinin
 *  tuğla fırın bacaları ve Germiyan konakları; önde çini panolu bahçe duvarı, laleler ve kavaklar */
function kutahyaLayers(s: CityStyle, B: number): Layers {
  // çini atölyesinin fırın bacası: tuğla gövde, yukarı incelir; ağzında ince duman
  const kiln = (c: Ctx, x: number, base: number, h: number) => {
    for (let i = 0; i < h; i++) {
      const w = 7 - Math.round((i / h) * 3)
      const xx = x - Math.floor(w / 2)
      rect(c, xx, base - i, w, 1, i % 4 === 0 ? '#8a4630' : '#b4603e')
      rect(c, xx, base - i, 1, 1, '#d07c54')
      rect(c, xx + w - 1, base - i, 1, 1, '#7a3c28')
    }
    rect(c, x - 3, base - h - 1, 7, 2, '#6e3626')
    for (let k = 0; k < 6; k++) disc(c, x + 1 + k * 2 + Math.round(Math.sin(k) * 1.5), base - h - 4 - k * 4, 2 + Math.floor(k / 2), `rgba(236,232,236,${(0.5 - k * 0.07).toFixed(2)})`)
  }
  // kavak: ince uzun, sol yanı ışıkta
  const poplar = (c: Ctx, x: number, base: number, h: number) => {
    rect(c, x, base - 4, 1, 4, '#4a3626')
    for (let i = 0; i < h; i++) {
      const w = Math.max(1, Math.round(Math.sin((i / h) * Math.PI) * 4 + 1))
      rect(c, x - w + 1, base - 3 - i, w, 1, '#6a9a4e')
      rect(c, x + 1, base - 3 - i, w, 1, i % 3 ? '#3e6a3a' : '#4a7a40')
    }
  }
  return {
    far: layer((c) => {
      // Türkmen Dağı'nın mor-mavi sırtları, önünde Porsuk ovası
      hills(c, '#a8a8cc', B - 128, 26, 2, 4301)
      hills(c, s.far, B - 108, 16, 3, 4302)
      rect(c, 0, B - 96, LAYER_W, B, '#8aa0a8')
      for (let i = 0; i < 26; i++) rect(c, (i * 83) % LAYER_W, B - 94 + ((i * 29) % 16), 30 + (i % 4) * 14, 1, i % 2 ? 'rgba(220,214,170,0.35)' : 'rgba(120,150,120,0.35)')
      // Aizanoi: alçak bir tepede Zeus Tapınağı; basamaklı kaide, ayakta kalan sütunlar, köşede saçak parçası
      const ax = 470
      const ab = B - 100
      for (let x = -46; x <= 46; x++) {
        const h = Math.round(8 * Math.cos((x / 46) * (Math.PI / 2)))
        rect(c, ax + x, ab - h, 1, h + 4, '#93a2ae')
      }
      rect(c, ax - 26, ab - 11, 52, 3, '#ece2cc')
      rect(c, ax - 24, ab - 13, 48, 2, '#f6eedc')
      for (let k = 0; k < 8; k++) {
        const cx = ax - 22 + k * 6
        const h = k === 5 ? 9 : k === 7 ? 13 : 22
        rect(c, cx, ab - 13 - h, 3, h, '#f4ead4')
        rect(c, cx + 2, ab - 13 - h, 1, h, '#c8bca4')
        rect(c, cx - 1, ab - 14 - h, 5, 1, '#e8dcc2')
      }
      rect(c, ax - 23, ab - 39, 20, 3, '#efe4cc')
      rect(c, ax - 23, ab - 36, 20, 1, '#c4b89e')
      for (let i = 0; i < 4; i++) rect(c, ax - 23 + i, ab - 40 - i, 14 - i * 2, 1, '#e8dcc2')
      // pus şeritleri
      for (let i = 0; i < 14; i++) rect(c, (i * 97) % LAYER_W, B - 150 + ((i * 41) % 60), 44 + (i % 3) * 22, 2, 'rgba(250,236,214,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(4303)
      const base = B - 58
      rect(c, 0, base - 3, LAYER_W, B - base + 3, s.mid)
      // kale tepesi: kayalık sırt, sol yamaç ışıkta, yamaçta çam öbekleri
      const kx = 150
      const top = (x: number) => base - Math.max(0, Math.min(60, 92 - Math.abs(x - kx) * 0.52) + Math.sin(x * 0.21) * 1.5)
      for (let x = 0; x < 330; x++) {
        const y = Math.round(Math.min(base, top(x)))
        rect(c, x, y, 1, base - y + 4, x < kx - 30 ? '#8a8a6a' : x < kx + 30 ? '#76785e' : '#62664e')
        rect(c, x, y, 1, 1, '#9aa874')
        if ((x * 7) % 11 === 0) rect(c, x, y + 6 + (x % 9), 1, 3, '#5a5a46')
      }
      for (const [dx, dy] of [[-90, 10], [-64, 22], [-40, 34], [52, 26], [78, 14], [100, 6], [-110, 4]] as const) {
        disc(c, kx + dx, base - dy, 3, '#3e5e3a')
        rect(c, kx + dx - 2, base - dy - 2, 2, 1, '#6a8a52')
      }
      // surlar: kesme taş perde duvar, mazgal dişleri; yuvarlak burçlar (sol yanı ışıkta, ortası kabarık)
      const wy = base - 56
      rect(c, kx - 56, wy - 9, 112, 9, '#c8b48e')
      rect(c, kx - 56, wy - 9, 112, 2, '#e0d0aa')
      for (let x = kx - 56; x < kx + 56; x += 4) rect(c, x, wy - 12, 2, 3, '#c8b48e')
      for (let y = wy - 6; y < wy; y += 3) rect(c, kx - 56, y, 112, 1, 'rgba(100,80,56,0.2)')
      for (const [tx, th] of [[kx - 58, 20], [kx - 18, 28], [kx + 22, 24], [kx + 56, 18]] as const) {
        for (let i = 0; i < 12; i++) {
          const col = i < 3 ? '#ecdcb8' : i < 8 ? '#d0bc96' : '#a8946e'
          rect(c, tx - 6 + i, wy - th, 1, th, col)
        }
        for (let x = tx - 6; x < tx + 6; x += 4) rect(c, x, wy - th - 3, 2, 3, '#d0bc96')
        rect(c, tx - 1, wy - th + 7, 2, 4, '#3e3428')
      }
      rect(c, kx - 18, wy - 44, 1, 13, '#4a3e34')
      rect(c, kx - 17, wy - 44, 7, 4, '#d8302a')
      rect(c, kx - 14, wy - 43, 1, 2, '#f4f0e6')
      // çini atölyeleri: düşük tuğla yapılar, kubbeli fırınlar ve bacalar
      for (const x of [338, 392]) {
        rect(c, x, base - 14, 40, 14, '#d8b48a')
        rect(c, x, base - 14, 40, 2, '#ecd2aa')
        rect(c, x + 38, base - 14, 2, 14, '#a8845e')
        for (let i = 0; i < 4; i++) rect(c, x - 2 + i, base - 15 - i, 44 - i * 2, 1, i % 2 ? '#a8462e' : '#bc5a3a')
        // kapı üstünde çini pano: mavi-firuze kareler
        for (let k = 0; k < 4; k++) rect(c, x + 6 + k * 3, base - 11, 3, 3, k % 2 ? '#2a8ac0' : '#4ac0c8')
        rect(c, x + 24, base - 9, 5, 9, '#5a3c28')
        disc(c, x + 32, base - 14, 6, '#c08a5e', true)
        rect(c, x + 31, base - 17, 3, 3, '#f2a040')
      }
      kiln(c, 350, base - 14, 30)
      kiln(c, 420, base - 14, 36)
      kiln(c, 384, base - 4, 22)
      // Germiyan konakları: beyaz sıva, koyu ahşap kirişler, çıkma üst kat, geniş saçaklı kiremit çatı
      for (let x = 448; x < 610; x += 28 + Math.floor(r() * 6)) {
        const w = 22 + Math.floor(r() * 4)
        const h1 = 13
        rect(c, x + 2, base - h1, w - 4, h1, '#e8dcc4')
        rect(c, x, base - h1 - 14, w, 14, '#f4ead6')
        rect(c, x, base - h1 - 14, 3, 14, '#fffaf0')
        rect(c, x + w - 2, base - h1 - 14, 2, 14, '#d4c6aa')
        for (let k = 0; k <= w - 1; k += 6) rect(c, x + k, base - h1 - 14, 1, 14, '#6a4a30')
        rect(c, x, base - h1 - 1, w, 1, '#6a4a30')
        for (const wx of [x + 3, x + w - 8]) {
          rect(c, wx, base - h1 - 11, 4, 6, '#3a4658')
          rect(c, wx, base - h1 - 11, 4, 1, '#8aa6c0')
        }
        rect(c, x + Math.floor(w / 2) - 2, base - 8, 4, 8, '#6a4a30')
        for (let i = 0; i < 6; i++) rect(c, x - 3 + i, base - h1 - 15 - i, w + 6 - i * 2, 1, i === 0 ? '#8a3a24' : i % 2 ? '#b0503a' : '#c46448')
      }
      // Ulu Cami: kurşun kubbe, ince minare
      dome(c, 620, base - 16, 9, '#8e9aaa')
      rect(c, 610, base - 16, 20, 16, '#e4dac4')
      minaret(c, 632, base, 50, '#ece4d0', 4)
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(4304)
      // bahçe duvarı: kesme taş, üstünde firuze-kobalt çini şerit (lale motifli), yer yer kemerli kapı
      const wallY = base - 16
      for (let x = 0; x < LAYER_W; x++) {
        if (x % 160 > 136) continue
        rect(c, x, wallY, 1, 16, x % 160 < 4 ? '#e6d6b2' : x % 160 > 130 ? '#a08a66' : '#c8b490')
        if (x % 12 === 0) rect(c, x, wallY + 6, 1, 10, 'rgba(90,70,50,0.25)')
      }
      for (let y = wallY + 6; y < base; y += 5) for (let x = 0; x < LAYER_W; x++) if (x % 160 <= 136) rect(c, x, y, 1, 1, 'rgba(110,86,60,0.22)')
      for (let x = 0; x < LAYER_W; x += 6) {
        if (x % 160 > 132) continue
        rect(c, x, wallY + 1, 6, 4, '#f4f2ea')
        rect(c, x + 1, wallY + 1, 4, 4, (x / 6) % 2 ? '#2a78b8' : '#3aa8b8')
        rect(c, x + 2, wallY + 2, 2, 2, (x / 6) % 3 === 0 ? '#d8402e' : '#f4f2ea')
      }
      rect(c, 0, wallY, LAYER_W, 1, '#8a7656')
      // kavaklar duvarın ardında
      for (const x of [40, 58, 210, 228, 380, 520, 540]) poplar(c, x, wallY + 2, 38 + Math.floor(r() * 16))
      // önde lale tarhları: kırmızı ve sarı laleler, ince yeşil sap
      for (let x = 2; x < LAYER_W; x += 3 + Math.floor(r() * 3)) {
        const h = 4 + Math.floor(r() * 4)
        rect(c, x, base - h + 1, 1, h, '#4e7a3e')
        if (r() < 0.55) {
          const col = r() < 0.7 ? '#d8402e' : '#f2c040'
          rect(c, x - 1, base - h - 1, 3, 2, col)
          rect(c, x, base - h - 2, 1, 1, col)
          rect(c, x - 1, base - h - 1, 1, 1, 'rgba(255,240,220,0.5)')
        }
      }
    }),
  }
}

/** Samsun: Karadeniz'de Bandırma Vapuru; solda Amisos Tepesi'nin tümülüsleri ve denize inen teleferik hattı; ortada sahil
 *  şehri; önde Kızılırmak deltasının sazlıkları, su kanalı, balıkçıllar ve uçuşan kuşlar */
function samsunLayers(s: CityStyle, B: number): Layers {
  // saz: ince yeşil-sarı gövde, tepesinde kahve püskül
  const reed = (c: Ctx, x: number, base: number, h: number, lean: number) => {
    for (let i = 0; i < h; i++) rect(c, x + Math.round((i / h) * lean), base - i, 1, 1, i < h * 0.4 ? '#4e7a46' : i % 3 ? '#7aa050' : '#9ab860')
    rect(c, x + lean, base - h - 3, 1, 4, '#8a5e36')
    rect(c, x + lean, base - h - 3, 1, 1, '#b08458')
  }
  return {
    far: layer((c) => {
      // puslu kıyı dağları, önde Karadeniz
      const sea = B - 92
      hills(c, '#a6bcc4', B - 118, 12, 2, 5501)
      rect(c, 0, sea, LAYER_W, B - sea, '#4e8a9a')
      rect(c, 0, sea, LAYER_W, 1, '#e4eee6')
      rect(c, 0, sea + 1, LAYER_W, 5, '#6aa0aa')
      for (let i = 0; i < 46; i++) rect(c, (i * 67) % LAYER_W, sea + 5 + ((i * 19) % 64), 5 + (i % 4) * 5, 1, i % 3 ? 'rgba(220,240,232,0.4)' : 'rgba(255,236,200,0.55)')
      // güneşin denizdeki yolu
      for (let k = 0; k < 10; k++) rect(c, 150 - k * 2 + ((k * 7) % 5), sea + 3 + k * 4, 18 + k * 3, 1, 'rgba(255,230,180,0.5)')
      // Bandırma Vapuru: koyu gövde, beyaz üst yapı, tek baca, iki direk; arkasında hafif iz
      const vx = 400
      const vy = sea + 6
      for (let i = 0; i < 6; i++) rect(c, vx - 26 + Math.floor(i / 2), vy - i, 54 - Math.floor(i / 2) - Math.floor(i * 0.8), 1, i === 5 ? '#4a3a34' : '#2e2a2e')
      rect(c, vx - 24, vy - 4, 50, 1, '#8a3428')
      rect(c, vx - 12, vy - 10, 26, 4, '#ece6da')
      rect(c, vx - 12, vy - 10, 26, 1, '#ffffff')
      for (let k = 0; k < 6; k++) rect(c, vx - 10 + k * 4, vy - 8, 2, 1, '#3a4250')
      rect(c, vx - 4, vy - 13, 12, 3, '#f4eee4')
      rect(c, vx + 1, vy - 21, 5, 8, '#2a2a30')
      rect(c, vx + 1, vy - 18, 5, 2, '#d8402e')
      rect(c, vx + 1, vy - 21, 1, 8, '#4a4a52')
      rect(c, vx - 18, vy - 26, 1, 20, '#3a2e28')
      rect(c, vx + 20, vy - 24, 1, 18, '#3a2e28')
      seg(c, vx - 18, vy - 26, vx - 26, vy - 6, 'rgba(60,50,46,0.6)')
      seg(c, vx - 18, vy - 26, vx + 20, vy - 24, 'rgba(60,50,46,0.6)')
      seg(c, vx + 20, vy - 24, vx + 28, vy - 6, 'rgba(60,50,46,0.6)')
      rect(c, vx + 20, vy - 24, 4, 2, '#d8302a')
      for (let k = 0; k < 4; k++) disc(c, vx + 4 + k * 3, vy - 24 - k * 3, 1 + Math.floor(k / 2), `rgba(220,220,224,${(0.5 - k * 0.1).toFixed(2)})`)
      rect(c, vx + 30, vy + 1, 30, 1, 'rgba(240,250,246,0.6)')
      rect(c, vx + 36, vy + 3, 20, 1, 'rgba(240,250,246,0.35)')
      // uzak martılar
      for (const [mx, my] of [[250, sea - 40], [262, sea - 46], [560, sea - 30]] as const) {
        rect(c, mx - 2, my, 2, 1, '#f4f4f0')
        rect(c, mx + 1, my, 2, 1, '#f4f4f0')
        rect(c, mx, my + 1, 1, 1, '#c8ccd0')
      }
      for (let i = 0; i < 12; i++) rect(c, (i * 101) % LAYER_W, B - 160 + ((i * 31) % 50), 40 + (i % 3) * 20, 2, 'rgba(240,244,236,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(5503)
      const base = B - 58
      // Amisos Tepesi: yeşil, sol yamaç ışıkta; üstünde iki tümülüs
      const hx = 110
      const top = (x: number) => base - Math.max(0, 70 - Math.abs(x - hx) * 0.55 + Math.sin(x * 0.17) * 2)
      for (let x = 0; x < 300; x++) {
        const y = Math.round(Math.min(base, top(x)))
        rect(c, x, y, 1, base - y + 4, x < hx - 20 ? '#5e9a62' : x < hx + 40 ? '#4e8656' : '#3e7048')
        rect(c, x, y, 1, 1, '#8ab872')
      }
      for (const [tx, tr] of [[hx - 8, 9], [hx + 14, 6]] as const) {
        const ty = Math.round(top(tx))
        disc(c, tx, ty + 2, tr, '#6aa86a', true)
        rect(c, tx - tr + 2, ty + 2 - tr + 3, 3, 1, '#9ad08a')
      }
      for (const [dx, dy] of [[-80, 10], [-52, 26], [-30, 40], [40, 30], [70, 16], [96, 8]] as const) {
        disc(c, hx + dx, base - dy, 3, '#2e5e3e')
        rect(c, hx + dx - 2, base - dy - 2, 2, 1, '#5e9a5a')
      }
      // teleferik: tepeden sahile inen tel, iki direk, renkli kabinler
      const cable = (x: number) => base - 62 + (x - (hx + 6)) * 0.27 + Math.pow((x - (hx + 6)) / 200, 2) * 14
      wire(c, hx + 6, 330, cable, '#2a3236', 1)
      for (const px of [hx + 6, 230]) {
        const py = Math.round(cable(px))
        rect(c, px - 1, py, 2, base - py, '#5a6064')
        rect(c, px - 3, py - 1, 6, 2, '#3a4044')
      }
      for (const [cx, col] of [[170, '#d8402e'], [270, '#f2c040']] as const) {
        const cy = Math.round(cable(cx))
        rect(c, cx, cy, 1, 3, '#2a3236')
        rect(c, cx - 3, cy + 3, 7, 6, col)
        rect(c, cx - 2, cy + 4, 5, 2, '#cfe8f0')
        rect(c, cx - 3, cy + 3, 7, 1, 'rgba(255,255,255,0.5)')
      }
      // sahil şehri: alçak beyaz ve krem binalar, kiremit çatılar; arada yeşil
      for (let x = 300; x < LAYER_W; x += 16 + Math.floor(r() * 8)) {
        const w = 12 + Math.floor(r() * 8)
        const h = 12 + Math.floor(r() * 14)
        const col = ['#f0e8d8', '#e8dcc4', '#f4ead0', '#dcd4c4'][Math.floor(r() * 4)]
        rect(c, x, base - h, w, h, col)
        rect(c, x, base - h, 2, h, '#fffaf0')
        rect(c, x + w - 2, base - h, 2, h, 'rgba(90,100,110,0.25)')
        for (let wy = base - h + 3; wy < base - 4; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 4) rect(c, wx, wy, 2, 2, '#4a5a68')
        if (r() < 0.6) for (let i = 0; i < 3; i++) rect(c, x - 1 + i, base - h - 1 - i, w + 2 - i * 2, 1, i % 2 ? '#b0503a' : '#c46448')
        if (r() < 0.4) disc(c, x + w + 3, base - 4, 4, '#3e7048')
      }
      rect(c, 0, base, LAYER_W, B - base, s.mid)
      rect(c, 0, base, LAYER_W, 2, '#6aa070')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(5504)
      // deltanın su kanalları: düz, parlak; kıyısı çamurlu
      for (const [x0, x1] of [[60, 230], [380, 560]] as const) {
        rect(c, x0, base - 3, x1 - x0, 5, '#3e7e86')
        rect(c, x0, base - 3, x1 - x0, 1, '#cceee8')
        rect(c, x0 - 3, base + 2, x1 - x0 + 6, 1, '#6a5a3e')
        for (let i = 0; i < 6; i++) rect(c, x0 + 10 + i * 27, base - 1 + (i % 2), 9, 1, 'rgba(255,240,200,0.45)')
      }
      // sazlıklar: kanal kıyılarında sık, yer yer seyrek
      for (let x = 0; x < LAYER_W; x += 2) {
        const inWater = (x > 70 && x < 220) || (x > 390 && x < 550)
        if (inWater && r() < 0.86) continue
        const h = 10 + Math.floor(r() * 16)
        reed(c, x, base + 1, h, Math.round((r() - 0.3) * 3))
      }
      // balıkçıllar: suda bekleyen ak kuşlar, uzun boyun, sarı gaga
      for (const [bx, dir] of [[130, 1], [470, -1], [505, 1]] as const) {
        rect(c, bx, base - 2, 1, 4, '#3a3430')
        rect(c, bx + 2, base - 2, 1, 4, '#3a3430')
        rect(c, bx - 2, base - 7, 7, 5, '#f4f2ec')
        rect(c, bx - 2, base - 3, 7, 1, '#c8ccd0')
        rect(c, bx + (dir > 0 ? 3 : -1), base - 13, 1, 6, '#f4f2ec')
        rect(c, bx + (dir > 0 ? 3 : -2), base - 14, 2, 2, '#f4f2ec')
        rect(c, bx + (dir > 0 ? 5 : -4), base - 13, 2, 1, '#e8b030')
      }
      // uçuşan kuş sürüsü
      for (let k = 0; k < 9; k++) {
        const fx = 250 + k * 11 + ((k * 7) % 5)
        const fy = base - 66 + ((k * 13) % 18)
        rect(c, fx - 2, fy, 2, 1, '#2e3a3e')
        rect(c, fx + 1, fy, 2, 1, '#2e3a3e')
        rect(c, fx, fy + 1, 1, 1, '#2e3a3e')
      }
    }),
  }
}

/** Isparta: arkada Davraz Dağı'nın karlı doruğu ve Eğirdir Gölü'nün mavi-yeşil suyu; ortada gül ve lavanta tarlalarıyla
 *  sıra sıra çizgili tepeler, kireçtaşı burunda Eğirdir Kalesi; önde gül fidanları, lavanta öbekleri ve kuru taş duvar */
function ispartaLayers(s: CityStyle, B: number): Layers {
  // tarla sırası: tepenin üstünden dibine ılık-serin iki tonlu şeritler; aralarda yeşil
  const rows = (c: Ctx, x: number, y0: number, y1: number, kind: 'rose' | 'lav' | 'green') => {
    for (let y = y0 + 1; y < y1; y++) {
      const band = (y - y0) % 4
      let col: string
      if (kind === 'lav') col = band < 2 ? (x % 7 < 4 ? '#a486cc' : '#8a6ab4') : band === 2 ? '#6a8a54' : '#5a7a4a'
      else if (kind === 'rose') col = band < 2 ? ((x + y) % 5 < 2 ? '#f08aa6' : '#d8607e') : band === 2 ? '#5e8a4c' : '#4e7a44'
      else col = band < 2 ? '#86a65e' : '#729450'
      rect(c, x, y, 1, 1, col)
    }
  }
  // gül fidanı: koyu yeşil yumak, üstünde pembe goncalar
  const roseBush = (c: Ctx, x: number, base: number, w: number, r: () => number) => {
    disc(c, x, base - 4, w, '#3e6a3e', true)
    disc(c, x - 1, base - 5, Math.max(2, w - 2), '#4e7e46', true)
    for (let k = 0; k < w + 2; k++) {
      const fx = x - w + 1 + Math.floor(r() * (w * 2 - 1))
      const fy = base - 4 - Math.floor(r() * w)
      rect(c, fx, fy, 2, 2, r() < 0.6 ? '#e8708e' : '#f6a6ba')
      rect(c, fx, fy, 1, 1, '#ffd6e0')
    }
  }
  // lavanta öbeği: ince yeşil saplar, tepesi mor başak
  const lavender = (c: Ctx, x: number, base: number, h: number, r: () => number) => {
    for (let i = -3; i <= 3; i++) {
      const hh = h - Math.abs(i) - Math.floor(r() * 2)
      const lean = Math.round(i * 0.6)
      rect(c, x + i, base - hh + 3, 1, hh - 3, '#6a8a5a')
      rect(c, x + i + lean, base - hh, 1, 4, i < 0 ? '#b496dc' : '#8a68b8')
    }
  }
  return {
    far: layer((c) => {
      // uzak sırtlar, ardında Davraz Dağı'nın geniş karlı doruğu (sol yüzü ışıkta)
      hills(c, '#b8bcd8', B - 136, 12, 2, 5601)
      const px = 430
      const peak = (x: number) => {
        const d = Math.abs(x - px)
        return B - 112 - Math.max(0, 88 - d * 0.62 - (x > px ? d * 0.12 : 0)) + Math.sin(x * 0.19) * 2 + Math.sin(x * 0.07) * 3
      }
      for (let x = 250; x < 620; x++) {
        const y = Math.round(peak(x))
        rect(c, x, y, 1, B - y, x < px ? '#aaa6cc' : '#8e8ab4')
        const snow = B - 168 + Math.round(Math.sin(x * 0.31) * 3 + Math.sin(x * 0.11) * 4)
        if (y < snow) rect(c, x, y, 1, snow - y, x < px - 4 ? '#f8f6fc' : x < px + 6 ? '#e6e6f4' : '#ccd0e6')
        if ((x * 13) % 17 === 0 && y < snow) rect(c, x, snow - 2, 1, 4 + (x % 5), x < px ? '#dcdcee' : '#b8bcd8')
      }
      hills(c, s.far, B - 112, 8, 3, 5602)
      // Eğirdir Gölü: mavi-yeşil, kıyıda açık şerit, ışıltılar ve güneşin sudaki yolu
      const lake = B - 104
      rect(c, 0, lake, LAYER_W, B - lake, '#5aa6a6')
      rect(c, 0, lake, LAYER_W, 1, '#e4f4ee')
      rect(c, 0, lake + 1, LAYER_W, 6, '#78bab4')
      for (let i = 0; i < 44; i++) rect(c, (i * 71) % LAYER_W, lake + 7 + ((i * 23) % 60), 5 + (i % 4) * 5, 1, i % 3 ? 'rgba(220,246,238,0.42)' : 'rgba(255,226,196,0.5)')
      for (let k = 0; k < 10; k++) rect(c, 160 - k * 2 + ((k * 7) % 5), lake + 3 + k * 4, 16 + k * 3, 1, 'rgba(255,224,184,0.5)')
      // dağın sudaki soluk yansıması
      for (let k = 0; k < 6; k++) rect(c, px - 30 + k * 3, lake + 2 + k * 2, 60 - k * 6, 1, 'rgba(170,166,204,0.35)')
      // küçük yelkenli
      rect(c, 92, lake + 14, 9, 2, '#6a4a34')
      for (let i = 0; i < 7; i++) rect(c, 96, lake + 13 - i, Math.max(1, 4 - Math.floor(i / 2)), 1, '#fbf4e6')
      for (let i = 0; i < 12; i++) rect(c, (i * 103) % LAYER_W, B - 170 + ((i * 37) % 56), 40 + (i % 3) * 20, 2, 'rgba(250,232,222,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(5603)
      const base = B - 58
      // dalgalı tarla tepeleri (yatayda kesintisiz): gül ve lavanta şeritleri
      const top = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return Math.round(base - 30 - 12 * Math.sin(t * 2 + 0.6) - 6 * Math.sin(t * 5 + 1.3))
      }
      for (let x = 0; x < LAYER_W; x++) {
        const y = top(x)
        const kind = x < 150 ? 'lav' : x < 200 ? 'green' : x < 300 ? 'green' : x < 470 ? 'rose' : x < 500 ? 'green' : 'lav'
        rect(c, x, y, 1, 2, '#9aba6e')
        rows(c, x, y + 1, base + 4, kind)
      }
      // tarla sınırında servi ve kavaklar
      for (const x of [150, 156, 200, 470, 498, 612]) {
        const y = top(x)
        for (let i = 0; i < 18; i++) {
          const w = Math.max(1, Math.round(Math.sin((i / 18) * Math.PI) * 2.4 + 0.6))
          rect(c, x - w + 1, y - i, w, 1, '#5a8a48')
          rect(c, x + 1, y - i, w, 1, '#3a6038')
        }
      }
      // Eğirdir Kalesi: kireçtaşı burunda alçak sur, iki burç, yanında Dündar Bey'in ince minaresi
      const kx = 250
      const ky = top(kx) + 2
      for (let x = kx - 44; x <= kx + 44; x++) {
        const h = Math.round(14 * Math.cos(((x - kx) / 44) * (Math.PI / 2)))
        rect(c, x, ky - h, 1, h + 6, x < kx - 10 ? '#d6c8a6' : x < kx + 14 ? '#c0b08e' : '#a8987a')
        if ((x * 5) % 9 === 0) rect(c, x, ky - h + 3, 1, 2, '#8e7e64')
      }
      const wy = ky - 13
      rect(c, kx - 28, wy - 10, 56, 10, '#dccfb0')
      rect(c, kx - 28, wy - 10, 56, 2, '#efe4c8')
      for (let x = kx - 28; x < kx + 28; x += 4) rect(c, x, wy - 13, 2, 3, '#dccfb0')
      for (let y = wy - 7; y < wy; y += 3) rect(c, kx - 28, y, 56, 1, 'rgba(110,90,64,0.2)')
      for (const [tx, th] of [[kx - 26, 20], [kx + 12, 24]] as const) {
        for (let i = 0; i < 11; i++) rect(c, tx - 5 + i, wy - th, 1, th, i < 3 ? '#f2e8d0' : i < 8 ? '#d4c6a6' : '#b0a080')
        for (let x = tx - 5; x < tx + 6; x += 4) rect(c, x, wy - th - 3, 2, 3, '#d4c6a6')
        rect(c, tx - 1, wy - th + 6, 2, 4, '#4a3e32')
      }
      minaret(c, kx + 34, wy + 2, 40, '#ece2cc', 3)
      rect(c, kx + 34, wy - 38, 1, 40, '#fff8ea')
      // kalenin dibinde beyaz badanalı köy evleri, kiremit çatı
      for (let x = kx - 70; x < kx - 34; x += 12 + Math.floor(r() * 4)) {
        const h = 7 + Math.floor(r() * 4)
        const y = top(x) + 6
        rect(c, x, y - h, 9, h, '#f4ecdc')
        rect(c, x, y - h, 2, h, '#fffaf0')
        rect(c, x + 3, y - h + 3, 2, 2, '#4a5a68')
        for (let i = 0; i < 3; i++) rect(c, x - 1 + i, y - h - 1 - i, 11 - i * 2, 1, i % 2 ? '#b0503a' : '#c8644a')
      }
      rect(c, 0, base + 4, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 4, LAYER_W, 1, '#8aaa64')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(5604)
      // kuru taş duvar: kireçtaşı, yer yer aralı; üstü açık
      const wallY = base - 9
      for (let x = 0; x < LAYER_W; x++) {
        if (x % 200 > 150) continue
        const row = Math.floor(x / 7)
        rect(c, x, wallY, 1, 9, x % 200 < 3 ? '#efe4ca' : x % 200 > 146 ? '#a8987a' : row % 2 ? '#d6c8a8' : '#cabc9a')
        if (x % 7 === 0) rect(c, x, wallY + 1, 1, 3, 'rgba(100,84,60,0.35)')
        if ((x + 3) % 7 === 0) rect(c, x, wallY + 5, 1, 4, 'rgba(100,84,60,0.35)')
      }
      rect(c, 0, wallY + 4, LAYER_W, 1, 'rgba(110,92,66,0.25)')
      for (let x = 0; x < LAYER_W; x++) if (x % 200 <= 150) rect(c, x, wallY, 1, 1, '#f4ead2')
      // duvarın ardında gül fidanları; boşluklarda lavanta
      for (let x = 6; x < LAYER_W - 4; x += 9 + Math.floor(r() * 6)) {
        if (x % 200 > 150) lavender(c, x, base, 12 + Math.floor(r() * 4), r)
        else roseBush(c, x, wallY + 2, 5 + Math.floor(r() * 3), r)
      }
      // önde yer yer lavanta ve gül
      for (let x = 20; x < LAYER_W - 8; x += 40 + Math.floor(r() * 30)) {
        if (r() < 0.5) lavender(c, x, base + 3, 9 + Math.floor(r() * 3), r)
        else roseBush(c, x, base + 3, 4, r)
      }
      // gül toplayan sepet: hasır, ağzına dek pembe yaprak
      for (const bx of [176, 520]) {
        rect(c, bx, base - 6, 10, 6, '#b88a4e')
        for (let i = 0; i < 10; i += 2) rect(c, bx + i, base - 6, 1, 6, '#946a38')
        rect(c, bx, base - 6, 10, 1, '#d8aa66')
        for (let i = 0; i < 5; i++) rect(c, bx + 1 + i * 2, base - 8 + (i % 2), 2, 2, i % 2 ? '#f6a6ba' : '#e8708e')
      }
    }),
  }
}

/** Kahramanmaraş: arkada Ahır Dağı'nın çam ormanlı koyu yamaçları; ortada tepedeki kale surları, Ulu Cami'nin taş minaresi ve
 *  yamaca dizilen krem taş evler; önde krem taş bahçe duvarı, iplere dizilmiş kırmızı biberler ve çamlar */
function kahramanmarasLayers(s: CityStyle, B: number): Layers {
  // çam: koyu, sivri; sol yanı ışıkta
  const pine = (c: Ctx, x: number, base: number, h: number, dark = '#26402e', light = '#3e6044') => {
    rect(c, x, base - 3, 1, 3, '#3a2a20')
    for (let i = 0; i < h; i++) {
      const w = Math.max(1, Math.round(((h - i) / h) * (h * 0.32)) + (i % 3 === 0 ? 1 : 0))
      rect(c, x - w + 1, base - 3 - i, w, 1, light)
      rect(c, x + 1, base - 3 - i, w, 1, dark)
    }
  }
  // biber dizisi: iki nokta arasında sarkan ip, aşağı sarkan kırmızı biberler
  const peppers = (c: Ctx, x0: number, x1: number, y: number, sag: number) => {
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) / (x1 - x0)
      const yy = Math.round(y + Math.sin(k * Math.PI) * sag)
      rect(c, x, yy, 1, 1, '#5a4434')
      if ((x - x0) % 2 === 0) {
        const len = 3 + ((x * 7) % 3)
        rect(c, x, yy + 1, 1, len, (x * 3) % 5 === 0 ? '#9a2a1e' : '#c8382a')
        rect(c, x, yy + 1, 1, 1, '#3e6a2e')
      }
    }
  }
  return {
    far: layer((c) => {
      // Ahır Dağı: geniş, koyu; arka sırtta ince kar, ön sırt çam ormanıyla kaplı
      hills(c, '#8e98b6', B - 150, 18, 2, 5701)
      snowCaps(c, '#e8ecf4', B - 150, 18, 2, 5701)
      const ridge = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return Math.round(B - 120 - 18 * Math.sin(t + 0.8) - 7 * Math.sin(t * 3 + 2.1))
      }
      for (let x = 0; x < LAYER_W; x++) {
        const y = ridge(x)
        rect(c, x, y, 1, B - y, '#465c52')
        rect(c, x, y, 1, 1, '#6e8478')
      }
      // ormanın dokusu: sırtın altında sık, küçük, iki tonlu çamlar (sol yanı ışıkta)
      const r = rng(5702)
      for (let i = 0; i < 520; i++) {
        const x = Math.floor(r() * LAYER_W)
        const y = ridge(x) + 3 + Math.floor(r() * 64)
        const h = 3 + Math.floor(r() * 3)
        for (let k = 0; k < h; k++) {
          const w = h - k
          rect(c, x - Math.floor(w / 2), y - k, Math.ceil(w / 2), 1, '#3e5a48')
          rect(c, x - Math.floor(w / 2) + Math.ceil(w / 2), y - k, Math.floor(w / 2), 1, '#2c4238')
        }
      }
      for (let i = 0; i < 12; i++) rect(c, (i * 97) % LAYER_W, B - 182 + ((i * 41) % 60), 40 + (i % 3) * 22, 2, 'rgba(250,232,214,0.28)')
      rect(c, 0, B - 76, LAYER_W, 76, '#566a6e')
      for (let i = 0; i < 14; i++) rect(c, (i * 89) % LAYER_W, B - 78 + ((i * 17) % 10), 50, 1, 'rgba(240,214,180,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(5703)
      const base = B - 58
      rect(c, 0, base - 2, LAYER_W, B - base + 2, s.mid)
      // kale tepesi: kayalık, sol yamaç ışıkta
      const kx = 220
      const top = (x: number) => {
        const d = Math.abs(x - kx) / 150
        return base - (d < 1 ? 48 * (1 - d * d) * (1 - d * 0.3) : 0) - Math.sin(x * 0.23) * 1.2
      }
      for (let x = 70; x < 372; x++) {
        const y = Math.round(Math.min(base, top(x)))
        rect(c, x, y, 1, base - y + 3, x < kx - 40 ? '#a89272' : x < kx + 30 ? '#94805e' : '#7a684e')
        rect(c, x, y, 1, 1, '#c8b48e')
        if ((x * 7) % 13 === 0) rect(c, x, y + 5 + (x % 8), 1, 3, '#6a5640')
        if ((x * 11) % 17 === 0 && base - y > 10) rect(c, x, y + 2 + (x % 5), 2, 1, '#6e8a52')
      }
      // yamaca dizilen krem taş evler (kalenin altında, kademe kademe)
      for (const hx of [104, 124, 146, 292, 314, 336]) {
        const y = Math.round(top(hx + 5)) + 4
        rect(c, hx, y - 8, 11, 9, '#ead8b4')
        rect(c, hx, y - 8, 2, 9, '#fff4de')
        rect(c, hx + 9, y - 8, 2, 9, 'rgba(110,90,70,0.3)')
        rect(c, hx - 1, y - 9, 13, 1, '#bca682')
        rect(c, hx + 4, y - 5, 2, 2, '#4a3e38')
      }
      // kale: krem kesme taş sur, mazgal dişleri, dört burç, burçta bayrak; surun altında kaya temel
      const wy = base - 46
      for (let x = kx - 68; x <= kx + 68; x++) {
        const y = Math.round(top(x))
        if (y > wy) rect(c, x, wy, 1, y - wy + 1, x < kx - 40 ? '#a89272' : x < kx + 30 ? '#94805e' : '#7a684e')
      }
      rect(c, kx - 60, wy - 10, 120, 10, '#e4d4b0')
      rect(c, kx - 60, wy - 10, 120, 2, '#f6ead0')
      for (let x = kx - 60; x < kx + 60; x += 4) rect(c, x, wy - 13, 2, 3, '#e4d4b0')
      for (let y = wy - 7; y < wy; y += 3) rect(c, kx - 60, y, 120, 1, 'rgba(110,86,60,0.2)')
      for (const [tx, th] of [[kx - 62, 20], [kx - 22, 30], [kx + 20, 26], [kx + 60, 18]] as const) {
        for (let i = 0; i < 12; i++) rect(c, tx - 6 + i, wy - th, 1, th, i < 3 ? '#f8eed6' : i < 8 ? '#e0cea8' : '#bca682')
        for (let x = tx - 6; x < tx + 6; x += 4) rect(c, x, wy - th - 3, 2, 3, '#e0cea8')
        rect(c, tx - 1, wy - th + 7, 2, 4, '#3e3226')
      }
      rect(c, kx - 22, wy - 46, 1, 13, '#4a3e34')
      rect(c, kx - 21, wy - 46, 7, 4, '#d8302a')
      rect(c, kx - 18, wy - 45, 1, 2, '#f4f0e6')
      // yamaçta çamlar
      for (const [dx, dy] of [[-120, 6], [-96, 14], [-80, 24], [70, 22], [96, 12], [124, 4]] as const) pine(c, kx + dx, base - dy + 2, 10, '#2a4632', '#406a48')
      // krem taş evler: düz damlı, kademe kademe; pencere kenarında asılı biber
      for (let x = 380; x < LAYER_W; x += 15 + Math.floor(r() * 6)) {
        const w = 12 + Math.floor(r() * 6)
        const h = 10 + Math.floor(r() * 12)
        const col = ['#ecdcbc', '#e4d2ae', '#f2e4c6', '#dccaa4'][Math.floor(r() * 4)]
        rect(c, x, base - h, w, h, col)
        rect(c, x, base - h, 2, h, '#fff6e2')
        rect(c, x + w - 2, base - h, 2, h, 'rgba(110,90,70,0.3)')
        rect(c, x - 1, base - h - 1, w + 2, 1, '#bca682')
        rect(c, x + 3, base - h + 3, 3, 3, '#4a3e38')
        if (r() < 0.6) for (let k = 0; k < 3; k++) rect(c, x + w - 4, base - h + 2 + k * 2, 1, 2, '#c8382a')
      }
      for (let x = 0; x < 70; x += 16) {
        const h = 10 + ((x * 7) % 9)
        rect(c, x, base - h, 13, h, '#e8d6b2')
        rect(c, x, base - h, 2, h, '#fff6e2')
        rect(c, x - 1, base - h - 1, 15, 1, '#bca682')
        rect(c, x + 4, base - h + 3, 3, 3, '#4a3e38')
      }
      // Ulu Cami: taş gövde, kurşun kubbe, kare gövdeli taş minare
      const mx = 470
      rect(c, mx - 22, base - 16, 30, 16, '#e6d6b4')
      rect(c, mx - 22, base - 16, 2, 16, '#fff6e2')
      dome(c, mx - 7, base - 16, 9, '#8e9aaa')
      rect(c, mx + 10, base - 50, 6, 50, '#e0cca6')
      rect(c, mx + 10, base - 50, 2, 50, '#f6ead0')
      rect(c, mx + 15, base - 50, 1, 50, '#b8a27e')
      rect(c, mx + 9, base - 34, 8, 2, '#c8b28c')
      rect(c, mx + 11, base - 62, 4, 12, '#ece0c4')
      rect(c, mx + 10, base - 50, 6, 1, '#b8a27e')
      for (let i = 0; i < 6; i++) rect(c, mx + 11 + Math.floor(i / 3), base - 63 - i, 4 - Math.floor(i / 3) * 2, 1, '#8e9aaa')
      rect(c, 0, base + 16, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(5704)
      // çamlar duvarın ardında
      for (const x of [30, 46, 250, 268, 440, 600]) pine(c, x, base - 10, 30 + Math.floor(r() * 12))
      // krem taş bahçe duvarı: sıra sıra kesme taş, üstü açık silme
      const wallY = base - 12
      for (let x = 0; x < LAYER_W; x++) {
        if (x % 180 > 150) continue
        const row = Math.floor(x / 9)
        rect(c, x, wallY, 1, 12, x % 180 < 3 ? '#fbf0d8' : x % 180 > 146 ? '#b09a76' : row % 2 ? '#e4d2ae' : '#d8c6a0')
        if (x % 9 === 0) rect(c, x, wallY + 2, 1, 4, 'rgba(110,86,60,0.3)')
        if ((x + 4) % 9 === 0) rect(c, x, wallY + 7, 1, 5, 'rgba(110,86,60,0.3)')
      }
      rect(c, 0, wallY + 6, LAYER_W, 1, 'rgba(110,86,60,0.22)')
      for (let x = 0; x < LAYER_W; x++) if (x % 180 <= 150) rect(c, x, wallY - 1, 1, 2, '#f4e6c8')
      // ahşap direkler arasında kurumaya asılmış biber dizileri
      for (const [x0, x1] of [[60, 120], [196, 236], [330, 410], [500, 560]] as const) {
        for (const px of [x0, x1]) {
          rect(c, px, wallY - 22, 2, 22, '#6a4a30')
          rect(c, px, wallY - 22, 1, 22, '#8a6444')
        }
        peppers(c, x0 + 2, x1 - 1, wallY - 20, 5)
      }
      // duvar dibinde biber serilmiş tepsiler
      for (const tx of [150, 452]) {
        rect(c, tx, base - 3, 18, 3, '#8a6444')
        for (let i = 0; i < 8; i++) rect(c, tx + 1 + i * 2, base - 5 + (i % 2), 2, 2, i % 3 ? '#c8382a' : '#a82a20')
      }
    }),
  }
}

/** Sırt boyası: tepe çizgisi yAt(x); güneşe (sola) bakan yamaç ılık, öbürü serin; ışıklı yamacın tepesinde ince kenar ışığı */
function ridgeFill(c: Ctx, yAt: (x: number) => number, base: number, lit: string, shade: string, rim: string | null, x0 = 0, x1 = LAYER_W, win = 5, body: string | null = null, depth = 0) {
  for (let x = x0; x < x1; x++) {
    const y = Math.round(yAt(x))
    if (y >= base) continue
    const litSide = yAt(x + win) - yAt(x - win) < 0
    if (body) {
      // yüz yalnız tepeden bir derinliğe dek boyanır, altı gövde rengi: dikey şerit değil, sırtı izleyen hacim
      const d = Math.round(depth * (0.65 + 0.35 * Math.sin(x * 0.21) * Math.sin(x * 0.07 + 1)))
      rect(c, x, y, 1, base - y, body)
      rect(c, x, y, 1, Math.min(base - y, d), litSide ? lit : shade)
      if ((x & 1) === 0) rect(c, x, y + d, 1, 2, litSide ? lit : shade)
    } else rect(c, x, y, 1, base - y, litSide ? lit : shade)
    if (rim && litSide) rect(c, x, y, 1, 1, rim)
  }
}

/** Hava perspektifi: y0'dan y1'e saydamlığı a0'dan a1'e giden ılık pus (katman kurulurken bir kez) */
function mist(c: Ctx, y0: number, y1: number, rgb: string, a0: number, a1: number) {
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) / Math.max(1, y1 - y0 - 1)
    rect(c, 0, y, LAYER_W, 1, `rgba(${rgb},${(a0 + (a1 - a0) * k).toFixed(3)})`)
  }
}

/** Manisa: arkada Spil Dağı'nın sarp mor kütlesi ve Ağlayan Kaya; ortada Sultaniye bağlarının sıra sıra asmaları, Sardes'in iyon
 *  sütunları ve Mermer Avlu, Sultan Camii'nin kubbesi ve iki minaresi, zeytin ve servi; önde asma çardağı, üzüm salkımları, kurutma sergileri */
function manisaLayers(s: CityStyle, B: number): Layers {
  // iyon sütunu: yivli mermer gövde, sol yanı ışıkta; başlıkta iki yanda sarmal (volüt)
  const column = (c: Ctx, x: number, base: number, h: number, capital = true) => {
    rect(c, x, base - h, 5, h, '#e6d8b8')
    rect(c, x, base - h, 1, h, '#fff6e0')
    rect(c, x + 4, base - h, 1, h, '#b4a07e')
    rect(c, x + 2, base - h, 1, h, 'rgba(150,126,96,0.3)')
    rect(c, x - 1, base - 2, 7, 2, '#d4c4a2')
    if (capital) {
      rect(c, x - 2, base - h - 2, 9, 2, '#efe2c4')
      rect(c, x - 2, base - h - 2, 9, 1, '#fff8e6')
      disc(c, x - 2, base - h - 1, 1, '#c8b48e')
      disc(c, x + 6, base - h - 1, 1, '#b09c78')
      rect(c, x - 3, base - h - 3, 11, 1, '#d8c8a6')
    } else {
      rect(c, x, base - h, 5, 1, '#c8b48e')
      rect(c, x + 1, base - h - 1, 2, 1, '#e6d8b8')
    }
  }
  // zeytin: gümüşi yeşil, yumuşak yuvarlak taç, eğri gövde
  const olive = (c: Ctx, x: number, base: number, w: number) => {
    rect(c, x, base - 5, 2, 5, '#6a5440')
    rect(c, x - 1, base - 6, 1, 2, '#6a5440')
    disc(c, x + 1, base - 8, w, '#7a8a62')
    disc(c, x - 1, base - 9, w - 1, '#98a67a')
    disc(c, x - 2, base - 10, Math.max(1, w - 3), '#b4bf94')
    for (let k = 0; k < w; k++) rect(c, x - w + 2 + ((k * 5) % (w * 2)), base - 8 + ((k * 3) % 4), 1, 1, '#5e6e4a')
  }
  // servi: ince, koyu, sivri
  const cypress = (c: Ctx, x: number, base: number, h: number) => {
    for (let i = 0; i < h; i++) {
      const w = Math.max(1, Math.round(Math.sin(((i + 2) / (h + 2)) * Math.PI) * 2.6))
      rect(c, x - w + 1, base - i, w, 1, '#56743e')
      rect(c, x + 1, base - i, w, 1, '#34502e')
    }
  }
  // üzüm salkımı: mor taneler aşağı daralır, tepede yeşil sap; tanede ışık
  const grapes = (c: Ctx, x: number, y: number, n: number, light = false) => {
    rect(c, x, y - 1, 1, 2, '#5a6a2e')
    for (let row = 0; row < n; row++) {
      const w = Math.max(1, n - row)
      for (let k = 0; k < w; k++) {
        const gx = x - Math.floor(w / 2) + k
        rect(c, gx, y + 1 + row, 1, 1, light ? (k % 2 ? '#c8c060' : '#dcd478') : k % 2 ? '#5a2a5a' : '#7a3a78')
      }
    }
    rect(c, x - 1, y + 1, 1, 1, light ? '#f2eca0' : '#b07ab0')
  }
  return {
    far: layer((c) => {
      // en arkada puslu Bozdağlar
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 146 - 10 * Math.sin(t * 2 + 1) - 6 * Math.sin(t * 5 + 0.3)
      }, B, '#cdbed6', '#bfaece', '#efdfe4')
      // Spil Dağı: sarp kuzey yüzü ovaya diklemesine iner, kayalık sırt, doğuya doğru yavaş alçalır
      const spilH = (x: number) => {
        if (x < 96 || x > 576) return 0
        const sm = (k: number) => k * k * (3 - 2 * k)
        const crag = Math.abs(Math.sin(x * 0.11)) * 5 + Math.sin(x * 0.27) * 2 + Math.sin(x * 0.047) * 6
        if (x < 196) return sm((x - 96) / 100) * (62 + crag * ((x - 96) / 100))
        if (x < 420) return 62 + crag + (x > 236 && x < 300 ? 14 * Math.sin(((x - 236) / 64) * Math.PI) : 0)
        return sm(1 - (x - 420) / 156) * (62 + crag)
      }
      const spil = (x: number) => B - 102 - spilH(x)
      ridgeFill(c, spil, B, '#aea0b8', '#81779c', '#ecd8d8', 96, 577, 7, '#978aac', 30)
      // kaya yüzündeki dik yarıklar ve ışığa bakan çıkıntılar
      const r = rng(5801)
      for (let i = 0; i < 50; i++) {
        const x = 100 + Math.floor(r() * 470)
        const y = Math.round(spil(x)) + 3 + Math.floor(r() * 10)
        if (spilH(x) < 18) continue
        const len = 6 + Math.floor(r() * 22)
        rect(c, x, y, 1, len, 'rgba(70,52,96,0.28)')
        rect(c, x - 1, y, 1, Math.floor(len * 0.6), 'rgba(244,222,226,0.3)')
      }
      // kat kat kaya şeritleri
      for (let x = 100; x < 570; x++) {
        const top = Math.round(spil(x))
        for (const k of [22, 38, 56]) if (B - 108 - k > top + 4) rect(c, x, B - 108 - k + Math.round(Math.sin(x * 0.05 + k) * 2), 1, 1, 'rgba(232,206,214,0.35)')
      }
      // Ağlayan Kaya: dik yamaçta başını eğmiş kadın yüzü gibi duran açık kaya, altında ince sızıntı
      const ax = 150
      const ay = Math.round(spil(ax)) + 18
      disc(c, ax, ay, 4, '#b4a8bc')
      disc(c, ax - 1, ay - 1, 3, '#c8bcc8')
      rect(c, ax + 2, ay - 3, 2, 7, '#8a7e9e')
      rect(c, ax - 2, ay - 1, 2, 1, '#7e6c98')
      rect(c, ax + 1, ay + 3, 1, 2, '#7e6c98')
      for (let k = 0; k < 10; k++) rect(c, ax + 1 + (k > 5 ? 1 : 0), ay + 5 + k, 1, 1, k % 3 ? 'rgba(214,238,250,0.45)' : 'rgba(255,255,255,0.55)')
      // ılık pus: dağın eteğinde koyulaşır
      mist(c, B - 150, B - 96, '252,222,184', 0, 0.42)
      // etekte ova ve uzak şehir: ufak krem evler, kiremit çatı
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 98 - 5 * Math.sin(t * 3 + 0.6) - 3 * Math.sin(t * 7)
      }, B, '#b4ae8c', '#a09a80', '#e2d8b0')
      for (let x = 120; x < 560; x += 5 + Math.floor(r() * 5)) {
        const y = B - 94 + Math.floor(r() * 6)
        rect(c, x, y, 3, 2, r() < 0.5 ? '#f2e6cc' : '#e4d4b4')
        rect(c, x, y - 1, 3, 1, '#c8806a')
      }
      mist(c, B - 96, B - 70, '250,226,190', 0.15, 0.35)
      for (let i = 0; i < 12; i++) rect(c, (i * 97) % LAYER_W, B - 200 + ((i * 41) % 70), 40 + (i % 3) * 22, 2, 'rgba(255,236,210,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(5802)
      const base = B - 58
      const top = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return Math.round(base - 26 - 10 * Math.sin(t * 2 + 0.4) - 5 * Math.sin(t * 5 + 1.1))
      }
      // bağ tepeleri: tepe çizgisini izleyen asma sıraları, aralarda kuru Ege toprağı; uçlarda zeytinlik
      for (let x = 0; x < LAYER_W; x++) {
        const y = top(x)
        const lit = top(x + 6) - top(x - 6) < 0
        const grove = x < 70 || x > 560
        rect(c, x, y, 1, 1, lit ? '#d8d48a' : '#b8b474')
        for (let yy = y + 1; yy < base + 24; yy++) {
          const band = (yy - y) % 4
          let col: string
          if (grove) col = band < 2 ? (lit ? '#c4ae74' : '#ae9a66') : lit ? '#b8a46c' : '#a4925e'
          else if (band === 0) col = (x + yy) % 6 < 4 ? (lit ? '#a8b45e' : '#94a052') : '#7e9046'
          else if (band === 1) col = (x * 7 + yy * 3) % 23 === 0 ? '#6a3468' : lit ? '#5e7a38' : '#4e6830'
          else col = lit ? '#c8a870' : '#ae9262'
          rect(c, x, yy, 1, 1, col)
        }
      }
      for (let x = 6; x < 70; x += 13) olive(c, x, top(x) + 6, 5)
      for (let x = 566; x < LAYER_W - 4; x += 14) olive(c, x, top(x) + 6, 5)
      // Mermer Avlu (Sardes gymnasium): iki katlı sütunlu cephe, ortada kemerli kapı, üstte alınlık
      const gx = 92
      const gy = top(gx + 20) + 6
      rect(c, gx, gy - 30, 44, 30, '#e8dcbc')
      rect(c, gx, gy - 30, 2, 30, '#fff4dc')
      rect(c, gx + 42, gy - 30, 2, 30, '#b8a482')
      rect(c, gx - 2, gy - 16, 48, 2, '#d8c8a4')
      rect(c, gx - 2, gy - 31, 48, 2, '#d8c8a4')
      for (let k = 0; k < 6; k++) {
        rect(c, gx + 3 + k * 7, gy - 14, 2, 14, k === 0 ? '#fffaea' : '#cbb994')
        rect(c, gx + 3 + k * 7, gy - 29, 2, 13, k === 0 ? '#fffaea' : '#cbb994')
      }
      rect(c, gx + 18, gy - 12, 8, 12, '#6a5240')
      disc(c, gx + 22, gy - 12, 4, '#6a5240', true)
      for (let i = 0; i < 6; i++) rect(c, gx + 22 - (22 - i * 3.6), gy - 32 - i, 44 - i * 7.2, 1, i % 2 ? '#d8c8a4' : '#ecdfc0')
      rect(c, gx + 6, gy - 22, 32, 1, '#c8806a')
      // Artemis Tapınağı: kaidede ayakta kalan iki iyon sütunu ve kırık gövdeler
      const tx = 200
      const ty = top(tx + 20) + 7
      rect(c, tx - 6, ty - 3, 56, 3, '#d8c8a6')
      rect(c, tx - 4, ty - 5, 52, 2, '#ece0c4')
      rect(c, tx - 6, ty - 3, 56, 1, '#fff2d8')
      column(c, tx + 4, ty - 5, 40)
      column(c, tx + 14, ty - 5, 40)
      for (const [dx, h] of [[-2, 8], [26, 14], [34, 6], [42, 10]] as const) column(c, tx + dx, ty - 5, h, false)
      rect(c, tx + 26, ty - 2, 9, 2, '#cbb994')
      // Sultan Camii: kesme taş gövde, kurşun ana kubbe, yan kubbeler, iki ince minare
      const mx = 430
      const my = top(mx) + 10
      rect(c, mx - 24, my - 18, 48, 18, '#eadcbc')
      rect(c, mx - 24, my - 18, 2, 18, '#fff6e0')
      rect(c, mx + 21, my - 18, 3, 18, '#bca886')
      for (let k = 0; k < 5; k++) {
        rect(c, mx - 18 + k * 9, my - 12, 3, 5, '#5a4a42')
        disc(c, mx - 17 + k * 9, my - 12, 1, '#5a4a42', true)
      }
      rect(c, mx - 26, my - 19, 52, 1, '#c4b08e')
      dome(c, mx - 15, my - 19, 5, '#8e9aae')
      dome(c, mx + 15, my - 19, 5, '#7a8698')
      rect(c, mx - 10, my - 24, 20, 5, '#e2d4b2')
      dome(c, mx, my - 24, 11, '#8e9aae')
      disc(c, mx - 3, my - 29, 5, '#b4c0cc', true)
      rect(c, mx - 4, my - 33, 2, 2, '#d8e0e6')
      for (const [x, h] of [[mx - 32, 56], [mx + 30, 56]] as const) {
        minaret(c, x, my, h, '#ece0c4', 3)
        rect(c, x, my - h, 1, h, '#fffaea')
        rect(c, x + 2, my - h, 1, h, '#c4b08e')
        for (let i = 0; i < 7; i++) rect(c, x + 1.5 - Math.max(0, 2 - i / 3), my - h - i, Math.max(1, 4 - (i * 2) / 3), 1, '#8e9aae')
      }
      // caminin çevresinde kiremit çatılı evler
      for (const hx of [380, 394, 466, 480]) {
        const y = top(hx + 5) + 9
        const h = 7 + ((hx * 3) % 4)
        rect(c, hx, y - h, 11, h, '#f2e6cc')
        rect(c, hx, y - h, 2, h, '#fffaee')
        rect(c, hx + 4, y - h + 3, 2, 2, '#5a4a42')
        for (let i = 0; i < 3; i++) rect(c, hx - 1 + i, y - h - 1 - i, 13 - i * 2, 1, i % 2 ? '#b0503a' : '#c8644a')
      }
      // bağ sınırında serviler
      for (const x of [150, 158, 296, 334, 520, 532]) cypress(c, x, top(x) + 4, 20 + ((x * 7) % 8))
      for (let i = 0; i < 4; i++) olive(c, 300 + i * 18 + Math.floor(r() * 6), top(300 + i * 18) + 7, 4)
      rect(c, 0, base + 24, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 24, LAYER_W, 1, '#a8b46a')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7e8a4e')
      const r = rng(5803)
      // asma çardağı: ahşap direkler, gergin tel, telin üstünde iki tonlu yaprak yığını, aşağı sarkan salkımlar
      const wy = base - 26
      for (let x = 0; x < LAYER_W; x++) {
        if (x % 160 > 112) continue
        const sag = Math.sin(((x % 40) / 40) * Math.PI) * 2
        const y = Math.round(wy + sag)
        const h = 5 + Math.round(Math.abs(Math.sin(x * 0.37)) * 3 + Math.abs(Math.sin(x * 0.13)) * 3)
        const clump = Math.sin(x * 0.45) + Math.sin(x * 0.17 + 1)
        const hh = h + Math.round(clump * 1.5)
        rect(c, x, y - hh, 1, hh + 3, clump > 0.6 ? '#5a7236' : clump > -0.4 ? '#4a6230' : '#3c522a')
        if (clump > -0.2) rect(c, x, y - hh, 1, 2, (x * 5) % 9 < 5 ? '#8a9c4c' : '#728640')
        rect(c, x, y + 2, 1, 2, '#4a6230')
      }
      for (let x = 0; x < LAYER_W; x += 40) {
        if (x % 160 > 112) continue
        rect(c, x, wy - 4, 2, base - wy + 4, '#7a5636')
        rect(c, x, wy - 4, 1, base - wy + 4, '#9a7450')
      }
      for (let x = 6; x < LAYER_W; x += 7 + Math.floor(r() * 7)) {
        if (x % 160 > 110) continue
        grapes(c, x, wy + 3 + Math.round(Math.sin(((x % 40) / 40) * Math.PI) * 2), 3 + Math.floor(r() * 3), r() < 0.35)
      }
      // çardak arasında kurutma sergileri: tahta çerçevede güneşte sararan kuru üzüm
      for (const sx of [118, 278, 438, 598]) {
        const w = 34
        rect(c, sx, base - 4, w, 4, '#8a6440')
        rect(c, sx, base - 5, w, 2, '#d8a040')
        for (let k = 0; k < w; k++) rect(c, sx + k, base - 5 + ((k * 3) % 2), 1, 1, (k * 7) % 5 < 2 ? '#b8782a' : (k * 5) % 7 < 2 ? '#f2c060' : '#d8a040')
        rect(c, sx, base - 5, w, 1, 'rgba(255,236,170,0.5)')
      }
      // yerde devrik sütun tamburu
      rect(c, 70, base - 6, 12, 6, '#e2d4b4')
      rect(c, 70, base - 6, 12, 1, '#fff4dc')
      rect(c, 80, base - 6, 2, 6, '#b8a482')
      for (let k = 72; k < 80; k += 2) rect(c, k, base - 5, 1, 5, 'rgba(150,126,96,0.3)')
    }),
  }
}

/** Bolu: arkada Kartalkaya'nın gün doğumunda pembeleşen karlı tepeleri, puslu göknar sırtı ve donmuş Abant Gölü; ortada karlı göknar
 *  ormanı, Yedigöller'in basamaklı gölleri, bacası tüten ahşap dağ evleri ve bakır yapraklı kayınlar; önde karlı göknar, çit, odun yığını */
function boluLayers(s: CityStyle, B: number): Layers {
  // karlı göknar: kat kat dallar, her katın üstünde kar (sol yanı pembe-beyaz, sağı mavi gölge)
  const fir = (c: Ctx, x: number, base: number, h: number, dark = '#22443a', light = '#3a6650') => {
    rect(c, x, base - 3, 2, 3, '#4a3428')
    const tiers = Math.max(3, Math.round(h / 6))
    for (let i = 0; i < h; i++) {
      const tierPos = (i * tiers) / h
      const inTier = tierPos - Math.floor(tierPos)
      const w = Math.max(1, Math.round(((h - i) / h) * (h * 0.36) * (0.55 + (1 - inTier) * 0.45)))
      const y = base - 3 - i
      rect(c, x - w + 1, y, w, 1, light)
      rect(c, x + 1, y, w, 1, dark)
      if (inTier > 0.78) {
        rect(c, x - w + 1, y, w, 1, '#fbf2f0')
        rect(c, x + 1, y, Math.max(1, w - 1), 1, '#c8d4e6')
      }
    }
    rect(c, x, base - 3 - h, 1, 2, '#fbf2f0')
  }
  // kayın: açık gri gövde, çıplak dallar, kalan bakır yapraklar
  const beech = (c: Ctx, x: number, base: number, h: number) => {
    rect(c, x, base - h, 2, h, '#c8c4c0')
    rect(c, x, base - h, 1, h, '#e8e4e0')
    for (let k = 3; k < h; k += 5) rect(c, x, base - k, 2, 1, '#6a625c')
    for (const [dx, dy] of [[-5, 0.55], [4, 0.65], [-3, 0.8], [3, 0.9]] as const) {
      const by = Math.round(base - h * dy)
      for (let i = 0; i < Math.abs(dx); i++) rect(c, x + (dx < 0 ? -i : i + 1), by - i, 1, 1, '#a8a29c')
      disc(c, x + dx + (dx < 0 ? 0 : 1), by - Math.abs(dx), 2, (x + dx) % 3 ? '#b47444' : '#965a34')
    }
  }
  return {
    far: layer((c) => {
      // Kartalkaya: karlı doruklar; güneşe bakan yüz pembe-beyaz, gölgede mavi-mor; yer yer kaya
      const peaks = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 158 - 22 * Math.sin(t * 2 + 0.9) - 14 * Math.abs(Math.sin(t * 5 + 0.4)) - 4 * Math.sin(t * 13)
      }
      ridgeFill(c, peaks, B, '#fde8e4', '#c2c6e2', '#fff8f6', 0, LAYER_W, 6, '#e2e0ee', 22)
      const r = rng(5901)
      for (let i = 0; i < 45; i++) {
        const x = Math.floor(r() * LAYER_W)
        const shade = peaks(x + 6) - peaks(x - 6) >= 0
        const y = Math.round(peaks(x)) + 6 + Math.floor(r() * 26)
        const len = 3 + Math.floor(r() * 5)
        for (let k = 0; k < len; k++) rect(c, x + (shade ? k : -k), y + (k >> 1), 2, 1, shade ? 'rgba(130,134,170,0.6)' : 'rgba(176,160,184,0.55)')
      }
      mist(c, B - 150, B - 120, '250,220,224', 0, 0.45)
      // göknar sırtı: puslu mavi-yeşil, minik çam dokusu, uçlarında kar
      const ridge = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 122 - 10 * Math.sin(t * 3 + 2) - 5 * Math.sin(t * 7 + 0.4)
      }
      ridgeFill(c, ridge, B, '#5e7a88', '#4c6878', '#8aa2b0')
      for (let i = 0; i < 420; i++) {
        const x = Math.floor(r() * LAYER_W)
        const y = Math.round(ridge(x)) + 2 + Math.floor(r() * 30)
        for (let k = 0; k < 4; k++) rect(c, x - ((3 - k) >> 1), y - k, Math.max(1, 3 - k), 1, k === 3 ? '#e8eef4' : '#3e5868')
      }
      mist(c, B - 112, B - 92, '246,222,226', 0.1, 0.5)
      // Abant Gölü: donmuş, karlı kıyı; buzda pembe gök yansıması ve ince çatlaklar
      const lake = B - 94
      rect(c, 0, lake, LAYER_W, B - lake, '#cfe2ee')
      rect(c, 0, lake - 2, LAYER_W, 2, '#fbfcfe')
      rect(c, 0, lake, LAYER_W, 1, '#a8c0d4')
      for (let i = 0; i < 40; i++) rect(c, (i * 67) % LAYER_W, lake + 3 + ((i * 19) % 30), 12 + (i % 5) * 6, 1, i % 3 ? 'rgba(255,255,255,0.6)' : 'rgba(255,212,206,0.55)')
      for (let i = 0; i < 18; i++) {
        let x = (i * 113) % LAYER_W
        let y = lake + 6 + ((i * 29) % 26)
        for (let k = 0; k < 10; k++) {
          rect(c, x, y, 1, 1, 'rgba(120,150,176,0.45)')
          x += 1 + (k % 2)
          y += (k * 7 + i) % 3 === 0 ? 1 : (k * 5 + i) % 4 === 0 ? -1 : 0
        }
      }
      // kıyıda karlı kamış öbekleri
      for (let x = 10; x < LAYER_W; x += 37) for (let k = 0; k < 4; k++) rect(c, x + k * 2, lake - 4 - (k % 2) * 2, 1, 4 + (k % 2) * 2, '#a89a7e')
    }),
    mid: layer((c) => {
      const r = rng(5902)
      const base = B - 58
      const top = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return Math.round(base - 30 - 14 * Math.sin(t * 2 + 2.6) - 6 * Math.sin(t * 5 + 0.2))
      }
      // karlı yamaç, üstünde sık göknar ormanı
      for (let x = 0; x < LAYER_W; x++) {
        const y = top(x)
        const lit = top(x + 6) - top(x - 6) < 0
        rect(c, x, y, 1, base - y + 8, lit ? '#f4f0f4' : '#d0d8e8')
        rect(c, x, y, 1, 1, '#ffffff')
      }
      // Yedigöller: yamaçta basamak basamak üç göl, aralarında donmuş çağlayan
      const lakes: [number, number, number][] = [[376, 0, 34], [430, 10, 40], [494, 20, 48]]
      for (const [lx, dy, w] of lakes) {
        const ly = top(lx + (w >> 1)) + 8 + dy
        for (let k = -4; k <= 4; k++) {
          const hw = Math.round(Math.sqrt(Math.max(0, 1 - (k * k) / 20)) * (w / 2 + 3))
          rect(c, lx + (w >> 1) - hw, ly + k, hw * 2, 1, '#fbfcff')
        }
        for (let k = 0; k <= 3; k++) {
          const hw = Math.round(Math.sqrt(Math.max(0, 1 - (k * k) / 12)) * (w / 2))
          rect(c, lx + (w >> 1) - hw, ly + k, hw * 2, 1, k === 0 ? '#9ac4dc' : k === 1 ? '#5a94b8' : '#3e7aa0')
        }
        rect(c, lx + 6, ly + 1, 8, 1, 'rgba(255,220,214,0.7)')
        rect(c, lx + w - 2, ly + 3, 2, 10, '#e8f4fc')
        rect(c, lx + w - 2, ly + 3, 1, 10, '#ffffff')
      }
      // ormanın derinliği: arkada küçük, önde büyük göknarlar
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(r() * LAYER_W)
        if (x > 368 && x < 548) continue
        fir(c, x, top(x) + 5 + Math.floor(r() * 4), 8 + Math.floor(r() * 6), s.mid, '#46705e')
      }
      for (let x = 4; x < LAYER_W; x += 10 + Math.floor(r() * 10)) {
        if (x > 110 && x < 270) continue
        if (x > 372 && x < 544) continue
        fir(c, x, base + 6 - Math.floor(r() * 6), 14 + Math.floor(r() * 10))
      }
      for (const x of [362, 548, 556, 420, 486]) fir(c, x, top(x) + 22, 12 + (x % 5))
      // ahşap dağ evleri: koyu kütük duvar, dik karlı çatı, sıcak ışıklı pencere, bacada duman
      for (const [hx, w, h] of [[118, 22, 14], [150, 26, 16], [190, 20, 12], [228, 24, 15]] as const) {
        const y = Math.min(base + 4, top(hx + (w >> 1)) + 24)
        rect(c, hx, y - h, w, h, '#7a4e32')
        for (let k = 0; k < h; k += 3) rect(c, hx, y - h + k, w, 1, '#94643e')
        rect(c, hx, y - h, 2, h, '#a87a50')
        rect(c, hx + w - 2, y - h, 2, h, '#5a3626')
        for (let wx = hx + 4; wx < hx + w - 5; wx += 7) {
          rect(c, wx, y - h + 4, 4, 4, '#ffd88a')
          rect(c, wx, y - h + 4, 4, 1, '#fff2c4')
          rect(c, wx + 1, y - h + 8, 3, 1, '#fbfcff')
        }
        const half = (w >> 1) + 3
        for (let i = 0; i < half; i++) {
          rect(c, hx + (w >> 1) - half + i, y - h - i, half - i, 2, i % 3 ? '#fbf6f6' : '#ffffff')
          rect(c, hx + (w >> 1), y - h - i, half - i, 2, '#c8d2e4')
        }
        rect(c, hx - 3, y - h, w + 6, 1, '#6a4a3a')
        rect(c, hx + w - 7, y - h - 12, 3, 8, '#8a6a5a')
        rect(c, hx + w - 7, y - h - 13, 3, 1, '#ffffff')
        for (let k = 0; k < 4; k++) disc(c, hx + w - 6 + k * 2, y - h - 16 - k * 4, 1 + (k >> 1), `rgba(240,232,236,${(0.55 - k * 0.12).toFixed(2)})`)
      }
      for (const x of [104, 140, 214, 262, 300]) beech(c, x, base + 4, 20 + (x % 7))
      rect(c, 0, base + 4, LAYER_W, B - base, '#dfe6f0')
      rect(c, 0, base + 4, LAYER_W, 1, '#ffffff')
      for (let x = 0; x < LAYER_W; x += 3) rect(c, x, base + 5 + ((x * 7) % 5), 2, 1, 'rgba(168,184,212,0.5)')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, '#d8e0ec')
      rect(c, 0, base, LAYER_W, 2, '#fbfcff')
      const r = rng(5903)
      // büyük karlı göknarlar
      for (const x of [24, 210, 226, 404, 590]) fir(c, x, base + 2, 36 + Math.floor(r() * 12), '#1e3c32', '#345e48')
      // kayın gövdeleri
      for (const x of [300, 470]) beech(c, x, base + 1, 34)
      // ahşap çit: yatay kalaslar, kazıklar, üstünde kar
      for (let x = 0; x < LAYER_W; x++) {
        if (x % 200 > 150) continue
        rect(c, x, base - 10, 1, 2, '#8a6040')
        rect(c, x, base - 5, 1, 2, '#7a5236')
        rect(c, x, base - 11, 1, 1, '#ffffff')
        if (x % 16 === 0) {
          rect(c, x, base - 14, 3, 14, '#6a4630')
          rect(c, x, base - 14, 1, 14, '#9a7050')
          rect(c, x - 1, base - 16, 5, 2, '#ffffff')
        }
      }
      // odun yığını: kesik uçlarda halka, üstünde kar
      for (const ox of [160, 520]) {
        for (let row = 0; row < 3; row++)
          for (let k = 0; k < 4 - row; k++) {
            const cx = ox + k * 6 + row * 3
            const cy = base - 3 - row * 5
            disc(c, cx, cy, 2, '#b08a62')
            rect(c, cx - 1, cy - 1, 2, 1, '#d4b48a')
            rect(c, cx, cy, 1, 1, '#6a4a32')
            rect(c, cx - 2, cy - 2, 1, 1, '#6a4428')
          }
        rect(c, ox + 6, base - 17, 12, 2, '#ffffff')
        rect(c, ox - 1, base - 9, 26, 1, '#f4f8fc')
      }
    }),
  }
}

/** Erzincan: arkada Munzur'un ikindide şeftaliye dönen karlı sırtları; ortada Karanlık Kanyon'un kızıl kat kat kaya duvarları,
 *  kayaya oyulmuş Taş Yolu ve tünel ağızları, dipte Fırat, Girlevik'in donmuş şelalesi, yamaçta Kemaliye evleri ve dut ağaçları;
 *  önde kızıl taş duvar, dut ağaçları, iplere serilmiş pestil ve köme */
function erzincanLayers(s: CityStyle, B: number): Layers {
  // dut ağacı: koyu yeşil yuvarlak taç, aralarda mor ve beyaz dut
  const mulberry = (c: Ctx, x: number, base: number, w: number) => {
    rect(c, x, base - w, 2, w, '#5a3c2c')
    rect(c, x, base - w, 1, w, '#7a5440')
    disc(c, x + 1, base - w - 3, w, '#2e4626')
    disc(c, x - 1, base - w - 4, w - 1, '#3e5a2c')
    disc(c, x - 2, base - w - 6, Math.max(1, w - 3), '#58723a')
    for (let k = 0; k < w * 2; k++) rect(c, x - w + 2 + ((k * 7) % (w * 2 - 1)), base - w - 5 + ((k * 5) % (w + 2)), 1, 1, k % 3 ? '#5a2a52' : '#f2e6dc')
  }
  // kat kat kızıl kaya rengi: yüksekliğe göre şerit, ışıklı ya da gölgeli yüz
  const strata = (y: number, lit: boolean, x: number) => {
    const band = Math.floor((y + Math.round(Math.sin(x * 0.07) * 2)) / 5) % 4
    if (lit) return ['#b87452', '#a46648', '#c4845e', '#ac6a4c'][band]
    return ['#8a4a36', '#7a402e', '#96543c', '#804432'][band]
  }
  return {
    far: layer((c) => {
      // Munzur: uzun, dişli, karlı sırt; kar ışıkta şeftali, gölgede lavanta; karın altında kaya
      const munzur = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 166 - 18 * Math.sin(t * 2 + 0.3) - 9 * Math.abs(Math.sin(t * 6 + 1.2)) - 3 * Math.sin(t * 17)
      }
      const r = rng(6001)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(munzur(x))
        const lit = munzur(x + 6) - munzur(x - 6) < 0
        const snow = B - 150 + Math.round(Math.sin(x * 0.29) * 4 + Math.sin(x * 0.083) * 6)
        const d = Math.round(20 * (0.65 + 0.35 * Math.sin(x * 0.21) * Math.sin(x * 0.07 + 1)))
        rect(c, x, y, 1, B - y, '#98788e')
        rect(c, x, y, 1, d, lit ? '#ae889a' : '#80627c')
        if (y < snow) {
          rect(c, x, y, 1, snow - y, '#e6d2d4')
          rect(c, x, y, 1, Math.min(snow - y, d), lit ? '#fde4cc' : '#c2b2cc')
        }
        if (lit) rect(c, x, y, 1, 1, '#fff4e4')
        if ((x * 13) % 31 === 0 && y < snow) rect(c, x, snow - 1, 2, 2 + (x % 3), lit ? '#e8ccb8' : '#a894b4')
      }
      // karın arasında açık kalan kaya lekeleri
      for (let i = 0; i < 40; i++) {
        const x = Math.floor(r() * LAYER_W)
        const y = Math.round(munzur(x)) + 6 + Math.floor(r() * 10)
        rect(c, x, y, 3 + Math.floor(r() * 3), 2, 'rgba(130,98,124,0.4)')
      }
      mist(c, B - 150, B - 112, '252,204,160', 0, 0.42)
      // ara sırtlar: ılık puslu kızıl
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 118 - 9 * Math.sin(t * 3 + 1.7) - 5 * Math.sin(t * 8 + 0.2)
      }, B, '#c2907e', '#a87a74', '#f2c8a8')
      mist(c, B - 114, B - 80, '250,196,150', 0.1, 0.4)
      for (let i = 0; i < 12; i++) rect(c, (i * 89) % LAYER_W, B - 210 + ((i * 37) % 70), 38 + (i % 3) * 22, 2, 'rgba(255,214,176,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(6002)
      const base = B - 58
      // kanyonun iki duvarı: solda dik yar (0-280), arada kanyon, sağda Kemaliye'nin taraçalı yamacı yükselip yine yara bağlanır
      const cliff = (x: number) => {
        if (x < 280) return base - 78 - Math.round(Math.sin(x * 0.09) * 3 + Math.abs(Math.sin(x * 0.031)) * 8)
        if (x < 300) return base - 78 + Math.round(((x - 280) / 20) * 84)
        if (x < 352) return base + 6
        const k = (x - 352) / (LAYER_W - 352)
        return Math.round(base - 6 - k * k * 72 - Math.sin(x * 0.09) * 3 - Math.abs(Math.sin(x * 0.031)) * 8 * k)
      }
      // kanyonun arka duvarı: koyu, gölgede
      for (let x = 270; x < 370; x++) rect(c, x, base - 70 + Math.round(Math.sin(x * 0.2) * 3), 1, 80, x < 320 ? '#6a3a34' : '#7a4638')
      for (let x = 270; x < 370; x++) rect(c, x, base - 70 + Math.round(Math.sin(x * 0.2) * 3), 1, 1, '#a86a50')
      // Fırat: kanyonun dibinde yeşil, akıntı çizgileri
      rect(c, 270, base - 4, 100, 12, '#3e8a8a')
      rect(c, 270, base - 4, 100, 1, '#a8dcd2')
      for (let i = 0; i < 12; i++) rect(c, 274 + ((i * 29) % 90), base - 2 + (i % 4) * 2, 6 + (i % 3) * 3, 1, 'rgba(214,246,238,0.6)')
      // kaya kütlesi
      for (let x = 0; x < LAYER_W; x++) {
        const y = cliff(x)
        if (y >= base + 6) continue
        const lit = cliff(x + 4) - cliff(x - 4) < 0 || (x >= 352)
        const face = x >= 276 && x < 300
        for (let yy = y; yy < base + 8; yy++) rect(c, x, yy, 1, 1, strata(yy, lit && !face, x))
        rect(c, x, y, 1, 2, face ? '#a86044' : '#eab48a')
        if ((x * 7) % 9 === 0) rect(c, x, y + 3 + (x % 13), 1, 4 + (x % 5), 'rgba(70,30,24,0.3)')
      }
      // yarın yüzünde dikey yağmur oyukları: koyu kanal, solunda ışık
      for (let x = 8; x < 276; x += 14 + ((x * 7) % 9)) {
        const y = cliff(x) + 3
        const len = 20 + ((x * 13) % 40)
        rect(c, x, y, 2, len, 'rgba(80,34,26,0.3)')
        rect(c, x - 1, y, 1, len - 6, 'rgba(255,214,170,0.22)')
      }
      mist(c, base - 30, base + 8, '70,30,34', 0, 0.3)
      // kanyon ağzının sağ duvarı: güneşe bakan dik yüz
      for (let x = 352; x < 362; x++) for (let yy = cliff(x) - 2; yy < base + 6; yy++) rect(c, x, yy, 1, 1, strata(yy, true, x))
      // Taş Yolu: sol yarın yüzüne oyulmuş yol; üstte saçak gölgesi, aralıklı tünel ağızları
      const ry = base - 40
      rect(c, 0, ry - 3, 284, 3, 'rgba(60,24,20,0.5)')
      rect(c, 0, ry, 284, 2, '#e2a47a')
      rect(c, 0, ry + 2, 284, 1, '#6a3428')
      for (let tx = 22; tx < 270; tx += 46) {
        rect(c, tx, ry - 8, 7, 8, '#2e1612')
        disc(c, tx + 3, ry - 8, 3, '#2e1612', true)
        rect(c, tx - 1, ry - 11, 1, 11, '#f0b68a')
        rect(c, tx + 7, ry - 9, 1, 9, '#7a3a2a')
      }
      // yolun aşağı kolu kanyona iner
      for (let k = 0; k < 20; k++) rect(c, 284 + k, ry + k * 2, 2, 2, '#d89870')
      // Girlevik Şelalesi: yarın yüzünde donmuş buz sütunu, saçaklı sarkıtlar, dipte buz tepesi
      const wx = 120
      const wtop = cliff(wx)
      for (let yy = wtop; yy < base + 2; yy++) {
        const w = 9 + Math.round(Math.sin(yy * 0.31) * 2 + Math.sin(yy * 0.9) * 1) + (yy > base - 20 ? Math.round((yy - base + 20) * 0.4) : 0)
        rect(c, wx - (w >> 1), yy, w, 1, '#e6eeee')
        rect(c, wx - (w >> 1), yy, 2, 1, '#ffffff')
        rect(c, wx + (w >> 1) - 2, yy, 2, 1, '#aec0c8')
        if ((yy * 7) % 5 === 0) rect(c, wx - 1 + ((yy * 3) % 4) - 2, yy, 1, 3, 'rgba(120,160,184,0.45)')
      }
      // kenarda sarkıtlar
      for (let k = 0; k < 6; k++) {
        const yy = wtop + 6 + k * 9
        rect(c, wx - 6 - (k % 2), yy, 2, 4 + (k % 3) * 2, '#eef4f4')
        rect(c, wx + 5 + (k % 2), yy + 3, 2, 3 + (k % 2) * 3, '#c4d2d8')
      }
      disc(c, wx, base + 4, 9, '#e6f4fa', true)
      // yarın tepesinde birkaç ardıç
      for (const x of [40, 46, 190, 236]) {
        disc(c, x, cliff(x) - 3, 3, '#4a5e34')
        disc(c, x - 1, cliff(x) - 4, 2, '#6a7e44')
      }
      // Kemaliye evleri: yamaçta kademe kademe; taş zemin kat, beyaz sıvalı ahşap üst kat, çok pencere, kırma çatı
      for (let hx = 372; hx < LAYER_W - 24; hx += 26 + Math.floor(r() * 10)) {
        const y = cliff(hx + 8) + 4
        const w = 16 + Math.floor(r() * 4)
        rect(c, hx, y - 6, w, 6, '#a8705a')
        rect(c, hx - 1, y - 16, w + 2, 10, '#f4ead8')
        rect(c, hx - 1, y - 16, 2, 10, '#fffaee')
        rect(c, hx + w - 1, y - 16, 2, 10, '#c8b8a4')
        rect(c, hx - 1, y - 7, w + 2, 1, '#5a3a2a')
        for (let k = hx + 1; k < hx + w - 1; k += 4) {
          rect(c, k, y - 14, 2, 4, '#4a3432')
          rect(c, k, y - 14, 2, 1, '#6a4a3a')
        }
        for (let i = 0; i < 4; i++) rect(c, hx - 3 + i, y - 17 - i, w + 6 - i * 2, 1, i % 2 ? '#7a4a36' : '#8e5a40')
        mulberry(c, hx + w + 5, y + 2, 5)
      }
      // kavaklar
      for (const x of [366, 452, 560]) {
        const y = cliff(x) + 4
        for (let i = 0; i < 22; i++) {
          const w = Math.max(1, Math.round(Math.sin(((i + 2) / 24) * Math.PI) * 2.2))
          rect(c, x - w + 1, y - i, w, 1, i % 3 ? '#a8a04a' : '#c8b858')
          rect(c, x + 1, y - i, w, 1, '#7a7a3a')
        }
      }
      rect(c, 0, base + 8, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 8, LAYER_W, 1, '#c48a64')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#8a5a40')
      const r = rng(6003)
      // dut ağaçları
      for (const x of [30, 250, 470]) mulberry(c, x, base - 14, 11 + Math.floor(r() * 3))
      for (const x of [30, 250, 470]) {
        rect(c, x, base - 16, 2, 16, '#5a3c2c')
        rect(c, x, base - 16, 1, 16, '#7a5440')
      }
      // kızıl taş duvar: düzensiz taşlar, üstü açık
      const wallY = base - 9
      for (let x = 0; x < LAYER_W; x++) {
        if (x % 220 > 170) continue
        const row = Math.floor(x / 6)
        rect(c, x, wallY, 1, 9, x % 220 < 3 ? '#e8a880' : x % 220 > 166 ? '#7a4232' : row % 3 === 0 ? '#b46a4a' : row % 3 === 1 ? '#a45e42' : '#c47a54')
        if (x % 6 === 0) rect(c, x, wallY + 1, 1, 3, 'rgba(60,26,20,0.4)')
        if ((x + 3) % 6 === 0) rect(c, x, wallY + 5, 1, 4, 'rgba(60,26,20,0.4)')
      }
      rect(c, 0, wallY + 4, LAYER_W, 1, 'rgba(70,30,22,0.3)')
      for (let x = 0; x < LAYER_W; x++) if (x % 220 <= 170) rect(c, x, wallY, 1, 1, '#f0b890')
      // direkler arasında pestil yaprakları ve köme dizileri
      for (const [x0, x1] of [[80, 150], [300, 360], [520, 600]] as const) {
        for (const px of [x0, x1]) {
          rect(c, px, wallY - 26, 2, 26, '#6a4430')
          rect(c, px, wallY - 26, 1, 26, '#8a6248')
        }
        const y = wallY - 24
        for (let x = x0 + 2; x < x1; x++) rect(c, x, y + Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 3), 1, 1, '#4a3428')
        for (let x = x0 + 5; x < x1 - 8; x += 12) {
          const yy = y + 1 + Math.round(Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 3)
          rect(c, x, yy, 8, 9, '#6a3430')
          rect(c, x, yy, 8, 1, '#9a5a48')
          rect(c, x, yy, 1, 9, '#82443a')
          rect(c, x + 2, yy + 3, 3, 2, 'rgba(255,190,170,0.35)')
          const kx = x + 10
          for (let k = 0; k < 6; k++) rect(c, kx, yy + 1 + k * 2, 2, 2, k % 2 ? '#6a4228' : '#8a5a34')
        }
      }
    }),
  }
}

/** Tekirdağ: arkada gün batımında parıldayan Marmara ve Ganos Dağı'nın sırtında beyaz rüzgâr gülleri; ortada Uçmakdere'nin bağlı
 *  yamacı ve üstünde süzülen yamaç paraşütleri, Rüstem Paşa Camii, Rakoczi Müzesi'nin ahşap konağı, iskele ve deniz feneri;
 *  önde Şarköy bağları ve Trakya'nın ayçiçekleri */
function tekirdagLayers(s: CityStyle, B: number): Layers {
  // rüzgâr gülü: ince beyaz kule (sol yanı ışıkta), göbek, üç kanat
  const turbine = (c: Ctx, x: number, base: number, h: number, a: number) => {
    rect(c, x, base - h, 1, h, '#f6ecee')
    rect(c, x + 1, base - h + 3, 1, h - 3, '#a89cc0')
    const len = Math.round(h * 0.5)
    for (let k = 0; k < 3; k++) {
      const ang = a + (k * Math.PI * 2) / 3
      for (let i = 1; i <= len; i++) rect(c, x + Math.round(Math.cos(ang) * i), base - h + Math.round(Math.sin(ang) * i), 1, 1, k === 0 ? '#fffaf4' : '#d4c8de')
    }
    rect(c, x - 1, base - h - 1, 3, 2, '#fff6f0')
  }
  // asma sırası: direk ve tel, iki tonlu yaprak öbekleri, aralarda mor salkım
  const vines = (c: Ctx, x0: number, x1: number, base: number, r: () => number) => {
    for (let x = x0; x < x1; x += 18) {
      rect(c, x, base - 14, 2, 14, '#6a4a30')
      rect(c, x, base - 14, 1, 14, '#9a7650')
    }
    rect(c, x0, base - 13, x1 - x0, 1, 'rgba(74,58,40,0.7)')
    for (let x = x0 + 1; x < x1 - 1; x += 3) {
      const h = Math.floor(r() * 3)
      disc(c, x, base - 10 - h, 3, '#46642e')
      disc(c, x - 1, base - 11 - h, 2, '#68883a')
      if (r() > 0.5) rect(c, x - 2, base - 13 - h, 2, 1, '#a8c264')
      if (r() > 0.72) {
        rect(c, x, base - 8, 2, 2, '#5a2a5a')
        rect(c, x, base - 6, 1, 1, '#4a2048')
        rect(c, x, base - 8, 1, 1, '#9a5a90')
      }
    }
  }
  // ayçiçeği: sap, yaprak, sarı taç (ışıkta açık), kahve göbek
  const sunflower = (c: Ctx, x: number, base: number, h: number) => {
    rect(c, x, base - h, 1, h, '#56762e')
    rect(c, x - 2, base - h + 5, 2, 1, '#78983e')
    rect(c, x + 1, base - h + 8, 2, 1, '#46662a')
    disc(c, x, base - h - 2, 3, '#e09a1e')
    disc(c, x - 1, base - h - 3, 2, '#fad04a')
    rect(c, x, base - h - 3, 2, 2, '#6a3e1e')
    rect(c, x, base - h - 3, 1, 1, '#8a5a2e')
  }
  return {
    far: layer((c) => {
      const r = rng(6101)
      const sea = B - 106
      // Marmara: ufukta ılık parıltı, aşağı indikçe derinleşen mavi
      rect(c, 0, sea, LAYER_W, B - sea, '#6a94c2')
      rect(c, 0, sea, LAYER_W, 2, '#f8d8b8')
      rect(c, 0, sea + 2, LAYER_W, 5, '#c6c4d4')
      rect(c, 0, sea + 7, LAYER_W, 10, '#96b2d2')
      rect(c, 0, sea + 17, LAYER_W, 16, '#7ea2cc')
      for (let i = 0; i < 80; i++) rect(c, Math.floor(r() * LAYER_W), sea + 2 + Math.floor(r() * 46), 3 + Math.floor(r() * 9), 1, i % 3 ? 'rgba(255,224,184,0.5)' : 'rgba(255,255,255,0.45)')
      // Ganos Dağı: uzun yumuşak sırt; aralarda deniz açılır
      const ganos = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return sea + 1 - Math.max(0, 30 + 26 * Math.sin(t + 0.6) + 9 * Math.sin(t * 3 + 1) + 3 * Math.sin(t * 11 + 0.4))
      }
      ridgeFill(c, ganos, sea + 1, '#b2a8c6', '#8890b4', '#ffdcc4', 0, LAYER_W, 6, '#9a9cbc', 16)
      // eteklerde zeytinlik ve bağ: sırtı izleyen, yeşile çalan alçak yamaç
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const g = ganos(x)
        if (g > sea - 6) return sea + 2
        return g + (sea + 1 - g) * 0.55 + 2 * Math.sin(t * 9 + 0.7)
      }, sea + 1, '#a8a88a', '#84889c', '#f2d8b4', 0, LAYER_W, 6, '#9498a0', 6)
      // sırtta beyaz rüzgâr gülleri
      for (let x = 6; x < LAYER_W; x += 22 + Math.floor(r() * 10)) {
        const y = ganos(x)
        if (y > sea - 26) continue
        turbine(c, x, Math.round(y) + 1, 12 + Math.floor(r() * 5), r() * Math.PI * 2)
      }
      mist(c, sea - 50, sea + 1, '252,208,170', 0, 0.42)
      // yelkenliler: üçgen yelken, koyu tekne
      for (const [x, y] of [[90, 12], [250, 26], [410, 8], [560, 18]] as const) {
        for (let i = 0; i < 6; i++) rect(c, x, sea + y - 6 + i, 1 + Math.floor(i / 2), 1, i < 2 ? '#fffaf2' : '#f2e2d6')
        rect(c, x - 1, sea + y - 6, 1, 6, '#c8b8b4')
        rect(c, x - 3, sea + y, 7, 1, '#5a3e36')
        rect(c, x - 3, sea + y + 1, 7, 1, 'rgba(255,230,200,0.35)')
      }
      // ılık bulut çizgileri
      for (let i = 0; i < 12; i++) rect(c, (i * 89) % LAYER_W, B - 214 + ((i * 37) % 70), 34 + (i % 3) * 22, 2, 'rgba(255,214,180,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(6102)
      const base = B - 58
      // Uçmakdere yamacı (0-270), kasaba (270-446), deniz ve iskele (446-640)
      const ground = (x: number) => {
        if (x < 270) {
          const k = x / 270
          return base - Math.round(Math.pow(Math.sin(k * Math.PI), 0.85) * 64 * (1 - k * 0.3) + Math.sin(x * 0.11) * 2 * Math.sin(k * Math.PI))
        }
        return base - 3
      }
      // deniz şeridi
      rect(c, 270, base - 1, LAYER_W - 270, 12, '#5a8cc0')
      rect(c, 270, base - 1, LAYER_W - 270, 1, '#f2dcc6')
      rect(c, 270, base, LAYER_W - 270, 2, '#86acd2')
      for (let i = 0; i < 16; i++) rect(c, 450 + ((i * 37) % 186), base + 2 + (i % 4) * 2, 4 + (i % 3) * 3, 1, 'rgba(255,232,200,0.55)')
      // bağlı yamaç: sıralar yüzeye koşut, ışıkta yeşil-sarı, gölgede serin yeşil
      for (let x = 0; x < 270; x++) {
        const y = ground(x)
        const lit = ground(x + 4) - ground(x - 4) < 0
        for (let yy = y; yy < base + 11; yy++) {
          const d = yy - y
          const row = d % 5 === 4
          rect(c, x, yy, 1, 1, row ? (lit ? '#5a7438' : '#465e36') : d < 3 ? (lit ? '#a4b464' : '#7a925a') : lit ? '#8aa254' : '#6c8a4c')
          if (row && (x * 7 + d) % 11 === 0) rect(c, x, yy - 1, 1, 1, '#6a3466')
        }
        if (lit) rect(c, x, y, 1, 1, '#e8e4a4')
      }
      // yamacın tepesinde birkaç zeytin ve servi
      for (const x of [74, 92, 150]) {
        const y = ground(x)
        disc(c, x, y - 4, 4, '#6a7e52')
        disc(c, x - 1, y - 5, 2, '#9aa676')
      }
      for (const x of [118, 196]) {
        const y = ground(x)
        for (let i = 0; i < 14; i++) {
          const w = Math.max(1, Math.round(Math.sin(((i + 2) / 16) * Math.PI) * 2))
          rect(c, x - w + 1, y - i, w, 1, '#56743e')
          rect(c, x + 1, y - i, w, 1, '#36522e')
        }
      }
      // yamaç paraşütleri: kavisli renkli kanat, ipler, küçük pilot
      for (const [px, py, col, lit] of [[70, base - 122, '#e04a36', '#f8866a'], [168, base - 156, '#f0b830', '#ffe080'], [236, base - 100, '#3a7ed0', '#80b8f0']] as const) {
        for (let i = -6; i <= 6; i++) {
          const y = py + Math.round((i * i) / 12)
          rect(c, px + i, y, 1, 2, col)
          rect(c, px + i, y, 1, 1, i < 2 ? lit : col)
        }
        for (let k = 1; k < 8; k++) {
          rect(c, px - 5 + Math.round((k * 5) / 8), py + 3 + k, 1, 1, 'rgba(70,56,70,0.45)')
          rect(c, px + 5 - Math.round((k * 5) / 8), py + 3 + k, 1, 1, 'rgba(70,56,70,0.45)')
        }
        rect(c, px, py + 11, 1, 3, '#3a3040')
        rect(c, px - 1, py + 12, 3, 1, '#3a3040')
      }
      // kasaba: arkada beyaz evler, kiremit çatılar
      for (let hx = 274; hx < 440; hx += 15 + Math.floor(r() * 6)) {
        const w = 11 + Math.floor(r() * 5)
        const h = 10 + Math.floor(r() * 8)
        const y = base - 3
        rect(c, hx, y - h, w, h, '#ecdcc4')
        rect(c, hx, y - h, 1, h, '#fff2dc')
        rect(c, hx + w - 2, y - h, 2, h, '#c4ae98')
        for (let wx = hx + 2; wx < hx + w - 2; wx += 4) rect(c, wx, y - h + 3, 2, 3, '#5a4a4e')
        for (let i = 0; i < 4; i++) rect(c, hx - 1 + i, y - h - 1 - i, w + 2 - i * 2, 1, i % 2 ? '#b4503a' : '#c8623e')
      }
      // Rüstem Paşa Camii: kubbe ve tek minare
      rect(c, 296, base - 20, 22, 17, '#e6d8c0')
      rect(c, 296, base - 20, 2, 17, '#fff0d8')
      rect(c, 316, base - 20, 2, 17, '#b8a48c')
      dome(c, 307, base - 20, 9, '#d4c4ac')
      disc(c, 304, base - 25, 4, '#e8dcc6', true)
      for (let k = 299; k < 316; k += 4) {
        rect(c, k, base - 15, 2, 4, '#5a4a48')
        disc(c, k + 1, base - 15, 1, '#5a4a48', true)
      }
      minaret(c, 322, base - 3, 44, '#ece2d0')
      rect(c, 322, base - 47, 1, 44, '#fff6e6')
      // Rakoczi Müzesi: taş zemin kat, çıkmalı koyu kızıl ahşap üst kat, sık pencereler, kırma kiremit çatı
      const kx = 356
      rect(c, kx, base - 16, 40, 13, '#d2bc98')
      rect(c, kx, base - 16, 1, 13, '#f0dcb8')
      rect(c, kx + 38, base - 16, 2, 13, '#a08868')
      rect(c, kx + 17, base - 12, 6, 9, '#4a3226')
      rect(c, kx - 3, base - 31, 46, 15, '#9a5434')
      for (let k = kx - 2; k < kx + 43; k += 3) rect(c, k, base - 31, 1, 15, '#844428')
      rect(c, kx - 3, base - 31, 1, 15, '#c47a52')
      rect(c, kx - 3, base - 17, 46, 1, '#5a2e1e')
      for (let wx = kx; wx < kx + 40; wx += 6) {
        rect(c, wx, base - 28, 3, 6, '#f2e4c4')
        rect(c, wx + 1, base - 27, 1, 4, '#4a3a3e')
      }
      for (let i = 0; i < 8; i++) rect(c, kx - 5 + i, base - 32 - i, 50 - i * 2, 1, i % 2 ? '#b04e36' : '#c4603e')
      rect(c, kx - 5, base - 32, 50, 1, '#e88a62')
      // çınar
      disc(c, 412, base - 16, 9, '#4e7036')
      disc(c, 409, base - 19, 6, '#6e9042')
      disc(c, 407, base - 21, 3, '#9ab45a')
      rect(c, 411, base - 8, 2, 5, '#5a4030')
      // iskele: kazıklı tahta güverte, ucunda deniz feneri
      rect(c, 440, base - 4, 160, 2, '#a06e46')
      rect(c, 440, base - 4, 160, 1, '#dcaa76')
      for (let x = 444; x < 600; x += 10) {
        rect(c, x, base - 2, 2, 10, '#5a3a26')
        rect(c, x, base + 8, 2, 1, 'rgba(255,230,200,0.4)')
      }
      // balıkçı teknesi
      rect(c, 504, base + 1, 18, 3, '#2e6a9a')
      rect(c, 504, base + 1, 18, 1, '#f4ece0')
      rect(c, 506, base + 4, 14, 1, '#1e4a6e')
      rect(c, 510, base - 4, 6, 5, '#f0e6d6')
      rect(c, 510, base - 4, 6, 1, '#c8382a')
      // fener: kaya kaide, kızıl-beyaz kuşaklı kule, balkon, sıcak ışık
      const fx = 606
      disc(c, fx, base + 2, 9, '#8a7a6e', true)
      disc(c, fx - 2, base, 5, '#b4a492', true)
      for (let i = 0; i < 36; i++) {
        const w = 7 - Math.floor(i / 14)
        const y = base - 5 - i
        const band = Math.floor(i / 7) % 2
        const lx = fx - (w >> 1)
        rect(c, lx, y, w, 1, band ? '#d0402e' : '#f6efe4')
        rect(c, lx, y, 1, 1, band ? '#f07052' : '#ffffff')
        rect(c, lx + w - 1, y, 1, 1, band ? '#962a20' : '#c4b8ae')
      }
      rect(c, fx - 4, base - 42, 9, 1, '#3a3036')
      disc(c, fx, base - 45, 7, 'rgba(255,226,150,0.28)')
      rect(c, fx - 2, base - 46, 5, 4, '#ffeaa0')
      rect(c, fx - 2, base - 46, 1, 4, '#fff8d8')
      rect(c, fx - 3, base - 47, 7, 1, '#962a20')
      rect(c, fx - 2, base - 48, 5, 1, '#962a20')
      rect(c, fx, base - 50, 1, 2, '#3a3036')
      rect(c, 0, base + 11, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 11, LAYER_W, 1, '#8aa058')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6a8a44')
      const r = rng(6103)
      // ayçiçeği tarlaları: arka sıra kısa, ön sıra uzun
      for (const [x0, x1] of [[0, 196], [330, 470]] as const) {
        for (let x = x0 + 3; x < x1; x += 5) sunflower(c, x + Math.floor(r() * 2), base - 2, 9 + Math.floor(r() * 3))
        for (let x = x0 + 5; x < x1 - 2; x += 7) sunflower(c, x + Math.floor(r() * 3), base + 1, 13 + Math.floor(r() * 4))
      }
      // Şarköy bağları
      vines(c, 206, 320, base, r)
      vines(c, 480, 632, base, r)
      // bağ başında dut ağacı
      for (const x of [200, 474]) {
        rect(c, x, base - 14, 2, 14, '#5a3c2c')
        disc(c, x + 1, base - 20, 8, '#3e5a2c')
        disc(c, x - 1, base - 22, 5, '#58763a')
        disc(c, x - 2, base - 24, 2, '#8aa858')
      }
    }),
  }
}

/** Gümüşhane: arkada Zigana'nın karlı sivri doruklarıyla ladin dişli sırtlar ve aralarında sis; ortada sarp yeşil vadi, yamaca
 *  tutunmuş Santa Harabeleri'nin taş evleri ve kilisesi, karşı yamaçta ahşap dikmeli eski gümüş madeni ağızları, vagon rayı ve
 *  dipte dere; önde karlı ladinler, ray, gümüş pırıltılı cevher yığınları */
function gumushaneLayers(s: CityStyle, B: number): Layers {
  // ladin: kat kat dallı sivri çam; sol yarısı ışıkta, isteğe bağlı karlı dal uçları
  const spruce = (c: Ctx, x: number, base: number, h: number, dark: string, lit: string, snow: string | null = null) => {
    rect(c, x, base - 3, 1, 3, '#4a3a2c')
    const top = base - 3 - h
    const tier = Math.max(4, Math.round(h / 6))
    for (let i = 0; i < h; i++) {
      const p = i % tier
      const w = Math.max(0, Math.floor(i * 0.3 + p * 0.55) - 1)
      const lw = Math.ceil(w * 0.6)
      rect(c, x - w, top + i, w, 1, lit)
      rect(c, x - w + lw, top + i, w - lw, 1, dark)
      rect(c, x, top + i, w + 1, 1, dark)
      if (p === tier - 1 && w > 1) rect(c, x - w, top + i, 1, 1, dark)
      if (snow && p === 0 && w > 0 && i > 0) {
        rect(c, x - w, top + i, Math.max(1, lw), 1, snow)
        if (w > 3) rect(c, x + 1, top + i, Math.max(1, (w >> 1) - 1), 1, 'rgba(214,226,240,0.8)')
      }
    }
    if (snow) rect(c, x, top, 1, 2, snow)
  }
  return {
    far: layer((c) => {
      const r = rng(6201)
      // Zigana: sivri karlı doruklar; kar ışıkta şeftali, gölgede mavi
      const zig = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 170 - 34 * Math.pow(1 - Math.abs(Math.sin(t * 2 + 0.3)), 1.6) - 12 * (1 - Math.abs(Math.sin(t * 5 + 1.1))) - 3 * Math.sin(t * 19)
      }
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(zig(x))
        const lit = zig(x + 5) - zig(x - 5) < 0
        const snow = B - 182 + Math.round(Math.sin(x * 0.31) * 3 + Math.sin(x * 0.07) * 5)
        const d = Math.round(18 * (0.65 + 0.35 * Math.sin(x * 0.21) * Math.sin(x * 0.07 + 1)))
        rect(c, x, y, 1, B - y, '#8890b0')
        rect(c, x, y, 1, d, lit ? '#a4a2c2' : '#707a9e')
        if (y < snow) {
          rect(c, x, y, 1, snow - y, lit ? '#f8e2d6' : '#bec6de')
          if (lit) rect(c, x, y, 1, Math.min(snow - y, 3), '#fff2e6')
        }
        if (lit) rect(c, x, y, 1, 1, '#fff6ec')
      }
      mist(c, B - 172, B - 128, '244,220,198', 0, 0.5)
      // orta sırt: ladin dişli, yeşil-mavi
      const ridge = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 128 - 16 * Math.sin(t * 3 + 0.8) - 7 * Math.sin(t * 7 + 2)
      }
      ridgeFill(c, ridge, B, '#6e9282', '#4c6e66', '#d6e2c8', 0, LAYER_W, 5, '#577a70', 14)
      for (let x = 0; x < LAYER_W; x += 3 + Math.floor(r() * 2)) {
        const y = Math.round(ridge(x))
        const h = 5 + Math.floor(r() * 4)
        const lit = ridge(x + 5) - ridge(x - 5) < 0
        for (let i = 0; i < h; i++) {
          const w = Math.floor(i * 0.4)
          rect(c, x - w, y - h + i + 2, w * 2 + 1, 1, lit ? '#5e8476' : '#46685e')
        }
      }
      // sis: vadilerden yükselen beyaz bantlar
      mist(c, B - 126, B - 92, '238,234,230', 0.05, 0.55)
      for (let i = 0; i < 12; i++) {
        const fx = (i * 97) % LAYER_W
        const fy = B - 122 + ((i * 13) % 34)
        const fw = 40 + (i % 3) * 30
        rect(c, fx + 8, fy - 1, fw - 16, 1, 'rgba(246,242,238,0.16)')
        rect(c, fx, fy, fw, 2, 'rgba(246,242,238,0.26)')
        rect(c, fx + 5, fy + 2, fw - 10, 1, 'rgba(246,242,238,0.14)')
      }
      for (let i = 0; i < 10; i++) rect(c, (i * 113 + 40) % LAYER_W, B - 214 + ((i * 29) % 60), 30 + (i % 3) * 20, 2, 'rgba(255,224,196,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(6202)
      const base = B - 58
      // V vadi: sol yamaç inip dereye, sağ yamaç yeniden yükselir; uçlar birleşir
      const slope = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const n = Math.sin(t * 13) * 2 + Math.abs(Math.sin(t * 5)) * 5
        if (x < 290) {
          const k = 1 - x / 290
          return base - Math.round(98 * Math.pow(k, 1.4) + n * k)
        }
        if (x < 350) return base + 2
        const k = (x - 350) / 290
        return base - Math.round(98 * Math.pow(k, 1.4) + n * k)
      }
      // dere
      rect(c, 280, base, 80, 12, '#5a96b4')
      rect(c, 280, base, 80, 1, '#d8eef4')
      for (let i = 0; i < 10; i++) rect(c, 284 + ((i * 23) % 72), base + 2 + (i % 4) * 2, 4 + (i % 3) * 2, 1, 'rgba(240,250,255,0.65)')
      for (const x of [296, 318, 340]) {
        disc(c, x, base + 1, 3, '#8a847c', true)
        rect(c, x - 2, base - 2, 2, 1, '#c4beb4')
      }
      // yamaç gövdesi
      for (let x = 0; x < LAYER_W; x++) {
        const y = slope(x)
        if (y >= base + 2) continue
        const lit = x >= 350
        rect(c, x, y, 1, base + 12 - y, lit ? '#4e7a48' : '#36583e')
        rect(c, x, y, 1, 2, lit ? '#8ab060' : '#4e7050')
      }
      // kaya çıkıntıları: gri yar, sol kenarı ışıkta
      for (const [x, w, h] of [[30, 14, 12], [232, 10, 9], [410, 16, 10], [600, 12, 14]] as const) {
        const y = slope(x + (w >> 1)) + 6
        for (let i = 0; i < h; i++) {
          const ww = Math.max(2, w - Math.floor(i * 0.6))
          rect(c, x + (w - ww), y + i - h, ww, 1, '#8e8a84')
          rect(c, x + (w - ww), y + i - h, 2, 1, '#c8c2b6')
        }
      }
      // ladin ormanı: yamaçları dolduran sıra sıra sivri çamlar (açıklıklar harabe ve maden için boş)
      const clear = (x: number) => (x > 66 && x < 214) || (x > 430 && x < 472) || (x > 548 && x < 590)
      for (let row = 0; row < 18; row++) {
        for (let x = (row % 2) * 3; x < LAYER_W; x += 6 + Math.floor(r() * 3)) {
          if (x > 284 && x < 356) continue
          const y = slope(x) + 4 + row * 5
          if (y > base + 10) continue
          if (clear(x) && row < 9) continue
          const lit = x >= 350
          spruce(c, x, y, 6 + Math.floor(r() * 4), lit ? '#2e5038' : '#22402e', lit ? '#5e8c50' : '#3e6444')
        }
      }
      // Santa Harabeleri: yamaca kademe kademe tutunmuş taş evler; kimi çatısız, pencereler kemerli
      const ruin = (hx: number, w: number, h: number, roof: boolean) => {
        const y = slope(hx + w) + 3
        rect(c, hx, y - h, w, h, '#b6ac9a')
        rect(c, hx, y - h, 2, h, '#dcd2be')
        rect(c, hx + w - 2, y - h, 2, h, '#847a6e')
        for (let k = hx + 3; k < hx + w - 3; k += 5) {
          rect(c, k, y - h + 4, 2, 4, '#3a3438')
          rect(c, k, y - h + 3, 2, 1, '#5a5254')
        }
        for (let k = 0; k < 3; k++) rect(c, hx + 1, y - h + 3 + k * 4, w - 2, 1, 'rgba(110,98,86,0.35)')
        if (roof) for (let i = 0; i < 5; i++) rect(c, hx - 1 + i, y - h - 1 - i, w + 2 - i * 2, 1, i % 2 ? '#5a5660' : '#6a6670')
        else for (let k = hx; k < hx + w; k += 3) rect(c, k, y - h - 1 - ((k * 7) % 3), 2, 1 + ((k * 7) % 3), '#b6ac9a')
      }
      ruin(72, 14, 12, false)
      ruin(96, 16, 14, true)
      ruin(168, 13, 11, false)
      ruin(190, 14, 12, true)
      // kilise: yüksek gövde, yarım yuvarlak apsis, çan duvarı
      {
        const cx = 128
        const y = slope(cx + 26) + 3
        rect(c, cx, y - 22, 26, 22, '#c2b8a4')
        rect(c, cx, y - 22, 2, 22, '#e6dcc8')
        rect(c, cx + 24, y - 22, 2, 22, '#8a8074')
        disc(c, cx + 27, y - 8, 7, '#a89e8c', true)
        for (let i = 0; i < 7; i++) rect(c, cx - 1 + i * 2, y - 23 - i, 28 - i * 4, 1, i % 2 ? '#5a5660' : '#6a6670')
        rect(c, cx + 11, y - 36, 4, 8, '#c2b8a4')
        rect(c, cx + 12, y - 34, 2, 3, '#3a3438')
        disc(c, cx + 13, y - 37, 2, '#c2b8a4', true)
        for (const k of [4, 11, 18]) {
          rect(c, cx + k, y - 16, 3, 7, '#3a3438')
          disc(c, cx + k + 1, y - 16, 1, '#3a3438', true)
        }
        rect(c, cx + 10, y - 7, 5, 7, '#4a3a30')
      }
      // harabelerin üstüne sis
      for (let i = 0; i < 6; i++) {
        const fx = 50 + ((i * 41) % 170)
        const fy = slope(140) - 30 + i * 9
        const fw = 60 + (i % 3) * 20
        rect(c, fx + 6, fy - 1, fw - 12, 1, 'rgba(242,238,234,0.14)')
        rect(c, fx, fy, fw, 2, 'rgba(242,238,234,0.24)')
        rect(c, fx + 4, fy + 2, fw - 8, 1, 'rgba(242,238,234,0.12)')
      }
      // maden ağızları: ahşap dikme ve başlık, kapkara ağız, önünde ray ve küçük vagon, altında cevher döküntüsü
      for (const mx of [446, 562]) {
        const y = slope(mx + 6) + 12
        // döküntü yelpazesi
        // döküntü dili: ağızdan yamaç aşağı (sola) akar, üstü yamacı izler
        for (let dx = -30; dx <= 11; dx++) {
          const top = y + Math.round(Math.max(0, -dx) * 0.45)
          const h = Math.round(9 - Math.abs(dx + 9) * 0.3 + ((dx * 7) % 3) - Math.abs(Math.sin(dx * 0.7)) * 2)
          if (h <= 0) continue
          rect(c, mx + dx, top, 1, h, dx < -9 ? '#8a8c94' : '#9a9ca4')
          rect(c, mx + dx, top, 1, 1, '#c4c8d0')
          rect(c, mx + dx, top + h - 1, 1, 1, '#5e606a')
          if ((dx * 5) % 7 === 0) rect(c, mx + dx, top + 2 + ((dx * 3 + 30) % Math.max(1, h - 2)), 1, 1, '#f0f4fa')
        }
        rect(c, mx, y - 11, 10, 11, '#1a1618')
        disc(c, mx + 5, y - 11, 5, '#1a1618', true)
        rect(c, mx - 2, y - 13, 2, 13, '#8a6440')
        rect(c, mx - 2, y - 13, 1, 13, '#b48c5a')
        rect(c, mx + 10, y - 13, 2, 13, '#6a4a30')
        rect(c, mx - 3, y - 15, 16, 2, '#7a5434')
        rect(c, mx - 3, y - 15, 16, 1, '#a87c4e')
        // ray: ağızdan çıkıp yamaçtan iner
        for (let k = 0; k < 22; k++) {
          rect(c, mx + 4 - k * 2, y + k, 2, 1, '#4a4a52')
          if (k % 2 === 0) rect(c, mx + 3 - k * 2, y + k + 1, 3, 1, '#6a4a30')
        }
      }
      // küçük vagon (süs): gri sandık, üstünde gümüş cevher
      {
        const vx = 432
        const y = slope(452) + 18
        rect(c, vx, y - 6, 9, 5, '#6a6a74')
        rect(c, vx, y - 6, 9, 1, '#9a9aa4')
        rect(c, vx + 1, y - 8, 7, 2, '#c8d0dc')
        rect(c, vx + 2, y - 9, 2, 1, '#f4f8fc')
        rect(c, vx + 1, y - 1, 2, 2, '#2a2a30')
        rect(c, vx + 6, y - 1, 2, 2, '#2a2a30')
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#5a8a5a')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#4e7454')
      const r = rng(6203)
      // cevher yığınları: gri taş, gümüş pırıltılar
      for (const x of [86, 356, 506]) {
        for (let i = 0; i < 8; i++) {
          const w = 22 - i * 3
          rect(c, x - (w >> 1), base - 1 - i, w, 1, i % 2 ? '#7c7e86' : '#8e9098')
          rect(c, x - (w >> 1), base - 1 - i, 2, 1, '#b4b8c2')
        }
        for (let i = 0; i < 6; i++) rect(c, x - 8 + ((i * 7) % 16), base - 2 - ((i * 3) % 6), 1, 1, i % 2 ? '#ffffff' : '#d8e4f2')
        rect(c, x + 6, base - 14, 1, 10, '#8a6440')
        rect(c, x + 3, base - 14, 7, 2, '#7a7a84')
      }
      // ray: traversler ve iki ray çizgisi
      for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 2, 4, 2, '#5a4030')
      rect(c, 0, base - 3, LAYER_W, 1, '#6e6e78')
      rect(c, 0, base - 4, LAYER_W, 1, '#b8bcc6')
      // Zigana ladinleri: büyük, karlı dal uçları
      for (const x of [22, 150, 236, 300, 430, 590]) spruce(c, x, base, 40 + Math.floor(r() * 16), '#1e3a2c', '#3a6040', '#f2f6fa')
      for (const x of [44, 268, 452, 612]) spruce(c, x, base, 24 + Math.floor(r() * 8), '#24422e', '#44694a', '#eef2f8')
    }),
  }
}

/** Tunceli: arkada sabah ışığında pembe-altın Munzur Dağları ve Ovacık'ın geniş yaylası; ortada Munzur Vadisi'nin kireçtaşı
 *  yarı, kayadan fışkıran Munzur Gözeleri, yeşil-mavi Munzur Çayı, Keban Baraj Gölü'nde kayalık üstünde Pertek Kalesi;
 *  önde meşe çalıları, renkli arı kovanları ve yayla çiçekleri */
function tunceliLayers(s: CityStyle, B: number): Layers {
  // arı kovanı: boyalı tahta kutu, ışıklı kapak, uçuş deliği, ayaklar
  const hive = (c: Ctx, x: number, base: number, col: string) => {
    rect(c, x + 1, base - 3, 1, 3, '#5a4030')
    rect(c, x + 7, base - 3, 1, 3, '#5a4030')
    rect(c, x, base - 11, 9, 8, col)
    rect(c, x, base - 11, 1, 8, 'rgba(255,255,255,0.35)')
    rect(c, x + 7, base - 11, 2, 8, 'rgba(40,30,20,0.3)')
    rect(c, x, base - 7, 9, 1, 'rgba(40,30,20,0.25)')
    rect(c, x - 1, base - 13, 11, 2, '#c8b89a')
    rect(c, x - 1, base - 13, 11, 1, '#f2e6cc')
    rect(c, x + 3, base - 5, 3, 1, '#2a2018')
  }
  // meşe çalısı: yuvarlak, üç tonlu
  const oak = (c: Ctx, x: number, base: number, w: number) => {
    disc(c, x, base - w, w, '#3e5a30')
    disc(c, x - 2, base - w - 2, w - 2, '#5a7a3a')
    disc(c, x - 3, base - w - 3, Math.max(1, w - 5), '#86a24e')
    rect(c, x - w + 2, base - 1, w * 2 - 4, 1, 'rgba(30,40,24,0.4)')
  }
  return {
    far: layer((c) => {
      const r = rng(6301)
      // Munzur Dağları: yüksek, dişli, bol karlı; sabah ışığında kar pembe-altın, gölgede mavi
      const munzur = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 166 - 20 * Math.sin(t * 2 + 1.1) - 16 * Math.pow(1 - Math.abs(Math.sin(t * 5 + 0.4)), 1.5) - 2 * Math.sin(t * 23)
      }
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(munzur(x))
        const lit = munzur(x + 9) - munzur(x - 9) < 0
        // kar tepeden bir derinliğe dek; altında mavi-mor kaya, kayada dikey kar oluklari
        const snow = Math.min(B - 148 + Math.round(Math.sin(x * 0.27) * 4 + Math.sin(x * 0.09) * 5), y + 14 + Math.round(Math.abs(Math.sin(x * 0.13)) * 16))
        rect(c, x, y, 1, B - y, '#7c80a8')
        rect(c, x, y, 1, 26, lit ? '#9894b8' : '#686e98')
        if (y < snow) {
          rect(c, x, y, 1, snow - y, lit ? '#ffeedc' : '#aebce0')
          if (lit) rect(c, x, y, 1, Math.min(3, snow - y), '#fff8ee')
          if ((x * 7) % 13 < 2) rect(c, x, snow, 1, 6 + ((x * 3) % 9), lit ? '#e8d6d4' : '#9caad2')
        }
      }
      mist(c, B - 154, B - 116, '252,226,200', 0, 0.45)
      // ön sırtlar: yaylanın ardındaki yumuşak tepeler
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 122 - 8 * Math.sin(t * 3 + 0.5) - 4 * Math.sin(t * 9 + 1.3)
      }, B, '#a8aa8c', '#868c94', '#f4e2c0')
      // Ovacık yaylası: geniş düz ova, tarla şeritleri, uzakta kavak sıraları ve köy
      const py = B - 112
      for (let y = py; y < B; y++) rect(c, 0, y, LAYER_W, 1, (y - py) % 4 < 2 ? '#b4b47a' : '#a4a86e')
      rect(c, 0, py, LAYER_W, 1, '#e6dca4')
      for (let i = 0; i < 18; i++) rect(c, (i * 71 + 13) % LAYER_W, py + 2 + ((i * 7) % 10), 18 + (i % 4) * 8, 1, i % 2 ? 'rgba(214,190,110,0.5)' : 'rgba(120,150,90,0.45)')
      for (let x = 10; x < LAYER_W; x += 6 + Math.floor(r() * 30)) {
        if (r() > 0.5) continue
        for (let k = 0; k < 3 + Math.floor(r() * 4); k++) {
          rect(c, x + k * 3, py - 4, 1, 5, '#6a8050')
          rect(c, x + k * 3, py - 5, 1, 1, '#8aa060')
        }
      }
      for (const x of [140, 420]) for (let k = 0; k < 5; k++) {
        rect(c, x + k * 5, py - 2, 3, 2, '#f2eadc')
        rect(c, x + k * 5, py - 3, 3, 1, '#b4705a')
      }
      for (let i = 0; i < 10; i++) rect(c, (i * 107 + 30) % LAYER_W, B - 220 + ((i * 31) % 64), 34 + (i % 3) * 22, 2, 'rgba(255,226,206,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(6302)
      const base = B - 58
      // sol: Munzur Vadisi'nin kireçtaşı yarı (0-246); orta: çay (246-350); sağ: Keban Gölü (350-604), sonra yar yeniden yükselir
      const wall = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const n = Math.sin(t * 11) * 2 + Math.abs(Math.sin(t * 4)) * 6
        if (x < 236) return base - 76 - Math.round(n)
        if (x < 250) return base - 76 - Math.round(n) + Math.round(((x - 236) / 14) * 82)
        if (x < 604) return base + 8
        const k = (x - 604) / 36
        return base + 8 - Math.round(Math.pow(k, 0.6) * 84) - Math.round(n * k)
      }
      // gölün ardında alçak tepeler
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 20 - 9 * Math.sin(t * 4 + 0.7) - 4 * Math.sin(t * 11)
      }, base, '#b2b086', '#8e9480', '#f2e2b4', 330, 610, 6, '#a0a280', 8)
      mist(c, base - 34, base, '250,230,206', 0, 0.3)
      // Keban Gölü: geniş mavi, kıyıda ışık çizgisi
      rect(c, 246, base - 3, 360, 15, '#4a8ebc')
      rect(c, 246, base - 3, 360, 1, '#e6f0f2')
      rect(c, 246, base - 2, 360, 2, '#78acd0')
      for (let i = 0; i < 18; i++) rect(c, 356 + ((i * 53) % 240), base + 1 + (i % 5) * 2, 5 + (i % 3) * 3, 1, 'rgba(240,248,255,0.5)')
      // Munzur Çayı: berrak yeşil-mavi, akıntı çizgileri
      rect(c, 230, base - 2, 130, 14, '#3aa6a2')
      rect(c, 230, base - 2, 130, 1, '#cff4ec')
      for (let i = 0; i < 14; i++) rect(c, 236 + ((i * 29) % 118), base + (i % 5) * 2, 5 + (i % 3) * 3, 1, 'rgba(226,252,246,0.65)')
      rect(c, 356, base - 2, 8, 14, 'rgba(74,142,188,0.5)')
      // kireçtaşı yar: kat kat krem-boz, dikey çatlaklar, ışıkta sıcak
      for (let x = 0; x < LAYER_W; x++) {
        const y = wall(x)
        if (y >= base + 6) continue
        const face = x >= 236 && x < 252
        const lit = !face && (x < 236 || wall(x + 3) - wall(x - 3) < 0)
        for (let yy = y; yy < base + 12; yy++) {
          const band = Math.floor((yy + Math.round(Math.sin(x * 0.06) * 2)) / 6) % 3
          // yarı dikey payandalar böler: solu ışıkta, sağ kenarı gölgede; aralıklı saçaklar
          const bx = (x + Math.round(Math.sin(yy * 0.07) * 3) + 400) % 24
          const ledge = (yy - y) % 26
          let col = face ? (band ? '#8c7e70' : '#9a8c7c') : lit ? ['#cdbb98', '#c0ae8c', '#d6c6a4'][band] : ['#a0927e', '#968874', '#aa9c86'][band]
          if (!face && bx > 19) col = bx > 21 ? '#8a7c6c' : '#a49480'
          else if (!face && bx < 2) col = '#e6d6b2'
          if (!face && yy - y > 8 && ledge === 0) col = '#f0e2c2'
          else if (!face && yy - y > 8 && ledge === 1) col = '#8a7a68'
          rect(c, x, yy, 1, 1, col)
        }
        rect(c, x, y, 1, 2, face ? '#b0a08c' : '#f4e6c6')
        if ((x * 7) % 11 === 0) rect(c, x, y + 4 + (x % 9), 1, 6 + (x % 7), 'rgba(90,74,60,0.32)')
        // yarın eteği nemli ve gölgede
        if (x < 252 || x >= 604) for (let yy = base - 34; yy < base + 12; yy += 2) if (yy > y) rect(c, x, yy, 1, 2, `rgba(70,64,72,${(((yy - base + 34) / 46) * 0.38).toFixed(2)})`)
      }
      // yarın üstünde ve basamaklarında meşe öbekleri
      for (let x = 6; x < 236; x += 9 + Math.floor(r() * 10)) {
        const y = wall(x)
        disc(c, x, y - 2, 3 + Math.floor(r() * 2), '#4e6c38')
        disc(c, x - 1, y - 3, 2, '#7a9a4a')
      }
      for (const [x, dy] of [[30, 26], [96, 18], [196, 30], [620, 22]] as const) {
        disc(c, x, wall(x) + dy, 4, '#4a6a36')
        disc(c, x - 1, wall(x) + dy - 1, 2, '#78984a')
      }
      // Munzur Gözeleri: yarın dibindeki kovuklardan fışkıran sular, yosun, köpüklü göl
      rect(c, 36, base - 2, 200, 14, '#44aea8')
      rect(c, 36, base - 2, 200, 1, '#d6f6ee')
      for (const [sx, sy, len] of [[52, 24, 22], [84, 34, 32], [118, 20, 18], [150, 30, 28], [186, 22, 20]] as const) {
        const y0 = base - sy
        disc(c, sx, y0, 3, '#5a7a4a')
        rect(c, sx - 2, y0 - 1, 4, 3, '#2a2c2a')
        for (let k = 0; k < len; k++) {
          const dx = Math.round(Math.sqrt(k) * 1.6)
          rect(c, sx + dx, y0 + k, 3, 1, '#f2fbfa')
          rect(c, sx + dx + 2, y0 + k, 1, 1, '#a8dcdc')
        }
        const fx = sx + Math.round(Math.sqrt(len) * 1.6)
        disc(c, fx + 1, base - 2, 3, '#f8fefc', true)
        for (let k = 0; k < 4; k++) rect(c, fx - 3 + k * 2, base - 1 - (k % 2), 1, 1, '#ffffff')
      }
      // Pertek Kalesi: gölde kayalık üstünde surlar ve kule
      const px = 470
      for (let i = 0; i < 14; i++) {
        const w = 44 - i * 2
        rect(c, px - (w >> 1), base - i, w, 1, i % 3 ? '#a2927a' : '#b4a488')
        rect(c, px - (w >> 1), base - i, 3, 1, '#d8c8a6')
      }
      rect(c, px - 16, base - 24, 30, 11, '#d8c0a0')
      rect(c, px - 16, base - 24, 2, 11, '#f2dcbc')
      rect(c, px + 12, base - 24, 2, 11, '#a88e74')
      for (let k = px - 16; k < px + 14; k += 3) rect(c, k, base - 26, 2, 2, '#d8c0a0')
      rect(c, px + 2, base - 36, 10, 13, '#d0b898')
      rect(c, px + 2, base - 36, 2, 13, '#f0dab8')
      rect(c, px + 10, base - 36, 2, 13, '#a08870')
      for (let k = px + 2; k < px + 12; k += 3) rect(c, k, base - 38, 2, 2, '#d0b898')
      rect(c, px + 6, base - 32, 2, 3, '#4a3a34')
      rect(c, px - 10, base - 20, 2, 3, '#4a3a34')
      rect(c, px - 2, base - 20, 2, 3, '#4a3a34')
      for (let i = 0; i < 6; i++) rect(c, px - 18 + i, base + 1 + i * 2, 36 - i * 2, 1, 'rgba(216,192,160,0.22)')
      // çay kıyısında kavaklar
      for (const x of [262, 344, 600]) {
        const y = x === 600 ? wall(x) : base - 2
        for (let i = 0; i < 24; i++) {
          const w = Math.max(1, Math.round(Math.sin(((i + 2) / 26) * Math.PI) * 2.2))
          rect(c, x - w + 1, y - i, w, 1, i % 3 ? '#8aa64a' : '#a8c05a')
          rect(c, x + 1, y - i, w, 1, '#5e7a3a')
        }
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#8aa070')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6a8a4a')
      const r = rng(6303)
      // yayla çiçekleri ve çimen
      const FLOW = ['#f4f2ee', '#f2c84a', '#b07ad8', '#e8645a']
      for (let x = 0; x < LAYER_W; x += 3) {
        const h = 2 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 6 ? '#4a6e3a' : '#5e8246')
        if (r() > 0.6) rect(c, x, base - h - 1, 2, 1, FLOW[Math.floor(r() * FLOW.length)])
      }
      // kireçtaşı kayalar: üstü ışıkta
      for (const [x, w] of [[180, 12], [372, 9], [560, 14]] as const) {
        disc(c, x, base, w >> 1, '#a89a86', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#d4c6aa', true)
      }
      // meşe çalıları
      for (const x of [34, 226, 414, 610]) oak(c, x, base, 9 + Math.floor(r() * 3))
      // arı kovanları: sehpada sıra sıra, başlarında arılar
      const HIVE = ['#3a7ac0', '#f0e8d8', '#e8b83a', '#5aa06a', '#d86a4a']
      for (const x0 of [74, 268, 456]) {
        rect(c, x0 - 2, base - 3, 6 * 13 - 2, 1, '#6a4a30')
        for (let k = 0; k < 6; k++) hive(c, x0 + k * 12, base - 3, HIVE[(k + x0) % HIVE.length])
        for (let k = 0; k < 7; k++) rect(c, x0 + ((k * 11) % 70), base - 19 - ((k * 5) % 7), 1, 1, k % 2 ? '#2a2018' : '#f2c040')
      }
    }),
  }
}

/** Burdur: uzakta Toros eteğinin lavanta sırtları ve tuzlu Burdur Gölü'nde pembe flamingo sıraları; ortada yamaçta Sagalassos'un
 *  sütunları ve Antoninler Çeşmesi, İnsuyu'nun kaya ağzı, Taş Oda konağı, sağda Salda'nın bembeyaz kumsalı, turkuaz suyu ve karaçamlar;
 *  önde kıyı sazları, ak kayalar ve ceviz ağaçları */
function burdurLayers(s: CityStyle, B: number): Layers {
  // karaçam: koyu, katlı; ışığa (sola) bakan yanı ılık
  const pine = (c: Ctx, x: number, base: number, h: number) => {
    rect(c, x, base - 4, 1, 4, '#4a3a2c')
    const n = h - 3
    for (let i = 0; i < n; i++) {
      const w = Math.max(1, Math.round((1 - i / n) * h * 0.3 + (i % 4 < 2 ? 1 : 0)))
      rect(c, x - w, base - 3 - i, w, 1, '#46704a')
      rect(c, x, base - 3 - i, w + 1, 1, '#2a4a36')
    }
  }
  // Sagalassos sütunu: krem mermer gövde, solu ışıkta; başlık ve kaide; kırık olanın tepesi eğik
  const column = (c: Ctx, x: number, base: number, h: number, broken = false) => {
    rect(c, x - 1, base - 1, 5, 1, '#c8b694')
    rect(c, x, base - h, 3, h - 1, '#ecdcbc')
    rect(c, x, base - h, 1, h - 1, '#fff6e2')
    rect(c, x + 2, base - h, 1, h - 1, '#b4a084')
    // kırık sütunun başlığı yok, tepesi eğik kırılmış
    if (broken) rect(c, x + 2, base - h, 1, 1, '#d8c8a8')
    else {
      rect(c, x - 1, base - h - 2, 5, 2, '#e4d2b0')
      rect(c, x - 1, base - h - 2, 5, 1, '#fff2d8')
    }
  }
  // ceviz ağacı: kalın boz gövde, geniş yuvarlak taç, üç ton
  const walnut = (c: Ctx, x: number, base: number, w: number) => {
    rect(c, x - 1, base - w, 3, w, '#7a6a5a')
    rect(c, x - 1, base - w, 1, w, '#a49482')
    rect(c, x - 3, base - w + 2, 2, 1, '#7a6a5a')
    rect(c, x + 2, base - w + 1, 2, 1, '#7a6a5a')
    disc(c, x - w * 0.5, base - w - 4, w * 0.6, '#3c5e34')
    disc(c, x + w * 0.5, base - w - 3, w * 0.6, '#3c5e34')
    disc(c, x, base - w - 7, w * 0.75, '#4a7038')
    disc(c, x - 2, base - w - 9, w * 0.5, '#6a9048')
    disc(c, x - 3, base - w - 10, Math.max(1, w * 0.25), '#94b45a')
    rect(c, x - w, base - 1, w * 2, 1, 'rgba(30,40,24,0.35)')
  }
  return {
    far: layer((c) => {
      // Toros eteği: yüksek ama yumuşak sırtlar; en yüksekte ince, pembe-altın kar
      const toros = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 162 - 20 * Math.sin(t * 2 + 0.6) - 9 * Math.sin(t * 5 + 1.9) - 3 * Math.sin(t * 13)
      }
      ridgeFill(c, toros, B, '#b2a8c8', '#8a8cb6', '#fae6d4', 0, LAYER_W, 6, '#9a98be', 26)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(toros(x))
        const lim = B - 178 + Math.round(Math.sin(x * 0.21) * 3)
        if (y >= lim) continue
        const lit = toros(x + 6) - toros(x - 6) < 0
        rect(c, x, y, 1, lim - y, lit ? '#fff0e2' : '#c4c4e2')
        if ((x * 5) % 9 < 2) rect(c, x, lim, 1, 3 + (x % 5), lit ? '#e8d6dc' : '#aeb2d6')
      }
      mist(c, B - 172, B - 118, '252,224,204', 0, 0.42)
      // gölün ardında alçak, kuru tepeler
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 124 - 8 * Math.sin(t * 3 + 2.1) - 4 * Math.sin(t * 8 + 0.4)
      }, B, '#b8b090', '#949494', '#f6e4bc')
      // Burdur Gölü: tuzlu, mavi-gri; kıyıda ak tuz şeridi, yüzeyde ışık çizgileri
      const ly = B - 112
      for (let y = ly; y < B; y++) rect(c, 0, y, LAYER_W, 1, y - ly < 6 ? '#9ab8c6' : (y - ly) % 5 < 3 ? '#7ea4b8' : '#76a0b4')
      rect(c, 0, ly, LAYER_W, 1, '#f6eee0')
      rect(c, 0, ly + 1, LAYER_W, 1, '#dcdcd2')
      for (let i = 0; i < 30; i++) rect(c, (i * 83 + 11) % LAYER_W, ly + 4 + ((i * 13) % 40), 6 + (i % 4) * 5, 1, i % 3 ? 'rgba(230,240,244,0.45)' : 'rgba(255,236,214,0.55)')
      // flamingo sürüleri: pembe gövde, ince boyun, sudaki yansıması
      for (const [x0, n] of [[60, 9], [262, 6], [470, 11]] as const)
        for (let k = 0; k < n; k++) {
          const fx = x0 + k * 5 + ((k * 7) % 3)
          const fy = ly + 7 + ((k * 3) % 4)
          rect(c, fx, fy, 3, 1, '#f49aa6')
          rect(c, fx, fy, 1, 1, '#ffc4c8')
          rect(c, fx + 2, fy - 2, 1, 2, '#f4b0b6')
          rect(c, fx + 1, fy + 1, 1, 2, '#c4707e')
          rect(c, fx, fy + 3, 3, 1, 'rgba(244,154,166,0.3)')
        }
      for (let i = 0; i < 10; i++) rect(c, (i * 109 + 40) % LAYER_W, B - 226 + ((i * 29) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,230,210,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(6401)
      const base = B - 58
      // Salda Gölü (sağ): karaçamlı tepeler, turkuaz su, bembeyaz kumsal
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 24 - 8 * Math.sin(t * 5 + 0.3) - 4 * Math.sin(t * 13 + 1)
      }, base, '#6a8a5a', '#4e6a50', '#d8dca0', 360, LAYER_W, 5, '#557254', 8)
      for (let x = 368; x < LAYER_W; x += 5 + Math.floor(r() * 7)) {
        const t = (x / LAYER_W) * Math.PI * 2
        pine(c, x, Math.round(base - 14 - 8 * Math.sin(t * 5 + 0.3)), 9 + Math.floor(r() * 6))
      }
      for (let y = base - 10; y < base + 2; y++) rect(c, 360, y, LAYER_W - 360, 1, y < base - 7 ? '#2a98ac' : y < base - 3 ? '#3cb8bc' : '#7ad8cc')
      rect(c, 360, base - 10, LAYER_W - 360, 1, '#c8f0ea')
      for (let i = 0; i < 16; i++) rect(c, 370 + ((i * 41) % 260), base - 8 + (i % 4) * 2, 4 + (i % 3) * 3, 1, 'rgba(236,255,250,0.6)')
      rect(c, 360, base + 2, LAYER_W - 360, 10, '#f6f2e6')
      rect(c, 360, base + 2, LAYER_W - 360, 1, '#ffffff')
      for (let i = 0; i < 20; i++) rect(c, 364 + ((i * 37) % 270), base + 5 + (i % 3) * 2, 6 + (i % 4) * 3, 1, '#e4dccc')
      // Sagalassos tepesi (sol, dikişsiz döner): zeytin-yeşil yamaç, kuru taş setler
      const hill = (x: number) => {
        const d = Math.min(Math.abs(x - 130), Math.abs(x - 130 - LAYER_W), Math.abs(x - 130 + LAYER_W))
        return base + 4 - Math.max(0, 94 * Math.pow(Math.cos(Math.min(1, d / 168) * Math.PI * 0.5), 1.25)) - Math.sin(x * 0.11) * 1.5 - Math.sin(x * 0.043) * 3
      }
      ridgeFill(c, hill, base + 12, '#b4b07a', '#868c6a', '#f2e4b0', 0, LAYER_W, 5, s.mid, 18)
      // yamaçta kuru taş setler: kesik kesik, soluk
      for (let y = base - 78; y < base; y += 12)
        for (let x = 0; x < LAYER_W; x++) if (y > hill(x) + 4 && (x * 13 + y * 7) % 41 > 9) rect(c, x, y + Math.round(Math.sin(x * 0.05 + y) * 1.5), 1, 1, 'rgba(236,224,186,0.55)')
      // zeytinlik lekeleri: yamaçta sıcak-koyu yeşil öbekler
      for (let i = 0; i < 9; i++) {
        const x = (i * 71 + 30) % LAYER_W
        const y = hill(x) + 14 + (i % 3) * 12
        if (y > base - 2) continue
        for (let k = 0; k < 5; k++) disc(c, x + k * 5, y + (k % 2), 2, k % 2 ? '#6a7a46' : '#76844e')
      }
      for (let i = 0; i < 26; i++) {
        const x = (i * 47 + 9) % LAYER_W
        const y = hill(x)
        if (y > base - 4) continue
        disc(c, x, y + 4 + (i % 5) * 5, 2, '#4e6a3a')
        rect(c, x - 2, y + 2 + (i % 5) * 5, 2, 1, '#8aa05a')
      }
      // tiyatro basamakları: yamaca oyulmuş yarım halka
      for (let k = 0; k < 6; k++) {
        const w = 34 - k * 4
        rect(c, 112 - w / 2, base - 84 + k * 3, w, 2, k % 2 ? '#e2d4b2' : '#d4c4a0')
        rect(c, 112 - w / 2, base - 84 + k * 3, w, 1, '#f6ead0')
      }
      // sütunlu cadde: sette sıra sıra sütun, kimi kırık; birkaçının üstünde arşitrav
      const sy = base - 56
      rect(c, 46, sy, 64, 3, '#d8c8a6')
      rect(c, 46, sy, 64, 1, '#f4e8cc')
      for (let k = 0; k < 10; k++) column(c, 48 + k * 6, sy, k % 4 === 3 ? 8 : 14 - (k % 3), k % 4 === 3)
      rect(c, 46, sy - 17, 26, 2, '#e8d8b8')
      rect(c, 46, sy - 17, 26, 1, '#fff2da')
      // Antoninler Çeşmesi: iki katlı sütunlu cephe, ortada niş ve heykel, önünde turkuaz havuz
      const fx = 150
      const fy = base - 30
      rect(c, fx - 4, fy, 64, 8, '#d0bf9c')
      rect(c, fx - 4, fy, 64, 1, '#f2e6c8')
      rect(c, fx - 4, fy + 7, 64, 1, '#a89878')
      rect(c, fx, fy - 30, 56, 30, '#c4b494')
      rect(c, fx + 22, fy - 26, 12, 22, '#8a7a66')
      rect(c, fx + 26, fy - 20, 4, 12, '#efe2c4')
      disc(c, fx + 28, fy - 22, 2, '#efe2c4')
      for (let k = 0; k < 8; k++) column(c, fx + 1 + k * 7, fy, 14)
      rect(c, fx - 2, fy - 17, 60, 3, '#e6d6b4')
      rect(c, fx - 2, fy - 17, 60, 1, '#fff4dc')
      for (let k = 1; k < 7; k++) column(c, fx + 1 + k * 7, fy - 17, 10)
      rect(c, fx + 4, fy - 30, 48, 2, '#e6d6b4')
      for (let i = 0; i < 8; i++) rect(c, fx + 20 + i, fy - 31 - Math.min(i, 7 - i), 16 - i * 2 > 0 ? 2 : 1, 1, '#e6d6b4')
      rect(c, fx - 6, fy + 8, 68, 4, '#3cb8bc')
      rect(c, fx - 6, fy + 8, 68, 1, '#d8f8f2')
      for (const k of [12, 28, 44]) for (let j = 0; j < 4; j++) rect(c, fx + k, fy + 4 + j, 1, 1, 'rgba(220,250,246,0.8)')
      // İnsuyu Mağarası: ak kaya yığını, kara ağız, içinde serin göl ışığı
      const ix = 268
      for (let i = 0; i < 22; i++) {
        const w = 52 - Math.round(i * i * 0.09)
        if (w <= 0) break
        rect(c, ix - (w >> 1), base + 4 - i, w, 1, i % 3 ? '#c8bca4' : '#d6caae')
        rect(c, ix - (w >> 1), base + 4 - i, 3, 1, '#f0e6cc')
        rect(c, ix + (w >> 1) - 3, base + 4 - i, 3, 1, '#9a8e7a')
      }
      disc(c, ix - 2, base - 2, 7, '#2e2a30', true)
      rect(c, ix - 9, base - 2, 15, 6, '#2e2a30')
      rect(c, ix - 6, base + 1, 9, 2, '#3a8e98')
      rect(c, ix - 5, base + 1, 5, 1, '#8ad4d4')
      rect(c, ix - 9, base - 8, 3, 1, '#f6ecd4')
      // Taş Oda konağı: taş zemin kat, üstte beyaz badanalı çıkmalı kat, ahşap kirişler, geniş saçaklı kiremit dam
      const kx = 312
      rect(c, kx, base - 12, 32, 16, '#b8a68c')
      rect(c, kx, base - 12, 2, 16, '#d8c8aa')
      for (let y = base - 10; y < base + 4; y += 4) for (let x = kx + (y % 8 ? 2 : 5); x < kx + 32; x += 7) rect(c, x, y, 1, 3, '#8e7e68')
      rect(c, kx + 13, base - 6, 6, 10, '#5a3e2a')
      rect(c, kx - 3, base - 26, 38, 14, '#f4ecdc')
      rect(c, kx - 3, base - 26, 2, 14, '#ffffff')
      rect(c, kx + 33, base - 26, 2, 14, '#c8bca8')
      rect(c, kx - 3, base - 13, 38, 1, '#7a5034')
      for (const dx of [-3, 9, 21, 33]) rect(c, kx + dx, base - 26, 1, 13, '#8a5a3a')
      for (const dx of [1, 13, 25]) {
        rect(c, kx + dx, base - 23, 5, 6, '#3e4a58')
        rect(c, kx + dx, base - 23, 5, 1, '#8a5a3a')
        rect(c, kx + dx + 1, base - 22, 1, 4, 'rgba(255,230,180,0.5)')
      }
      for (let i = 0; i < 7; i++) rect(c, kx - 7 + i * 2, base - 27 - i, 46 - i * 4, 1, i === 0 ? '#8a3a28' : i % 2 ? '#c4583a' : '#b44a30')
      rect(c, kx - 7, base - 27, 46, 1, '#e88a5e')
      rect(c, kx - 7, base - 26, 46, 1, 'rgba(40,24,20,0.35)')
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#a0b478')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(6402)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7a9a54')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 4 ? '#5a7a42' : '#6e8e4c')
      }
      // kıyı sazları: ince uzun saplar, kahve başak
      for (const x0 of [96, 300, 520]) for (let k = 0; k < 14; k++) {
        const x = x0 + k * 2 + (k % 3)
        const h = 10 + ((k * 7) % 8)
        rect(c, x, base - h, 1, h, k % 2 ? '#8a9a5a' : '#a8b06a')
        if (k % 3 === 0) rect(c, x, base - h - 3, 1, 3, '#8a6040')
      }
      // ak kireçtaşı kayalar
      for (const [x, w] of [[176, 12], [412, 9], [600, 14]] as const) {
        disc(c, x, base, w >> 1, '#b8ae9a', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#f0e8d4', true)
      }
      for (const x of [30, 236, 460]) walnut(c, x, base, 9 + Math.floor(r() * 3))
      const FLOW = ['#f8f4ec', '#f2c84a', '#f49aa6']
      for (let i = 0; i < 40; i++) rect(c, (i * 61 + 7) % LAYER_W, base - 3 - (i % 3), 1, 1, FLOW[i % 3])
    }),
  }
}

/** Aksaray: uzakta Hasan Dağı'nın karlı ikiz konisi ve Tuz Gölü'nün pembe-beyaz sonsuz düzlüğü; ortada Ihlara Vadisi'nin
 *  bej-pembe tüf yarı ve kayaya oyulmuş kilise ağızları, Melendiz Çayı ve kavaklar, Sultanhanı Kervansarayı'nın taçkapısı;
 *  önde bozkır otu, tüf kayalar ve serilmiş Taşpınar halıları */
function aksarayLayers(s: CityStyle, B: number): Layers {
  // kavak: ince uzun, altın-yeşil; solu ışıkta
  const poplar = (c: Ctx, x: number, base: number, h: number) => {
    rect(c, x, base - 4, 1, 4, '#6a5440')
    for (let i = 3; i < h; i++) {
      const w = Math.max(1, Math.round(Math.sin(((i + 2) / (h + 2)) * Math.PI) * 2.4))
      rect(c, x - w + 1, base - i, w, 1, i % 3 ? '#a8b45a' : '#c4c86a')
      rect(c, x + 1, base - i, w, 1, '#6a7a3e')
    }
  }
  return {
    far: layer((c) => {
      const y0 = B - 104
      // Melendiz sıradağları: alçak, lavanta
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 122 - 7 * Math.sin(t * 3 + 0.9) - 4 * Math.sin(t * 7 + 2)
      }, B, '#c0a6bc', '#9a8cae', '#fadcd0')
      // Hasan Dağı: iç bükey yamaçlı ikiz volkan konisi, tepede pembe kar
      const cone = (x: number, cx: number, h: number, w: number) => h * Math.pow(Math.max(0, 1 - Math.abs(x - cx) / w), 1.7)
      const hasan = (x: number) => y0 - Math.max(cone(x, 214, 128, 210), cone(x, 300, 96, 150)) - Math.sin(x * 0.19) * 1.2
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(hasan(x))
        if (y >= y0) continue
        const lit = hasan(x + 4) - hasan(x - 4) < 0
        rect(c, x, y, 1, y0 - y, lit ? '#c8a4b4' : '#8c7ca4')
        if ((x * 7) % 17 < 2) rect(c, x, y + 10, 1, 20 + (x % 13), lit ? '#b4909e' : '#7c6e96')
        const snow = Math.min(y0, B - 196 + Math.round(Math.sin(x * 0.3) * 4 + Math.abs(Math.sin(x * 0.11)) * 8))
        if (y < snow) {
          rect(c, x, y, 1, snow - y, lit ? '#ffece6' : '#bab4d8')
          if ((x * 3) % 7 < 2) rect(c, x, snow, 1, 4 + (x % 7), lit ? '#ead0d4' : '#a8a2cc')
          if (lit) rect(c, x, y, 1, 1, '#fff8f2')
        }
      }
      mist(c, B - 170, y0, '252,214,200', 0, 0.38)
      // düzlük: solda bozkır, sağda Tuz Gölü'nün beyaz-pembe aynası
      for (let y = y0; y < B; y++) {
        rect(c, 0, y, LAYER_W, 1, (y - y0) % 4 < 2 ? '#d6b08c' : '#cca682')
        const k = y - y0
        rect(c, 318, y, 314, 1, k < 3 ? '#f6ccc4' : k % 5 < 3 ? '#fbeeec' : '#f6e4e4')
        rect(c, 312, y, 6, 1, '#ead6c8')
        rect(c, 632, y, 6, 1, '#ead6c8')
      }
      rect(c, 0, y0, LAYER_W, 1, '#f8dcc4')
      rect(c, 318, y0, 314, 1, '#fff6f0')
      for (let i = 0; i < 26; i++) rect(c, 324 + ((i * 53) % 300), y0 + 4 + ((i * 11) % 40), 4 + (i % 4) * 4, 1, i % 2 ? 'rgba(232,180,184,0.5)' : 'rgba(255,255,255,0.8)')
      for (let i = 0; i < 18; i++) rect(c, (i * 37 + 5) % 300, y0 + 3 + ((i * 7) % 30), 10 + (i % 3) * 6, 1, 'rgba(160,130,90,0.35)')
      for (let i = 0; i < 10; i++) rect(c, (i * 113 + 20) % LAYER_W, B - 232 + ((i * 31) % 70), 30 + (i % 3) * 24, 2, 'rgba(255,214,206,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(6501)
      const base = B - 58
      // tüf yarın tepe çizgisi: solda Ihlara yarı, ortada vadi, sağda düzlük (kervansaray), sonda yar yeniden yükselir
      const wall = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const n = Math.sin(t * 13) * 2 + Math.abs(Math.sin(t * 5)) * 5
        const cliff = base - 74 - n - 8 * Math.sin(t * 3 + 0.6)
        if (x < 290) return Math.round(cliff)
        if (x < 310) return Math.round(cliff + ((x - 290) / 20) * 96)
        if (x < 600) return base + 6
        const k = (x - 600) / 40
        return Math.round(base + 6 - Math.pow(k, 0.7) * (80 + n + 8 * Math.sin(t * 3 + 0.6)))
      }
      // vadi ve düzlüğün ardında alçak tüf tepeleri
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 18 - 7 * Math.sin(t * 4 + 0.2) - 3 * Math.sin(t * 11)
      }, base + 6, '#d8b49a', '#b0948c', '#f8dcc4', 290, 610, 5)
      mist(c, base - 28, base + 6, '250,212,196', 0, 0.3)
      // Sultanhanı Kervansarayı: burçlu uzun sur, ortada yüksek, mukarnaslı taçkapı
      const SX = 446
      const STONE = '#d6b690'
      rect(c, SX, base - 16, 140, 22, STONE)
      rect(c, SX, base - 16, 140, 1, '#f2d8b0')
      rect(c, SX, base - 15, 140, 1, '#c0a07c')
      for (let x = SX; x <= SX + 136; x += 17) {
        rect(c, x, base - 20, 5, 26, '#dcbc96')
        rect(c, x, base - 20, 1, 26, '#f4dcb6')
        rect(c, x + 4, base - 20, 1, 26, '#aa8c6a')
      }
      for (let y = base - 12; y < base + 6; y += 3) for (let x = SX + 2 + (y % 6 ? 0 : 4); x < SX + 140; x += 8) rect(c, x, y, 5, 1, 'rgba(150,118,86,0.35)')
      const px = SX + 58
      rect(c, px, base - 40, 26, 46, '#dcbc96')
      rect(c, px, base - 40, 2, 46, '#f6e0ba')
      rect(c, px + 24, base - 40, 2, 46, '#a88a68')
      rect(c, px, base - 40, 26, 1, '#fae6c4')
      rect(c, px + 3, base - 37, 20, 1, '#b89670')
      rect(c, px + 3, base - 37, 1, 42, '#b89670')
      rect(c, px + 22, base - 37, 1, 42, '#b89670')
      // sivri kemerli niş ve mukarnas sıraları
      for (let i = 0; i < 8; i++) rect(c, px + 6 + Math.round(i * 0.9), base - 34 + i, 14 - Math.round(i * 1.8) > 0 ? 14 - Math.round(i * 1.8) : 1, 1, '#a07c5c')
      rect(c, px + 6, base - 26, 14, 32, '#a07c5c')
      for (let row = 0; row < 3; row++) for (let k = 0; k < 7 - row; k++) rect(c, px + 7 + row + k * 2, base - 25 + row * 3, 1, 2, '#e2c49e')
      rect(c, px + 9, base - 12, 8, 18, '#4a3428')
      disc(c, px + 13, base - 12, 4, '#4a3428', true)
      rect(c, px + 9, base - 12, 1, 18, '#6a4a36')
      // Melendiz Çayı: yeşil, akıntı çizgileri; kıyıda kavaklar ve söğüt
      rect(c, 290, base - 2, 320, 14, s.water[0])
      rect(c, 290, base - 2, 320, 1, '#d6f0e2')
      for (let i = 0; i < 16; i++) rect(c, 296 + ((i * 29) % 150), base + (i % 5) * 2, 5 + (i % 3) * 3, 1, 'rgba(220,246,232,0.6)')
      rect(c, 440, base + 4, 170, 8, '#c8a684')
      rect(c, 440, base + 4, 170, 1, '#ead0a8')
      for (const [x, h] of [[316, 30], [328, 26], [360, 34], [372, 28], [404, 32], [430, 26], [612, 30]] as const) poplar(c, x, x === 612 ? wall(x) + 2 : base, h)
      // Ihlara yarı: kat kat tüf, dikey sütun çatlakları; solu ışıkta
      for (let x = 0; x < LAYER_W; x++) {
        const y = wall(x)
        if (y >= base + 4) continue
        const face = x >= 290 && x < 312
        // sütun çatlakları düzensiz aralıklı, yer yer kesik; bantlar dalgalı (tuğla örgüsü gibi durmasın)
        const jw = Math.abs(Math.sin(x * 0.37) * Math.sin(x * 0.113 + 1.7))
        const joint = jw > 0.86 ? 2 : jw > 0.78 ? 1 : 0
        const gully = Math.sin(x * 0.045 + 0.8) > 0.93
        for (let yy = y; yy < base + 12; yy++) {
          const band = Math.floor((yy + Math.round(Math.sin(x * 0.03) * 5 + Math.sin(x * 0.11) * 2)) / 9) % 3
          let col = face ? (band ? '#a88478' : '#b48e80') : ['#e4b89c', '#d8aa90', '#ecc6aa'][band]
          if (!face && joint && Math.sin(yy * 0.21 + x) > -0.6) col = joint === 2 ? '#b08678' : '#c89c88'
          if (!face && gully) col = band ? '#c09080' : '#ca9c8a'
          rect(c, x, yy, 1, 1, col)
        }
        if (!face && joint === 1 && jw < 0.8) rect(c, x - 1, y + 3, 1, base - y, 'rgba(255,226,200,0.35)')
        rect(c, x, y, 1, 2, face ? '#c8a090' : '#fae2cc')
        if (x < 312 || x >= 600) for (let yy = base - 30; yy < base + 12; yy += 2) if (yy > y) rect(c, x, yy, 1, 2, `rgba(90,58,64,${(((yy - base + 30) / 42) * 0.34).toFixed(2)})`)
      }
      // kayaya oyulmuş kiliseler: sivri kemerli kara ağızlar, kimi iki pencereli, önünde basamak
      for (const [cx, cy, big] of [[22, 30, 1], [58, 62, 0], [96, 40, 1], [140, 70, 0], [168, 26, 0], [206, 52, 1], [250, 34, 0], [262, 72, 0], [626, 46, 0]] as const) {
        const y = base - cy
        const w = big ? 7 : 4
        rect(c, cx - 1, y - 1, w + 2, big ? 11 : 8, '#f2d0b6')
        rect(c, cx, y, w, big ? 10 : 7, '#4a2e2c')
        disc(c, cx + w / 2 - 0.5, y, w >> 1, '#4a2e2c', true)
        rect(c, cx + w - 1, y, 1, big ? 10 : 7, '#2e1c1e')
        if (big) {
          rect(c, cx - 6, y + 1, 3, 3, '#4a2e2c')
          rect(c, cx + w + 3, y + 1, 3, 3, '#4a2e2c')
          rect(c, cx - 2, y + 10, w + 4, 1, '#c4a08a')
          rect(c, cx - 1, y + 11, w + 2, 1, '#b08c78')
        }
      }
      // yar dibinde ve kenarında yeşillik
      for (let x = 4; x < 290; x += 10 + Math.floor(r() * 22)) {
        const w = 2 + Math.floor(r() * 3)
        const y = base + 4 - Math.floor(r() * 3)
        disc(c, x, y, w, '#6a7240')
        disc(c, x - 1, y - 1, Math.max(1, w - 1), '#94a058')
        if (w > 3) disc(c, x + w, y + 1, w - 2, '#5e6a3a')
      }
      for (let x = 6; x < 284; x += 14 + Math.floor(r() * 16)) {
        const y = wall(x)
        rect(c, x, y - 1, 3, 1, '#a4a05a')
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#e0bca0')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(6502)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#a48466')
      // bozkır otu: sarı-boz tutamlar, sarı çiçek
      for (let x = 0; x < LAYER_W; x += 3) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 6 ? '#c4a460' : '#a8904e')
        if (r() > 0.8) rect(c, x, base - h - 1, 1, 1, '#f2d24a')
      }
      // tüf kayalar: pembe-bej, içlerinde oyuk
      for (const [x, w] of [[150, 16], [380, 11], [560, 18]] as const) {
        disc(c, x, base, w >> 1, '#b4887a', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#e8c0a6', true)
        rect(c, x - 1, base - (w >> 2) - 2, 3, 3, '#5a3a34')
      }
      for (const x of [44, 252, 486]) poplar(c, x, base, 22 + Math.floor(r() * 6))
      // serilmiş Taşpınar halıları: iki direk arasında ipte; kökboya kırmızısı, lacivert göbek, krem kenar
      const rug = (x: number, y: number, w: number, h: number, field: string, mid: string) => {
        rect(c, x, y, w, h, field)
        rect(c, x, y, w, 1, '#f2e2c4')
        rect(c, x, y + h - 1, w, 1, '#f2e2c4')
        rect(c, x + 2, y + 2, w - 4, h - 4, mid)
        rect(c, x + (w >> 1) - 1, y + (h >> 1) - 2, 3, 4, '#f0c45a')
        for (let k = 0; k < w; k += 2) rect(c, x + k, y + h, 1, 2, '#f2e2c4')
        rect(c, x, y, 1, h, 'rgba(255,240,220,0.3)')
      }
      for (const x0 of [86, 318]) {
        rect(c, x0, base - 22, 1, 22, '#6a4a30')
        rect(c, x0 + 46, base - 22, 1, 22, '#6a4a30')
        rect(c, x0, base - 21, 47, 1, '#c8b08a')
        rug(x0 + 3, base - 20, 12, 15, '#b8302e', '#2e3a6a')
        rug(x0 + 17, base - 20, 12, 13, '#8a2a3a', '#c8562e')
        rug(x0 + 31, base - 20, 13, 15, '#b8302e', '#e8c890')
      }
    }),
  }
}

/** Hakkari: uzakta Cilo-Sat'ın bıçak gibi karlı zirveleri ve buzulu; ortada Zap'ın dik yamaçlı vadisi, köpüklü süt-turkuaz su,
 *  asma köprü, yamaca basamak basamak düz damlı taş evler ve Meydan Medresesi; önde Berçelan yaylası: çiçekler, ters laleler, kıl çadırlar */
function hakkariLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      // Cilo-Sat: keskin, yüksek dişler (boyları değişken); kar çok, kaburgalarda kara kaya
      const body = (t: number) => B - 150 - 18 * Math.sin(t * 2 + 0.8) - 46 * (0.55 + 0.45 * Math.sin(t * 3 + 2.2)) * Math.pow(1 - Math.abs(Math.sin(t * 7 + 0.3)), 2.2)
      const cilo = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return body(t) - 10 * Math.pow(1 - Math.abs(Math.sin(t * 17 + 1.1)), 3) - 1.2 * Math.sin(t * 41)
      }
      // ışık yüzü kaba gövdeden okunur: ince dişler yüzü şerit şerit bölmesin
      const litAt = (x: number) => body(((x + 4) / LAYER_W) * Math.PI * 2) - body(((x - 4) / LAYER_W) * Math.PI * 2) < 0
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(cilo(x))
        const lit = litAt(x)
        rect(c, x, y, 1, B - y, lit ? '#8480a6' : '#625f8c')
        const snow = Math.min(B - 132, y + 14 + Math.round(Math.abs(Math.sin(x * 0.07)) * 18 + Math.sin(x * 0.031) * 6))
        rect(c, x, y, 1, snow - y, lit ? '#fff0e4' : '#aab8de')
        if (lit) rect(c, x, y, 1, 2, '#fffaf2')
        // kaburgalar: kayalık sırtların koyu çizgileri karın içinden iner
        if ((x * 11) % 29 < 2) rect(c, x, y + 8 + (x % 7), 1, 8 + (x % 9), lit ? '#9a92b4' : '#6a6a94')
        if ((x * 7) % 13 < 2) rect(c, x, snow, 1, 4 + ((x * 3) % 8), lit ? '#e2d4dc' : '#9aa6d2')
      }
      // buzul: sirkten kıvrılarak inen mavi-beyaz dil; kenarları dalgalı, yarıklar seyrek, dili aşağıda pusa karışır
      const gx = 420
      const g0 = Math.round(cilo(gx)) + 16
      for (let i = 0; i < 44; i++) {
        const w = 5 + Math.round(i * 0.32 + Math.sin(i * 0.5) * 1.5)
        const cx = gx + Math.round(Math.sin(i * 0.12) * 5)
        const y = g0 + i
        const a = i < 30 ? 1 : 1 - (i - 30) / 16
        rect(c, cx - w, y, w * 2, 1, `rgba(214,234,246,${a.toFixed(2)})`)
        rect(c, cx - w, y, 2, 1, `rgba(248,252,255,${a.toFixed(2)})`)
        rect(c, cx + w - 2, y, 2, 1, `rgba(150,180,214,${a.toFixed(2)})`)
        if (i % 7 === 4) rect(c, cx - w + 3 + (i % 3), y, w - 2, 1, `rgba(150,186,222,${(a * 0.8).toFixed(2)})`)
      }
      mist(c, B - 150, B - 112, '246,222,206', 0, 0.42)
      // ön sırtlar: koyu, serin yeşil-mavi
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 120 - 10 * Math.sin(t * 4 + 1.2) - 6 * Math.pow(1 - Math.abs(Math.sin(t * 9)), 2)
      }, B, '#7e9680', '#55707a', '#ecdcb4', 0, LAYER_W, 8, '#627c7c', 12)
      for (let i = 0; i < 10; i++) rect(c, (i * 101 + 24) % LAYER_W, B - 238 + ((i * 37) % 70), 30 + (i % 3) * 22, 2, 'rgba(255,232,214,0.28)')
    }),
    mid: layer((c) => {
      const r = rng(6601)
      const base = B - 58
      // Zap vadisi: iki yanda dik yamaç, dipte nehir (dikişsiz döner: kenarlarda sırt)
      const slope = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base + 2 - 104 * Math.pow(1 - Math.sin((x / LAYER_W) * Math.PI), 0.8) - 5 * Math.sin(t * 6 + 0.4) * Math.sin((x / LAYER_W) * Math.PI) - 2 * Math.sin(t * 17)
      }
      ridgeFill(c, slope, base + 12, '#6e9a5a', '#3e6450', '#cadc8a', 0, LAYER_W, 12, '#48705a', 16)
      // yamaçta kaya çıkıntıları: menekşe-gri şist, üstü ışıkta, altında gölge
      for (let i = 0; i < 16; i++) {
        const x = (i * 113 + 13) % LAYER_W
        const y = Math.round(slope(x)) + 10 + ((i * 17) % 36)
        if (y > base - 4) continue
        const w = 3 + (i % 3)
        disc(c, x, y, w, '#5e5a6a', true)
        disc(c, x - 1, y - 1, w - 1, '#857e94', true)
        rect(c, x - w + 1, y - w + 1, 2, 1, '#b4acc0')
        rect(c, x - w, y + 1, w * 2 + 1, 1, 'rgba(30,40,40,0.35)')
      }
      // meşe çalıları
      for (let x = 4; x < LAYER_W; x += 6 + Math.floor(r() * 9)) {
        const y = Math.round(slope(x)) + 6 + Math.floor(r() * 34)
        if (y > base - 2) continue
        disc(c, x, y, 2, '#2e5040')
        rect(c, x - 1, y - 2, 2, 1, '#6a9a58')
      }
      // Zap: dipte coşkun süt-turkuaz su, ak köpük
      for (let x = 250; x < 390; x++) {
        const y = Math.max(base - 4, Math.round(slope(x)))
        if (y > base + 10) continue
        rect(c, x, y, 1, base + 12 - y, s.water[0])
        rect(c, x, y, 1, 1, '#d6f4f2')
      }
      for (let i = 0; i < 22; i++) {
        const x = 268 + ((i * 31) % 104)
        rect(c, x, base - 1 + (i % 6) * 2, 3 + (i % 3) * 2, 1, i % 3 ? 'rgba(240,255,252,0.75)' : '#ffffff')
      }
      // asma köprü: sarkık tel, tahta basamaklar
      const by = base - 22
      wire(c, 262, 380, (x) => by + Math.sin(((x - 262) / 118) * Math.PI) * 7, '#5a4030', 1)
      wire(c, 262, 380, (x) => by - 6 + Math.sin(((x - 262) / 118) * Math.PI) * 5, '#7a5a40', 1)
      for (let x = 266; x < 378; x += 4) rect(c, x, Math.round(by + Math.sin(((x - 262) / 118) * Math.PI) * 7) - 4, 1, 4, '#8a6a48')
      // yamaca basamak basamak düz damlı taş evler
      const hut = (x: number, y: number, w: number) => {
        rect(c, x - 1, y + 7, w + 2, 4, '#5e6a58')
        rect(c, x, y + 7, w, 1, 'rgba(30,34,40,0.45)')
        rect(c, x, y, w, 7, '#b4a28c')
        rect(c, x, y, 2, 7, '#d8c6aa')
        rect(c, x + w - 2, y, 2, 7, '#8a7a68')
        rect(c, x - 1, y - 1, w + 2, 1, '#e2d2b4')
        rect(c, x - 1, y, w + 2, 1, '#6a5a4a')
        rect(c, x + 2, y + 3, 2, 2, '#3a3036')
        if (w > 9) rect(c, x + w - 5, y + 3, 2, 2, (x * 7) % 3 ? '#3a3036' : '#f2c66a')
      }
      for (const [x, dy, w] of [[88, 34, 10], [102, 40, 8], [114, 30, 12], [130, 46, 9], [146, 38, 11], [162, 52, 8], [176, 44, 10], [72, 26, 9], [196, 58, 9]] as const) hut(x, Math.round(slope(x + (w >> 1))) + dy, w)
      // Meydan Medresesi: sağ yamaçta setin üstünde; sivri kemerli eyvan, kubbe, kısa minare
      const mx = 470
      const my = Math.round(slope(mx + 20)) + 20
      rect(c, mx - 6, my + 14, 54, base + 12 - my - 14, '#5a7058')
      rect(c, mx - 6, my + 14, 54, 3, '#a89a86')
      rect(c, mx - 6, my + 14, 54, 1, '#d4c6ae')
      rect(c, mx, my - 6, 42, 20, '#c8b294')
      rect(c, mx, my - 6, 2, 20, '#ead6b6')
      rect(c, mx + 40, my - 6, 2, 20, '#94806a')
      rect(c, mx, my - 6, 42, 1, '#f2e2c4')
      rect(c, mx + 15, my - 12, 12, 26, '#d0ba9a')
      rect(c, mx + 15, my - 12, 1, 26, '#f0dcbc')
      rect(c, mx + 18, my - 6, 6, 20, '#6a5446')
      disc(c, mx + 21, my - 6, 3, '#6a5446', true)
      for (const dx of [5, 31]) {
        rect(c, mx + dx, my - 1, 4, 6, '#5a4a40')
        disc(c, mx + dx + 1.5, my - 1, 2, '#5a4a40', true)
      }
      disc(c, mx + 8, my - 7, 5, '#b8a488', true)
      disc(c, mx + 7, my - 8, 3, '#dcc8a8', true)
      rect(c, mx + 36, my - 26, 4, 20, '#c8b294')
      rect(c, mx + 36, my - 26, 1, 20, '#ead6b6')
      rect(c, mx + 35, my - 18, 6, 2, '#d8c4a4')
      for (let i = 0; i < 5; i++) rect(c, mx + 36 + Math.floor(i / 2), my - 27 - i, 4 - Math.floor(i / 2) * 2 > 0 ? 4 - Math.floor(i / 2) * 2 : 1, 1, '#8a8090')
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#7aa070')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(6602)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6a9a4a')
      // yayla çimeni ve çiçekleri
      const FLOW = ['#f6f2ea', '#f2c84a', '#a878d8', '#f28a4a', '#e86a8a']
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 4 ? '#4a7a3e' : '#5e904a')
        if (r() > 0.7) rect(c, x, base - h - 1, 1, 1, FLOW[Math.floor(r() * FLOW.length)])
      }
      // koyu şist kayalar: üstü ışıkta
      for (const [x, w] of [[190, 14], [400, 10], [596, 16]] as const) {
        disc(c, x, base, w >> 1, '#4a4452', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#8a8296', true)
        rect(c, x - 3, base - (w >> 1), 3, 1, '#b4acbc')
      }
      // ters laleler: uzun sap, tepede yaprak tacı, altında sarkan turuncu-kırmızı çanlar
      for (const x of [20, 64, 70, 240, 248, 330, 448, 456, 540, 620]) {
        const h = 12 + (x % 5)
        rect(c, x, base - h, 1, h, '#4e7a34')
        rect(c, x - 2, base - h - 2, 2, 1, '#6aa048')
        rect(c, x + 1, base - h - 2, 2, 1, '#6aa048')
        rect(c, x, base - h - 3, 1, 1, '#6aa048')
        for (const dx of [-2, 0, 2]) {
          rect(c, x + dx, base - h + 1, 1, 3, dx ? '#e0562a' : '#f07a3a')
          rect(c, x + dx, base - h + 4, 1, 1, '#b83a22')
        }
      }
      // kıl çadırlar: kara keçi kılı, alçak ve geniş; direkler, önü açık, içinde sıcak ışık ve kilim
      const tent = (x: number, w: number) => {
        const h = 14
        for (let i = 0; i < h; i++) {
          const k = Math.round((i / h) * 6)
          rect(c, x + 6 - k, base - h + i, w - 12 + k * 2, 1, i < 2 ? '#5a4a42' : i % 4 === 0 ? '#2e2624' : '#3a302c')
        }
        rect(c, x + 8, base - h, w - 16, 1, '#7a6a5e')
        for (const dx of [8, w >> 1, w - 9]) rect(c, x + dx, base - h - 3, 1, 3, '#8a6a48')
        rect(c, x + (w >> 1) - 5, base - 8, 10, 8, '#c8783a')
        rect(c, x + (w >> 1) - 4, base - 6, 8, 6, '#b8302e')
        rect(c, x + (w >> 1) - 2, base - 4, 4, 2, '#f0c45a')
        rect(c, x + w - 4, base - 6, 1, 6, '#5a4030')
        rect(c, x + 3, base - 6, 1, 6, '#5a4030')
      }
      tent(96, 44)
      tent(360, 38)
      // çadır önünde serilmiş kilim
      rect(c, 150, base - 2, 16, 2, '#c8402e')
      rect(c, 152, base - 2, 2, 1, '#f2d27a')
      rect(c, 158, base - 2, 2, 1, '#2e4a7a')
    }),
  }
}

/** yerel pus: yalnız bir yatay aralıkta, yukarıdan aşağı saydamlığı değişen ılık şerit (katman kurulurken bir kez) */
function paneHaze(c: Ctx, x0: number, x1: number, y0: number, y1: number, rgb: string, a0: number, a1: number) {
  for (let y = y0; y < y1; y++) rect(c, x0, y, x1 - x0, 1, `rgba(${rgb},${(a0 + (a1 - a0) * ((y - y0) / Math.max(1, y1 - y0 - 1))).toFixed(3)})`)
}

/** 0..1 arası yumuşak basamak (kıyı, yarık ve tepe geçişleri dikişsiz kıvrılsın) */
const ease01 = (k: number) => {
  const v = Math.max(0, Math.min(1, k))
  return v * v * (3 - 2 * v)
}

/** Katmanlı yar: sütun sütun eğik tabakalar, yağmurun oyduğu oluklar (ışığa bakan yüz ılık, öbürü serin), tepede açık kenar.
 *  Uşak'ın pembe-krem Ulubey Kanyonu ve Siirt'in bakır-kızıl Botan yarları bununla boyanır. */
function strataBluff(c: Ctx, top: (x: number) => number, bottom: number, bands: string[], tilt: number, x0 = 0, x1 = LAYER_W) {
  // olukların düzensiz dizilişi (periyodik değil: kareli kumaş deseni vermesin)
  const gully = (x: number) => Math.sin(x * 0.17 + 2.3 * Math.sin(x * 0.043)) + 0.6 * Math.sin(x * 0.41 + 1.3 * Math.sin(x * 0.07))
  for (let x = x0; x < x1; x++) {
    const g = gully(x)
    const y0 = Math.round(top(x))
    if (y0 >= bottom) continue
    // tabakalar: kalınlığı değişen, hafifçe eğik ve dalgalı şeritler; aynı şeridin koşusu tek dolgu
    let runY = y0
    let runB = NaN
    const flush = (y: number) => {
      if (y > runY) rect(c, x, runY, 1, y - runY, bands[((runB % bands.length) + bands.length) % bands.length])
    }
    for (let y = y0; y < bottom; y++) {
      const v = y + x * tilt + 4 * Math.sin(x * 0.031) + 2 * Math.sin(x * 0.11 + 1)
      const b = Math.floor(v / 6 + 0.9 * Math.sin(v / 11))
      if (b !== runB) {
        if (!Number.isNaN(runB)) {
          flush(y)
          // sert tabakanın saçağı: altında ince gölge
          if (((b % 3) + 3) % 3 === 0) rect(c, x, y, 1, 1, 'rgba(110,56,60,0.18)')
        }
        runY = y
        runB = b
      }
    }
    flush(bottom)
    const d = bottom - y0
    // oluklar: sırtta ılık ışık, olukta tepeden aşağı incelen serin gölge
    if (g > 0.75) rect(c, x, y0 + 1, 1, Math.round(d * 0.8), 'rgba(255,238,214,0.2)')
    else if (g < -0.45) {
      const k = Math.min(1, (-g - 0.45) * 1.4)
      rect(c, x, y0 + 1, 1, Math.round(d * (0.35 + 0.5 * k)), `rgba(110,52,74,${(0.12 + 0.16 * k).toFixed(3)})`)
    }
    // yarığın iki yakası: sağa bakan yüz gölgede, sola bakan yüz ışıkta
    const slope = top(x + 3) - top(x - 3)
    if (slope > 4) rect(c, x, y0, 1, d, 'rgba(96,46,72,0.26)')
    else if (slope < -4) rect(c, x, y0, 1, d, 'rgba(255,226,196,0.16)')
    if (Math.abs(slope) < 3) {
      rect(c, x, y0, 1, 1, '#fff0dc')
      rect(c, x, y0 + 1, 1, 1, 'rgba(255,236,210,0.5)')
    }
    // yarın dibinde ılık yansıma ışığı ve döküntü
    rect(c, x, bottom - 14, 1, 14, 'rgba(255,214,170,0.1)')
  }
}

/** Sakarya: uzakta Samanlı Dağları'nın sisli mavi-yeşil sırtları ve Sapanca Gölü'nün sabah aynası; ortada Acarlar Longozu'nun
 *  suya basmış dişbudak ormanı, Justinianus Köprüsü'nün (Beşköprü) taş kemerleri ve zafer takı, Taraklı'nın cumbalı ahşap
 *  konakları; önde sazlık, nilüfer ve fındık çalıları */
function sakaryaLayers(s: CityStyle, B: number): Layers {
  // dişbudak: ince gövde, katlı yuvarlak taç; ışığa bakan sol yanı ılık; uzaktaki sisle maviye çalar
  const ash = (c: Ctx, x: number, base: number, h: number, far: boolean, r: () => number) => {
    const k = Math.max(3, Math.round(h * 0.28))
    const top = base - h
    const bark = far ? '#6a786a' : '#4a4032'
    rect(c, x, top + k, 2, h - k, bark)
    rect(c, x, top + k, 1, h - k, far ? '#94a08c' : '#857760')
    // dallar: taca doğru çatallanır
    rect(c, x - 2, top + k + 2, 2, 1, bark)
    rect(c, x + 2, top + k + 4, 2, 1, bark)
    const D = far ? ['#587c6c', '#4a7262', '#729478', '#a2bc92'] : ['#26462f', '#33593b', '#4a7644', '#84a858']
    // düzensiz taç: koyu öbekler, üstte ışıkta yaprak kümeleri, sol üstte birkaç parlak leke
    for (let i = 0; i < 7; i++) disc(c, x + 1 + Math.round((r() - 0.5) * k * 2), top + Math.round(k * (0.3 + r())), Math.max(2, Math.round(k * (0.45 + r() * 0.35))), D[i % 2])
    for (let i = 0; i < 4; i++) disc(c, x - Math.round(r() * k * 0.9), top + Math.round(k * r() * 0.7), Math.max(1, Math.round(k * (0.3 + r() * 0.25))), D[2])
    for (let i = 0; i < 2; i++) disc(c, x - 1 - Math.round(r() * k * 0.7), top + Math.round(k * r() * 0.4), Math.max(1, Math.round(k * 0.2)), D[3])
  }
  return {
    far: layer((c) => {
      // Samanlı Dağları: yumuşak, ormanlı, sisli mavi sırtlar
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 172 - 16 * Math.sin(t * 2 + 0.4) - 8 * Math.sin(t * 5 + 1.3) - 2.5 * Math.sin(t * 13 + 0.2)
      }
      ridgeFill(c, back, B, '#a6b6ce', '#8496b6', '#f8e6d0', 0, LAYER_W, 7, '#90a0be', 22)
      // ormanlı sırtın tüylü kenarı: tepe çizgisinde sık ağaç uçları
      for (let x = 0; x < LAYER_W; x++) if ((x * 7) % 5 < 2) rect(c, x, Math.round(back(x)) - 1, 1, 1, back(x + 7) - back(x - 7) < 0 ? '#b8c6d8' : '#8c9cba')
      mist(c, B - 178, B - 126, '248,232,214', 0, 0.48)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 136 - 9 * Math.sin(t * 3 + 2) - 5 * Math.sin(t * 7 + 0.6) - 2 * Math.sin(t * 17)
      }
      ridgeFill(c, front, B, '#88a690', '#648488', '#eedcb6', 0, LAYER_W, 6, '#72928c', 14)
      for (let x = 0; x < LAYER_W; x += 2) {
        const y = Math.round(front(x))
        const bump = 1 + ((x * 13) % 3)
        rect(c, x, y - bump, 2, bump, front(x + 6) - front(x - 6) < 0 ? '#96b298' : '#6c8c8c')
      }
      // kıyı köyleri: ak duvarlı, kırmızı damlı evler ve ince minare
      for (const x0 of [70, 300, 520]) {
        for (let k = 0; k < 6; k++) {
          const hx = x0 + k * 6 + ((k * 5) % 3)
          rect(c, hx, B - 117, 4, 3, '#f0e6d8')
          rect(c, hx + 3, B - 117, 1, 3, '#c4bcb4')
          rect(c, hx - 1, B - 118, 6, 1, '#c45a3a')
        }
        rect(c, x0 + 20, B - 129, 1, 12, '#f4ece0')
        rect(c, x0 + 20, B - 130, 1, 1, '#a8a0a8')
      }
      mist(c, B - 134, B - 112, '246,236,222', 0, 0.42)
      // Sapanca Gölü: gök yansıyan sabah aynası; kıyıda sırtların koyu yansıması, sis şeritleri, kayık
      const ly = B - 112
      for (let y = ly; y < B; y++) rect(c, 0, y, LAYER_W, 1, y - ly < 2 ? '#e8f0f0' : y - ly < 10 ? '#aecbd8' : (y - ly) % 6 < 3 ? '#88b2cc' : '#80acc8')
      for (let x = 0; x < LAYER_W; x++) rect(c, x, ly + 2, 1, Math.round((ly - front(x)) * 0.32), 'rgba(86,120,124,0.3)')
      for (let i = 0; i < 34; i++) rect(c, (i * 79 + 13) % LAYER_W, ly + 4 + ((i * 17) % 44), 5 + (i % 4) * 6, 1, i % 3 ? 'rgba(236,246,250,0.5)' : 'rgba(255,236,206,0.6)')
      // sabah sisi: gölün üstünde yassı, yarı saydam şeritler
      for (const [x, y, w] of [[30, 6, 120], [222, 12, 90], [370, 4, 140], [530, 10, 100]] as const) {
        for (let k = 0; k < 4; k++) rect(c, x + k * 6, ly + y - k, w - k * 12, 1, `rgba(255,250,240,${(0.42 - k * 0.08).toFixed(2)})`)
        rect(c, x + 4, ly + y + 1, w - 8, 1, 'rgba(255,250,240,0.3)')
      }
      for (const x of [170, 450]) {
        rect(c, x, ly + 18, 9, 2, '#5a3e2e')
        rect(c, x + 1, ly + 18, 7, 1, '#8a6040')
        rect(c, x + 4, ly + 13, 1, 5, '#4a3428')
        rect(c, x, ly + 21, 9, 1, 'rgba(60,50,40,0.3)')
      }
      for (let i = 0; i < 8; i++) rect(c, (i * 97 + 30) % LAYER_W, B - 236 + ((i * 31) % 60), 30 + (i % 3) * 20, 2, 'rgba(255,236,214,0.26)')
    }),
    mid: layer((c) => {
      const r = rng(7101)
      const base = B - 58
      // longozun ardındaki ormanlı tepeler: yuvarlak taç öbekleri sırtı tüylendirir
      const hill = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 36 - 12 * Math.sin(t * 3 + 0.7) - 6 * Math.sin(t * 8 + 2) - 2 * Math.sin(t * 19)
      }
      ridgeFill(c, hill, base + 12, '#64905a', '#426a4a', '#cadc92', 0, LAYER_W, 6, '#4e764c', 10)
      for (let x = 0; x < LAYER_W; x += 3 + Math.floor(r() * 4)) {
        const y = Math.round(hill(x))
        const lit = hill(x + 6) - hill(x - 6) < 0
        disc(c, x, y + 2, 3, lit ? '#5c8c52' : '#3e6648')
        disc(c, x - 1, y + 1, 1, lit ? '#8cba6a' : '#587c56')
      }
      paneHaze(c, 0, LAYER_W, base - 60, base - 18, '236,240,226', 0, 0.26)
      // Acarlar Longozu: suya basmış dişbudak ormanı; durgun kara-yeşil suda gövdelerin yansıması, nilüfer
      const lx1 = 246
      for (let y = base - 8; y < base + 12; y++) rect(c, 0, y, lx1, 1, y < base - 6 ? '#b4d0c4' : (y - base) % 5 < 2 ? '#3e6c6a' : '#467670')
      for (let x = 4; x < lx1 - 4; x += 7 + Math.floor(r() * 8)) ash(c, x, base - 7, 18 + Math.floor(r() * 14), true, r)
      paneHaze(c, 0, lx1, base - 42, base - 6, '232,240,226', 0.04, 0.42)
      for (let x = 6; x < lx1 - 8; x += 16 + Math.floor(r() * 16)) {
        const h = 28 + Math.floor(r() * 16)
        const wy = base - 4 + Math.floor(r() * 4)
        rect(c, x, wy, 2, Math.round(h * 0.45), 'rgba(36,60,50,0.42)')
        ash(c, x, wy, h, false, r)
      }
      for (let i = 0; i < 14; i++) rect(c, (i * 53 + 20) % (lx1 - 10), base - 3 + (i % 5) * 3, 6 + (i % 3) * 4, 1, 'rgba(224,242,234,0.45)')
      for (let i = 0; i < 26; i++) {
        const x = (i * 37 + 5) % (lx1 - 6)
        const y = base - 2 + ((i * 7) % 11)
        rect(c, x, y, 3, 1, '#5e9448')
        rect(c, x, y, 1, 1, '#8cc060')
        if (i % 5 === 0) rect(c, x + 1, y - 1, 1, 1, '#fff6f2')
      }
      // Çark Deresi: köprünün altından akar
      const bx0 = 262
      const bx1 = 522
      rect(c, bx0 - 16, base - 6, bx1 - bx0 + 30, 18, '#4e8282')
      rect(c, bx0 - 16, base - 6, bx1 - bx0 + 30, 1, '#c0deda')
      for (let i = 0; i < 18; i++) rect(c, bx0 + ((i * 41) % (bx1 - bx0)), base - 3 + (i % 4) * 3, 4 + (i % 3) * 3, 1, 'rgba(226,246,240,0.5)')
      // Justinianus Köprüsü (Beşköprü): 6. yüzyılın uzun kireçtaşı köprüsü; yarım daire kemerler, sivri selyaranlar, yosunlu korkuluk
      const deck = base - 30
      const spring = base - 12
      const P = 20
      const R = 7
      for (let x = bx0; x < bx1; x++) {
        const l = (x - bx0) % P
        const open = l >= 6
        const dx = l - 13
        const ay = open ? Math.round(spring - Math.sqrt(Math.max(0, R * R - dx * dx))) : base + 2
        rect(c, x, deck, 1, ay - deck, l === 0 ? '#e8d4ac' : l === 5 ? '#957f5e' : l < 3 ? '#d4bc94' : '#c4ac84')
        for (let y = deck + 3; y < ay; y += 4) {
          rect(c, x, y, 1, 1, 'rgba(110,86,60,0.32)')
          if ((x + ((y - deck) >> 2) * 3) % 7 === 0) rect(c, x, y - 3, 1, 3, 'rgba(110,86,60,0.3)')
        }
        if (open) {
          rect(c, x, ay - 2, 1, 2, (x + 1) % 3 === 0 ? '#7a6648' : '#a08a66')
          rect(c, x, ay, 1, 2, 'rgba(30,44,44,0.42)')
        } else rect(c, x, base - 8, 1, 2, '#e2cca4')
      }
      // ayaklarda yosun ve suya düşen koyu yansıma
      for (let x = bx0; x < bx1; x += P) {
        rect(c, x, base - 6, 6, 1, '#6a8a4a')
        rect(c, x, base - 4, 6, 3, 'rgba(90,76,56,0.45)')
      }
      rect(c, bx0 - 2, deck - 4, bx1 - bx0 + 4, 4, '#cdb48a')
      rect(c, bx0 - 2, deck - 4, bx1 - bx0 + 4, 1, '#f2dcb4')
      rect(c, bx0 - 2, deck, bx1 - bx0 + 4, 1, 'rgba(70,52,36,0.4)')
      for (let x = bx0; x < bx1; x += 5 + Math.floor(r() * 9)) rect(c, x, deck - 5, 2 + Math.floor(r() * 3), 1, r() > 0.5 ? '#6a8c48' : '#88a858')
      // zafer takı: köprünün doğu ucunda yıkık, yüksek kemerli kapı
      const zx = bx1
      rect(c, zx, deck - 20, 18, base + 2 - deck + 20, '#c8b088')
      rect(c, zx, deck - 20, 2, base + 2 - deck + 20, '#ead6ae')
      rect(c, zx + 16, deck - 20, 2, base + 2 - deck + 20, '#94805e')
      for (const [dx, h] of [[0, 3], [5, 1], [9, 4], [14, 2]] as const) rect(c, zx + dx, deck - 20 - h, 4, h, '#c8b088')
      rect(c, zx - 1, deck - 12, 20, 2, '#e2cca2')
      rect(c, zx - 1, deck - 10, 20, 1, 'rgba(70,52,36,0.35)')
      rect(c, zx + 5, deck - 4, 8, base + 2 - deck + 4, '#55665a')
      disc(c, zx + 9, deck - 4, 4, '#55665a', true)
      rect(c, zx + 5, deck - 4, 1, base + 2 - deck + 4, 'rgba(255,240,210,0.25)')
      // Taraklı: yamaçta cumbalı, ahşap çatkılı ak konaklar; kiremit dam, sıcak ışıklı pencere
      const slope = (x: number) => base + 6 - 32 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 540) / 100)))
      ridgeFill(c, slope, base + 12, '#7e9e5a', '#5c7c4c', '#dce29a', 540, LAYER_W, 4)
      const konak = (x: number, y: number, w: number, floors: number) => {
        rect(c, x, y - 7, w, 7, '#b8a284')
        rect(c, x, y - 7, 1, 7, '#dcc8a8')
        rect(c, x + w - 1, y - 7, 1, 7, '#8a765e')
        rect(c, x + 2, y - 5, 3, 5, '#5a3e2a')
        let top = y - 7
        for (let f = 0; f < floors; f++) {
          const fx = x - 2
          const fw = w + 4
          const fh = 8
          rect(c, fx, top - fh, fw, fh, '#f2eadc')
          rect(c, fx, top - fh, 1, fh, '#fffaf0')
          rect(c, fx + fw - 2, top - fh, 2, fh, '#c8bcaa')
          for (let k = 0; k <= fw - 1; k += 4) rect(c, fx + k, top - fh, 1, fh, '#86603e')
          for (let k = 2; k < fw - 3; k += 6) {
            rect(c, fx + k + 1, top - fh + 2, 3, 4, '#3a3a48')
            rect(c, fx + k + 1, top - fh + 2, 3, 1, '#7a5032')
            if (((x + k + f * 3) * 7) % 5 === 0) rect(c, fx + k + 2, top - fh + 3, 1, 2, '#f6c46a')
          }
          rect(c, fx, top - 1, fw, 1, '#6a4428')
          rect(c, fx, top, fw, 1, 'rgba(40,28,20,0.3)')
          top -= fh
        }
        for (let i = 0; i < 6; i++) rect(c, x - 5 + i * 2, top - 1 - i, w + 10 - i * 4, 1, i === 0 ? '#8a3a26' : i % 2 ? '#c05a3a' : '#a84a30')
        rect(c, x - 5 + 10, top - 6, w - 10, 1, '#e88a62')
        rect(c, x - 4, top, w + 8, 1, 'rgba(40,24,20,0.4)')
      }
      for (const [x, w, f] of [[552, 12, 1], [570, 14, 2], [592, 16, 2], [614, 12, 1]] as const) konak(x, Math.round(slope(x + (w >> 1))) + 3, w, f)
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#7aa070')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7102)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6a9a4e')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 4 ? '#3e6a3e' : '#527e48')
        if (r() > 0.86) rect(c, x, base - h - 1, 1, 1, r() > 0.5 ? '#f6f0ea' : '#f4c8d8')
      }
      // nilüfer gölcükleri: koyu su, yuvarlak yapraklar, ak-pembe çiçek
      for (const x0 of [60, 330, 560]) {
        rect(c, x0, base - 1, 34, 3, '#3e6c6a')
        rect(c, x0, base - 1, 34, 1, '#b4d6cc')
        for (let k = 0; k < 5; k++) {
          rect(c, x0 + 3 + k * 6, base, 4, 1, '#5e9448')
          rect(c, x0 + 3 + k * 6, base, 1, 1, '#8cc060')
          if (k % 2 === 0) {
            rect(c, x0 + 4 + k * 6, base - 1, 2, 1, '#fff2f4')
            rect(c, x0 + 5 + k * 6, base - 2, 1, 1, '#f6b4c8')
          }
        }
      }
      // sazlık: ince uzun saplar, kahve kamış başı
      for (const x0 of [40, 100, 300, 372, 540, 600]) for (let k = 0; k < 10; k++) {
        const x = x0 + k * 2 + (k % 3)
        const h = 10 + ((k * 7) % 9)
        rect(c, x, base - h, 1, h, k % 2 ? '#6e8a4a' : '#8aa25a')
        if (k % 3 === 0) {
          rect(c, x, base - h - 4, 1, 4, '#7a4e2e')
          rect(c, x, base - h - 4, 1, 1, '#a46a40')
        }
      }
      // fındık çalıları: katlı yaprak öbeği, içinde salkım salkım fındık
      const hazel = (x: number, w: number) => {
        disc(c, x, base, w, '#2a4a32', true)
        disc(c, x - 2, base - 1, w - 2, '#386440', true)
        disc(c, x - 3, base - Math.round(w * 0.55), Math.round(w * 0.45), '#4e7e46')
        disc(c, x - 4, base - Math.round(w * 0.7), Math.max(1, Math.round(w * 0.22)), '#7eaa58')
        for (const [dx, dy] of [[3, -4], [-5, -3], [6, -7]] as const) {
          rect(c, x + dx, base + dy, 2, 2, '#b4824a')
          rect(c, x + dx, base + dy, 1, 1, '#e0b878')
        }
      }
      for (const x of [16, 190, 262, 470, 630]) hazel(x, 8 + Math.floor(r() * 4))
      // devrik kütük
      rect(c, 410, base - 4, 24, 4, '#6a5038')
      rect(c, 410, base - 4, 24, 1, '#9a7a56')
      disc(c, 434, base - 2, 2, '#c8a87a')
      rect(c, 416, base - 5, 3, 1, '#6a9a4a')
    }),
  }
}
/** Uşak: uzakta Murat Dağı'nın lavanta sırtı ve kehribar ovanın tarlaları, kavak dizileri; ortada Ulubey Kanyonu'nun pembe-krem
 *  katmanlı yarları ve cam seyir terası, dipte kıvrılan Banaz Çayı, Clandras Köprüsü'nün tek kemeri, boyahanede sırıklara asılı
 *  renkli yün çileleri; önde kuru ot, çite serilmiş Uşak halıları ve meşeler */
function usakLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      // Murat Dağı: geniş, yumuşak lavanta sırt; doruklarda ince kar
      const murat = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 166 - 16 * Math.sin(t * 2 + 1.2) - 7 * Math.sin(t * 5 + 0.4) - 2 * Math.sin(t * 12)
      }
      ridgeFill(c, murat, B, '#c2a8c4', '#9c8eb8', '#fde6cc', 0, LAYER_W, 7, '#ae9ec0', 24)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(murat(x))
        const lim = B - 180 + Math.round(Math.sin(x * 0.19) * 3)
        if (y >= lim) continue
        const lit = murat(x + 6) - murat(x - 6) < 0
        rect(c, x, y, 1, lim - y, lit ? '#fff0e4' : '#cec6e2')
        if ((x * 5) % 11 < 2) rect(c, x, lim, 1, 2 + (x % 4), lit ? '#ecdcdc' : '#b8b2d6')
      }
      mist(c, B - 180, B - 122, '252,220,186', 0, 0.5)
      // kehribar ova: derinlikte incelen tarla şeritleri (buğday, anız, nadas, yonca)
      const r = rng(7201)
      const oy = B - 124
      const FIELD = ['#e2b46a', '#d6a258', '#ecc47c', '#c8a868', '#b4a462', '#dcae74']
      let h = 2
      for (let y = oy; y < B; y += h, h = Math.min(9, h + 1)) {
        for (let x = 0; x < LAYER_W; ) {
          const w = Math.round((14 + r() * 34) * (1 + (y - oy) / 40))
          rect(c, x, y, w, h, FIELD[Math.floor(r() * FIELD.length)])
          rect(c, x, y, w, 1, 'rgba(255,240,206,0.35)')
          rect(c, x + w - 1, y, 1, h, 'rgba(120,90,50,0.25)')
          x += w
        }
      }
      rect(c, 0, oy, LAYER_W, 1, '#f8e2b4')
      // kavak dizileri ve köy: tarla sınırlarında ince uzun kavaklar, ak evler, minare
      for (const [x0, y0, n] of [[30, 6, 7], [190, 3, 5], [330, 10, 9], [500, 5, 6]] as const)
        for (let k = 0; k < n; k++) {
          const px = x0 + k * 5
          const ph = 7 + ((k * 5) % 4) + Math.round(y0 / 3)
          rect(c, px, oy + y0 - ph, 2, ph, '#6a7a44')
          rect(c, px, oy + y0 - ph + 1, 1, ph - 2, '#9aa45a')
        }
      for (const x0 of [120, 420]) {
        for (let k = 0; k < 5; k++) {
          rect(c, x0 + k * 5, oy + 1, 4, 3, '#f4e8d6')
          rect(c, x0 + k * 5 - 1, oy, 6, 1, '#c26a44')
        }
        rect(c, x0 + 12, oy - 10, 1, 11, '#f6ece0')
      }
      mist(c, oy - 6, oy + 30, '252,226,190', 0.3, 0)
      for (let i = 0; i < 9; i++) rect(c, (i * 103 + 50) % LAYER_W, B - 232 + ((i * 29) % 56), 30 + (i % 3) * 22, 2, 'rgba(255,226,196,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(7202)
      const base = B - 58
      // Ulubey Kanyonu: düz yaylanın pembe-krem katmanlı yarı; ortada derin yarık, solunda seyir terasının burnu
      const rim = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const mesa = 10 * ease01((Math.sin(t * 2 + 0.9) + 0.2) * 3) + 5 * ease01((Math.sin(t * 5 + 2.1) - 0.3) * 4)
        const y = base - 66 - mesa - 2 * Math.sin(t * 9 + 1.4) - 1.2 * Math.sin(t * 23) - 9 * Math.exp(-(((x - 200) / 14) ** 2))
        return y + (base - 20 - y) * ease01(1 - Math.abs(x - 282) / 52)
      }
      strataBluff(c, rim, base + 12, ['#f2d4bc', '#eac0a6', '#f6dec6', '#e0ae98', '#eecaae', '#d8a290', '#f4d8be'], 0.06)
      // yayla kenarında kuru ot ve seyrek ardıç
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(rim(x))
        if (Math.abs(rim(x + 2) - rim(x - 2)) > 3) continue
        rect(c, x, y - 1, 1, 2, x % 3 ? '#c8a858' : '#e4c474')
      }
      for (let x = 6; x < LAYER_W; x += 17 + Math.floor(r() * 20)) {
        const y = Math.round(rim(x))
        if (Math.abs(rim(x + 3) - rim(x - 3)) > 2) continue
        disc(c, x, y - 2, 2, '#5a6a3e')
        rect(c, x - 1, y - 4, 1, 1, '#8a9a58')
      }
      // yarığın dibinde Banaz Çayı ve söğütler
      for (let x = 262; x < 304; x++) {
        const y = Math.round(rim(x))
        if (y < base - 23) continue
        rect(c, x, y, 1, 2, s.water[0])
        rect(c, x, y, 1, 1, '#c8eee6')
      }
      for (const x of [258, 268, 296, 306]) {
        const y = Math.round(rim(x))
        disc(c, x, y - 2, 3, '#4e7a42')
        disc(c, x - 1, y - 3, 1, '#86b05e')
      }
      // cam seyir terası: burundan yarığın üstüne uzanan çelik güverte, cam korkuluk, ucunda iki gezgin
      const tx = 200
      const ty = Math.round(rim(tx)) - 1
      for (let k = 0; k < 7; k++) rect(c, tx + 6 + k * 3, ty + 2 + k, 2, 1, '#5a5a66')
      rect(c, tx - 2, ty, 38, 2, '#6a6a76')
      rect(c, tx - 2, ty, 38, 1, '#b4b8c4')
      rect(c, tx - 2, ty - 5, 38, 5, 'rgba(196,232,246,0.42)')
      rect(c, tx - 2, ty - 6, 38, 1, '#eef8ff')
      for (let k = 0; k <= 36; k += 6) rect(c, tx - 2 + k, ty - 6, 1, 6, '#8a92a0')
      for (let k = 0; k < 4; k++) rect(c, tx + 4 + k * 8, ty - 4, 4, 1, 'rgba(255,255,255,0.6)')
      for (const [dx, col] of [[26, '#b82a36'], [30, '#2e4a8a']] as const) {
        rect(c, tx + dx, ty - 4, 2, 4, col)
        rect(c, tx + dx, ty - 6, 2, 2, '#e8b88a')
      }
      // yarın eteği: ovaya inen yeşil-zeytin taban
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 6 - 3 * Math.sin(t * 4 + 0.3) - 1.5 * Math.sin(t * 11)
      }, base + 12, '#a8a464', '#86845a', '#e8dc9a', 0, LAYER_W, 6, '#96925e', 6)
      for (let x = 4; x < LAYER_W; x += 7 + Math.floor(r() * 10)) {
        const y = base - 6 - Math.floor(r() * 3)
        disc(c, x, y, 2, '#5a7040')
        rect(c, x - 1, y - 2, 1, 1, '#9aac62')
      }
      // Clandras Köprüsü: derenin üstünde kaba taştan tek kemer
      const cx = 430
      rect(c, cx - 30, base - 2, 60, 14, '#4e8888')
      rect(c, cx - 30, base - 2, 60, 1, '#c8eee6')
      for (let x = cx - 24; x < cx + 24; x++) {
        const dx = x - cx
        const ay = Math.abs(dx) < 13 ? Math.round(base - 2 - Math.sqrt(169 - dx * dx)) : base + 2
        const top = base - 19 + Math.round(Math.abs(dx) * 0.12)
        rect(c, x, top, 1, ay - top, Math.abs(dx) > 18 ? '#a89074' : dx < 0 ? '#c2aa8a' : '#a08a6e')
        for (let y = top + 3; y < ay; y += 3) if ((x * 3 + y * 5) % 7 < 2) rect(c, x, y, 1, 1, 'rgba(80,60,44,0.4)')
        if (Math.abs(dx) < 13) {
          rect(c, x, ay - 2, 1, 2, (x % 3) ? '#8a7458' : '#6a5a46')
          rect(c, x, ay, 1, 1, 'rgba(30,40,40,0.4)')
        }
        rect(c, x, top, 1, 1, '#e4d0ac')
      }
      // boyahane: taş ocak, kazanlar, sırıklara asılı kökboya çileleri
      const dx0 = 486
      rect(c, dx0, base - 18, 22, 18, '#c4ac8a')
      rect(c, dx0, base - 18, 2, 18, '#e2ccaa')
      rect(c, dx0 + 20, base - 18, 2, 18, '#94806a')
      for (let i = 0; i < 5; i++) rect(c, dx0 - 2 + i, base - 19 - i, 26 - i * 2, 1, i % 2 ? '#a85a3c' : '#924a32')
      rect(c, dx0 + 8, base - 9, 6, 9, '#4a3428')
      rect(c, dx0 + 16, base - 30, 3, 10, '#8a7662')
      for (let i = 0; i < 4; i++) disc(c, dx0 + 18 + i * 2, base - 33 - i * 4, 2 + (i >> 1), `rgba(240,234,228,${(0.5 - i * 0.1).toFixed(2)})`)
      for (const [vx, col] of [[512, '#b82a36'], [522, '#2e3e7a'], [532, '#e8b02a']] as const) {
        rect(c, vx, base - 5, 8, 5, '#6a5a4c')
        rect(c, vx, base - 5, 8, 1, '#9a8a78')
        rect(c, vx + 1, base - 5, 6, 1, col)
      }
      const SKEIN = ['#b82a36', '#2e3e7a', '#e8b02a', '#4a7a3a', '#d86a6a', '#7a4a2a', '#c85a2a']
      for (const [px, w] of [[546, 40], [592, 40]] as const) {
        rect(c, px, base - 30, 2, 30, '#6a4a30')
        rect(c, px + w, base - 30, 2, 30, '#6a4a30')
        rect(c, px - 1, base - 30, w + 4, 2, '#8a6440')
        rect(c, px - 1, base - 30, w + 4, 1, '#b08458')
        for (let k = 0; k < 7; k++) {
          const sx = px + 4 + k * 5
          const col = SKEIN[(k + px) % SKEIN.length]
          const len = 11 + ((k * 3) % 4)
          rect(c, sx, base - 28, 3, len, col)
          rect(c, sx, base - 28, 1, len, 'rgba(255,240,220,0.35)')
          rect(c, sx + 2, base - 28, 1, len, 'rgba(40,20,20,0.25)')
          rect(c, sx + 1, base - 28 + len, 1, 2, col)
        }
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#c4ac74')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7203)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#a8904e')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#a88a46' : '#c8a858')
        if (r() > 0.9) rect(c, x, base - h - 1, 1, 1, r() > 0.4 ? '#d83a2a' : '#f6ecd8')
      }
      // çite serilmiş halılar: madalyonlu Uşak (kırmızı zemin, çivit göbek, köşe çeyrekleri) ve yıldızlı Uşak
      const fence = (x0: number, x1: number) => {
        for (let x = x0; x <= x1; x += 14) {
          rect(c, x, base - 16, 2, 16, '#6a4a30')
          rect(c, x, base - 16, 1, 16, '#9a7450')
        }
        rect(c, x0, base - 15, x1 - x0 + 2, 2, '#7a5636')
        rect(c, x0, base - 15, x1 - x0 + 2, 1, '#a8805a')
      }
      const rug = (x: number, w: number, star: boolean) => {
        const y = base - 15
        const h = 13
        rect(c, x, y, w, h, '#a8262e')
        rect(c, x, y, w, 1, '#f2e2c0')
        rect(c, x, y + h - 1, w, 1, '#f2e2c0')
        rect(c, x, y, 1, h, '#f2e2c0')
        rect(c, x + w - 1, y, 1, h, '#f2e2c0')
        rect(c, x + 1, y + 1, w - 2, 1, '#24305e')
        rect(c, x + 1, y + h - 2, w - 2, 1, '#24305e')
        const mx = x + (w >> 1)
        const my = y + (h >> 1)
        if (star) {
          for (const sx of [x + 5, mx, x + w - 6]) {
            rect(c, sx - 1, my - 3, 3, 7, '#24305e')
            rect(c, sx - 3, my - 1, 7, 3, '#24305e')
            rect(c, sx, my, 1, 1, '#e8b83a')
          }
        } else {
          for (let i = -4; i <= 4; i++) rect(c, mx - (6 - Math.abs(i)), my + i, (6 - Math.abs(i)) * 2 + 1, 1, '#24305e')
          rect(c, mx - 2, my - 1, 5, 3, '#e8b83a')
          rect(c, mx, my, 1, 1, '#a8262e')
          for (const [qx, qy] of [[x + 1, y + 2], [x + w - 4, y + 2], [x + 1, y + h - 5], [x + w - 4, y + h - 5]] as const) rect(c, qx, qy, 3, 3, '#24305e')
        }
        for (let k = 0; k < w; k += 2) rect(c, x + k, y + h, 1, 2, '#efe0c4')
        rect(c, x + 1, y + 2, 1, h - 4, 'rgba(255,230,200,0.25)')
      }
      fence(80, 164)
      rug(84, 34, false)
      rug(124, 30, true)
      fence(400, 456)
      rug(406, 36, false)
      // meşeler: kısa kalın gövde, geniş yuvarlak taç
      for (const x of [30, 250, 330, 560]) {
        const w = 9 + Math.floor(r() * 3)
        rect(c, x - 1, base - w, 3, w, '#6a5440')
        rect(c, x - 1, base - w, 1, w, '#9a8064')
        disc(c, x - 5, base - w - 3, 6, '#4a5e32')
        disc(c, x + 5, base - w - 2, 6, '#3e5230')
        disc(c, x, base - w - 6, 8, '#5a7038')
        disc(c, x - 2, base - w - 8, 4, '#7e9048')
        rect(c, x - 4, base - w - 10, 2, 1, '#a8b464')
      }
      for (const [x, w] of [[200, 10], [500, 8], [612, 12]] as const) {
        disc(c, x, base, w >> 1, '#b8907c', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#f0caa8', true)
      }
    }),
  }
}

/** Niğde: uzakta Aladağlar'ın karlı kalker dişleri ve Demirkazık doruğu; ortada tüf tepede Niğde Kalesi'nin kulesi ve surları,
 *  Alaaddin Camii'nin üç kubbesi ve minaresi, yamaçta düz damlı evler, Gümüşler Manastırı'nın kayaya oyulmuş cephesi,
 *  Kayaaltı'nın tahta kapılı elma depoları, elma bahçeleri; önde elma ağaçları, elma kasaları ve kuru taş duvar */
function nigdeLayers(s: CityStyle, B: number): Layers {
  // elma ağacı: kısa gövde, yuvarlak taç, kırmızı elmalar
  const apple = (c: Ctx, x: number, base: number, w: number) => {
    rect(c, x - 1, base - w, 2, w, '#6a5040')
    rect(c, x - 1, base - w, 1, w, '#94785c')
    disc(c, x - Math.round(w * 0.4), base - w - 2, Math.round(w * 0.6), '#3e5e30')
    disc(c, x + Math.round(w * 0.4), base - w - 1, Math.round(w * 0.6), '#36542c')
    disc(c, x, base - w - 4, Math.round(w * 0.75), '#4c7036')
    disc(c, x - 2, base - w - 6, Math.max(1, Math.round(w * 0.4)), '#6e9244')
    for (let k = 0; k < Math.max(3, w - 2); k++) {
      const ax = x - w + 2 + ((k * 7) % (w * 2 - 2))
      const ay = base - w - 6 + ((k * 5) % Math.max(2, w))
      rect(c, ax, ay, 1, 1, k % 3 ? '#d0382e' : '#f06a4a')
    }
  }
  return {
    far: layer((c) => {
      // Aladağlar: keskin kalker dişleri, bol kar; Demirkazık tek ve belirgin
      const body = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const d = Math.min(Math.abs(x - 210), Math.abs(x - 210 - LAYER_W), Math.abs(x - 210 + LAYER_W))
        return B - 158 - 14 * Math.sin(t * 2 + 0.3) - 30 * (0.5 + 0.5 * Math.sin(t * 3 + 1.4)) * Math.pow(1 - Math.abs(Math.sin(t * 6 + 0.9)), 1.8) - 34 * Math.pow(Math.max(0, 1 - d / 46), 1.4)
      }
      const peak = (x: number) => body(x) - 6 * Math.pow(1 - Math.abs(Math.sin(((x / LAYER_W) * Math.PI * 2) * 19 + 0.7)), 3) - Math.sin(x * 0.4)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(peak(x))
        const lit = body(x + 4) - body(x - 4) < 0
        rect(c, x, y, 1, B - y, lit ? '#a29cbc' : '#7a789e')
        // kalker tabakaları: kayada eğik, açık çizgiler
        for (let yy = y + 4; yy < B - 120; yy += 6) if ((x * 2 + yy) % 11 < 1) rect(c, x, yy, 1, 1, lit ? '#c4bcd4' : '#8e8cb0')
        const snow = Math.min(B - 132, y + 12 + Math.round(10 * (0.5 + 0.5 * Math.sin(x * 0.023 + 1)) + 7 * Math.abs(Math.sin(x * 0.071 + 0.4)) + 3 * Math.sin(x * 0.19) + ((x * 13) % 7) * 0.5))
        rect(c, x, y, 1, snow - y, lit ? '#fff2e8' : '#b6c2e4')
        if (lit) rect(c, x, y, 1, 2, '#fffaf4')
        if ((x * 7) % 19 < 2) rect(c, x, snow, 1, 6 + ((x * 3) % 10), lit ? '#f2e6e6' : '#a6b2da')
        if ((x * 11) % 31 < 2) rect(c, x, y + 6 + (x % 5), 1, 6 + (x % 7), lit ? '#9a94b4' : '#6c6c96')
      }
      mist(c, B - 150, B - 112, '248,226,206', 0, 0.45)
      // ova kenarında alçak, kuru tüf sırtları
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 120 - 8 * Math.sin(t * 3 + 1.1) - 4 * Math.sin(t * 8 + 0.2)
      }, B, '#c8b098', '#9e8e9a', '#fbe4c0', 0, LAYER_W, 6, '#b29e9a', 12)
      for (let i = 0; i < 10; i++) rect(c, (i * 101 + 24) % LAYER_W, B - 240 + ((i * 37) % 70), 30 + (i % 3) * 22, 2, 'rgba(255,232,214,0.28)')
    }),
    mid: layer((c) => {
      const r = rng(7301)
      const base = B - 58
      // kale tepesi: tüf yamaç, dikişsiz döner
      const hill = (x: number) => {
        const d = Math.min(Math.abs(x - 150), Math.abs(x - 150 - LAYER_W), Math.abs(x - 150 + LAYER_W))
        return base + 6 - 48 * Math.pow(Math.cos(Math.min(1, d / 130) * Math.PI * 0.5), 1.1) - 13 * ease01((44 - d) / 14) - 1.5 * Math.sin(x * 0.11) - 2 * Math.sin(x * 0.037)
      }
      ridgeFill(c, hill, base + 12, '#ccae88', '#9a8078', '#f6e2bc', 0, LAYER_W, 5, '#ae927c', 16)
      for (let y = base - 56; y < base; y += 7)
        for (let x = 0; x < LAYER_W; x++) if (y > hill(x) + 3 && (x * 13 + y * 7) % 37 > 8) rect(c, x, y + Math.round(Math.sin(x * 0.04 + y) * 1.5), 1, 1, 'rgba(244,222,194,0.45)')
      // yamaçta basamak basamak düz damlı evler; birkaç pencerede sıcak ışık
      const hut = (x: number, y: number, w: number) => {
        rect(c, x, y, w, 7, '#d4bc9a')
        rect(c, x, y, 2, 7, '#eedab8')
        rect(c, x + w - 2, y, 2, 7, '#a08a72')
        rect(c, x - 1, y - 1, w + 2, 1, '#f4e4c4')
        rect(c, x - 1, y, w + 2, 1, '#7a6656')
        rect(c, x + 2, y + 3, 2, 2, '#3e3438')
        if (w > 9) rect(c, x + w - 5, y + 3, 2, 2, (x * 7) % 3 ? '#3e3438' : '#f2c66a')
      }
      for (const [x, dy, w] of [[64, 22, 10], [80, 30, 9], [92, 18, 12], [196, 26, 10], [210, 34, 9], [224, 22, 11], [236, 40, 9], [100, 38, 8], [180, 40, 10]] as const) hut(x, Math.round(hill(x + (w >> 1))) + dy, w)
      // Niğde Kalesi: tepede burçlu sur, yuvarlak kuleler, uzun kare kule
      const top = Math.round(hill(150))
      rect(c, 116, top + 2, 70, 10, '#bea482')
      rect(c, 116, top + 2, 70, 1, '#e8d2ac')
      for (let x = 116; x < 186; x += 4) rect(c, x, top, 2, 2, '#bea482')
      for (const tx of [114, 182]) {
        rect(c, tx, top - 4, 8, 16, '#c8ae8a')
        rect(c, tx, top - 4, 2, 16, '#e6d0aa')
        rect(c, tx + 6, top - 4, 2, 16, '#937c64')
        for (let k = 0; k < 8; k += 3) rect(c, tx + k, top - 6, 2, 2, '#c8ae8a')
      }
      const kx = 142
      rect(c, kx, top - 30, 16, 32, '#ccb28e')
      rect(c, kx, top - 30, 3, 32, '#ecd6b0')
      rect(c, kx + 13, top - 30, 3, 32, '#94806a')
      for (let k = 0; k < 16; k += 4) rect(c, kx + k, top - 33, 3, 3, '#ccb28e')
      rect(c, kx, top - 30, 16, 1, '#f6e4c2')
      for (const [wx, wy] of [[6, -24], [6, -14], [10, -19]] as const) rect(c, kx + wx, top + wy, 1, 3, '#4a3a36')
      rect(c, kx + 4, top - 8, 1, 1, '#f6c46a')
      // Alaaddin Camii: doğu yamacında sette; üç kubbe, sivri kemerli taçkapı, minare
      const cx = 258
      const cy = Math.round(hill(cx + 20)) + 8
      rect(c, cx - 4, cy, 48, base + 12 - cy, '#a48a72')
      rect(c, cx - 4, cy, 48, 1, '#dcc4a0')
      rect(c, cx, cy - 12, 40, 12, '#d0b896')
      rect(c, cx, cy - 12, 2, 12, '#ecd8b6')
      rect(c, cx + 38, cy - 12, 2, 12, '#9a846c')
      for (const dx of [8, 20, 32]) {
        disc(c, cx + dx, cy - 12, 5, '#b8a088', true)
        disc(c, cx + dx - 1, cy - 13, 3, '#dcc6a6', true)
        rect(c, cx + dx, cy - 19, 1, 2, '#c8a85a')
      }
      rect(c, cx + 2, cy - 16, 8, 16, '#dcc4a2')
      rect(c, cx + 2, cy - 16, 1, 16, '#f4e2c2')
      rect(c, cx + 4, cy - 10, 4, 10, '#7a5e4c')
      disc(c, cx + 6, cy - 10, 2, '#7a5e4c', true)
      rect(c, cx + 42, cy - 34, 4, 34, '#d4bc9a')
      rect(c, cx + 42, cy - 34, 1, 34, '#f0dcb8')
      rect(c, cx + 41, cy - 24, 6, 2, '#e2cca8')
      for (let i = 0; i < 6; i++) rect(c, cx + 42 + Math.floor(i / 3), cy - 35 - i, Math.max(1, 4 - Math.floor(i / 3) * 2), 1, '#8a8090')
      // elma bahçeleri: ova kenarında sıra sıra yuvarlak ağaçlar, kırmızı benekler
      for (const [x0, x1] of [[310, 384], [540, 636]] as const)
        for (let row = 0; row < 2; row++)
          for (let x = x0 + row * 3; x < x1; x += 6 + Math.floor(r() * 3)) {
            const y = base - 4 + row * 5
            disc(c, x, y, 3, row ? '#4a6c34' : '#5a7a3c')
            rect(c, x - 1, y - 2, 2, 1, '#86a454')
            if ((x + row) % 3 === 0) rect(c, x + 1, y, 1, 1, '#e0402e')
          }
      // Gümüşler Manastırı: tüf yar, kayaya oyulmuş cephe ve pencereler; dibinde Kayaaltı'nın tahta kapılı elma depoları
      const cl = (x: number) => base - 46 - 6 * Math.sin(Math.PI * (x - 392) / 136) + 2 * Math.sin(x * 0.13) + 3 * Math.abs(Math.sin(x * 0.05)) + 34 * (1 - ease01(Math.min(x - 392, 528 - x) / 22))
      for (let x = 392; x < 528; x++) {
        const y = Math.round(cl(x))
        rect(c, x, y, 1, base + 12 - y, (Math.floor((y + x * 0.04) / 6) % 2) ? '#e2c6a2' : '#d8b896')
        if (Math.cos(x * 0.27) > 0.5) rect(c, x, y + 2, 1, base + 10 - y, 'rgba(255,240,220,0.18)')
        else if (Math.cos(x * 0.27) < -0.4) rect(c, x, y + 2, 1, base + 10 - y, 'rgba(110,70,70,0.18)')
        rect(c, x, y, 1, 1, '#f8e6c8')
        if ((x * 5) % 13 < 3) rect(c, x, y - 1, 1, 1, '#a8a060')
      }
      for (const [px, ph] of [[412, 14], [418, 9], [506, 16], [514, 10]] as const) {
        const py = Math.round(cl(px)) + 2
        for (let i = 0; i < ph; i++) {
          const w = 2 + Math.round((i / ph) * 4)
          rect(c, px - w, py - ph + i, w * 2, 1, i % 4 ? '#e4caa6' : '#d8b896')
          rect(c, px - w, py - ph + i, 1, 1, '#f8e8cc')
          rect(c, px + w - 1, py - ph + i, 1, 1, '#b8987c')
        }
        rect(c, px - 3, py - ph - 2, 6, 2, '#8a7462')
        rect(c, px - 3, py - ph - 2, 6, 1, '#b8a088')
      }
      const gx = 430
      const gy = base - 40
      rect(c, gx, gy, 40, 26, '#c4a482')
      rect(c, gx, gy, 40, 1, 'rgba(90,60,50,0.4)')
      rect(c, gx, gy, 1, 26, 'rgba(90,60,50,0.35)')
      for (const dx of [5, 17, 29]) {
        rect(c, gx + dx, gy + 6, 6, 9, '#4a3434')
        disc(c, gx + dx + 3, gy + 6, 3, '#4a3434', true)
        rect(c, gx + dx + 5, gy + 6, 1, 9, 'rgba(255,230,200,0.3)')
      }
      for (let k = 0; k < 9; k++) rect(c, gx + 2 + k * 4, gy + 2, 2, 2, '#6a5048')
      rect(c, gx + 16, gy + 18, 8, 8, '#3a2a2a')
      disc(c, gx + 20, gy + 18, 4, '#3a2a2a', true)
      for (const dx of [406, 482, 500]) {
        rect(c, dx, base - 9, 8, 9, '#7a4a2a')
        disc(c, dx + 4, base - 9, 4, '#7a4a2a', true)
        rect(c, dx, base - 9, 1, 9, '#a46a40')
        rect(c, dx + 3, base - 12, 2, 1, '#e4c8a0')
        for (let y = base - 7; y < base; y += 3) rect(c, dx + 1, y, 7, 1, '#5e3820')
        rect(c, dx + 6, base - 5, 1, 1, '#d8b060')
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#c8b088')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7302)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#8a8a52')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 4 ? '#6a6a3e' : '#8a844c')
        if (r() > 0.92) rect(c, x, base - h - 1, 1, 1, '#e8a03a')
      }
      // kuru taş duvar: üst üste yassı taşlar, üstü ışıkta
      for (const [x0, w] of [[120, 70], [420, 60]] as const)
        for (let row = 0; row < 3; row++)
          for (let x = x0 + (row % 2) * 3; x < x0 + w; x += 6 + ((x * 7) % 3)) {
            rect(c, x, base - 3 - row * 3, 5, 3, row % 2 ? '#a8987e' : '#bcaa8e')
            rect(c, x, base - 3 - row * 3, 5, 1, '#e4d4b4')
            rect(c, x + 4, base - 3 - row * 3, 1, 3, '#7a6a58')
          }
      for (const x of [40, 240, 330, 560, 616]) apple(c, x, base, 8 + Math.floor(r() * 3))
      // elma kasaları: tahta çıtalı, ağzına dek kırmızı elma
      for (const [x, n] of [[200, 2], [520, 3]] as const)
        for (let k = 0; k < n; k++) {
          const bx = x + (k % 2) * 11 - (k === 2 ? 5 : 0)
          const by = base - 6 - (k === 2 ? 6 : 0)
          rect(c, bx, by, 10, 6, '#b48a5a')
          rect(c, bx, by, 10, 1, '#dcb684')
          rect(c, bx, by + 3, 10, 1, '#8a6440')
          for (let a = 0; a < 4; a++) {
            rect(c, bx + 1 + a * 2, by - 1, 2, 2, a % 2 ? '#c8302a' : '#e04a36')
            rect(c, bx + 1 + a * 2, by - 1, 1, 1, '#ff8a6a')
          }
        }
    }),
  }
}

/** Siirt: uzakta bakır-kızıl, eğik katmanlı dağlar; ortada Botan Vadisi'nin dik yarları ve dipte zümrüt yeşili Botan, solda
 *  Tillo tepesinde İbrahim Hakkı'nın türbesi, minaresi ve kubbeye düşen ışık, sağda sekili fıstık bahçeleri; önde fıstık ağaçları,
 *  pembe fıstık salkımları, Pervari'nin renkli kovanları */
function siirtLayers(s: CityStyle, B: number): Layers {
  // fıstık ağacı: kısa, eğri gövde, yayvan zeytin yeşili taç; salkımlarda pembe-kızıl kabuk
  const pistachio = (c: Ctx, x: number, base: number, w: number, nuts: boolean) => {
    rect(c, x - 1, base - w + 2, 2, w - 2, '#6a5040')
    rect(c, x - 1, base - w + 2, 1, w - 2, '#9a7a5a')
    rect(c, x + 1, base - w + 3, 2, 1, '#6a5040')
    disc(c, x - Math.round(w * 0.5), base - w, Math.round(w * 0.55), '#5a6a34')
    disc(c, x + Math.round(w * 0.5), base - w + 1, Math.round(w * 0.55), '#4c5c2e')
    disc(c, x, base - w - 2, Math.round(w * 0.7), '#6a7a3c')
    disc(c, x - 2, base - w - 4, Math.max(1, Math.round(w * 0.35)), '#90a052')
    if (nuts) for (let k = 0; k < Math.max(2, w - 4); k++) {
      const ax = x - w + 2 + ((k * 7) % (w * 2 - 3))
      const ay = base - w - 2 + ((k * 3) % Math.max(2, w - 2))
      rect(c, ax, ay, 2, 1, k % 2 ? '#e07a7a' : '#c84a4a')
      rect(c, ax, ay, 1, 1, '#f6b0a0')
    }
  }
  return {
    far: layer((c) => {
      // Botan'ın ardındaki dağlar: bakır-kızıl, eğik katmanlı, keskin değil yayvan
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 166 - 18 * Math.sin(t * 2 + 2.1) - 10 * Math.sin(t * 4 + 0.5) - 5 * Math.abs(Math.sin(t * 9 + 0.3)) - 1.5 * Math.sin(t * 23)
      }
      ridgeFill(c, back, B, '#d49c7c', '#a2727e', '#ffe2bc', 0, LAYER_W, 7, '#ba8278', 26)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(back(x))
        const lit = back(x + 6) - back(x - 6) < 0
        for (let yy = y + 3; yy < B - 118; yy++) if (((x - yy * 1.7) % 13 + 13) % 13 < 1) rect(c, x, yy, 1, 1, lit ? 'rgba(255,224,196,0.4)' : 'rgba(90,46,66,0.25)')
      }
      mist(c, B - 170, B - 116, '252,214,172', 0, 0.48)
      // altın tepeler: kuru ot rengi, yumuşak
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 122 - 9 * Math.sin(t * 3 + 0.8) - 4 * Math.sin(t * 7 + 2.2)
      }, B, '#dab474', '#ae8c76', '#fde6b4', 0, LAYER_W, 6, '#c69e74', 12)
      for (let i = 0; i < 40; i++) {
        const x = (i * 59 + 17) % LAYER_W
        const y = B - 112 + ((i * 13) % 20)
        rect(c, x, y, 2, 1, 'rgba(110,100,50,0.45)')
      }
      for (let i = 0; i < 9; i++) rect(c, (i * 97 + 60) % LAYER_W, B - 236 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,222,186,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(7401)
      const base = B - 58
      // Botan Vadisi: yüksek yayla, ortada derin yarık; sağda sekili fıstık yamacı (dikişsiz döner)
      const hi = base - 72
      const rim = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const y = hi - 4 * Math.sin(t * 3 + 0.2) - 3 * ease01((Math.sin(t * 5 + 1.1) - 0.2) * 3) - 1.2 * Math.sin(t * 19)
        return y + (base - 4 - y) * ease01((1 - Math.abs(x - 300) / 70) * 1.5)
      }
      strataBluff(c, rim, base + 12, ['#c87a5c', '#ba6a52', '#d48c68', '#b46250', '#dc9a72', '#ac5e4c', '#cc8060'], -0.15)
      // fıstık yamacı: yarın önünde yuvarlak tepe; sekiler, her sekide sıra sıra ağaç
      const front = (x: number) => base + 12 - 50 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 410) / 220)))
      for (let x = 410; x < 630; x++) {
        const y = Math.round(front(x))
        rect(c, x, y, 1, base + 12 - y, '#c89a62')
        for (let yy = y + 2; yy < base + 12; yy += 7) {
          rect(c, x, yy, 1, 1, '#f0cc8a')
          rect(c, x, yy + 1, 1, 2, 'rgba(120,70,40,0.35)')
        }
        rect(c, x, y, 1, 1, '#fde2a8')
      }
      for (let yy = 2; yy < 60; yy += 7)
        for (let x = 418 + ((yy * 3) % 7); x < 624; x += 8 + ((x * 7 + yy) % 5)) {
          const y = Math.round(front(x)) + yy
          if (y > base + 8 || front(x) > base + 4) continue
          disc(c, x, y, 3, '#5e6c34')
          disc(c, x - 1, y - 1, 1, '#94a456')
          if ((x + yy) % 4 === 0) rect(c, x + 1, y, 1, 1, '#e07a7a')
        }
      // yaylanın kenarında kuru ot
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(rim(x))
        if (Math.abs(rim(x + 2) - rim(x - 2)) > 3) continue
        rect(c, x, y - 1, 1, 2, x % 3 ? '#c4a048' : '#e2c068')
      }
      // Botan: yarığın dibinde zümrüt yeşili su, ak köpük
      for (let x = 266; x < 334; x++) {
        if (rim(x) < base - 9) continue
        const y = Math.max(base - 6, Math.round(rim(x)) + 1)
        for (let yy = y; yy < base + 12; yy++) rect(c, x, yy, 1, 1, yy === y ? '#b8f0d8' : (yy - base) % 5 < 2 ? '#2e9478' : '#3aa486')
      }
      for (let i = 0; i < 12; i++) rect(c, 272 + ((i * 29) % 56), base - 2 + (i % 4) * 3, 3 + (i % 3) * 3, 1, i % 3 ? 'rgba(230,255,244,0.6)' : '#ffffff')
      for (const x of [262, 270, 330, 338]) {
        disc(c, x, base - 6, 3, '#3e6a3a')
        disc(c, x - 1, base - 7, 1, '#7aa856')
      }
      // Tillo: yaylada taş evler, İbrahim Hakkı türbesi (kubbe, ışık deliği) ve ince minare; kubbeye vuran ışık
      const tx = 100
      const ty = Math.round(rim(tx))
      for (const [x, dy, w] of [[52, 2, 12], [66, -1, 10], [130, 1, 11], [144, 3, 12], [160, 0, 10]] as const) {
        const y = ty + dy
        rect(c, x, y - 8, w, 8, '#d8b890')
        rect(c, x, y - 8, 2, 8, '#f0d6aa')
        rect(c, x + w - 2, y - 8, 2, 8, '#a88a6a')
        rect(c, x - 1, y - 9, w + 2, 1, '#f6e2bc')
        rect(c, x + 3, y - 5, 2, 3, '#4a3830')
      }
      rect(c, tx - 9, ty - 12, 18, 12, '#e2c8a0')
      rect(c, tx - 9, ty - 12, 2, 12, '#f8e4bc')
      rect(c, tx + 7, ty - 12, 2, 12, '#ae9070')
      disc(c, tx, ty - 12, 8, '#d4b892', true)
      disc(c, tx - 2, ty - 14, 5, '#ecd4ac', true)
      rect(c, tx, ty - 22, 1, 3, '#c8a050')
      rect(c, tx - 2, ty - 8, 4, 8, '#5a4034')
      disc(c, tx, ty - 8, 2, '#5a4034', true)
      rect(c, tx + 3, ty - 16, 1, 1, '#ffe08a')
      for (let k = 0; k < 14; k++) rect(c, tx - 14 + k, ty - 30 + k, 2, 1, `rgba(255,230,160,${(0.12 + k * 0.02).toFixed(2)})`)
      rect(c, tx + 16, ty - 34, 3, 34, '#e6cca4')
      rect(c, tx + 16, ty - 34, 1, 34, '#fae6c0')
      rect(c, tx + 15, ty - 26, 5, 2, '#f0d8b0')
      for (let i = 0; i < 6; i++) rect(c, tx + 16 + Math.floor(i / 3), ty - 35 - i, Math.max(1, 3 - Math.floor(i / 3) * 2), 1, '#8a6e5a')
      // yaylada seyrek meşe çalısı
      for (let x = 8; x < 420; x += 11 + Math.floor(r() * 14)) {
        if (Math.abs(x - 100) < 70) continue
        const y = Math.round(rim(x))
        if (Math.abs(rim(x + 3) - rim(x - 3)) > 2) continue
        disc(c, x, y - 1, 2, '#6a6a34')
        rect(c, x - 1, y - 3, 1, 1, '#a0a050')
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#d09a6a')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7402)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#b08a4a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#a8843e' : '#c8a452')
        if (r() > 0.93) rect(c, x, base - h - 1, 1, 1, '#f2d26a')
      }
      for (const x of [36, 150, 300, 470, 590]) pistachio(c, x, base, 9 + Math.floor(r() * 3), true)
      // Pervari'nin kovanları: renkli tahta kutular
      const HIVE = ['#3a7ac0', '#e8b83a', '#d0503a', '#5aa86a']
      for (let k = 0; k < 4; k++) {
        const x = 380 + k * 9
        rect(c, x, base - 6, 7, 6, HIVE[k])
        rect(c, x, base - 6, 1, 6, 'rgba(255,255,255,0.3)')
        rect(c, x + 6, base - 6, 1, 6, 'rgba(40,30,20,0.3)')
        rect(c, x - 1, base - 7, 9, 1, '#f2e6cc')
        rect(c, x + 3, base - 2, 2, 1, '#2a2018')
      }
      // bakır-kızıl kayalar
      for (const [x, w] of [[220, 12], [540, 10], [630, 8]] as const) {
        disc(c, x, base, w >> 1, '#9a5444', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#d8906a', true)
        rect(c, x - 3, base - (w >> 1), 3, 1, '#f4c49a')
      }
    }),
  }
}

/** Bingöl: uzakta Şerafettin Dağları’nın yeşil-mor karlı sırtları ve aralarında parıldayan küçük göller (bin göl);
 *  ortada Solhan’ın sazlıklı gölü ve üstünde yüzen yeşil adalar, Çır Şelalesi, arı kovanlı yayla evleri; önde kavak, söğüt ve dağ çiçekleri */
function bingolLayers(s: CityStyle, B: number): Layers {
  // küçük dağ gölü: yassı elips, parlak üst kenar ve ışıltı
  const tarn = (c: Ctx, x: number, y: number, w: number) => {
    const h = Math.max(2, Math.round(w / 5))
    for (let i = 0; i < h; i++) {
      const hw = Math.round((w / 2) * Math.sqrt(1 - ((i - h / 2 + 0.5) / (h / 2)) ** 2))
      rect(c, x - hw, y + i, hw * 2, 1, i === 0 ? '#d8ecf8' : i < h / 2 ? '#6a9ccc' : '#4a7cb0')
    }
    rect(c, x - Math.round(w / 6), y + 1, 2, 1, '#ffffff')
  }
  // arı kovanı: renkli tahta kutu, çatı kapağı, uçuş deliği
  const hive = (c: Ctx, x: number, base: number, col: string) => {
    rect(c, x, base - 6, 6, 6, col)
    rect(c, x + 5, base - 6, 1, 6, 'rgba(40,30,20,0.35)')
    rect(c, x - 1, base - 7, 8, 1, '#f0e8d8')
    rect(c, x + 2, base - 2, 2, 1, '#2a2018')
    rect(c, x, base - 4, 6, 1, 'rgba(255,255,255,0.25)')
  }
  return {
    far: layer((c) => {
      // Şerafettin Dağları: arkada mor, önde yeşil sırt; yer yer kar
      hills(c, '#9c94c0', B - 180, 44, 2, 4601)
      snowCaps(c, '#f4f2fa', B - 180, 44, 2, 4601)
      hills(c, '#7a9aa4', B - 140, 30, 3, 4602)
      snowCaps(c, '#e8eef4', B - 140, 30, 3, 4602)
      hills(c, '#6a8e7a', B - 112, 16, 4, 4603)
      rect(c, 0, B - 100, LAYER_W, B, '#6a8e7a')
      // bin göl: yeşil yaylada parıldayan küçük göller
      const r = rng(4604)
      for (let i = 0; i < 16; i++) {
        const x = 20 + ((i * 167 + Math.floor(r() * 30)) % (LAYER_W - 40))
        const y = B - 98 + Math.floor(r() * 10)
        tarn(c, x, y, 8 + Math.floor(r() * 12))
      }
    }),
    mid: layer((c) => {
      const r = rng(4605)
      const base = B - 58
      rect(c, 0, base - 4, LAYER_W, B - base + 4, s.mid)
      // Solhan’ın gölü: koyu mavi su, kıyıda sazlık, üstünde yüzen yeşil adalar
      const lx0 = 20
      const lx1 = 230
      const ly = base - 10
      rect(c, lx0, ly, lx1 - lx0, 14, '#3a72a4')
      rect(c, lx0, ly, lx1 - lx0, 1, '#cfe6f4')
      for (let i = 0; i < 18; i++) rect(c, lx0 + 6 + ((i * 47) % (lx1 - lx0 - 12)), ly + 3 + ((i * 7) % 9), 3 + (i % 3) * 2, 1, 'rgba(220,240,250,0.5)')
      for (const [ix, iw] of [[50, 26], [104, 34], [170, 22]] as const) {
        // yüzen ada: yassı çim kümesi, altında suya yansıyan koyu kenar, üstünde saz demeti
        rect(c, ix - 1, ly + 4, iw + 2, 2, '#2a4a3a')
        for (let k = 0; k < 4; k++) rect(c, ix + k, ly + 3 - k, iw - k * 2, 1, k % 2 ? '#6a9a4a' : '#5a8a3e')
        rect(c, ix + 2, ly, iw - 4, 1, '#8ab85a')
        for (let x = ix + 3; x < ix + iw - 3; x += 2) {
          const h = 3 + Math.floor(r() * 5)
          rect(c, x, ly - h, 1, h, x % 4 ? '#7a9a4a' : '#9ab060')
          if (r() > 0.75) rect(c, x, ly - h - 2, 1, 2, '#7a4e2a')
        }
      }
      for (let x = lx0; x < lx1; x += 2) {
        if (x > lx0 + 14 && x < lx1 - 14) continue
        const h = 6 + Math.floor(r() * 8)
        rect(c, x, ly + 4 - h, 1, h, x % 4 ? '#6e8a4a' : '#8aa25a')
      }
      // Çır Şelalesi: kayalık yarın kenarından dökülen beyaz su, dipte köpük ve küçük göl
      const wx = 300
      for (let x = -34; x <= 34; x++) {
        const ax = Math.abs(x)
        const h = Math.max(0, Math.round(70 - ax * 0.5 - (ax > 22 ? (ax - 22) * 2.4 : 0) + (((x * 31) % 7) - 3)))
        rect(c, wx + x, base - h, 1, h, x > 10 ? '#6a5e56' : '#8a7c70')
        if (h > 3 && x < 10) rect(c, wx + x, base - h, 1, 2, '#5e8a4a')
        for (let ly2 = 12; ly2 < h - 4; ly2 += 11) if ((x + ly2) % 8 < 5) rect(c, wx + x, base - ly2, 1, 1, '#4e443e')
      }
      for (let y = base - 60; y < base - 4; y++) {
        const sway = Math.round(Math.sin(y * 0.3) * 0.6)
        rect(c, wx - 6 + sway, y, 12, 1, '#e8f4fa')
        rect(c, wx - 3 + ((y * 5) % 7) - 3, y, 1, 2, '#ffffff')
        rect(c, wx + 4 + sway, y, 2, 1, '#b8d8ea')
      }
      rect(c, wx - 8, base - 61, 16, 2, '#cfe6f2')
      rect(c, wx - 22, base - 4, 44, 6, '#4a82b0')
      for (let i = 0; i < 8; i++) disc(c, wx - 10 + i * 3, base - 4 - (i % 3), 2 + (i % 2), '#f4faff')
      // yayla evleri: alçak taş duvar, düz toprak dam; önlerinde renkli arı kovanları
      const HIVE = ['#4a8ac8', '#e8c24a', '#d85a3a', '#5aa86a', '#f0f0e8']
      for (let x = 360; x < LAYER_W - 20; x += 46 + Math.floor(r() * 14)) {
        const w = 22 + Math.floor(r() * 6)
        const h = 14 + Math.floor(r() * 6)
        rect(c, x, base - h, w, h, r() > 0.5 ? '#bca88a' : '#a8947a')
        rect(c, x + w - 2, base - h, 2, h, 'rgba(60,40,30,0.3)')
        rect(c, x - 2, base - h - 3, w + 4, 3, '#6a5a3e')
        rect(c, x - 2, base - h - 4, w + 4, 1, '#7a9a4a')
        rect(c, x + 4, base - 9, 4, 9, '#4a3424')
        rect(c, x + w - 9, base - h + 4, 4, 4, '#2e3a4a')
        if (r() > 0.4) {
          rect(c, x + 3, base - h - 10, 3, 6, '#6a5a4a')
          disc(c, x + 5, base - h - 13, 2, 'rgba(240,240,244,0.4)')
        }
        for (let k = 0; k < 3; k++) hive(c, x + w + 4 + k * 8, base + 2, HIVE[Math.floor(r() * HIVE.length)])
        // kovan başında arılar
        for (let k = 0; k < 4; k++) rect(c, x + w + 6 + ((k * 7) % 20), base - 10 - ((k * 5) % 6), 1, 1, k % 2 ? '#2a2018' : '#f2c040')
      }
      rect(c, 0, base + 18, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      const r = rng(4606)
      // dağ çiçekleri: mor, sarı, beyaz ve kırmızı benekler, çimen tutamları
      const FLOW = ['#a86ad8', '#f2c84a', '#f4f2ee', '#e0524a', '#7a8ae8']
      for (let x = 0; x < LAYER_W; x += 3) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 6 ? '#4e7a44' : '#5e8a4e')
        if (r() > 0.55) rect(c, x + Math.floor(r() * 2), base - h - 1 - Math.floor(r() * 3), 2, 2, FLOW[Math.floor(r() * FLOW.length)])
      }
      // kavaklar: ince uzun, rüzgârda hafif eğik
      for (const x of [60, 84, 300, 324, 520]) {
        for (let y = 0; y < 54; y++) {
          const w = Math.round(Math.sin((y / 54) * Math.PI) * 4)
          const lean = Math.round((y * y) / 1400)
          rect(c, x - w + lean, base - y, w * 2 + 1, 1, y % 6 === 0 ? '#6a8e44' : y % 3 ? '#4e7034' : '#5a7e3c')
        }
        rect(c, x, base - 4, 1, 4, '#5a4632')
      }
      // söğütler: su kıyısında sarkık dallar
      for (const x of [170, 420, 590]) {
        rect(c, x + 6, base - 14, 3, 14, '#5a4a36')
        disc(c, x + 7, base - 22, 9, '#6a8e4a')
        disc(c, x + 4, base - 25, 5, '#86a65a')
        for (let i = -9; i <= 9; i += 2) {
          const len = 9 + Math.floor(r() * 7) - Math.abs(i) / 2
          rect(c, x + 7 + i, base - 22 + Math.floor(Math.sqrt(Math.max(0, 81 - i * i)) * 0.6), 1, len, i % 4 ? '#7a9a52' : '#9ab866')
        }
      }
    }),
  }
}

/** Karabük: Küre Dağları’nın ormanı, kiremit çatılı ahşap Safranbolu konakları, öndeki haddehanenin bacaları ve dumanı */
function karabukLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      // Küre Dağları: mavi-mor sırtlar, ardında daha sisli sıra
      hills(c, '#8c96b4', B - 150, 36, 2, 4401)
      hills(c, s.far, B - 118, 28, 3, 4402)
      // çam ormanı: sırt boyunca koyu üçgenler
      const r = rng(4403)
      for (let x = 0; x < LAYER_W; x += 5 + Math.floor(r() * 4)) {
        const y = B - 88 - Math.floor(r() * 8)
        for (let i = 0; i < 9; i++) rect(c, x - Math.floor(i / 2), y + i, 1 + i, 1, '#3a5646')
      }
    }),
    mid: layer((c) => {
      const r = rng(4404)
      const base = B - 56
      rect(c, 0, base, LAYER_W, B - base, s.mid)
      // Safranbolu: çıkmalı ahşap konaklar; beyaz sıva, koyu kirişli çerçeve, kiremit kırmızısı çatı, üst katta çıkma
      for (let x = 4; x < LAYER_W - 30; x += 34 + Math.floor(r() * 12)) {
        const w = 26 + Math.floor(r() * 8)
        const h = 22 + Math.floor(r() * 10)
        rect(c, x, base - h, w, h, '#ece0c8')
        rect(c, x - 3, base - h * 0.55 - 6, w + 6, h * 0.55 + 6, '#d8c4a0')
        for (let k = 0; k <= w; k += 6) rect(c, x + k, base - h, 1, h, '#5a3e28')
        rect(c, x, base - h * 0.55, w, 1, '#5a3e28')
        for (let wx = x + 2; wx < x + w - 3; wx += 6) {
          rect(c, wx, base - h + 5, 3, 4, '#3a3a4a')
          rect(c, wx, base - h * 0.55 + 4, 3, 4, '#3a3a4a')
        }
        // çatı: iki yana inen kiremit
        for (let i = 0; i < 9; i++) rect(c, x - 4 + i, base - h - 1 - i, w + 8 - i * 2, 1, i % 2 ? '#a8402a' : '#b94c32')
      }
      // safran tarlası: mor çizgili tarla şeridi
      for (let x = 0; x < LAYER_W; x += 7) rect(c, x, base + 14, 3, 5, '#7a4a9a')
      rect(c, 0, base + 20, LAYER_W, B - base, s.mid)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // haddehane: tuğla bina, tırtıllı çatı, uzun bacalar ve duman
      for (const [x, w] of [[40, 70], [330, 90]] as const) {
        rect(c, x, base - 30, w, 30, '#6a4a3e')
        rect(c, x, base - 30, w, 2, '#8a6a5a')
        for (let k = 0; k < w; k += 10) {
          rect(c, x + k, base - 38, 6, 8, '#8a8f98')
          rect(c, x + k + 2, base - 22, 4, 10, '#e8a040')
        }
      }
      for (const x of [120, 420]) {
        rect(c, x, base - 80, 7, 80, '#7a5a4a')
        rect(c, x - 1, base - 82, 9, 3, '#3a3030')
        for (let k = 0; k < 14; k++) rect(c, x - 3 + k * 2, base - 92 - k * 5, 6 + k, 3, `rgba(190,190,200,${0.55 - k * 0.035})`)
      }
      // vagonlar ve ray
      rect(c, 0, base - 3, LAYER_W, 2, '#4a4a52')
      for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 1, 2, 2, '#2a2a2e')
    }),
  }
}

/** Kırklareli: uzakta Yıldız Dağları'nın kayın ormanlı, Karadeniz sisine gömülü mavi sırtları; ortada taş altlı, ak sıvalı cumbalı
 *  Kırklareli evleri, Hızırbey Camii'nin kubbesi ve minaresi, çok kubbeli hamamı ve kemerli arastası, kayın korusu ve Dupnisa
 *  Mağarası'nın kireçtaşı yarında sarkıtlı ağzı, içinden akan dere; önde İğneada longozunun suya basmış dişbudakları, tahta yürüyüş
 *  yolu, sazlık ve eğreltiotu */
function kirklareliLayers(s: CityStyle, B: number): Layers {
  // kayın (uzakta) ya da dişbudak (longozda): düz gümüşi gövde, öbek öbek yuvarlak taç; ışık sol üstten, sisle maviye çalar
  const tree = (c: Ctx, x: number, base: number, h: number, far: boolean, r: () => number) => {
    const top = base - h
    const k = Math.max(3, Math.round(h * 0.32))
    rect(c, x, top + k, 2, h - k, far ? '#7e8e96' : '#8a8a80')
    rect(c, x, top + k, 1, h - k, far ? '#aab8bc' : '#cac8bc')
    rect(c, x + 2, top + k + 3, 2, 1, far ? '#7e8e96' : '#8a8a80')
    const D = far ? ['#4e706e', '#5a7e76', '#7a9c88', '#a6c2a0'] : ['#24462e', '#30583a', '#4c7e46', '#8cb45e']
    for (let i = 0; i < 6; i++) disc(c, x + 1 + Math.round((r() - 0.5) * k * 1.8), top + Math.round(k * (0.4 + r() * 0.9)), Math.max(2, Math.round(k * (0.5 + r() * 0.3))), D[i % 2])
    for (let i = 0; i < 3; i++) disc(c, x - Math.round(r() * k * 0.8), top + Math.round(k * (0.2 + r() * 0.5)), Math.max(1, Math.round(k * 0.35)), D[2])
    disc(c, x - Math.round(k * 0.45), top + Math.round(k * 0.3), Math.max(1, Math.round(k * 0.2)), D[3])
  }
  return {
    far: layer((c) => {
      // Yıldız Dağları: yumuşak, ormanlı, Karadeniz sisinde maviye kaçan sırtlar
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 170 - 18 * Math.sin(t * 2 + 1.1) - 7 * Math.sin(t * 5 + 0.3) - 2.5 * Math.sin(t * 13 + 2)
      }
      ridgeFill(c, back, B, '#a2b4c8', '#8294b0', '#f6e2cc', 0, LAYER_W, 7, '#8c9eb8', 22)
      for (let x = 0; x < LAYER_W; x++) if ((x * 7) % 5 < 2) rect(c, x, Math.round(back(x)) - 1, 1, 1, back(x + 7) - back(x - 7) < 0 ? '#b4c4d6' : '#8a9ab6')
      mist(c, B - 176, B - 122, '244,232,218', 0, 0.5)
      // ön sırt: kayın ormanı, tepe çizgisinde yuvarlak taç uçları
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 132 - 10 * Math.sin(t * 3 + 0.4) - 5 * Math.sin(t * 7 + 1.9) - 2 * Math.sin(t * 17)
      }
      ridgeFill(c, front, B, '#7e9e88', '#5c7c80', '#e8dab4', 0, LAYER_W, 6, '#6a8a84', 14)
      for (let x = 0; x < LAYER_W; x += 3) {
        const y = Math.round(front(x))
        const lit = front(x + 6) - front(x - 6) < 0
        disc(c, x, y + 1, 2, lit ? '#8aa890' : '#62828a')
        if ((x * 5) % 7 < 2) rect(c, x - 1, y - 1, 1, 1, lit ? '#b4ccac' : '#7a96a0')
      }
      // vadide sis denizi: yassı, kat kat yarı saydam şeritler; arasından köy damları
      for (const x0 of [96, 410]) {
        for (let k = 0; k < 5; k++) {
          const hx = x0 + k * 7 + ((k * 5) % 3)
          rect(c, hx, B - 113, 5, 3, '#ece2d2')
          rect(c, hx + 4, B - 113, 1, 3, '#bcb4aa')
          rect(c, hx - 1, B - 114, 7, 1, '#b4583a')
        }
        rect(c, x0 + 40, B - 124, 1, 11, '#f2ece2')
      }
      mist(c, B - 126, B - 100, '248,240,228', 0.1, 0.62)
      for (const [x, y, w] of [[20, 0, 150], [240, -6, 110], [380, 2, 170], [560, -4, 120]] as const)
        for (let k = 0; k < 4; k++) rect(c, x + k * 8, B - 112 + y - k * 2, w - k * 16, 2, `rgba(255,250,242,${(0.4 - k * 0.08).toFixed(2)})`)
      rect(c, 0, B - 100, LAYER_W, 100, '#a8bcb4')
      for (let i = 0; i < 8; i++) rect(c, (i * 97 + 30) % LAYER_W, B - 236 + ((i * 31) % 60), 30 + (i % 3) * 20, 2, 'rgba(255,240,222,0.26)')
    }),
    mid: layer((c) => {
      const r = rng(7501)
      const base = B - 58
      // ardındaki ormanlı tepeler
      const hill = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 34 - 10 * Math.sin(t * 3 + 2.2) - 6 * Math.sin(t * 8 + 0.4) - 2 * Math.sin(t * 19)
      }
      ridgeFill(c, hill, base + 12, '#5e8c5a', '#3e664a', '#c6d894', 0, LAYER_W, 6, '#4a7250', 10)
      for (let x = 0; x < LAYER_W; x += 3 + Math.floor(r() * 4)) {
        const y = Math.round(hill(x))
        const lit = hill(x + 6) - hill(x - 6) < 0
        disc(c, x, y + 2, 3, lit ? '#588a54' : '#3c644a')
        disc(c, x - 1, y + 1, 1, lit ? '#88b66a' : '#567a58')
      }
      paneHaze(c, 0, LAYER_W, base - 56, base - 14, '238,240,230', 0, 0.3)
      // Kırklareli evleri: taş alt kat, ak sıvalı ahşap çatkılı çıkmalı üst kat, kiremit dam
      const ev = (x: number, w: number, tall: boolean) => {
        const y = base + 2
        rect(c, x, y - 9, w, 9, '#a49a86')
        rect(c, x, y - 9, 1, 9, '#c8bea8')
        rect(c, x + w - 1, y - 9, 1, 9, '#7e7462')
        for (let yy = y - 7; yy < y; yy += 3) rect(c, x + ((yy * 3) % 4), yy, w - 2, 1, 'rgba(80,70,56,0.3)')
        rect(c, x + 2, y - 6, 3, 6, '#4e3a2a')
        const fh = tall ? 11 : 9
        const fx = x - 2
        const fw = w + 4
        rect(c, fx, y - 9 - fh, fw, fh, '#f0e8da')
        rect(c, fx, y - 9 - fh, 1, fh, '#fffaf0')
        rect(c, fx + fw - 2, y - 9 - fh, 2, fh, '#c4baa8')
        for (let k = 0; k < fw; k += 5) rect(c, fx + k, y - 9 - fh, 1, fh, '#7e5a3c')
        for (let k = 2; k < fw - 3; k += 5) {
          rect(c, fx + k + 1, y - 7 - fh, 2, 4, '#3c3c48')
          if (((x + k) * 7) % 5 === 0) rect(c, fx + k + 1, y - 6 - fh, 1, 2, '#f6c46a')
        }
        rect(c, fx, y - 10, fw, 1, '#5e3e28')
        rect(c, fx, y - 9, fw, 1, 'rgba(40,30,20,0.35)')
        const top = y - 9 - fh
        for (let i = 0; i < 5; i++) rect(c, fx - 2 + i * 2, top - 1 - i, fw + 4 - i * 4, 1, i === 0 ? '#8a3a26' : i % 2 ? '#c25e3c' : '#aa4c30')
        rect(c, fx + 2, top - 1, fw, 1, 'rgba(40,24,20,0.35)')
      }
      for (const [x, w, t] of [[6, 14, true], [26, 12, false], [44, 16, true], [196, 14, false], [214, 12, true]] as const) ev(x, w, t)
      // Hızırbey Camii: kesme taş gövde, tek kubbe, ince minare
      const cx = 92
      const gy = base + 2
      rect(c, cx - 14, gy - 22, 28, 22, '#d8ccb2')
      rect(c, cx - 14, gy - 22, 3, 22, '#f2e8d0')
      rect(c, cx + 11, gy - 22, 3, 22, '#a89a82')
      for (let yy = gy - 19; yy < gy; yy += 4) rect(c, cx - 14, yy, 28, 1, 'rgba(120,100,80,0.22)')
      for (const dx of [-9, -2, 5]) {
        rect(c, cx + dx, gy - 16, 4, 7, '#4a3e3a')
        disc(c, cx + dx + 2, gy - 16, 2, '#4a3e3a', true)
        if (dx === -2) rect(c, cx + dx + 1, gy - 14, 1, 3, '#f2c26a')
      }
      rect(c, cx - 4, gy - 7, 8, 7, '#5a4436')
      disc(c, cx, gy - 7, 4, '#5a4436', true)
      rect(c, cx - 15, gy - 23, 30, 2, '#ece0c8')
      disc(c, cx, gy - 23, 12, '#8e98a2', true)
      disc(c, cx - 3, gy - 26, 7, '#b4bec6', true)
      disc(c, cx - 5, gy - 29, 3, '#d8e0e4', true)
      rect(c, cx, gy - 39, 1, 4, '#d0a040')
      minaret(c, cx + 18, gy, 52, '#e2d6bc', 4)
      rect(c, cx + 18, gy - 52, 1, 52, '#f6ecd6')
      rect(c, cx + 21, gy - 52, 1, 52, '#aa9c84')
      // hamam: alçak taş gövde, sırt sırta küçük kubbeler, kubbelerde fil gözü ışıklıkları; önünde kemerli arasta
      const hx = 130
      rect(c, hx, gy - 14, 50, 14, '#c8b898')
      rect(c, hx, gy - 14, 2, 14, '#e6d8b8')
      rect(c, hx + 48, gy - 14, 2, 14, '#9a8a6e')
      for (const [dx, rr] of [[8, 6], [20, 8], [33, 6], [44, 5]] as const) {
        disc(c, hx + dx, gy - 14, rr, '#a4a8a4', true)
        disc(c, hx + dx - 2, gy - 16, Math.max(2, rr - 3), '#c8ccc6', true)
        rect(c, hx + dx - 1, gy - 14 - rr + 2, 1, 1, '#f4ecd0')
        rect(c, hx + dx + 2, gy - 15 - (rr >> 1), 1, 1, '#f4ecd0')
      }
      rect(c, hx - 2, gy - 6, 54, 1, '#e8dcc0')
      for (let k = 0; k < 8; k++) {
        rect(c, hx + 1 + k * 6, gy - 5, 4, 5, '#5a4638')
        rect(c, hx + 1 + k * 6, gy - 5, 4, 1, '#8a6e56')
        if (k % 3 === 1) rect(c, hx + 2 + k * 6, gy - 3, 2, 2, '#f0b860')
      }
      // kayın korusu
      for (let x = 238; x < 400; x += 9 + Math.floor(r() * 10)) tree(c, x, base + 4, 26 + Math.floor(r() * 16), false, r)
      // Dupnisa: kireçtaşı yar, dikey erime olukları, ağızda sarkıt ve dikit, içinden akan Kız Mağarası deresi
      const cl = (x: number) => base - 4 - 50 * ease01((x - 404) / 40) * ease01((636 - x) / 46) - 5 * Math.sin(x * 0.09) - 2 * Math.sin(x * 0.31)
      for (let x = 404; x < 636; x++) {
        const y = Math.round(cl(x))
        if (y >= base + 6) continue
        const f = Math.sin(x * 0.27 + 1.7 * Math.sin(x * 0.05))
        rect(c, x, y, 1, base + 12 - y, f > 0.5 ? '#c8bea2' : f < -0.4 ? '#948c7e' : '#b0a68e')
        if (f < -0.7) rect(c, x, y + 4, 1, Math.round((base - y) * 0.7), 'rgba(90,90,100,0.18)')
        const sl = cl(x + 3) - cl(x - 3)
        if (sl < -3) rect(c, x, y, 1, base + 12 - y, 'rgba(255,240,214,0.14)')
        else if (sl > 3) rect(c, x, y, 1, base + 12 - y, 'rgba(70,74,96,0.22)')
        rect(c, x, y, 1, 1, '#f6eedc')
        if ((x * 7) % 9 < 3) rect(c, x, y + 2 + ((x * 5) % 7), 1, 1, '#7a9a5a')
      }
      for (let x = 410; x < 630; x += 5) for (let yy = Math.round(cl(x)) + 10; yy < base; yy += 9) rect(c, x + ((yy * 3) % 4), yy, 3, 1, 'rgba(110,104,92,0.3)')
      const mx = 512
      const my = base + 4
      for (let yy = -26; yy <= 0; yy++) {
        const hw = Math.round(17 * Math.sqrt(Math.max(0, 1 - (yy / 26) * (yy / 26))))
        rect(c, mx - hw, my + yy, hw * 2, 1, yy < -22 ? '#4a4646' : '#2e2a2e')
      }
      rect(c, mx - 17, my - 3, 34, 3, '#3a3438')
      for (let k = -14; k <= 14; k += 3) {
        const len = 3 + ((k * 7 + 40) % 6)
        const yy = my - Math.round(26 * Math.sqrt(Math.max(0, 1 - (k / 17) * (k / 17))))
        for (let j = 0; j < len; j++) rect(c, mx + k, yy + j, j < len - 2 ? 2 : 1, 1, j === 0 ? '#e6dcc4' : '#bfb4a0')
      }
      for (const [dx, h] of [[-11, 5], [-6, 3], [7, 4], [12, 6]] as const) for (let j = 0; j < h; j++) rect(c, mx + dx, my - 3 - j, j < h - 1 ? 2 : 1, 1, '#a89e8a')
      rect(c, mx - 6, my - 8, 12, 3, 'rgba(255,190,120,0.12)')
      // dere: ağızdan çıkıp yarın dibinde göl olur
      for (let x = mx - 9; x < mx + 40; x++) rect(c, x, my - 1 + (x > mx + 9 ? 2 : 0), 1, base + 12 - my, (x + Math.floor(x / 5)) % 4 ? '#4e8a8e' : '#5e9c9c')
      rect(c, mx - 9, my - 1, 18, 1, '#cfe6e2')
      for (let i = 0; i < 8; i++) rect(c, mx - 6 + ((i * 13) % 44), my + 2 + (i % 3) * 3, 4, 1, 'rgba(226,246,240,0.55)')
      // yarın üstünde kayınlar
      for (let x = 440; x < 610; x += 13 + Math.floor(r() * 10)) tree(c, x, Math.round(cl(x)) + 3, 14 + Math.floor(r() * 8), false, r)
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#78a070')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7502)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#5e9246')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 4 ? '#3a663c' : '#4e7c46')
        if (r() > 0.9) rect(c, x, base - h - 1, 1, 1, r() > 0.5 ? '#f4f0e6' : '#e8d860')
      }
      // longoz gölcükleri: koyu, durgun su; gövdelerin yansıması, su mercimeği
      for (const [x0, w] of [[40, 90], [300, 110], [520, 70]] as const) {
        rect(c, x0, base - 1, w, 4, '#2e5a5a')
        rect(c, x0, base - 1, w, 1, '#a8cec6')
        for (let i = 0; i < 6; i++) rect(c, x0 + 4 + ((i * 23) % (w - 8)), base + 1, 3, 1, '#6a9a4a')
        for (let x = x0 + 8; x < x0 + w - 8; x += 18 + Math.floor(r() * 10)) {
          const h = 22 + Math.floor(r() * 9)
          rect(c, x, base + 1, 2, 3, 'rgba(30,50,40,0.5)')
          tree(c, x, base + 1, h, false, r)
        }
      }
      // tahta yürüyüş yolu: kazıklar üstünde, gölcüğün üstünden geçer
      const bx = 316
      rect(c, bx, base - 6, 70, 2, '#8a6440')
      rect(c, bx, base - 6, 70, 1, '#b48a5e')
      for (let k = 0; k < 70; k += 4) rect(c, bx + k, base - 6, 1, 2, '#6a4a30')
      for (let k = 2; k < 70; k += 14) rect(c, bx + k, base - 4, 2, 6, '#5a3e28')
      for (let k = 0; k <= 70; k += 10) rect(c, bx + k, base - 11, 1, 5, '#7a5636')
      rect(c, bx, base - 11, 70, 1, '#9a7450')
      // sazlık ve eğreltiotu
      for (const x0 of [20, 150, 270, 460, 600]) for (let k = 0; k < 8; k++) {
        const x = x0 + k * 2 + (k % 3)
        const h = 8 + ((k * 7) % 8)
        rect(c, x, base - h, 1, h, k % 2 ? '#6a8a4a' : '#86a058')
        if (k % 3 === 0) {
          rect(c, x, base - h - 3, 1, 3, '#7a4e2e')
          rect(c, x, base - h - 3, 1, 1, '#a46a40')
        }
      }
      const fern = (x: number) => {
        for (let k = -3; k <= 3; k++) {
          const len = 7 - Math.abs(k)
          for (let j = 0; j < len; j++) rect(c, x + k * j * 0.6 + k, base - 2 - j + Math.round((j * j) / 10), 1, 1, j < 2 ? '#3e6a3a' : k < 0 ? '#6a9a4e' : '#4e7e42')
        }
      }
      for (const x of [140, 236, 412, 494, 626]) fern(x)
    }),
  }
}

/** Yozgat: uzakta Kerkenes Dağı'nın granit sırtı ve tepesinde kıvrılarak giden Frig kentinin sur hattı, önünde ekin tarlalı altın
 *  bozkır; ortada Yozgat Çamlığı'nın koyu karaçam ormanı, Çapanoğlu Camii'nin kubbesi ve minaresi, taş saat kulesi, Sorgun'un
 *  buğusu tüten termal havuzları ve kaplıca kubbesi; önde kuru ot, ekin başakları, harman tınazları ve granit kayalar */
function yozgatLayers(s: CityStyle, B: number): Layers {
  // karaçam: düz kızıl-kahve gövde, kat kat yassı yeşil öbek; yaşlısı şemsiye taçlı
  const pine = (c: Ctx, x: number, base: number, h: number, far: boolean) => {
    const D = far ? ['#3e5a4a', '#4e6c56', '#6e8a6a'] : ['#20382a', '#2e4c34', '#4e7044']
    rect(c, x, base - h, 2, h, far ? '#6a5a4e' : '#6a4632')
    rect(c, x, base - h, 1, h, far ? '#8a7a6a' : '#a06a44')
    const tiers = Math.max(2, Math.round(h / 7))
    for (let i = 0; i < tiers; i++) {
      const k = i / Math.max(1, tiers - 1)
      const w = Math.round(2 + (h * 0.32) * (0.45 + 0.55 * k))
      const y = base - h + Math.round(i * (h * 0.62) / tiers)
      rect(c, x + 1 - w, y, w * 2, 3, D[0])
      rect(c, x + 1 - w + 1, y - 1, w * 2 - 2, 2, D[1])
      rect(c, x + 1 - w + 1, y - 1, Math.max(1, w - 1), 1, D[2])
    }
  }
  return {
    far: layer((c) => {
      // Kerkenes Dağı: geniş, düz omuzlu granit kütle; tepesinde 7 km'lik sur hattı ve kapı burçları
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const plateau = 26 * ease01((Math.sin(t + 0.6) + 0.15) * 1.8)
        return B - 150 - plateau - 6 * Math.sin(t * 4 + 1.3) - 2 * Math.sin(t * 11 + 0.4)
      }
      ridgeFill(c, back, B, '#b4aab8', '#8e88a6', '#fde4c0', 0, LAYER_W, 7, '#9e96ae', 20)
      // granit tor kayaları: sırtta yuvarlak öbekler
      for (let x = 6; x < LAYER_W; x += 23 + ((x * 7) % 17)) {
        const y = Math.round(back(x))
        disc(c, x, y + 2, 2, '#c4b8c0')
        rect(c, x - 1, y + 1, 1, 1, '#f2e2d0')
      }
      // sur: tepe çizgisinin hemen altında açık taş şerit, aralıklı burç
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(back(x)) + 3
        if (back(x) > B - 160) continue
        rect(c, x, y, 1, 2, '#ddd0c6')
        rect(c, x, y + 2, 1, 1, 'rgba(90,80,110,0.35)')
        if (x % 26 === 0) rect(c, x - 1, y - 2, 3, 3, '#e6dad0')
      }
      mist(c, B - 160, B - 112, '252,222,180', 0, 0.48)
      // altın bozkır tepeleri: ekin tarlası şeritleri yamacı izler
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 120 - 9 * Math.sin(t * 3 + 2.6) - 4 * Math.sin(t * 7 + 0.2)
      }
      ridgeFill(c, front, B, '#d8b46e', '#ae9478', '#fde8b8', 0, LAYER_W, 6, '#c2a272', 12)
      const FIELD = ['rgba(232,196,104,0.55)', 'rgba(150,140,80,0.4)', 'rgba(200,150,90,0.4)']
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(front(x))
        for (let yy = y + 3; yy < B - 92; yy += 4) {
          const band = Math.floor((x + (yy - y) * 3 + 20 * Math.sin(yy * 0.2)) / 38)
          if (((band % 3) + 3) % 3 !== 2) rect(c, x, yy, 1, 2, FIELD[((band % 3) + 3) % 3])
        }
      }
      for (let i = 0; i < 9; i++) rect(c, (i * 97 + 60) % LAYER_W, B - 236 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,226,186,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(7601)
      const base = B - 58
      // Çamlık: soldaki yuvarlak tepe karaçamla örtülü; sırtta kat kat tepe uçları
      const hill = (x: number) => base + 12 - 54 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 30) / 330))) - 3 * Math.sin(x * 0.13)
      ridgeFill(c, hill, base + 12, '#4e6e44', '#30503a', '#b8c884', 0, 300, 6, '#3a5a3e', 8)
      for (let yy = 0; yy < 50; yy += 7)
        for (let x = 4 + ((yy * 5) % 9); x < 296; x += 9 + Math.floor(r() * 6)) {
          const y = Math.round(hill(x)) + yy
          if (y > base + 8 || hill(x) > base + 4) continue
          pine(c, x, y + 2, 14 + Math.floor(r() * 8) - (yy >> 3), yy > 20)
        }
      // sağda bozkır yamacı
      const steppe = (x: number) => base - 6 - 10 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 280) / 360))) - 2 * Math.sin(x * 0.07)
      ridgeFill(c, steppe, base + 12, '#c8aa62', '#a08a5e', '#f6e2a2', 280, LAYER_W, 6, '#b49a5e', 6)
      paneHaze(c, 280, LAYER_W, base - 30, base, '250,226,184', 0, 0.2)
      // Çapanoğlu Camii: kesme taş gövde, kurşun kubbe, cümle kapısı, ince minare
      const cx = 330
      const gy = base + 4
      rect(c, cx - 15, gy - 22, 30, 22, '#e2d2b4')
      rect(c, cx - 15, gy - 22, 3, 22, '#f6e8cc')
      rect(c, cx + 12, gy - 22, 3, 22, '#aa967a')
      for (const dx of [-10, -3, 4, 10]) {
        rect(c, cx + dx, gy - 17, 3, 6, '#4e3e38')
        disc(c, cx + dx + 1, gy - 17, 1, '#4e3e38', true)
      }
      rect(c, cx - 3, gy - 9, 6, 9, '#5a4234')
      disc(c, cx, gy - 9, 3, '#5a4234', true)
      rect(c, cx - 16, gy - 23, 32, 2, '#f2e4c8')
      disc(c, cx, gy - 23, 12, '#8a96a2', true)
      disc(c, cx - 3, gy - 26, 7, '#aeb8c2', true)
      disc(c, cx - 5, gy - 29, 3, '#d6dee2', true)
      rect(c, cx, gy - 40, 1, 5, '#d8a840')
      minaret(c, cx - 22, gy, 54, '#e8d8ba', 4)
      rect(c, cx - 22, gy - 54, 1, 54, '#fbf0d8')
      rect(c, cx - 19, gy - 54, 1, 54, '#a8947a')
      // saat kulesi (1908): kesme taş kare gövde, dört yüzde saat, köşkü ve sivri külahı
      const tx = 384
      rect(c, tx - 5, gy - 50, 10, 50, '#d8c2a0')
      rect(c, tx - 5, gy - 50, 2, 50, '#f2dcb8')
      rect(c, tx + 3, gy - 50, 2, 50, '#a08868')
      for (let yy = gy - 46; yy < gy; yy += 5) rect(c, tx - 5, yy, 10, 1, 'rgba(120,96,70,0.25)')
      rect(c, tx - 7, gy - 14, 14, 2, '#c8b08c')
      rect(c, tx - 7, gy - 38, 14, 2, '#ead6b2')
      rect(c, tx - 1, gy - 22, 2, 4, '#4a3a32')
      disc(c, tx, gy - 44, 4, '#f6f0e2')
      rect(c, tx, gy - 47, 1, 3, '#2e2622')
      rect(c, tx, gy - 44, 3, 1, '#2e2622')
      rect(c, tx - 6, gy - 51, 12, 2, '#ead6b2')
      rect(c, tx - 4, gy - 57, 8, 6, '#cdb894')
      rect(c, tx - 2, gy - 56, 1, 4, '#4a3a32')
      rect(c, tx + 1, gy - 56, 1, 4, '#4a3a32')
      for (let i = 0; i < 8; i++) rect(c, tx - 5 + Math.ceil(i * 0.6), gy - 58 - i, Math.max(1, 10 - Math.ceil(i * 0.6) * 2), 1, i < 2 ? '#6a6070' : '#80788a')
      rect(c, tx, gy - 68, 1, 3, '#d8a840')
      // düz damlı taş evler
      for (const [x, w, h] of [[296, 12, 10], [352, 12, 12], [400, 14, 9], [418, 12, 11]] as const) {
        rect(c, x, gy - h, w, h, '#d8c09a')
        rect(c, x, gy - h, 2, h, '#f0d8b0')
        rect(c, x + w - 2, gy - h, 2, h, '#a88c6a')
        rect(c, x - 1, gy - h - 1, w + 2, 1, '#b46a46')
        rect(c, x + 3, gy - h + 3, 2, 3, '#4a3a32')
        if ((x * 3) % 4 === 0) rect(c, x + 3, gy - h + 4, 1, 1, '#f6c46a')
        rect(c, x + w - 5, gy - h + 3, 2, 3, '#4a3a32')
      }
      // Sorgun kaplıcaları: firuze havuzlar, buğu sütunları, kubbeli hamam
      const px = 470
      rect(c, px - 6, gy - 12, 24, 12, '#e6d4b6')
      rect(c, px - 6, gy - 12, 2, 12, '#faeacc')
      rect(c, px + 16, gy - 12, 2, 12, '#b09878')
      disc(c, px + 6, gy - 12, 8, '#c8bca8', true)
      disc(c, px + 4, gy - 14, 4, '#e6dcc8', true)
      for (const dx of [-1, 6, 12]) rect(c, px + dx, gy - 8, 3, 5, '#4e3e36')
      for (const [x0, w] of [[502, 34], [548, 46], [604, 30]] as const) {
        rect(c, x0 - 1, gy - 3, w + 2, 4, '#c8b49a')
        rect(c, x0, gy - 3, w, 3, '#4aa8ac')
        rect(c, x0, gy - 3, w, 1, '#c8f0ea')
        rect(c, x0 + 2, gy - 1, w - 4, 1, '#3a9096')
      }
      // buğu: yumuşak, yukarı açılan yarı saydam bulut sütunları
      for (const sx of [480, 516, 568, 618]) for (let k = 0; k < 14; k++) {
        const yy = gy - 6 - k * 3
        const w = 4 + k
        const dx = Math.round(Math.sin(k * 0.6 + sx) * 3)
        disc(c, sx + dx, yy, Math.round(w / 2), `rgba(250,244,236,${(0.32 - k * 0.021).toFixed(3)})`)
      }
      // bozkırda seyrek tek karaçam
      for (const x of [440, 590, 632]) pine(c, x, Math.round(steppe(x)) + 4, 16, false)
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#b4a05a')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7602)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#a8904a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#a08a42' : '#c4a854')
        if (r() > 0.92) rect(c, x, base - h - 1, 1, 1, r() > 0.5 ? '#f0d470' : '#7a74b8')
      }
      // ekin: başak başak altın sap öbekleri
      for (const x0 of [60, 250, 480]) for (let k = 0; k < 22; k++) {
        const x = x0 + k * 2 + (k % 3)
        const h = 9 + ((k * 7) % 5)
        rect(c, x, base - h, 1, h, '#c8a44a')
        rect(c, x, base - h - 3, 1, 3, k % 2 ? '#f0cc68' : '#e2b850')
        rect(c, x + 1, base - h - 2, 1, 1, '#f8e08a')
      }
      // harman tınazı: konik saman yığını
      const stack = (x: number, w: number) => {
        for (let i = 0; i < w; i++) {
          const hw = Math.round(w - i * 0.9)
          if (hw <= 0) break
          rect(c, x - hw, base - i, hw * 2, 1, i % 3 ? '#d8b25a' : '#c49c48')
          rect(c, x - hw, base - i, Math.max(1, hw >> 1), 1, '#f2d27a')
        }
        rect(c, x, base - w - 1, 1, 3, '#7a5a34')
      }
      stack(170, 11)
      stack(196, 8)
      stack(410, 10)
      // granit kayalar ve genç karaçamlar
      for (const [x, w] of [[22, 10], [330, 12], [560, 9], [620, 7]] as const) {
        disc(c, x, base, w >> 1, '#7a7276', true)
        disc(c, x - 1, base - 1, (w >> 1) - 1, '#a49aa0', true)
        rect(c, x - 3, base - (w >> 1), 3, 1, '#d8ccc6')
      }
      for (const x of [110, 360, 600]) pine(c, x, base, 22 + Math.floor(r() * 5), false)
    }),
  }
}

/** Karaman: uzakta Karadağ'ın sönmüş volkan konisi, krateri ve yan konileri, yamacında Binbir Kilise'nin yıkık taş kiliseleri; önde
 *  buğday sarısı ova; ortada höyük üstünde Karaman Kalesi'nin yuvarlak burçları, Yunus Emre Camii'nin kubbesi ve minaresi, Taşkale'nin
 *  dik kayasına sıra sıra oyulmuş tahıl ambarları, merdivenler ve eteğindeki köy; önde başaklar, gelincik, kuru taş duvar ve yıkık
 *  kilise kemeri */
function karamanLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      // Karadağ: geniş volkan konisi (tepesi kesik krater), yanlarda küçük koniler; yamaçta ışınsal sel yarıntıları
      const cone = (x: number, cx: number, w: number, h: number) => {
        const d = Math.abs(x - cx) / w
        if (d >= 1) return 0
        const k = 1 - d
        return h * Math.min(1, k * 1.25) * (d < 0.12 ? 0.94 + d * 0.5 : 1)
      }
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const v = Math.max(cone(x, 250, 200, 78), cone(x, 500, 80, 40), cone(x, 90, 80, 30))
        return B - 128 - v - 3 * Math.sin(t * 9 + 0.7) - 1.5 * Math.sin(t * 23)
      }
      ridgeFill(c, back, B, '#c49a8e', '#94738a', '#ffdcb8', 0, LAYER_W, 7, '#a88086', 22)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(back(x))
        if (y > B - 140) continue
        const lit = back(x + 6) - back(x - 6) < 0
        for (let yy = y + 3; yy < B - 120; yy += 1) if (((x * 3 + Math.round((yy - y) * (x < 250 ? -0.6 : 0.6))) % 11 + 11) % 11 === 0) rect(c, x, yy, 1, 1, lit ? 'rgba(255,222,190,0.35)' : 'rgba(80,46,70,0.25)')
      }
      // krater ağzı: tepede koyu yarım ay
      rect(c, 238, Math.round(back(250)) + 1, 24, 2, 'rgba(90,50,64,0.4)')
      // Binbir Kilise: yamaçta küçük yıkık taş kiliseler, yarım kubbe apsis
      for (const x of [196, 300, 330]) {
        const y = Math.round(back(x)) + 14
        rect(c, x, y - 4, 7, 4, '#d8b8a0')
        rect(c, x, y - 4, 1, 4, '#f2d6bc')
        disc(c, x + 7, y - 2, 2, '#c8a890', true)
        rect(c, x + 2, y - 3, 2, 3, '#7a5a5e')
      }
      mist(c, B - 170, B - 112, '252,214,170', 0, 0.46)
      // ova: buğday sarısı, tarla şeritleri
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 116 - 5 * Math.sin(t * 3 + 1.2) - 3 * Math.sin(t * 7 + 0.4)
      }
      ridgeFill(c, front, B, '#e0b870', '#b89270', '#fde4ac', 0, LAYER_W, 6, '#cca46c', 10)
      for (let yy = B - 112; yy < B - 92; yy += 3)
        for (let x = ((yy * 7) % 40); x < LAYER_W; x += 40 + ((yy * 3) % 20)) rect(c, x, yy, 18 + ((x + yy) % 14), 1, (x + yy) % 3 ? 'rgba(236,200,110,0.6)' : 'rgba(150,120,70,0.4)')
      for (let i = 0; i < 9; i++) rect(c, (i * 97 + 60) % LAYER_W, B - 236 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,222,186,0.3)')
    }),
    mid: layer((c) => {
      const base = B - 58
      // ova düzlüğü ve hafif dalgalı tarlalar
      const plain = (x: number) => base - 4 - 3 * Math.sin(x * 0.02 + 1) - 1.5 * Math.sin(x * 0.07)
      ridgeFill(c, plain, base + 12, '#d4ac62', '#b08a5a', '#f8e0a0', 0, LAYER_W, 6, '#c09c5c', 6)
      for (let x = 0; x < LAYER_W; x++) for (let yy = Math.round(plain(x)) + 3; yy < base + 12; yy += 4) if ((x + yy * 2) % 29 < 12) rect(c, x, yy, 1, 1, 'rgba(240,206,120,0.55)')
      // höyük ve Karaman Kalesi: iç kale, yuvarlak burçlar, mazgallar
      const mound = (x: number) => base + 2 - 18 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 40) / 190)))
      ridgeFill(c, mound, base + 12, '#c49a62', '#9a7858', '#f2d49c', 40, 230, 5)
      const kx = 135
      const ky = Math.round(mound(kx))
      const wall = (x0: number, x1: number, top: number) => {
        rect(c, x0, top, x1 - x0, ky + 4 - top, '#c89c76')
        rect(c, x0, top, x1 - x0, 1, '#f0cca0')
        for (let x = x0; x < x1; x += 4) rect(c, x, top - 2, 2, 2, '#c89c76')
        for (let yy = top + 3; yy < ky + 4; yy += 4) rect(c, x0 + ((yy * 3) % 5), yy, x1 - x0 - 4, 1, 'rgba(110,70,50,0.22)')
      }
      wall(kx - 44, kx + 44, ky - 14)
      wall(kx - 18, kx + 18, ky - 26)
      for (const [dx, h, w] of [[-44, 20, 8], [-18, 32, 9], [16, 34, 10], [42, 20, 8], [-2, 40, 11]] as const) {
        const x = kx + dx - (w >> 1)
        rect(c, x, ky + 4 - h, w, h, '#d0a47c')
        rect(c, x, ky + 4 - h, 2, h, '#f2cca0')
        rect(c, x + w - 2, ky + 4 - h, 2, h, '#9a7458')
        for (let k = 0; k < w; k += 3) rect(c, x + k, ky + 2 - h, 2, 2, '#d0a47c')
        rect(c, x + (w >> 1), ky + 10 - h, 1, 3, '#4a3430')
      }
      // Yunus Emre Camii ve türbesi
      const cx = 268
      const gy = base + 2
      rect(c, cx - 12, gy - 16, 24, 16, '#e2c8a4')
      rect(c, cx - 12, gy - 16, 2, 16, '#f8e0b8')
      rect(c, cx + 10, gy - 16, 2, 16, '#ae9070')
      disc(c, cx, gy - 16, 9, '#a0a2a6', true)
      disc(c, cx - 2, gy - 18, 5, '#c8cace', true)
      rect(c, cx, gy - 29, 1, 4, '#d0a040')
      rect(c, cx - 3, gy - 8, 6, 8, '#5a4234')
      disc(c, cx, gy - 8, 3, '#5a4234', true)
      minaret(c, cx + 16, gy, 44, '#e6cca6', 3)
      rect(c, cx + 16, gy - 44, 1, 44, '#fae2bc')
      rect(c, cx - 26, gy - 10, 10, 10, '#d8bc96')
      rect(c, cx - 26, gy - 10, 2, 10, '#f0d4aa')
      for (let i = 0; i < 6; i++) rect(c, cx - 26 + i, gy - 11 - i, 10 - i * 2, 1, '#9a8070')
      // Taşkale: dik kayaya oyulmuş tahıl ambarları; kapı ağızları, tahta kapaklar, sırık merdivenler
      const cl = (x: number) => base - 8 - 66 * ease01((x - 372) / 36) * ease01((632 - x) / 34) - 4 * Math.sin(x * 0.07) - 2 * Math.sin(x * 0.23)
      strataBluff(c, cl, base + 12, ['#d8a888', '#cc9a7c', '#e2b494', '#c4907a', '#dcaa8a', '#be8a74'], 0.05, 372, 636)
      for (let row = 0; row < 6; row++) {
        const yy = base - 66 + row * 10 + ((row * 3) % 4)
        for (let x = 392 + ((row * 11) % 14); x < 616; x += 15 + ((x * 7 + row * 5) % 19)) {
          if (cl(x) > yy - 4 || cl(x + 6) > yy - 4 || (x * 13 + row * 7) % 10 < 3) continue
          const w = 4 + ((x + row) % 2)
          rect(c, x, yy, w, 5, '#4a2e2a')
          rect(c, x, yy, w, 1, '#6a4038')
          rect(c, x - 1, yy + 5, w + 2, 1, '#f2c8a4')
          if ((x * 3 + row) % 4 === 0) rect(c, x + 1, yy + 1, w - 2, 4, '#8a5a36')
          if ((x + row * 5) % 5 === 0) {
            for (let j = 0; j < 10; j++) rect(c, x + w + 1 + (j >> 2), yy + 5 + j, 1, 1, '#6a4a30')
          }
        }
      }
      // kayanın eteğinde düz damlı taş evler
      for (const [x, w, h] of [[384, 12, 9], [400, 10, 11], [560, 12, 10], [580, 14, 8], [610, 10, 9]] as const) {
        rect(c, x, gy - h + 4, w, h, '#d6b48e')
        rect(c, x, gy - h + 4, 2, h, '#f0d0a6')
        rect(c, x + w - 2, gy - h + 4, 2, h, '#a4846a')
        rect(c, x - 1, gy - h + 3, w + 2, 1, '#f6dcb4')
        rect(c, x + 3, gy - h + 7, 2, 3, '#4a3430')
      }
      // ovada seyrek badem ve kavak
      for (const x of [18, 330, 350, 470, 520]) {
        const y = Math.round(plain(x)) + 2
        if (x === 330 || x === 350) {
          rect(c, x, y - 22, 2, 22, '#6a5034')
          for (let k = 0; k < 18; k++) rect(c, x - 1 - Math.round(Math.sin((k / 18) * Math.PI) * 2), y - 24 + k, 4 + Math.round(Math.sin((k / 18) * Math.PI) * 4), 1, k < 9 ? '#8a9a48' : '#6a7a3a')
        } else {
          rect(c, x, y - 6, 1, 6, '#6a4a34')
          disc(c, x, y - 8, 4, '#7a8a46')
          disc(c, x - 1, y - 9, 2, '#a8b462')
        }
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#d0a860')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7702)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#b48c48')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#a8823e' : '#c8a050')
        if (r() > 0.9) rect(c, x, base - h - 1, 1, 1, r() > 0.6 ? '#e0402e' : '#f2d26a')
      }
      // buğday: başak öbekleri, gelincik
      for (const x0 of [30, 300, 520]) for (let k = 0; k < 24; k++) {
        const x = x0 + k * 2 + (k % 3)
        const h = 10 + ((k * 5) % 5)
        rect(c, x, base - h, 1, h, '#cca64c')
        rect(c, x, base - h - 3, 1, 3, k % 2 ? '#f2cc64' : '#e0b44c')
        if (k % 7 === 3) rect(c, x + 1, base - h + 2, 2, 2, '#e0402e')
      }
      // kuru taş duvar
      for (let x = 120; x < 270; x += 5) {
        const h = 5 + ((x * 7) % 3)
        rect(c, x, base - h, 5, h, (x / 5) % 2 ? '#9a7a64' : '#b08a6e')
        rect(c, x, base - h, 5, 1, '#dab496')
        rect(c, x + 4, base - h, 1, h, 'rgba(70,40,30,0.3)')
      }
      // Binbir Kilise'den yıkık kemer: iki taş paye ve yarım kalmış kemer
      const ax = 200
      for (const dx of [0, 16]) {
        rect(c, ax + dx, base - 22, 5, 22, '#c09a7c')
        rect(c, ax + dx, base - 22, 1, 22, '#e6c2a2')
        rect(c, ax + dx + 4, base - 22, 1, 22, '#8a6a58')
        for (let yy = base - 19; yy < base; yy += 4) rect(c, ax + dx, yy, 5, 1, 'rgba(90,60,50,0.3)')
      }
      for (let k = 0; k < 12; k++) {
        const a = Math.PI - (k / 11) * Math.PI * 0.62
        rect(c, ax + 10 + Math.round(Math.cos(a) * 8), base - 22 - Math.round(Math.sin(a) * 8), 3, 3, k % 2 ? '#c09a7c' : '#d4ae8e')
      }
      // volkanik kayalar
      for (const [x, w] of [[90, 10], [440, 12], [620, 8]] as const) {
        disc(c, x, base, w >> 1, '#5a3a3a', true)
        disc(c, x - 1, base - 1, (w >> 1) - 1, '#8a5a52', true)
        rect(c, x - 3, base - (w >> 1), 3, 1, '#c08a72')
      }
    }),
  }
}

/** Batman: uzakta Raman Dağı'nın uzun, katmanlı kum-altın sırtı ve üstünde eğilip kalkan petrol tulumbaları, depo tankları; ortada
 *  Hasankeyf'in mağaralarla delik deşik bal rengi kayası, tepesinde kale surları, Dicle kıyısında El Rızk minaresi, eski köprünün
 *  dev ayakları, firuze çinili Zeynel Bey Türbesi ve Batman Çayı'nın üstünde Malabadi Köprüsü'nün tek sivri kemeri; önde kuru ot,
 *  çakır dikeni, nar çalısı, boru hattı ve küçük bir tulumba */
function batmanLayers(s: CityStyle, B: number): Layers {
  // tulumba (at başı): ayak, eğik kiriş, kavisli kafa, karşı ağırlık
  const pump = (c: Ctx, x: number, base: number, k: number, body: string, lit: string) => {
    seg(c, x - 3 * k, base, x, base - 7 * k, body, Math.max(1, Math.round(k * 0.7)))
    seg(c, x + 3 * k, base, x, base - 7 * k, body, Math.max(1, Math.round(k * 0.7)))
    seg(c, x - 7 * k, base - 6 * k, x + 6 * k, base - 8 * k, body, Math.max(1, Math.round(k)))
    rect(c, x + 6 * k, base - 10 * k, 2 * k, 5 * k, body)
    rect(c, x + 6 * k, base - 10 * k, 1, 5 * k, lit)
    rect(c, x + 7 * k, base - 5 * k, 1, 5 * k, body)
    rect(c, x - 8 * k, base - 6 * k, 3 * k, 3 * k, body)
    rect(c, x - 8 * k, base - 6 * k, 3 * k, 1, lit)
    rect(c, x - 6 * k, base - 3 * k, 4 * k, 3 * k, body)
  }
  return {
    far: layer((c) => {
      // Raman Dağı: uzun, yayvan, eğik katmanlı sırt
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 150 - 16 * Math.sin(t + 2.4) - 8 * Math.sin(t * 3 + 0.5) - 3 * Math.abs(Math.sin(t * 8 + 1)) - 1.2 * Math.sin(t * 21)
      }
      ridgeFill(c, back, B, '#d2a88e', '#a07c86', '#ffe0b8', 0, LAYER_W, 7, '#b88e88', 22)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(back(x))
        const lit = back(x + 6) - back(x - 6) < 0
        for (let yy = y + 4; yy < B - 116; yy += 6) rect(c, x, yy + Math.round(x * 0.04) % 6, 1, 1, lit ? 'rgba(255,230,200,0.35)' : 'rgba(96,56,74,0.22)')
      }
      // sırtta tulumbalar ve depo tankları
      for (const x of [96, 430, 566]) pump(c, x, Math.round(back(x)) + 8, 1, '#6a4a56', '#c8a098')
      for (const x of [300, 314]) {
        const y = Math.round(back(x)) + 10
        rect(c, x, y - 6, 10, 6, '#d6c0b4')
        rect(c, x, y - 6, 10, 1, '#fbe8dc')
        rect(c, x + 8, y - 6, 2, 6, '#a88a8e')
      }
      mist(c, B - 160, B - 112, '252,214,170', 0, 0.48)
      ridgeFill(c, (x) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 118 - 8 * Math.sin(t * 3 + 1.4) - 4 * Math.sin(t * 7 + 0.3)
      }, B, '#dcb478', '#b08e78', '#fde4b0', 0, LAYER_W, 6, '#c8a076', 12)
      for (let i = 0; i < 40; i++) rect(c, (i * 59 + 31) % LAYER_W, B - 110 + ((i * 13) % 18), 2, 1, 'rgba(120,100,60,0.4)')
      for (let i = 0; i < 9; i++) rect(c, (i * 97 + 60) % LAYER_W, B - 236 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,222,186,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(7801)
      const base = B - 58
      // Dicle: bütün genişlikte yeşil-mavi su
      for (let y = base - 6; y < base + 12; y++) rect(c, 0, y, LAYER_W, 1, y === base - 6 ? '#c8f0e2' : (y - base) % 5 < 2 ? '#2e8e88' : '#3a9e96')
      for (let i = 0; i < 30; i++) rect(c, (i * 53 + 11) % LAYER_W, base - 3 + (i % 5) * 3, 4 + (i % 3) * 3, 1, i % 3 ? 'rgba(220,250,240,0.5)' : 'rgba(255,230,190,0.55)')
      // Hasankeyf kayası: bal rengi kireçtaşı yar, sıra sıra mağara ağızları, oyma basamaklar, tepede kale surları
      const cl = (x: number) => base - 6 - 70 * ease01((x + 10) / 40) * ease01((236 - x) / 30) - 4 * Math.sin(x * 0.08) - 2 * Math.sin(x * 0.27)
      strataBluff(c, cl, base - 4, ['#dcb486', '#d2a87a', '#e4c092', '#caa074', '#e0b88a', '#c49a70'], -0.04, 0, 238)
      for (let row = 0; row < 6; row++) {
        const yy = base - 68 + row * 10 + (row % 2) * 2
        for (let x = 8 + ((row * 13) % 17); x < 226; x += 16 + ((x * 5 + row * 3) % 17)) {
          if (cl(x) > yy - 4 || cl(x + 5) > yy - 4 || r() < 0.3) continue
          const w = 3 + Math.floor(r() * 4)
          disc(c, x + (w >> 1), yy + 1, w >> 1, '#4a2e26', true)
          rect(c, x, yy + 1, w, 4, '#4a2e26')
          rect(c, x, yy + 5, w, 1, '#f6d4a4')
          rect(c, x + w, yy + 1, 1, 4, 'rgba(120,70,40,0.3)')
        }
      }
      for (let k = 0; k < 14; k++) rect(c, 150 + k * 3, base - 10 - k * 3, 4, 1, '#f0cc9a')
      for (let x = 30; x < 200; x++) {
        const y = Math.round(cl(x))
        if (Math.abs(cl(x + 3) - cl(x - 3)) > 3) continue
        rect(c, x, y - 4, 1, 4, '#d0a878')
        if (x % 4 < 2) rect(c, x, y - 6, 1, 2, '#d0a878')
        rect(c, x, y - 4, 1, 1, '#fde2b4')
      }
      // El Rızk minaresi: kıyıda yüksek silindir gövde, oyma kuşaklar, şerefe, tepede leylek yuvası
      const mx = 222
      rect(c, mx, base - 66, 6, 60, '#dcb88a')
      rect(c, mx, base - 66, 2, 60, '#f6d6a6')
      rect(c, mx + 5, base - 66, 1, 60, '#a8845e')
      for (const yy of [base - 54, base - 40, base - 26]) {
        rect(c, mx, yy, 6, 2, '#c49a6c')
        for (let k = 0; k < 6; k += 2) rect(c, mx + k, yy, 1, 1, '#f8dcb0')
      }
      rect(c, mx - 1, base - 68, 8, 2, '#ecc898')
      rect(c, mx, base - 72, 6, 4, '#d4ae80')
      rect(c, mx - 1, base - 74, 8, 2, '#6a4a30')
      rect(c, mx + 1, base - 77, 2, 3, '#f4f0ea')
      rect(c, mx + 3, base - 76, 2, 1, '#2a2420')
      // eski köprünün ayakları: suda iri taş payeler, sel yaranlı uçlar
      for (const px of [262, 304, 346]) {
        rect(c, px, base - 34, 14, 34, '#d4ac7c')
        rect(c, px, base - 34, 3, 34, '#f0caa0')
        rect(c, px + 11, base - 34, 3, 34, '#a07c58')
        for (let yy = base - 30; yy < base - 4; yy += 5) rect(c, px, yy, 14, 1, 'rgba(110,74,46,0.3)')
        for (let i = 0; i < 7; i++) rect(c, px - 2 + i, base - 6 + i, 18 - i * 2, 1, i % 2 ? '#c49a6c' : '#b48a5e')
        rect(c, px, base + 2, 14, 6, 'rgba(60,80,70,0.35)')
      }
      // Zeynel Bey Türbesi: silindir gövde, firuze-lacivert sırlı tuğla örgü, soğanımsı kubbe
      const zx = 398
      const zy = base - 6
      rect(c, zx - 9, zy - 20, 18, 20, '#c88a5a')
      for (let yy = zy - 18; yy < zy - 2; yy += 3)
        for (let x = zx - 9 + ((yy >> 1) % 2) * 2; x < zx + 9; x += 4) rect(c, x, yy, 2, 2, (x + yy) % 3 ? '#2ea8a0' : '#2a4e8a')
      rect(c, zx - 9, zy - 20, 2, 20, 'rgba(255,230,190,0.3)')
      rect(c, zx + 6, zy - 20, 3, 20, 'rgba(70,40,40,0.3)')
      rect(c, zx - 10, zy - 21, 20, 2, '#e8c08a')
      disc(c, zx, zy - 22, 8, '#d4a070', true)
      disc(c, zx - 2, zy - 24, 4, '#ecc49a', true)
      rect(c, zx, zy - 33, 1, 3, '#d0a040')
      rect(c, zx - 2, zy - 10, 4, 10, '#4a2e26')
      disc(c, zx, zy - 10, 2, '#4a2e26', true)
      // karşı kıyı: alçak kuru kıyı şeridi ve hurma-nar bahçesi
      const bank = (x: number) => base - 6 - 6 * ease01((x - 370) / 20)
      ridgeFill(c, bank, base - 5, '#d6b072', '#a88a64', '#fbe2a8', 370, 450, 5)
      for (const x of [376, 420, 434]) {
        disc(c, x, base - 13, 4, '#5e7a3e')
        disc(c, x - 1, base - 14, 2, '#8ca456')
        rect(c, x + 1, base - 12, 1, 1, '#d8402e')
      }
      // Malabadi Köprüsü (1147): Batman Çayı üstünde kamburlu yol, tek dev sivri kemer
      const bx0 = 452
      const bx1 = 632
      const mid = (bx0 + bx1) / 2
      const deckY = (x: number) => base - 30 - 20 * Math.cos(((x - mid) / (bx1 - bx0)) * Math.PI)
      for (let x = bx0; x < bx1; x++) {
        const d = Math.abs(x - mid) / 62
        const archTop = d < 1 ? Math.round(base - 4 - 38 * Math.pow(1 - d, 0.62)) : base + 2
        const top = Math.round(deckY(x))
        if (archTop <= top) continue
        rect(c, x, top, 1, archTop - top, x < mid - 64 ? '#e0bc8c' : x > mid + 64 ? '#b89268' : '#d4ae7e')
        for (let y = top + 3; y < archTop; y += 4) {
          rect(c, x, y, 1, 1, 'rgba(110,74,46,0.3)')
          if ((x + ((y - top) >> 2) * 3) % 7 === 0) rect(c, x, y - 3, 1, 3, 'rgba(110,74,46,0.25)')
        }
        if (d < 1) {
          rect(c, x, archTop - 2, 1, 2, '#a8805a')
          rect(c, x, archTop, 1, 2, 'rgba(40,40,40,0.35)')
        }
        rect(c, x, top - 2, 1, 2, '#e8c898')
        rect(c, x, top - 2, 1, 1, '#fde6bc')
      }
      // kemer aralığında suya düşen yansıma ve yan selyaranlar
      for (const dx of [-74, 70]) {
        rect(c, mid + dx - 3, base - 20, 6, 8, '#4a3428')
        disc(c, mid + dx, base - 20, 3, '#4a3428', true)
      }
      rect(c, mid - 50, base - 4, 100, 1, 'rgba(240,210,160,0.4)')
      for (let x = 0; x < 5; x++) rect(c, mid - 20 + x * 9, base + 2 + (x % 2) * 3, 6, 1, 'rgba(255,230,190,0.4)')
      for (let x = 8; x < 236; x += 22 + Math.floor(r() * 12)) {
        disc(c, x, base - 7, 3, '#6a7a3e')
        disc(c, x - 1, base - 8, 1, '#98a856')
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#d4ac6a')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(7802)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#b08c4a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#a8843e' : '#c8a452')
        if (r() > 0.94) rect(c, x, base - h - 1, 1, 1, r() > 0.5 ? '#f2d26a' : '#9a7ac8')
      }
      // boru hattı: alçak ayaklar üstünde uzun gri boru
      rect(c, 230, base - 7, 200, 3, '#8a8478')
      rect(c, 230, base - 7, 200, 1, '#d8d0c0')
      for (let x = 236; x < 430; x += 24) rect(c, x, base - 4, 2, 4, '#5a5048')
      // küçük tulumba
      pump(c, 470, base, 2, '#4a3e3e', '#a08884')
      rect(c, 460, base - 1, 24, 1, '#5a4a40')
      // nar çalıları
      for (const x of [40, 170, 560]) {
        disc(c, x, base - 5, 7, '#3e5a2e')
        disc(c, x - 2, base - 7, 4, '#5e7e3a')
        disc(c, x - 3, base - 9, 2, '#8aa250')
        for (const [dx, dy] of [[3, -6], [-4, -3], [5, -2]] as const) {
          rect(c, x + dx, base + dy, 2, 2, '#c8302a')
          rect(c, x + dx, base + dy, 1, 1, '#f07a5a')
        }
      }
      // çakır dikeni
      for (const x of [110, 300, 380, 620]) {
        for (let j = 0; j < 7; j++) rect(c, x, base - j, 1, 1, '#9a9a7a')
        for (const [dx, dy] of [[-2, -4], [2, -5], [-1, -6]] as const) {
          disc(c, x + dx, base + dy - 2, 1, '#7a8ac8')
          rect(c, x + dx, base + dy - 3, 1, 1, '#c0c8f0')
        }
      }
      // kum-altın kayalar
      for (const [x, w] of [[214, 12], [520, 10], [600, 8]] as const) {
        disc(c, x, base, w >> 1, '#9a7448', true)
        disc(c, x - 2, base - 1, (w >> 1) - 2, '#d8b07a', true)
        rect(c, x - 3, base - (w >> 1), 3, 1, '#f4d4a0')
      }
    }),
  }
}

/** Yuvarlak taçlı meyve ağacı (ayva, kayısı, söğüt): kısa gövde, üç tonlu taç (ışık sol üstte), kenarda yaprak tutamı, meyve */
function orchardTree(c: Ctx, x: number, base: number, r: number, leaf: [string, string, string], fruit: [string, string] | null, seed: number) {
  const rr = rng(seed)
  const trunk = Math.round(r * 0.8)
  rect(c, x - 1, base - trunk, 3, trunk, '#5e4232')
  rect(c, x - 1, base - trunk, 1, trunk, '#8a6648')
  rect(c, x + 2, base - trunk + 2, 2, 1, '#5e4232')
  const cy = base - trunk - r + 3
  disc(c, x, cy, r, leaf[0])
  disc(c, x - 1, cy - 1, r - 2, leaf[1])
  disc(c, x - Math.round(r * 0.35), cy - Math.round(r * 0.35), Math.max(1, Math.round(r * 0.45)), leaf[2])
  for (let k = 0; k < 9; k++) {
    const a = rr() * Math.PI * 2
    rect(c, x + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r * 0.9), 2, 2, k % 2 ? leaf[0] : leaf[1])
  }
  if (fruit)
    for (let k = 0; k < Math.round(r * 0.9); k++) {
      const a = rr() * Math.PI * 2
      const d = rr() * (r - 2)
      const fx = x + Math.round(Math.cos(a) * d)
      const fy = cy + Math.round(Math.sin(a) * d * 0.85)
      rect(c, fx, fy, 2, 2, fruit[0])
      rect(c, fx, fy, 1, 1, fruit[1])
    }
}

/** Kar sınırının düzensiz oluk dalgası (periyodik değil: testere dişi gibi durmasın); artı değerde kar oluktan aşağı iner */
const snowGully = (x: number) => Math.sin(x * 0.17 + 2.3 * Math.sin(x * 0.043)) + 0.6 * Math.sin(x * 0.41 + 1.3 * Math.sin(x * 0.07)) - 0.3

/** İnce uzun ağaç (kavak, servi): iğ biçimli taç, sol yüzü ışıkta */
function slimTree(c: Ctx, x: number, base: number, h: number, w: number, dark: string, lit: string) {
  for (let i = 0; i < h; i++) {
    const k = i / h
    const hw = Math.max(1, Math.round(w * Math.min(1, Math.sqrt(k * 1.8)) * (1 - 0.4 * Math.max(0, k - 0.75) / 0.25)))
    rect(c, x - hw, base - h + i, hw * 2, 1, dark)
    rect(c, x - hw, base - h + i, Math.max(1, hw >> 1), 1, lit)
  }
  rect(c, x, base - 2, 1, 2, '#5a4232')
}

/** Kat kat yassı öbekli çam (karaçam, Toros çamı): düz kızıl-kahve gövde */
function tierPine(c: Ctx, x: number, base: number, h: number, far: boolean) {
  const D = far ? ['#3e5a4a', '#4e6c56', '#6e8a6a'] : ['#20382a', '#2e4c34', '#4e7044']
  rect(c, x, base - h, 2, h, far ? '#6a5a4e' : '#6a4632')
  rect(c, x, base - h, 1, h, far ? '#8a7a6a' : '#a06a44')
  const tiers = Math.max(2, Math.round(h / 7))
  for (let i = 0; i < tiers; i++) {
    const k = i / Math.max(1, tiers - 1)
    const w = Math.round(2 + h * 0.3 * (0.45 + 0.55 * k))
    const y = base - h + Math.round((i * (h * 0.62)) / tiers)
    rect(c, x + 1 - w, y, w * 2, 3, D[0])
    rect(c, x + 2 - w, y - 1, w * 2 - 2, 2, D[1])
    rect(c, x + 2 - w, y - 1, Math.max(1, w - 1), 1, D[2])
  }
}

/** Sırtta burçlu sur: x0..x1 boyunca tepe çizgisini izleyen duvar, mazgal dişleri, kare burçlar (soldan ışık) */
function ridgeWall(c: Ctx, top: (x: number) => number, x0: number, x1: number, towers: number[], lit: string, shade: string, rim: string) {
  const mid = (x0 + x1) / 2
  for (let x = x0; x < x1; x++) {
    const y = Math.round(top(x)) + 1
    const col = x < mid ? lit : shade
    rect(c, x, y - 9, 1, 9, col)
    if (x % 4 < 2) rect(c, x, y - 11, 1, 2, col)
    if (x % 7 === 0) rect(c, x, y - 6, 1, 1, 'rgba(100,80,70,0.35)')
  }
  for (const bx of towers) {
    const y = Math.round(top(bx)) + 1
    rect(c, bx - 4, y - 17, 9, 17, lit)
    rect(c, bx - 4, y - 17, 2, 17, rim)
    rect(c, bx + 3, y - 17, 2, 17, shade)
    for (let k = 0; k < 9; k += 3) rect(c, bx - 4 + k, y - 19, 2, 2, lit)
    rect(c, bx, y - 12, 1, 3, '#4e3e36')
  }
}

/** Bilecik: uzakta Sakarya vadisinin yumuşak mavi-yeşil sırtları ve vadi dibinde kıvrılan nehir, kıyıda kavaklar; ortada Söğüt
 *  tepesinde Ertuğrul Gazi Türbesi'nin kubbesi, servileri ve Ertuğrul şenliğinin yörük çadırları, kayalık tepede Bilecik Kalesi'nin
 *  surları ve Orhan Gazi Camii, sağda vadi yamacında taş istinat duvarlı demiryolu ve kesme taş tünel ağzı; önde Osmaneli'nin ayva
 *  bahçesi, cumbalı ahşap konak ve ayva çiçeği serpili çimen */
function bilecikLayers(s: CityStyle, B: number): Layers {
  const QUINCE: [string, string, string] = ['#2e5a30', '#4a7e3a', '#7aa84a']
  const river = (x: number) => Math.round(B - 96 + 3 * Math.sin(x * 0.021) + 2 * Math.sin(x * 0.053 + 1))
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 158 - 14 * Math.sin(t * 2 + 0.8) - 6 * Math.sin(t * 5 + 2) - 2 * Math.sin(t * 13 + 0.5)
      }
      ridgeFill(c, back, B, '#a6b6c2', '#8a98b4', '#fbe6c4', 0, LAYER_W, 7, '#98a6ba', 18)
      mist(c, B - 172, B - 118, '250,228,190', 0, 0.45)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 124 - 12 * Math.sin(t * 3 + 1.9) - 5 * Math.sin(t * 7 + 0.4) - 1.5 * Math.sin(t * 17)
      }
      ridgeFill(c, front, B, '#90ac78', '#6e8a72', '#f4e8b0', 0, LAYER_W, 6, '#80a074', 12)
      // yamaçta orman ve bahçe: seyrek koyu benekler
      const r = rng(8801)
      for (let x = 0; x < LAYER_W; x += 3) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 100; yy += 5) if (r() > 0.55) rect(c, x + (yy % 2), yy, 2, 2, 'rgba(58,92,60,0.38)')
      }
      // Sakarya: vadi dibinde kıvrılan yeşil nehir, kıyıda kavak sıraları
      for (let x = 0; x < LAYER_W; x++) {
        const ry = river(x)
        rect(c, x, ry, 1, 3, '#86b8a6')
        rect(c, x, ry, 1, 1, '#e6f2e0')
        rect(c, x, ry + 3, 1, 1, 'rgba(60,90,70,0.4)')
      }
      for (let x = 12; x < LAYER_W; x += 17 + ((x * 7) % 11)) slimTree(c, x, river(x), 9 + (x % 5), 2, '#55784a', '#86a462')
      for (let i = 0; i < 8; i++) rect(c, (i * 97 + 40) % LAYER_W, B - 240 + ((i * 29) % 60), 28 + (i % 3) * 20, 2, 'rgba(255,232,196,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8802)
      const base = B - 58
      // Söğüt tepesi
      const hill = (x: number) => base + 12 - 30 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 30) / 270))) - 2 * Math.sin(x * 0.11)
      ridgeFill(c, hill, base + 12, '#76a052', '#4e7644', '#dfe6a0', 0, 240, 6, '#5a8248', 8)
      // Ertuğrul Gazi Türbesi: avlu duvarı, servi, sekizgen kesme taş gövde, kasnak, kurşun kubbe
      const tx = 92
      const ty = Math.round(hill(tx)) + 2
      for (const [dx, h] of [[-30, 22], [-20, 28], [20, 30], [29, 21]] as const) slimTree(c, tx + dx, ty, h, 3, '#2e4a32', '#4e6e44')
      rect(c, tx - 26, ty - 4, 52, 4, '#d8c8a8')
      rect(c, tx - 26, ty - 4, 52, 1, '#f4e6c8')
      rect(c, tx - 10, ty - 22, 20, 18, '#e2d0ae')
      rect(c, tx - 10, ty - 22, 3, 18, '#f8e8c8')
      rect(c, tx + 7, ty - 22, 3, 18, '#a8947a')
      rect(c, tx - 6, ty - 22, 1, 18, 'rgba(150,120,90,0.3)')
      rect(c, tx + 5, ty - 22, 1, 18, 'rgba(150,120,90,0.3)')
      for (const dx of [-8, 5]) {
        rect(c, tx + dx, ty - 17, 3, 5, '#4e3e36')
        rect(c, tx + dx + 1, ty - 18, 1, 1, '#4e3e36')
      }
      rect(c, tx - 2, ty - 11, 4, 7, '#5a4234')
      rect(c, tx - 1, ty - 12, 2, 1, '#5a4234')
      rect(c, tx - 11, ty - 23, 22, 2, '#f2e4c8')
      rect(c, tx - 7, ty - 27, 14, 4, '#d8c6a2')
      rect(c, tx - 7, ty - 27, 2, 4, '#f2e2c0')
      disc(c, tx, ty - 27, 8, '#8a96a2', true)
      disc(c, tx - 2, ty - 29, 5, '#aeb8c2', true)
      disc(c, tx - 4, ty - 31, 2, '#d6dee2', true)
      rect(c, tx, ty - 40, 1, 5, '#d8a840')
      rect(c, tx - 1, ty - 38, 3, 1, '#d8a840')
      // Ertuğrul şenliği: ak keçe yörük çadırları, renkli kuşak, tepede flama
      const tent = (x: number, b: number, h: number, band: string, bandDark: string) => {
        for (let i = 0; i < h; i++) {
          const w = Math.round(i * 0.85) + 1
          const isBand = i === h - 5 || i === h - 4
          rect(c, x - w, b - h + i, w * 2 + 1, 1, isBand ? band : '#f0e6d4')
          rect(c, x + 1, b - h + i, w, 1, isBand ? bandDark : '#c8bcac')
        }
        rect(c, x - 1, b - 5, 3, 5, '#4a3a32')
        rect(c, x, b - h - 6, 1, 6, '#6a4a30')
        rect(c, x + 1, b - h - 6, 4, 2, band)
      }
      tent(150, Math.round(hill(150)) + 3, 16, '#c8302a', '#8a2a24')
      tent(177, Math.round(hill(177)) + 3, 13, '#3a7a3a', '#2a5a2a')
      tent(202, Math.round(hill(202)) + 3, 15, '#c8302a', '#8a2a24')
      // kayalık kale tepesi
      const crag = (x: number) => base + 12 - 56 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 225) / 210))), 0.8) - 2 * Math.sin(x * 0.31)
      ridgeFill(c, crag, base + 12, '#c4ae88', '#8e8072', '#f8e4b8', 225, 435, 5, '#a8987e', 10)
      for (let i = 0; i < 26; i++) {
        const x = 232 + Math.floor(r() * 196)
        const y = Math.round(crag(x)) + 4 + Math.floor(r() * 14)
        if (y >= base + 10) continue
        disc(c, x, y, 2, '#5a7a44')
        rect(c, x - 1, y - 2, 2, 1, '#8aa65a')
      }
      // Bilecik Kalesi: sırtta burçlu sur
      ridgeWall(c, crag, 288, 374, [288, 330, 372], '#e0cea8', '#b4a284', '#f6e6c4')
      // Orhan Gazi Camii: kesme taş gövde, tek kurşun kubbe, ince minare
      const mx = 412
      const my = Math.round(crag(mx)) + 3
      rect(c, mx - 12, my - 16, 24, 16, '#e6d6b6')
      rect(c, mx - 12, my - 16, 3, 16, '#faeacc')
      rect(c, mx + 9, my - 16, 3, 16, '#ae9a7c')
      for (const dx of [-8, -2, 4]) {
        rect(c, mx + dx, my - 12, 3, 5, '#4e3e38')
        rect(c, mx + dx + 1, my - 13, 1, 1, '#4e3e38')
      }
      rect(c, mx - 13, my - 17, 26, 2, '#f2e4c8')
      disc(c, mx, my - 17, 10, '#8a96a2', true)
      disc(c, mx - 3, my - 20, 6, '#aeb8c2', true)
      disc(c, mx - 5, my - 23, 2, '#d6dee2', true)
      rect(c, mx, my - 32, 1, 5, '#d8a840')
      minaret(c, mx + 15, my, 44, '#ece0c4', 3)
      rect(c, mx + 15, my - 44, 1, 44, '#fbf0d8')
      // vadi yamacı: demiryolu
      const cliff = (x: number) => base + 12 - (44 + 20 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 430) / 260))) + 3 * Math.sin(x * 0.17) + 1.5 * Math.sin(x * 0.43)) * ease01((x - 430) / 40)
      ridgeFill(c, cliff, base + 12, '#b8a07a', '#86745e', '#f4dcae', 430, LAYER_W, 5, '#9c8a6e', 10)
      for (let i = 0; i < 22; i++) {
        const x = 450 + Math.floor(r() * 186)
        const y = Math.round(cliff(x)) + 3 + Math.floor(r() * 12)
        if (y >= base - 8) continue
        disc(c, x, y, 3, '#4a6e40')
        disc(c, x - 1, y - 1, 2, '#6e9450')
      }
      const tb = base - 4
      // taş istinat duvarı: sıra sıra kesme taş
      rect(c, 440, tb, 200, 16, '#a89478')
      rect(c, 440, tb, 200, 1, '#d8c4a0')
      for (let k = 1; k < 4; k++) {
        rect(c, 440, tb + k * 4, 200, 1, 'rgba(90,70,50,0.3)')
        for (let x = 440 + (k % 2) * 4; x < LAYER_W; x += 8) rect(c, x, tb + k * 4 - 3, 1, 3, 'rgba(90,70,50,0.25)')
      }
      // balast, travers, ray
      rect(c, 440, tb - 2, 200, 2, '#8a7c70')
      for (let x = 441; x < LAYER_W; x += 4) rect(c, x, tb - 3, 2, 1, '#6a4a32')
      rect(c, 440, tb - 4, 200, 1, '#6a6670')
      rect(c, 440, tb - 5, 200, 1, 'rgba(220,214,214,0.6)')
      // tünel ağzı: kesme taş portal, korniş, kemer taşları, kilit taşı, karanlık iç
      const px = 548
      const pt = tb - 30
      rect(c, px - 18, pt, 36, 26, '#c4ae88')
      rect(c, px - 18, pt, 3, 26, '#e4cea4')
      rect(c, px + 15, pt, 3, 26, '#927e64')
      for (let y = pt + 5; y < tb - 4; y += 5) rect(c, px - 18, y, 36, 1, 'rgba(110,90,66,0.3)')
      rect(c, px - 20, pt - 3, 40, 3, '#d8c29a')
      rect(c, px - 20, pt - 3, 40, 1, '#f6e2b8')
      rect(c, px - 8, tb - 18, 16, 14, '#2a2224')
      disc(c, px, tb - 18, 8, '#2a2224', true)
      for (let a = 0; a <= 8; a++) {
        const ang = (a / 8) * Math.PI
        rect(c, px + Math.round(Math.cos(ang) * 10) - 1, tb - 18 - Math.round(Math.sin(ang) * 10), 2, 2, a < 4 ? '#ecd6aa' : '#c8b08a')
      }
      rect(c, px - 1, tb - 30, 3, 4, '#f2dcb0')
      rect(c, px - 8, tb - 4, 16, 1, '#6a6670')
      // demir yol işareti: direk ve kırmızı-beyaz kol
      rect(c, 500, tb - 24, 1, 20, '#5a5a62')
      rect(c, 501, tb - 23, 6, 2, '#e8e0d4')
      rect(c, 503, tb - 23, 2, 2, '#c8302a')
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#8ab060')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8803)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7aa04a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#4e7a3a' : '#6e9a48')
        if (r() > 0.9) rect(c, x, base - h - 1, 1, 1, r() > 0.5 ? '#f6c8d4' : '#fff0f2')
      }
      // Osmaneli ayva bahçesi
      for (const [x, rr] of [[34, 12], [112, 14], [190, 11], [508, 13], [596, 12]] as const) orchardTree(c, x, base, rr, QUINCE, ['#e8c43a', '#fff08a'], x + 11)
      // ayva sepeti
      rect(c, 138, base - 5, 9, 5, '#a0703e')
      rect(c, 138, base - 5, 9, 1, '#c8945a')
      for (let k = 0; k < 4; k++) rect(c, 139 + k * 2, base - 7 + (k % 2), 2, 2, k % 2 ? '#e8c43a' : '#f2d250')
      // tahta çit
      for (let x = 222; x < 322; x += 4) rect(c, x, base - 7, 1, 7, '#8a6440')
      rect(c, 222, base - 5, 100, 1, '#a07a50')
      // Osmaneli konağı: taş zemin kat, ahşap karkaslı ak sıvalı çıkma, kafesli pencereler, kırma kiremit çatı
      const hx = 334
      const w = 40
      rect(c, hx, base - 12, w, 12, '#c8b496')
      rect(c, hx, base - 12, 2, 12, '#e6d2b0')
      rect(c, hx + w - 2, base - 12, 2, 12, '#9a866a')
      rect(c, hx + 6, base - 9, 5, 9, '#5a3e2a')
      rect(c, hx + 7, base - 10, 3, 1, '#5a3e2a')
      rect(c, hx + 26, base - 9, 4, 4, '#4a3a36')
      rect(c, hx - 3, base - 28, w + 6, 16, '#f2eadc')
      rect(c, hx - 3, base - 28, 2, 16, '#fffaf0')
      rect(c, hx + w + 1, base - 28, 2, 16, '#c8bca8')
      rect(c, hx - 3, base - 13, w + 6, 1, '#6a4a30')
      for (let k = 0; k <= 5; k++) rect(c, hx - 3 + k * 9, base - 28, 1, 16, '#7a5434')
      for (let k = 0; k < 4; k++) {
        rect(c, hx + 1 + k * 9, base - 25, 4, 7, '#4a3a36')
        rect(c, hx + 1 + k * 9, base - 26, 4, 1, '#7a5434')
        if (k % 2) rect(c, hx + 2 + k * 9, base - 23, 2, 2, '#f6c46a')
      }
      for (let i = 0; i < 8; i++) rect(c, hx - 5 + i * 2, base - 29 - i, w + 10 - i * 4, 1, i % 2 ? '#b85a3a' : '#a44e32')
      rect(c, hx - 5, base - 29, w + 10, 1, '#d87a52')
      rect(c, hx - 5, base - 28, w + 10, 1, 'rgba(60,30,20,0.35)')
      rect(c, hx + w - 8, base - 40, 3, 6, '#c8b496')
      rect(c, hx + w - 8, base - 40, 1, 6, '#e6d2b0')
    }),
  }
}

/** Çankırı: uzakta Ilgaz Dağı'nın çam örtülü koyu kütlesi ve karlı doruğu, önünde pembe-ak-okr tuz ve jips tepeleri; ortada kayalık
 *  tepede Çankırı Kalesi'nin surları, Taş Mektep'in iki katlı kesme taş cephesi ve alınlıklı girişi, Yaren gecesi ışığı yanan evler,
 *  sağda Tuz Mağarası'nın tabakalı pembe-ak tuz kayası, ahşap dikmeli galeri ağzı, ray ve tuz yüklü vagon; önde bozkır otu,
 *  pembe-ak tuz kristali öbekleri ve Ilgaz karaçamları */
function cankiriLayers(s: CityStyle, B: number): Layers {
  const SALT = ['#f4ece8', '#e6d0cc', '#faf4f0', '#dcc0bc', '#eedcd6']
  return {
    far: layer((c) => {
      const ilgaz = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const dx = (x - 230) / 150
        return B - 132 - 62 * Math.exp(-dx * dx) - 8 * Math.sin(t + 0.3) - 7 * Math.sin(t * 5 + 0.7) - 2.5 * Math.sin(t * 13 + 1.9)
      }
      ridgeFill(c, ilgaz, B, '#6a8484', '#4a6070', '#fde6cc', 0, LAYER_W, 7, '#56706e', 16)
      // çam örtüsü: seyrek, konumdan türeyen koyu benekler
      const rp = rng(8811)
      for (let x = 0; x < LAYER_W; x += 2) {
        const y = Math.round(ilgaz(x))
        for (let yy = Math.max(y + 6, B - 178); yy < B - 112; yy += 3) if (rp() > 0.74) rect(c, x + (rp() > 0.5 ? 1 : 0), yy, 2, 2 + (yy % 2), 'rgba(30,56,46,0.3)')
      }
      // kar: doruk ve oluklar
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(ilgaz(x))
        const line = B - 180 + 9 * Math.max(0, snowGully(x)) + 2 * Math.sin(x * 0.11)
        if (y >= line) continue
        const lit = ilgaz(x + 5) - ilgaz(x - 5) < 0
        rect(c, x, y, 1, Math.round(line - y), lit ? '#fbf6f2' : '#c4cede')
        rect(c, x, y, 1, 1, '#ffffff')
      }
      mist(c, B - 170, B - 112, '250,224,206', 0, 0.42)
      // tuz ve jips tepeleri: alçak, yumuşak okr-pembe bozkır tepeleri, yamacı izleyen soluk çizgiler
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 112 - 7 * Math.sin(t * 3 + 1) - 4 * Math.sin(t * 8 + 0.4) - 1.5 * Math.sin(t * 19)
      }
      ridgeFill(c, front, B, '#e2c0a8', '#bc9a94', '#fde6cc', 0, LAYER_W, 6, '#d0ae9c', 10)
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 70; yy += 5) rect(c, x, yy + Math.round(2 * Math.sin(x * 0.05 + yy)), 1, 1, (yy >> 2) % 2 ? 'rgba(255,240,232,0.35)' : 'rgba(170,110,110,0.2)')
      }
      for (let i = 0; i < 8; i++) rect(c, (i * 89 + 30) % LAYER_W, B - 238 + ((i * 31) % 56), 26 + (i % 3) * 18, 2, 'rgba(255,236,220,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8812)
      const base = B - 58
      const gy = base + 4
      // kale tepesi: kat kat çıkıntılı kaya
      const crag = (x: number) => base + 12 - 62 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 20) / 220))), 0.7) - 3 * Math.sin(x * 0.27) - 1.5 * Math.sin(x * 0.61)
      ridgeFill(c, crag, base + 12, '#bca894', '#86766e', '#f6e0c8', 0, 210, 5, '#a08e80', 10)
      for (let x = 2; x < 206; x++) {
        const y = crag(x)
        for (const d of [12, 22, 33]) {
          const yy = Math.round(y) + d + Math.round(Math.sin(x * 0.1) * 2)
          if ((x + d) % 9 < 6 && yy < base + 11) rect(c, x, yy, 1, 1, 'rgba(96,74,74,0.3)')
        }
      }
      for (let i = 0; i < 14; i++) {
        const x = 8 + Math.floor(r() * 196)
        const y = Math.round(crag(x)) + 6 + Math.floor(r() * 18)
        if (y >= base + 10) continue
        disc(c, x, y, 2, '#6a7a4a')
        rect(c, x - 1, y - 2, 2, 1, '#9aa66a')
      }
      // Çankırı Kalesi
      ridgeWall(c, crag, 52, 150, [52, 98, 148], '#d6c8b4', '#a29484', '#f2e6d4')
      // Taş Mektep: iki katlı kesme taş okul, sıra sıra kemerli pencere, öne çıkık alınlıklı giriş, kırma kiremit çatı
      const sx = 292
      const sw = 56
      const sh = 28
      const L = sx - sw / 2
      rect(c, L, gy - sh, sw, sh, '#dcc8a6')
      rect(c, L, gy - sh, 3, sh, '#f4e2c0')
      rect(c, L + sw - 3, gy - sh, 3, sh, '#a8927a')
      rect(c, L, gy - 15, sw, 1, '#c4ae8a')
      for (const row of [gy - 25, gy - 11]) {
        for (let k = 0; k < 6; k++) {
          const wx = L + 4 + k * 9 + (k > 2 ? 3 : 0)
          rect(c, wx, row, 3, 6, '#4a3e3a')
          rect(c, wx + 1, row - 1, 1, 1, '#4a3e3a')
          rect(c, wx - 1, row + 6, 5, 1, '#f0dcb8')
          if ((k + row) % 3 === 0) rect(c, wx + 1, row + 2, 1, 2, '#f6c46a')
        }
      }
      rect(c, sx - 6, gy - sh - 2, 12, sh + 2, '#e6d4b2')
      rect(c, sx - 6, gy - sh - 2, 2, sh + 2, '#fae8c6')
      for (let i = 0; i < 6; i++) rect(c, sx - 6 + i, gy - sh - 3 - i, 12 - i * 2, 1, i === 0 ? '#c4ae8a' : '#e6d4b2')
      rect(c, sx - 2, gy - 9, 4, 9, '#5a4030')
      rect(c, sx - 1, gy - 10, 2, 1, '#5a4030')
      rect(c, sx - 1, gy - 24, 3, 6, '#4a3e3a')
      for (let i = 0; i < 6; i++) rect(c, L - 2 + i * 3, gy - sh - 1 - i, sw + 4 - i * 6, 1, i % 2 ? '#a8563a' : '#94482e')
      rect(c, L - 2, gy - sh, sw + 4, 1, 'rgba(60,30,20,0.35)')
      // Yaren evleri: kerpiç ve ahşap, akşam ışığı yanan pencere
      for (const [x, w, h] of [[226, 14, 13], [244, 12, 11], [326, 13, 12], [343, 12, 10]] as const) {
        rect(c, x, gy - h, w, h, '#d4b896')
        rect(c, x, gy - h, 2, h, '#ecd2ae')
        rect(c, x + w - 2, gy - h, 2, h, '#a08668')
        rect(c, x, gy - h + 4, w, 1, '#7a5434')
        for (let i = 0; i < w / 2; i++) rect(c, x + i, gy - h - Math.round(i / 2), w - i * 2, 1, i % 2 ? '#a8563a' : '#94482e')
        rect(c, x + 3, gy - h + 6, 2, 3, '#f6c46a')
        rect(c, x + w - 5, gy - h + 6, 2, 3, '#4a3a32')
      }
      // Tuz Mağarası: pembe-ak tabakalı tuz kayası
      const salt = (x: number) => base + 12 - 64 * ease01((x - 372) / 50) - 8 * Math.sin(x * 0.05) - 3 * Math.sin(x * 0.19)
      strataBluff(c, salt, base + 12, SALT, -0.03, 372, LAYER_W)
      for (let i = 0; i < 44; i++) {
        const x = 380 + Math.floor(r() * 256)
        const y = Math.round(salt(x)) + 4 + Math.floor(r() * 40)
        if (y > base + 8) continue
        rect(c, x, y, 1, 1, '#ffffff')
        if (i % 3 === 0) {
          rect(c, x - 1, y, 3, 1, 'rgba(255,255,255,0.7)')
          rect(c, x, y - 1, 1, 3, 'rgba(255,255,255,0.7)')
        }
      }
      // galeri ağzı: ahşap dikmeler, başlık kirişi, karanlık içte fener
      const cx = 508
      rect(c, cx - 12, gy - 22, 24, 22, '#2e2628')
      disc(c, cx, gy - 22, 12, '#2e2628', true)
      rect(c, cx - 7, gy - 14, 14, 14, 'rgba(255,214,170,0.1)')
      rect(c, cx + 4, gy - 18, 2, 3, '#ffd27a')
      rect(c, cx - 13, gy - 22, 3, 22, '#7a5434')
      rect(c, cx - 13, gy - 22, 1, 22, '#a87a4c')
      rect(c, cx + 10, gy - 22, 3, 22, '#6a462c')
      rect(c, cx - 15, gy - 25, 30, 3, '#8a6240')
      rect(c, cx - 15, gy - 25, 30, 1, '#b4865a')
      // ray ve tuz yüklü vagon
      rect(c, 400, gy - 1, cx - 394, 1, '#5e5a64')
      for (let x = 401; x < cx + 6; x += 4) rect(c, x, gy, 2, 1, '#6a4a32')
      const vx = 452
      rect(c, vx, gy - 9, 16, 6, '#7a5a3e')
      rect(c, vx, gy - 9, 16, 1, '#a07a52')
      rect(c, vx + 1, gy - 6, 14, 1, '#5a3e2a')
      disc(c, vx + 8, gy - 9, 6, '#f2e6e2', true)
      disc(c, vx + 6, gy - 11, 3, '#ffffff', true)
      disc(c, vx + 3, gy - 2, 2, '#3a3438')
      disc(c, vx + 13, gy - 2, 2, '#3a3438')
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#6a8a5a')
      // çayır: ılık ot şeritleri ve seyrek çalı
      for (let yy = base + 14; yy < B; yy += 4)
        for (let x = (yy * 7) % 11; x < LAYER_W; x += 9 + ((x + yy) % 7)) rect(c, x, yy, 4 + (x % 3), 1, (x + yy) % 3 ? 'rgba(120,150,90,0.35)' : 'rgba(200,190,120,0.3)')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8813)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#8a9a5a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#7a844a' : '#a4a05c')
        if (r() > 0.93) rect(c, x, base - h - 1, 1, 1, '#fff6f4')
      }
      // tuz kristali öbekleri: pembe-ak prizmalar
      const crystals = (x0: number) => {
        for (const [dx, h, w] of [[0, 9, 3], [3, 13, 3], [6, 7, 2], [-3, 6, 2], [8, 10, 3]] as const) {
          const x = x0 + dx
          rect(c, x, base - h, w, h, '#ead6d2')
          rect(c, x, base - h, 1, h, '#ffffff')
          rect(c, x + w - 1, base - h, 1, h, '#c8a8a8')
          rect(c, x + 1, base - h - 1, Math.max(1, w - 2), 1, '#fff6f4')
        }
      }
      crystals(90)
      crystals(352)
      crystals(566)
      for (const [x, w] of [[150, 9], [400, 11], [520, 8]] as const) {
        disc(c, x, base, w >> 1, '#8a7c74', true)
        disc(c, x - 1, base - 1, (w >> 1) - 1, '#b0a29a', true)
        rect(c, x - 3, base - (w >> 1), 3, 1, '#e2d4cc')
      }
      for (const x of [30, 210, 452, 622]) tierPine(c, x, base, 24 + Math.floor(r() * 6), false)
    }),
  }
}

/** Iğdır: uzakta Ağrı Dağı (ovadan bakınca solda sivri Küçük Ağrı, sağda geniş tepeli Büyük Ağrı), karlı doruklar, kuzey yüzünde
 *  Ahora vadisinin koyu yarığı, önde kayısı bahçeleri ve kavak sıralı ova; ortada pamuk tarlası, kavak perdesi, kılıç biçimli beş
 *  sütunuyla Iğdır Şehitler Anıtı, kayısı ağaçları, damında kayısı kuruyan düz damlı evler ve Aras'ın bulanık yeşil suyu, söğütler;
 *  önde kayısı ağaçları, ak kozalı pamuk ve kayısı kasası */
function igdirLayers(s: CityStyle, B: number): Layers {
  const APRICOT: [string, string, string] = ['#3a5a2e', '#5a7e3a', '#8aa44c']
  const FRUIT: [string, string] = ['#f08a2a', '#ffc070']
  return {
    far: layer((c) => {
      const big = (x: number) => {
        const d = Math.sqrt(((x - 410) / 270) ** 2 + 0.0025) - 0.05
        return d >= 1 ? 0 : 150 * Math.pow(1 - d, 1.9)
      }
      const small = (x: number) => {
        const d = Math.abs(x - 160) / 140
        return d >= 1 ? 0 : 84 * Math.pow(1 - d, 1.5)
      }
      const ag = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 108 - Math.max(big(x), small(x), 10 + 4 * Math.sin(t * 3)) - 1.5 * Math.sin(t * 23) - Math.sin(t * 9)
      }
      ridgeFill(c, ag, B, '#aca6ca', '#7c7aa8', '#ffe2c6', 0, LAYER_W, 6, '#908cb6', 16)
      // Ahora vadisi: Büyük Ağrı'nın kuzey yüzünde aşağı açılan koyu yarık
      for (let y = B - 214; y < B - 110; y++) {
        const k = (y - (B - 214)) / 104
        const x0 = 432 + Math.round(k * 10)
        if (y < ag(x0)) continue
        rect(c, x0, y, 2 + Math.round(k * 12), 1, `rgba(64,52,96,${(0.4 - k * 0.15).toFixed(3)})`)
        rect(c, x0 - 1, y, 1, 1, 'rgba(255,230,210,0.25)')
      }
      // kar: iki doruk, oluklarda aşağı inen parmaklar
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(ag(x))
        const line = (big(x) >= small(x) ? B - 190 : B - 162) + 12 * Math.max(0, snowGully(x + 31)) + 2 * Math.sin(x * 0.07)
        if (y >= line) continue
        const lit = ag(x + 4) - ag(x - 4) < 0
        rect(c, x, y, 1, Math.round(line - y), lit ? '#fff6ee' : '#c6c8e2')
        rect(c, x, y, 1, 1, '#ffffff')
      }
      // doruğa takılmış bulut şeridi
      for (let i = 0; i < 5; i++) rect(c, 372 + i * 12, B - 238 + (i % 2) * 3, 44 - i * 5, 2, 'rgba(255,246,236,0.5)')
      mist(c, B - 150, B - 104, '252,212,172', 0, 0.5)
      // ova: kayısı bahçeleri, Aras, kavak sıraları
      const ova = B - 106
      rect(c, 0, ova, LAYER_W, B - ova, '#a8a466')
      rect(c, 0, ova, LAYER_W, 1, '#f0dca0')
      for (let y = ova + 2; y < ova + 22; y += 3)
        for (let x = (y * 5) % 4; x < LAYER_W; x += 4 + ((x + y) % 3)) rect(c, x, y, 2, 2, (x + y) % 3 ? 'rgba(90,120,60,0.5)' : 'rgba(240,150,60,0.55)')
      for (let x = 0; x < LAYER_W; x++) {
        const ry = ova + 12 + Math.round(2 * Math.sin(x * 0.03) + Math.sin(x * 0.09))
        rect(c, x, ry, 1, 2, '#8ab0a0')
        rect(c, x, ry, 1, 1, '#e4efe2')
      }
      for (let x = 20; x < LAYER_W; x += 23 + ((x * 3) % 13)) slimTree(c, x, ova + 3, 10 + (x % 4), 2, '#5e7a46', '#90a860')
    }),
    mid: layer((c) => {
      const base = B - 58
      const gy = base + 4
      const plain = (x: number) => base + 2 - 4 * Math.sin(x * 0.013 + 1) - 2 * Math.sin(x * 0.041)
      ridgeFill(c, plain, base + 12, '#a4b05a', '#7e8a4c', '#f2e2a0', 0, LAYER_W, 8, '#8e9a52', 6)
      // pamuk tarlası: yeşil sıralar, ak kozalar
      for (let x = 0; x < 200; x++) {
        const y = Math.round(plain(x))
        for (let yy = y + 2; yy < base + 12; yy += 3) {
          rect(c, x, yy, 1, 1, 'rgba(70,100,50,0.45)')
          if ((x * 7 + yy * 3) % 11 === 0) rect(c, x, yy - 1, 1, 1, '#fbf8f0')
        }
      }
      // rüzgâr perdesi kavakları
      for (let x = 204; x < 252; x += 9) slimTree(c, x, Math.round(plain(x)) + 2, 24 + ((x * 7) % 9), 3, '#4a6a3a', '#7e9e56')
      // kayısı ağaçları
      for (const [x, rr] of [[270, 8], [372, 9], [394, 7]] as const) orchardTree(c, x, Math.round(plain(x)) + 3, rr, APRICOT, FRUIT, x)
      // Iğdır Şehitler Anıtı: basamaklı kaide, beş kılıç; uçları tepede buluşur, kabzaları dipte
      const ax = 320
      const ab = gy
      rect(c, ax - 24, ab - 4, 48, 4, '#9a8e88')
      rect(c, ax - 24, ab - 4, 48, 1, '#d4c8c0')
      rect(c, ax - 18, ab - 8, 36, 4, '#b0a49c')
      rect(c, ax - 18, ab - 8, 36, 1, '#e4d8d0')
      for (const bx of [-14, -7, 0, 7, 14]) {
        const h = 92 - Math.abs(bx) * 0.6
        for (let i = 0; i < h; i++) {
          const f = i / h
          const x = ax + bx * (1 - f)
          const w = f > 0.92 ? 1 : f > 0.75 ? 2 : 3
          const y = ab - 8 - i
          rect(c, Math.round(x - w / 2), y, w, 1, bx < 0 ? '#e4dcd8' : bx > 0 ? '#a49ca4' : '#ccc4c4')
          if (w > 1) rect(c, Math.round(x - w / 2), y, 1, 1, '#fff6ee')
        }
        const gh = Math.round(h * 0.16)
        rect(c, ax + bx - 3, ab - 8 - gh, 7, 2, '#7a6e6a')
        rect(c, ax + bx - 3, ab - 8 - gh, 7, 1, '#c8bcb4')
        rect(c, ax + bx - 1, ab - 8 - gh + 2, 2, gh - 2, '#6a5e5a')
      }
      // düz damlı evler, damda kuruyan kayısı
      for (const [x, w, h] of [[410, 14, 11], [427, 12, 9]] as const) {
        rect(c, x, gy - h, w, h, '#d8bc98')
        rect(c, x, gy - h, 2, h, '#f0d6b0')
        rect(c, x + w - 2, gy - h, 2, h, '#a88a6a')
        rect(c, x - 1, gy - h - 1, w + 2, 1, '#8a6a4a')
        for (let k = 0; k < w; k += 2) rect(c, x + k, gy - h - 2, 1, 1, k % 4 ? '#f08a2a' : '#ffb050')
        rect(c, x + 3, gy - h + 3, 2, 3, '#4a3a32')
        rect(c, x + w - 5, gy - h + 3, 2, 3, '#f6c46a')
      }
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#a4b05a')
      // Aras: bulanık yeşil su, kıyıda söğüt ve kavak
      const rv = gy + 2
      rect(c, 446, rv, 194, 7, '#7aa290')
      rect(c, 446, rv, 194, 1, '#e2eee0')
      rect(c, 446, rv + 4, 194, 1, 'rgba(60,100,90,0.4)')
      for (let i = 0; i < 12; i++) rect(c, 452 + ((i * 53) % 180), rv + 2 + (i % 3), 4 + (i % 3) * 3, 1, 'rgba(240,248,236,0.55)')
      for (const x of [470, 540, 610]) orchardTree(c, x, rv + 1, 10, ['#4e6e3a', '#6e8e48', '#9ab060'], null, x)
      for (const x of [502, 512, 576, 586]) slimTree(c, x, rv + 1, 28, 3, '#4a6a3a', '#7e9e56')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8823)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#8a9a48')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#7a8a3a' : '#a8a04a')
        if (r() > 0.93) rect(c, x, base - h - 1, 1, 1, r() > 0.5 ? '#f6a040' : '#fbf8f0')
      }
      for (const [x, rr] of [[40, 13], [160, 12], [470, 14], [590, 12]] as const) orchardTree(c, x, base, rr, APRICOT, FRUIT, x + 7)
      // pamuk: alçak yeşil çalı, ak koza
      for (let k = 0; k < 9; k++) {
        const x = 250 + k * 9
        disc(c, x, base - 3, 3, '#4e6a34')
        disc(c, x - 1, base - 4, 2, '#6e8a44')
        for (const [dx, dy] of [[-2, -6], [1, -4], [2, -7]] as const) {
          rect(c, x + dx, base + dy, 2, 2, '#fbf8f0')
          rect(c, x + dx + 1, base + dy + 1, 1, 1, '#d8d0c4')
        }
      }
      // kayısı kasası
      rect(c, 520, base - 6, 13, 6, '#a07a4a')
      rect(c, 520, base - 4, 13, 1, '#7a5634')
      rect(c, 520, base - 6, 1, 6, '#c8a06a')
      for (let k = 0; k < 6; k++) rect(c, 521 + k * 2, base - 8 + (k % 2), 2, 2, k % 2 ? '#f08a2a' : '#ffa848')
    }),
  }
}

/** Osmaniye: uzakta Amanos (Nur) Dağları'nın mavi-yeşil sırtları, omzunda Zorkun yaylasının evleri ve sisi, önde Toros çam ormanı ve
 *  Aslantaş baraj gölünün aynası, gölde ormanlı Karatepe yarımadası; ortada sarp kayada Hemite Kalesi'nin surları, Kastabala'nın
 *  sütunlu yolu, Karatepe'nin kabartmalı bazalt ortostatları ve kapı yanlarındaki aslanlar, çamlar; önde kızıl topraklı yer fıstığı
 *  tarlası, sökülmüş kabuklu fıstık yığını ve çuvalı, pembe çiçekli zakkum, Toros çamları */
function osmaniyeLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 168 - 18 * Math.sin(t * 2 + 1.2) - 8 * Math.sin(t * 5 + 0.3) - 2 * Math.sin(t * 14)
      }
      ridgeFill(c, back, B, '#98b0b4', '#768ea2', '#fde4be', 0, LAYER_W, 7, '#869eaa', 18)
      // Zorkun yaylası: sırtın omzunda ak duvarlı, kırmızı damlı yayla evleri
      for (const x of [118, 126, 135, 148]) {
        const y = Math.round(back(x)) + 7
        rect(c, x, y, 3, 2, '#f4ece0')
        rect(c, x, y - 1, 3, 1, '#b8665a')
      }
      mist(c, B - 182, B - 104, '246,236,222', 0, 0.55)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 128 - 14 * Math.sin(t * 3 + 2.2) - 5 * Math.sin(t * 7 + 0.9) - 1.5 * Math.sin(t * 19)
      }
      ridgeFill(c, front, B, '#5e8a5a', '#46705a', '#e6e2a8', 0, LAYER_W, 6, '#527c56', 12)
      for (let x = 0; x < LAYER_W; x += 3) {
        const y = Math.round(front(x))
        for (let yy = y + 3; yy < B - 104; yy += 4) if ((x * 13 + yy * 7) % 5 < 2) rect(c, x, yy, 2, 3, 'rgba(34,64,44,0.45)')
      }
      // Aslantaş baraj gölü ve Karatepe yarımadası
      const lake = B - 104
      rect(c, 0, lake, LAYER_W, 14, '#5a9ea2')
      rect(c, 0, lake, LAYER_W, 1, '#d8f0e8')
      rect(c, 0, lake + 1, LAYER_W, 3, '#6eaeb0')
      for (let i = 0; i < 30; i++) rect(c, (i * 67) % LAYER_W, lake + 4 + ((i * 13) % 9), 5 + (i % 4) * 4, 1, 'rgba(230,246,240,0.5)')
      for (let x = -46; x <= 46; x++) {
        const h = Math.round(9 * Math.sqrt(1 - (x * x) / 2116))
        rect(c, 300 + x, lake + 4 - h, 1, h + 2, '#3e6a48')
        if (x < 0) rect(c, 300 + x, lake + 4 - h, 1, 1, '#6a9a5e')
      }
      rect(c, 256, lake + 6, 88, 2, 'rgba(40,80,60,0.35)')
      rect(c, 0, lake + 14, LAYER_W, B - lake - 14, '#7a9a5a')
      for (let i = 0; i < 8; i++) rect(c, (i * 103 + 50) % LAYER_W, B - 242 + ((i * 27) % 56), 30 + (i % 3) * 18, 2, 'rgba(255,232,200,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8832)
      const base = B - 58
      const gy = base + 4
      // Hemite Kalesi: sarp kalker kaya, sırtta sur ve burçlar
      const crag = (x: number) => base + 12 - 66 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 10) / 190))), 0.65) - 4 * Math.sin(x * 0.23) - 1.5 * Math.sin(x * 0.7)
      ridgeFill(c, crag, base + 12, '#c4b496', '#8a7e74', '#f8e4c0', 0, 180, 5, '#a69a86', 10)
      for (let i = 0; i < 18; i++) {
        const x = 6 + Math.floor(r() * 170)
        const y = Math.round(crag(x)) + 5 + Math.floor(r() * 20)
        if (y >= base + 10) continue
        disc(c, x, y, 2, '#4e7a44')
        rect(c, x - 1, y - 2, 2, 1, '#86a85a')
      }
      ridgeWall(c, crag, 40, 140, [42, 90, 138], '#dccaa8', '#a8977e', '#f4e4c4')
      // Kastabala: sütunlu yol; kimi sütun yarım, başlıklar, yer yer arşitrav, yerde düşmüş tambur
      rect(c, 188, gy - 2, 124, 2, '#d8c8a8')
      rect(c, 188, gy - 2, 124, 1, '#f4e6c8')
      const HS = [26, 26, 14, 26, 26, 9, 26, 26, 20, 26, 26]
      for (let k = 0; k < HS.length; k++) {
        const x = 194 + k * 11
        const h = HS[k]
        rect(c, x, gy - 2 - h, 3, h, '#ece0c6')
        rect(c, x, gy - 2 - h, 1, h, '#fff6e2')
        rect(c, x + 2, gy - 2 - h, 1, h, '#b8a888')
        if (h === 26) {
          rect(c, x - 1, gy - 30, 5, 2, '#e2d4b6')
          rect(c, x - 1, gy - 30, 5, 1, '#fffaea')
        }
      }
      for (const k of [0, 3, 6]) {
        const x = 193 + k * 11
        rect(c, x, gy - 33, 16, 3, '#e6d8ba')
        rect(c, x, gy - 33, 16, 1, '#fff8e8')
        rect(c, x, gy - 30, 16, 1, 'rgba(120,100,80,0.35)')
      }
      rect(c, 262, gy - 5, 8, 3, '#d8c8a8')
      rect(c, 262, gy - 5, 8, 1, '#f4e6c8')
      // Karatepe: kabartmalı bazalt ortostat sıraları
      const kx = 404
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const x = side < 0 ? kx - 34 - k * 11 : kx + 24 + k * 11
          rect(c, x, gy - 16, 10, 16, '#46424a')
          rect(c, x, gy - 16, 1, 16, '#7a7480')
          rect(c, x + 9, gy - 16, 1, 16, '#2e2a32')
          rect(c, x, gy - 16, 10, 1, '#8a8490')
          // kabartma: yürüyen figür
          const f = '#6e6a76'
          rect(c, x + 4, gy - 13, 2, 2, f)
          rect(c, x + 4, gy - 11, 2, 5, f)
          rect(c, x + 3, gy - 6, 1, 3, f)
          rect(c, x + 6, gy - 6, 1, 3, f)
          rect(c, x + 3 + ((k + side) & 1) * 3, gy - 10, 1, 1, f)
        }
      }
      // kapı yanlarında aslanlar: sövedeki bazalt bloktan öne çıkan baş, açık ağız, ak taş göz, yele, pençe
      const lion = (x: number, dir: number) => {
        rect(c, x - 6, gy - 22, 12, 22, '#3e3a42')
        rect(c, x - 6, gy - 22, 2, 22, '#6a6472')
        rect(c, x + 4, gy - 22, 2, 22, '#2a2630')
        rect(c, x - 6, gy - 22, 12, 1, '#8a8490')
        for (let k = 0; k < 5; k++) rect(c, x - 3, gy - 17 + k * 3, 6, 1, '#56505a')
        const hx = x + dir * 8
        // yele: başın çevresinde kabartma halka
        disc(c, hx, gy - 21, 7, '#4e4852')
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2
          rect(c, hx + Math.round(Math.cos(a) * 6), gy - 21 + Math.round(Math.sin(a) * 6), 2, 2, '#6a6472')
        }
        rect(c, hx - 4, gy - 25, 8, 9, '#46424a')
        rect(c, hx - 4, gy - 25, 8, 1, '#9a94a0')
        rect(c, hx - 4, gy - 25, 1, 9, '#7a7480')
        rect(c, hx - 3 + (dir > 0 ? 0 : 4), gy - 27, 2, 2, '#56505a')
        rect(c, hx + dir * 2, gy - 22, 1, 1, '#f4ead8')
        rect(c, hx + (dir > 0 ? 1 : -4), gy - 19, 4, 3, '#1e1a22')
        rect(c, hx + (dir > 0 ? 4 : -4), gy - 19, 1, 1, '#f4ead8')
        rect(c, hx + (dir > 0 ? 4 : -4), gy - 17, 1, 1, '#f4ead8')
        rect(c, hx - 3, gy - 5, 6, 5, '#46424a')
        rect(c, hx - 3, gy - 5, 6, 1, '#8a8490')
        for (let k = 0; k < 3; k++) rect(c, hx - 2 + k * 2, gy - 1, 1, 1, '#2a2630')
      }
      lion(kx - 10, -1)
      lion(kx + 10, 1)
      rect(c, kx - 4, gy - 24, 8, 24, '#26222a')
      rect(c, kx - 6, gy - 26, 12, 2, '#56505a')
      rect(c, kx - 6, gy - 1, 12, 1, '#8a8490')
      // Toros çamları
      for (const x of [172, 330, 352, 476, 498, 556, 604, 628]) tierPine(c, x, gy + 2, 20 + Math.floor(r() * 10), false)
      rect(c, 0, base + 12, LAYER_W, B - base, s.mid)
      rect(c, 0, base + 12, LAYER_W, 1, '#7aa04a')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8833)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7a9a48')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#4a7238' : '#6a9244')
      }
      // yer fıstığı tarlası: kızıl toprak sıraları, alçak yuvarlak yapraklı öbekler, sarı çiçek
      for (const [x0, x1] of [[150, 300], [420, 560]] as const) {
        rect(c, x0, base - 1, x1 - x0, 3, '#8a4e34')
        rect(c, x0, base - 1, x1 - x0, 1, '#b46a46')
        for (let x = x0 + 3; x < x1 - 2; x += 6) {
          disc(c, x, base - 3, 3, '#3e6a32')
          disc(c, x - 1, base - 4, 2, '#5e8a3e')
          rect(c, x - 2, base - 6, 2, 1, '#8ab052')
          if ((x >> 1) % 3 === 0) rect(c, x + 1, base - 5, 1, 1, '#f0d048')
        }
      }
      // sökülmüş fıstık yığını ve çuval: kabuklu fıstık taneleri
      for (let i = 0; i < 6; i++) {
        const w = Math.round(9 - i * 1.5)
        rect(c, 330 - w, base - i, w * 2, 1, i % 2 ? '#c89a62' : '#b8864e')
        rect(c, 330 - w, base - i, Math.max(1, w >> 1), 1, '#e2bc84')
      }
      for (let k = 0; k < 10; k++) rect(c, 323 + ((k * 5) % 14), base - 1 - (k % 4), 2, 1, '#ead0a0')
      rect(c, 344, base - 10, 8, 10, '#d8c49a')
      rect(c, 344, base - 10, 2, 10, '#f0e0ba')
      rect(c, 350, base - 10, 2, 10, '#a8946e')
      rect(c, 345, base - 12, 6, 2, '#c8b48a')
      rect(c, 346, base - 11, 4, 1, '#8a6a44')
      // zakkum: pembe çiçekli çalı
      for (const x of [60, 390, 600]) {
        disc(c, x, base - 6, 7, '#3e6a3a')
        disc(c, x - 2, base - 8, 5, '#5a8a46')
        for (let k = 0; k < 10; k++) rect(c, x - 6 + ((k * 7) % 12), base - 12 + ((k * 5) % 9), 2, 2, k % 2 ? '#f08aa8' : '#ffc0d0')
      }
      for (const x of [20, 236, 586]) tierPine(c, x, base, 24 + Math.floor(r() * 6), false)
    }),
  }
}

/** Düzce: uzakta Bolu Dağları'nın sisli mavi sırtları, önünde fındık bahçeli yeşil yamaçlar ve dibinde Karadeniz; ortada Akçakoca
 *  burnunda Ceneviz Kalesi'nin yıkık surları ve köpüklü dalgalar, ormanlık yarda Güzeldere Şelalesi'nin ak suyu ve köpüklü havuzu,
 *  Efteni Gölü'nün sazlığı, kuş gözlem kulesi ve sığ suda turna; önde fındık ocakları, harmanda kuruyan fındık, kara lahana
 *  bahçesi ve saçağında mısır dizileri asılı ahşap ev */
function duzceLayers(s: CityStyle, B: number): Layers {
  const HAZEL: [string, string, string] = ['#2a5a2e', '#438a3a', '#7ab44c']
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 166 - 16 * Math.sin(t * 2 + 0.4) - 7 * Math.sin(t * 5 + 1.7) - 2 * Math.sin(t * 13)
      }
      ridgeFill(c, back, B, '#9ab4c6', '#7a92b0', '#fbe6c4', 0, LAYER_W, 7, '#88a0b8', 18)
      mist(c, B - 184, B - 120, '236,240,230', 0, 0.5)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 128 - 13 * Math.sin(t * 3 + 0.7) - 5 * Math.sin(t * 8 + 2) - 1.5 * Math.sin(t * 19)
      }
      ridgeFill(c, front, B, '#62a052', '#467a56', '#eaeea8', 0, LAYER_W, 6, '#548c52', 12)
      // fındık bahçeleri: yamaçta sıra sıra yuvarlak ocaklar, tepesi ışıkta
      for (let x = 0; x < LAYER_W; x += 4) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 110; yy += 4)
          if ((x * 7 + yy * 3) % 9 < 4) {
            rect(c, x + ((yy >> 2) & 1) * 2, yy, 3, 2, 'rgba(34,72,40,0.42)')
            rect(c, x + ((yy >> 2) & 1) * 2, yy, 1, 1, 'rgba(150,200,96,0.4)')
          }
      }
      // Karadeniz: koyu mavi, ufukta açık çizgi, kayan pırıltılar ve uzakta iki balıkçı teknesi
      const sea = B - 106
      rect(c, 0, sea, LAYER_W, B - sea, '#3a84a4')
      rect(c, 0, sea, LAYER_W, 1, '#e2f2ee')
      rect(c, 0, sea + 1, LAYER_W, 3, '#58a0b8')
      rect(c, 0, sea + 4, LAYER_W, 2, 'rgba(255,236,200,0.18)')
      for (let i = 0; i < 34; i++) rect(c, (i * 71 + 13) % LAYER_W, sea + 6 + ((i * 17) % 50), 5 + (i % 4) * 4, 1, i % 3 ? 'rgba(220,240,240,0.45)' : 'rgba(255,246,220,0.6)')
      for (const bx of [210, 520]) {
        rect(c, bx, sea + 10, 9, 2, '#f2ece0')
        rect(c, bx + 1, sea + 12, 7, 1, '#b8463a')
        rect(c, bx + 4, sea + 5, 1, 5, '#6a5040')
      }
      for (let i = 0; i < 8; i++) rect(c, (i * 97 + 30) % LAYER_W, B - 244 + ((i * 31) % 56), 26 + (i % 3) * 18, 2, 'rgba(255,236,206,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8841)
      const base = B - 58
      const gy = base + 12
      // denizde Akçakoca burnu: dalga köpüğü burnun dibinde
      rect(c, 0, gy, 200, B - gy, '#3a84a4')
      rect(c, 0, gy, 200, 2, '#7ab8c8')
      for (let i = 0; i < 18; i++) rect(c, (i * 37) % 196, gy + 4 + ((i * 11) % 14), 6 + (i % 3) * 3, 1, 'rgba(230,246,246,0.55)')
      const head = (x: number) => gy - 52 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 24) / 214))), 0.7) - 3 * Math.sin(x * 0.27) - 1.2 * Math.sin(x * 0.9)
      ridgeFill(c, head, gy, '#aea48c', '#7a7474', '#f6e2bc', 0, 190, 5, '#948a7e', 9)
      // burnun tepesi yeşil, yamacı yosun ve çalı
      for (let x = 0; x < 190; x++) {
        const y = Math.round(head(x))
        if (y >= gy - 1) continue
        rect(c, x, y, 1, 3 + ((x * 5) % 3), x % 5 ? '#5e9446' : '#7aac52')
      }
      for (let i = 0; i < 14; i++) {
        const x = 8 + Math.floor(r() * 176)
        const y = Math.round(head(x)) + 8 + Math.floor(r() * 18)
        if (y >= gy - 3) continue
        disc(c, x, y, 2, '#4a7a40')
        rect(c, x - 1, y - 2, 2, 1, '#86ac5a')
      }
      // köpük: kayanın dibine vuran dalgalar
      for (let x = 0; x < 196; x += 3) {
        const h = 2 + ((x * 7) % 4)
        rect(c, x, gy - h + 2, 3, h, 'rgba(244,250,248,0.7)')
      }
      // Ceneviz Kalesi: yıkık sur, dişleri kırık; tek ayakta kalan burç ve mazgal penceresi
      for (let x = 40; x < 132; x++) {
        const y = Math.round(head(x)) + 2
        const ruin = Math.round(9 + 4 * Math.sin(x * 0.31) + 3 * Math.sin(x * 0.83 + 1) - (x > 92 && x < 104 ? 9 : 0))
        if (ruin <= 1) continue
        rect(c, x, y - ruin, 1, ruin, x < 86 ? '#d0c4a6' : '#a89c86')
        if (x % 6 === 0) rect(c, x, y - ruin + 3, 1, 1, 'rgba(90,80,70,0.35)')
        rect(c, x, y - ruin, 1, 1, x < 86 ? '#f4e6c4' : '#c8bca4')
      }
      const tx = 72
      const ty = Math.round(head(tx)) + 2
      rect(c, tx - 6, ty - 28, 13, 28, '#d4c8aa')
      rect(c, tx - 6, ty - 28, 3, 28, '#f2e4c2')
      rect(c, tx + 4, ty - 28, 3, 28, '#9e927c')
      for (const [dx, h] of [[-6, 3], [-2, 5], [2, 2], [5, 4]] as const) rect(c, tx + dx, ty - 28 - h, 3, h, dx < 2 ? '#d4c8aa' : '#a89c86')
      rect(c, tx - 1, ty - 20, 2, 5, '#3e3434')
      rect(c, tx - 1, ty - 10, 3, 6, '#3e3434')
      for (let y = ty - 24; y < ty; y += 4) rect(c, tx - 6, y, 13, 1, 'rgba(110,96,80,0.3)')
      // Güzeldere: ormanlık yar, şelalenin ak suyu, köpüklü havuz
      const cliff = (x: number) => gy - (70 + 8 * Math.sin(x * 0.05) + 3 * Math.sin(x * 0.21)) * ease01((x - 212) / 26) * ease01((410 - x) / 26)
      ridgeFill(c, cliff, gy, '#8e8a76', '#66665e', '#e8dcb0', 206, 416, 5, '#787668', 14)
      for (let x = 210; x < 414; x++) {
        const y = Math.round(cliff(x))
        if (y >= gy - 2) continue
        if ((x * 13) % 7 < 2) rect(c, x, y + 6, 1, Math.round((gy - y) * 0.5), 'rgba(70,110,60,0.3)')
        if ((x * 11) % 5 === 0) rect(c, x, y + 2, 1, gy - y - 4, 'rgba(50,48,52,0.12)')
      }
      // yarın tepesinde kayın ve gürgen: yuvarlak koyu taçlar
      for (let x = 214; x < 412; x += 9 + (x % 5)) {
        const y = Math.round(cliff(x))
        if (y > gy - 30) continue
        disc(c, x, y - 4, 7, '#2e5a34')
        disc(c, x - 1, y - 6, 5, '#46784a')
        disc(c, x - 3, y - 8, 2, '#76a456')
      }
      const fx = 312
      const ftop = Math.round(cliff(fx)) + 2
      for (let y = ftop; y < gy - 4; y++) {
        const w = 6 + Math.round((y - ftop) * 0.08)
        rect(c, fx - (w >> 1), y, w, 1, '#bfe2e6')
        rect(c, fx - (w >> 1) + 1, y, 2, 1, '#f2fbfb')
        if ((y * 7) % 5 < 2) rect(c, fx + (w >> 1) - 2, y, 1, 1, '#8ec4cc')
      }
      rect(c, fx - 3, ftop - 1, 7, 1, '#e6f6f6')
      rect(c, fx - 18, gy - 4, 36, 4, '#5ea4b4')
      rect(c, fx - 18, gy - 4, 36, 1, '#d6f0f0')
      for (let k = 0; k < 9; k++) disc(c, fx - 12 + k * 3, gy - 5 - (k % 3), 2 + (k % 2), 'rgba(246,252,252,0.55)')
      disc(c, fx, gy - 10, 8, 'rgba(240,250,250,0.22)')
      // Efteni Gölü: sığ ayna su, sazlık, kuş gözlem kulesi, turna
      rect(c, 420, gy - 5, 220, 5, '#7ab0b8')
      rect(c, 420, gy - 5, 220, 1, '#e4f2ea')
      for (let i = 0; i < 12; i++) rect(c, 428 + ((i * 53) % 200), gy - 3 + (i % 2), 8 + (i % 3) * 4, 1, 'rgba(250,240,214,0.5)')
      for (let x = 416; x < LAYER_W; x += 3) {
        if ((x * 7) % 11 < 4) continue
        const h = 6 + ((x * 5) % 7)
        rect(c, x, gy - 4 - h, 1, h, x % 2 ? '#7a8a48' : '#9aa456')
        if ((x * 3) % 7 === 0) rect(c, x, gy - 6 - h, 1, 2, '#6a4a2e')
      }
      const kx = 486
      for (const dx of [-5, 5]) rect(c, kx + dx, gy - 30, 1, 28, '#6e4c32')
      rect(c, kx - 4, gy - 20, 8, 1, '#8a6440')
      rect(c, kx - 4, gy - 12, 8, 1, '#8a6440')
      rect(c, kx - 8, gy - 32, 17, 2, '#8a6440')
      rect(c, kx - 7, gy - 38, 15, 6, '#a07a50')
      rect(c, kx - 7, gy - 38, 2, 6, '#c49a6a')
      rect(c, kx - 4, gy - 36, 9, 2, '#3e3030')
      for (let i = 0; i < 5; i++) rect(c, kx - 9 + i, gy - 39 - i, 19 - i * 2, 1, i % 2 ? '#7a4e32' : '#6a422a')
      // turna: sığ suda uzun bacaklı, boynu kıvrık
      const crane = (x: number, dir: number) => {
        rect(c, x, gy - 8, 1, 6, '#3a3434')
        rect(c, x + 2, gy - 8, 1, 6, '#3a3434')
        rect(c, x - 1, gy - 13, 6, 5, '#c8ccd2')
        rect(c, x - 1, gy - 13, 6, 1, '#f0f2f4')
        rect(c, x + (dir > 0 ? -2 : 4), gy - 12, 3, 3, '#3a3a40')
        rect(c, x + (dir > 0 ? 4 : 0), gy - 19, 1, 6, '#b8bcc4')
        rect(c, x + (dir > 0 ? 4 : -1), gy - 21, 2, 2, '#2e2a2e')
        rect(c, x + (dir > 0 ? 4 : 0), gy - 22, 1, 1, '#c8302a')
        rect(c, x + (dir > 0 ? 6 : -2), gy - 20, 2, 1, '#6a5a4a')
      }
      crane(548, 1)
      crane(600, -1)
      // söğütler
      for (const x of [430, 626]) {
        rect(c, x, gy - 14, 2, 10, '#5a4232')
        disc(c, x + 1, gy - 20, 8, '#5e8a44')
        disc(c, x - 1, gy - 22, 5, '#86ac5a')
        for (let i = -8; i <= 8; i += 2) rect(c, x + 1 + i, gy - 20 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.6), 1, 6 + (i & 3), i % 4 ? '#6e9a4a' : '#94b862')
      }
      rect(c, 200, gy, LAYER_W - 200, B - gy, s.mid)
      rect(c, 200, gy, LAYER_W - 200, 1, '#88b860')
      // kıyı: denizden çimene eğimli kum şeridi (sert dikey kesik kalmasın)
      for (let x = 168; x < 212; x++) {
        const d = Math.round(Math.max(0, 200 - x) * 0.45)
        rect(c, x, gy + d, 1, B - gy - d, x < 196 ? '#d8c8a0' : s.mid)
        rect(c, x, gy + d, 1, 1, x < 196 ? '#f4e8c4' : '#88b860')
        if (x < 200) rect(c, x, gy + d - 1, 1, 1, 'rgba(244,250,248,0.6)')
      }
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8843)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7aac4a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#4a8238' : '#6aa448')
      }
      // fındık ocakları: tek kökten açılan çok gövdeli çalı, iri yuvarlak yaprak, yeşil kabuklu salkımlar
      const hazel = (x: number, sz: number, seed: number) => {
        const rr = rng(seed)
        for (const dx of [-4, -1, 2, 5]) {
          for (let i = 0; i < sz; i++) rect(c, x + dx + Math.round((dx * i) / (sz * 2)), base - i, 1, 1, '#6a4a34')
        }
        for (let k = 0; k < 6; k++) {
          const ox = Math.round((rr() - 0.5) * sz * 1.4)
          const oy = Math.round(base - sz - rr() * sz * 0.6)
          disc(c, x + ox, oy, Math.round(sz * 0.45), HAZEL[0])
          disc(c, x + ox - 1, oy - 1, Math.round(sz * 0.32), HAZEL[1])
          rect(c, x + ox - 2, oy - Math.round(sz * 0.3), 2, 1, HAZEL[2])
        }
        for (let k = 0; k < 6; k++) {
          const nx = x + Math.round((rr() - 0.5) * sz * 1.4)
          const ny = Math.round(base - sz * 0.8 - rr() * sz * 0.7)
          rect(c, nx, ny, 2, 2, '#8a6a3e')
          rect(c, nx - 1, ny - 1, 4, 1, '#9ac05a')
          rect(c, nx, ny, 1, 1, '#c09a64')
        }
      }
      for (const [x, sz] of [[28, 16], [120, 14], [470, 15], [592, 17]] as const) hazel(x, sz, x + 5)
      // harman: bezin üstünde kuruyan kahverengi fındık, tırmık ve çuval
      rect(c, 190, base - 2, 64, 3, '#d8d2c0')
      rect(c, 190, base - 2, 64, 1, '#f2ece0')
      for (let k = 0; k < 40; k++) rect(c, 193 + ((k * 13) % 58), base - 2 + (k % 2), 2, 1, k % 3 ? '#a8703e' : '#c8904e')
      rect(c, 262, base - 11, 8, 11, '#c8b48a')
      rect(c, 262, base - 11, 2, 11, '#e6d6ae')
      rect(c, 268, base - 11, 2, 11, '#9a865e')
      rect(c, 263, base - 13, 6, 2, '#b8a47a')
      for (let k = 0; k < 3; k++) rect(c, 264 + k * 2, base - 14, 2, 1, '#b07a44')
      seg(c, 176, base - 16, 186, base - 1, '#8a6440')
      rect(c, 184, base - 2, 7, 1, '#6a4a30')
      // kara lahana bahçesi: uzun saplı, koyu mavi-yeşil iri yapraklı lahanalar; tahta çit
      for (let x = 290; x < 380; x += 4) rect(c, x, base - 8, 1, 8, '#8a6440')
      rect(c, 290, base - 6, 90, 1, '#a07a50')
      for (let x = 296; x < 376; x += 11) {
        const h = 9 + ((x * 3) % 5)
        rect(c, x, base - h, 1, h, '#5a7a4a')
        for (const [dx, dy, w] of [[-4, 0, 4], [1, -2, 4], [-3, -5, 3], [1, -6, 3], [-1, -9, 2]] as const) {
          rect(c, x + dx, base - h + 4 + dy, w, 2, '#244a3e')
          rect(c, x + dx, base - h + 4 + dy, w, 1, '#3e6e58')
        }
      }
      // ahşap ev: taş temel, ahşap karkas, kiremit çatı; saçakta sarı mısır dizileri
      const hx = 396
      const w = 46
      rect(c, hx, base - 8, w, 8, '#9a9080')
      rect(c, hx, base - 8, 2, 8, '#bab0a0')
      rect(c, hx, base - 26, w, 18, '#a8764a')
      rect(c, hx, base - 26, 2, 18, '#c8945e')
      rect(c, hx + w - 2, base - 26, 2, 18, '#7a5234')
      for (let y = base - 24; y < base - 8; y += 3) rect(c, hx, y, w, 1, 'rgba(90,56,32,0.35)')
      for (const dx of [6, 30]) {
        rect(c, hx + dx, base - 22, 6, 7, '#3e3030')
        rect(c, hx + dx - 1, base - 23, 8, 1, '#e8dcc0')
        rect(c, hx + dx + 1, base - 20, 2, 2, '#f6c46a')
      }
      rect(c, hx + 18, base - 18, 7, 10, '#5a3a26')
      for (let i = 0; i < 8; i++) rect(c, hx - 5 + i * 2, base - 27 - i, w + 10 - i * 4, 1, i % 2 ? '#b85a3a' : '#a44e32')
      rect(c, hx - 5, base - 27, w + 10, 1, '#d87a52')
      rect(c, hx - 5, base - 26, w + 10, 1, 'rgba(50,26,16,0.4)')
      for (let k = 0; k < 6; k++) {
        const cx = hx + 2 + k * 8
        rect(c, cx, base - 26, 1, 2, '#c8b48a')
        for (let j = 0; j < 3; j++) {
          rect(c, cx - 1, base - 24 + j * 3, 3, 3, j % 2 ? '#e0a82a' : '#f0c040')
          rect(c, cx - 1, base - 24 + j * 3, 1, 2, '#fff08a')
        }
      }
      for (const x of [158, 548, 626]) {
        disc(c, x, base - 3, 4, '#3e7a3a')
        for (let k = -3; k <= 3; k += 2) rect(c, x + k, base - 7 - Math.abs(k), 1, 4, '#5aa048')
      }
    }),
  }
}

/** Kırşehir: mor üst gökte ilk yıldızlar, uzakta bozkırın alçak lila tepeleri ve hasat edilmiş altın tarlalar, Seyfe Gölü'nün
 *  tuz kıyılı sığ suyunda pembe flamingo dizisi; ortada Cacabey Medresesi'nin taç kapısı, kasnaklı kubbesi ve firuze çinili
 *  tuğla minaresi, Ahi Evran Türbesi'nin kubbesi ve camii, kerpiç damlı evler, Kızılırmak üstünde Kesikköprü'nün sivri kemerleri
 *  ve kervansarayı, kıyıda kavaklar; önde kuru bozkır otu, geven, kuru taş duvar, ahlat ağacı ve sedirde dinlenen bağlama */
function kirsehirLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      for (let i = 0; i < 22; i++) {
        const x = (i * 89 + 17) % LAYER_W
        const y = B - 290 + ((i * 47) % 70)
        rect(c, x, y, 1, 1, i % 4 ? 'rgba(255,240,226,0.55)' : 'rgba(255,250,240,0.85)')
        if (i % 7 === 0) {
          rect(c, x - 1, y, 3, 1, 'rgba(255,246,232,0.35)')
          rect(c, x, y - 1, 1, 3, 'rgba(255,246,232,0.35)')
        }
      }
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 146 - 9 * Math.sin(t * 2 + 2.1) - 5 * Math.sin(t * 5 + 0.6) - 1.5 * Math.sin(t * 14)
      }
      ridgeFill(c, back, B, '#b89cac', '#9a82a2', '#fdd6ac', 0, LAYER_W, 8, '#a68ea6', 14)
      mist(c, B - 160, B - 112, '252,214,170', 0, 0.5)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 120 - 6 * Math.sin(t * 3 + 0.9) - 3 * Math.sin(t * 7 + 2.2) - Math.sin(t * 17)
      }
      ridgeFill(c, front, B, '#cca868', '#a8885e', '#fee2a6', 0, LAYER_W, 8, '#ba985e', 10)
      // hasat edilmiş tarlalar: yamaçta açık-koyu şeritler
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(front(x))
        for (let yy = y + 3; yy < B - 108; yy += 3) if (((x >> 4) + (yy >> 2)) % 3 === 0) rect(c, x, yy, 1, 1, 'rgba(255,226,150,0.28)')
      }
      // Seyfe Gölü: tuz beyazı kıyı, sığ pembe-mavi su, flamingo dizisi
      const lake = B - 106
      rect(c, 0, lake - 1, LAYER_W, 1, '#f2e8d6')
      rect(c, 0, lake, LAYER_W, 10, '#9cbcc4')
      rect(c, 0, lake, LAYER_W, 1, '#f6eade')
      rect(c, 0, lake + 1, LAYER_W, 2, 'rgba(250,196,170,0.4)')
      for (let i = 0; i < 24; i++) rect(c, (i * 61 + 9) % LAYER_W, lake + 3 + ((i * 7) % 6), 5 + (i % 3) * 3, 1, 'rgba(255,240,226,0.5)')
      for (let i = 0; i < 26; i++) {
        const x = 330 + i * 7 + ((i * 5) % 4)
        rect(c, x, lake + 1, 1, 3, '#f08a98')
        rect(c, x, lake, 2, 1, '#f6a8b2')
        rect(c, x + ((i & 1) ? 1 : 0), lake - 2, 1, 2, '#f4a0aa')
        rect(c, x, lake + 4, 1, 1, 'rgba(240,140,150,0.35)')
      }
      rect(c, 0, lake + 10, LAYER_W, B - lake - 10, '#b8985e')
      rect(c, 0, lake + 10, LAYER_W, 1, '#e6c88a')
      // ova: uzaklaştıkça incelen hasat şeritleri ve dağınık saman balyaları
      for (let y = lake + 13, k = 0; y < B; y += 4 + (k >> 1), k++) rect(c, 0, y, LAYER_W, 1 + (k >> 2), k % 2 ? 'rgba(255,224,150,0.22)' : 'rgba(120,90,50,0.16)')
      for (let i = 0; i < 26; i++) {
        const x = (i * 83 + 31) % LAYER_W
        const y = lake + 16 + ((i * 29) % 40)
        rect(c, x, y, 3, 2, '#d8b46a')
        rect(c, x, y + 2, 3, 1, 'rgba(90,64,40,0.4)')
      }
      for (let i = 0; i < 7; i++) rect(c, (i * 109 + 40) % LAYER_W, B - 238 + ((i * 23) % 50), 30 + (i % 3) * 22, 2, 'rgba(255,190,150,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8851)
      const base = B - 58
      const gy = base + 10
      // hafif tümsekli bozkır
      const swell = (x: number) => gy - 6 - 4 * Math.sin(x * 0.013 + 0.5) - 2 * Math.sin(x * 0.041)
      ridgeFill(c, swell, gy + 2, '#c8a868', '#a68a5c', '#fde0a2', 0, LAYER_W, 8)
      // Cacabey Medresesi: kesme taş gövde, mukarnaslı taç kapı, kasnaklı kubbe (tepesi açık: rasathane), firuze çinili tuğla minare
      const cx = 118
      const cy = Math.round(swell(cx)) + 2
      rect(c, cx - 46, cy - 24, 92, 24, '#dcc49a')
      rect(c, cx - 46, cy - 24, 3, 24, '#f6e2b8')
      rect(c, cx + 43, cy - 24, 3, 24, '#a88e6c')
      for (let y = cy - 20; y < cy; y += 4) rect(c, cx - 46, y, 92, 1, 'rgba(130,100,70,0.22)')
      rect(c, cx - 47, cy - 25, 94, 2, '#ecd6ac')
      // kasnak ve kubbe; tepede açık göz
      rect(c, cx + 8, cy - 32, 28, 8, '#d2ba90')
      rect(c, cx + 8, cy - 32, 3, 8, '#eed6aa')
      disc(c, cx + 22, cy - 32, 14, '#c4ae88', true)
      disc(c, cx + 19, cy - 35, 9, '#dcc6a0', true)
      disc(c, cx + 16, cy - 38, 3, '#f2dcb4', true)
      rect(c, cx + 20, cy - 47, 5, 2, '#4a3a3a')
      rect(c, cx + 21, cy - 48, 3, 1, 'rgba(255,236,190,0.6)')
      // taç kapı: yüksek dikdörtgen, sivri kemerli niş, mukarnas sıraları, kenarda firuze şerit
      const px = cx - 14
      rect(c, px - 12, cy - 38, 24, 38, '#e6d0a6')
      rect(c, px - 12, cy - 38, 3, 38, '#fbeac4')
      rect(c, px + 9, cy - 38, 3, 38, '#ae9472')
      rect(c, px - 13, cy - 39, 26, 2, '#f4e0b8')
      rect(c, px - 10, cy - 36, 1, 36, '#3a9aa4')
      rect(c, px + 9, cy - 36, 1, 36, '#2e7e88')
      for (let i = 0; i < 18; i++) {
        const hw = Math.round(6 * Math.sqrt(Math.min(1, i / 9)))
        rect(c, px - hw, cy - 32 + i, hw * 2, 1, '#8a6e56')
        if (i < 9 && i % 3 === 0) rect(c, px - hw, cy - 32 + i, hw * 2, 1, '#c8aa84')
      }
      rect(c, px - 6, cy - 14, 12, 14, '#7a604c')
      rect(c, px - 3, cy - 10, 6, 10, '#3a2a28')
      disc(c, px, cy - 10, 3, '#3a2a28', true)
      // minare: taç kapının yanında, tuğla gövde, firuze çini kuşaklar, şerefe
      const mx = px - 20
      rect(c, mx, cy - 58, 5, 58, '#b4643e')
      rect(c, mx, cy - 58, 2, 58, '#d4845a')
      rect(c, mx + 4, cy - 58, 1, 58, '#8a4a2e')
      for (const yy of [cy - 50, cy - 40, cy - 30, cy - 20]) {
        rect(c, mx, yy, 5, 2, '#3aa0a8')
        rect(c, mx, yy, 2, 1, '#7ad0d4')
      }
      rect(c, mx - 1, cy - 44, 7, 2, '#c8b08a')
      rect(c, mx - 1, cy - 59, 7, 1, '#c8b08a')
      for (let i = 0; i < 5; i++) rect(c, mx + Math.ceil(i * 0.5), cy - 60 - i, Math.max(1, 5 - Math.ceil(i * 0.5) * 2), 1, '#6a7a8a')
      // kerpiç damlı köy evleri
      for (const [hx, hw, hh] of [[196, 16, 10], [216, 12, 8], [350, 18, 10], [374, 12, 9]] as const) {
        const hy = Math.round(swell(hx + hw / 2)) + 2
        rect(c, hx, hy - hh, hw, hh, '#c8a478')
        rect(c, hx, hy - hh, 2, hh, '#e2c094')
        rect(c, hx + hw - 2, hy - hh, 2, hh, '#9a7a56')
        rect(c, hx - 1, hy - hh - 1, hw + 2, 2, '#8a6e50')
        rect(c, hx + 3, hy - hh + 3, 3, 3, '#4a3a32')
        if (hx % 3 === 0) rect(c, hx + 4, hy - hh + 4, 1, 1, '#f6c46a')
      }
      // Ahi Evran: türbe (sekizgen kasnak, kubbe) ve yanında camii minaresi
      const ax = 284
      const ay = Math.round(swell(ax)) + 2
      rect(c, ax - 26, ay - 14, 52, 14, '#d8c09a')
      rect(c, ax - 26, ay - 14, 3, 14, '#f2dcb4')
      rect(c, ax + 23, ay - 14, 3, 14, '#a68c6c')
      for (const dx of [-18, -8, 6, 16]) {
        rect(c, ax + dx, ay - 10, 3, 5, '#4e3e36')
        rect(c, ax + dx + 1, ay - 11, 1, 1, '#4e3e36')
      }
      rect(c, ax - 10, ay - 24, 20, 10, '#e2cca4')
      rect(c, ax - 10, ay - 24, 3, 10, '#fae6be')
      rect(c, ax + 7, ay - 24, 3, 10, '#ae9474')
      disc(c, ax, ay - 24, 10, '#8a96a2', true)
      disc(c, ax - 2, ay - 26, 6, '#aeb8c2', true)
      disc(c, ax - 4, ay - 29, 2, '#d6dee2', true)
      rect(c, ax, ay - 38, 1, 4, '#d8a840')
      minaret(c, ax + 30, ay, 44, '#e8d6b0', 3)
      rect(c, ax + 30, ay - 44, 1, 44, '#fbecc8')
      // Kızılırmak ve Kesikköprü: kızıl-bulanık nehir, sivri kemerli taş köprü, kervansaray
      const rv = gy - 3
      rect(c, 410, rv, 230, 5, '#b48a6a')
      rect(c, 410, rv, 230, 1, '#f2d6b4')
      for (let i = 0; i < 10; i++) rect(c, 414 + ((i * 41) % 220), rv + 2 + (i % 2), 6 + (i % 3) * 3, 1, 'rgba(255,230,200,0.45)')
      const bx0 = 452
      const bx1 = 560
      const deck = rv - 16
      for (let x = bx0; x < bx1; x++) {
        const k = (x - bx0) / (bx1 - bx0)
        const top = Math.round(deck - 4 * Math.sin(k * Math.PI))
        rect(c, x, top, 1, rv - top, x < bx0 + 4 ? '#ecd2a2' : x > bx1 - 4 ? '#ae9070' : '#d6b88a')
        rect(c, x, top, 1, 1, '#fde8bc')
      }
      for (const [ax0, aw, ah] of [[464, 18, 11], [492, 24, 14], [526, 18, 11]] as const) {
        for (let i = 0; i < aw; i++) {
          const d = Math.abs(i - aw / 2) / (aw / 2)
          const h = Math.round(ah * Math.pow(1 - d, 0.55))
          rect(c, ax0 + i, rv - h, 1, h, '#3e2e2a')
          if (h > 0) rect(c, ax0 + i, rv - h - 1, 1, 1, i < aw / 2 ? '#f2dcae' : '#b49470')
        }
      }
      for (let y = deck; y < rv; y += 4) rect(c, bx0, y, bx1 - bx0, 1, 'rgba(120,90,60,0.18)')
      const kx = 590
      const ky = Math.round(swell(kx)) + 2
      rect(c, kx - 22, ky - 16, 44, 16, '#d4b88c')
      rect(c, kx - 22, ky - 16, 3, 16, '#eed4a6')
      rect(c, kx + 19, ky - 16, 3, 16, '#a48a68')
      for (let x = kx - 22; x < kx + 22; x += 6) rect(c, x, ky - 17, 4, 1, '#c4a87e')
      rect(c, kx - 6, ky - 22, 12, 22, '#e2c89c')
      rect(c, kx - 6, ky - 22, 2, 22, '#fae2b4')
      rect(c, kx - 3, ky - 14, 6, 14, '#4a3a32')
      disc(c, kx, ky - 14, 3, '#4a3a32', true)
      for (const dx of [-18, -12, 12, 18]) rect(c, kx + dx, ky - 6, 1, 4, '#4a3a32')
      // kavaklar: bozkır kavağı, akşam ışığında altın
      for (const x of [420, 436, 444, 572, 616, 630]) slimTree(c, x, gy, 22 + ((x * 7) % 10), 3, '#8a8a3e', '#d0b85a')
      for (let i = 0; i < 16; i++) {
        const x = Math.floor(r() * LAYER_W)
        const y = Math.round(swell(x)) + 1
        rect(c, x, y, 3, 1, 'rgba(110,90,60,0.35)')
      }
      rect(c, 0, gy + 2, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy + 2, LAYER_W, 1, '#d8b870')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8853)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#c8a450')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 5)
        rect(c, x, base - h, 1, h, x % 4 ? '#a88a40' : '#d0b05a')
        if (r() > 0.93) rect(c, x, base - h - 1, 1, 1, '#f4e2a0')
      }
      // geven: yastık gibi yuvarlak, gümüşi-yeşil dikenli öbek
      for (const x of [60, 236, 412, 520]) {
        disc(c, x, base - 3, 6, '#7a8a60')
        disc(c, x - 1, base - 4, 4, '#9aa87a')
        for (let k = -5; k <= 5; k += 2) rect(c, x + k, base - 8 + Math.abs(k) / 2, 1, 1, '#c8d0a8')
      }
      // kuru taş duvar: üst üste yassı taşlar
      for (let x = 130; x < 220; x += 5) {
        for (let j = 0; j < 3; j++) {
          const w = 4 + ((x + j * 3) % 3)
          rect(c, x + (j % 2) * 2, base - 3 - j * 3, w, 3, j % 2 ? '#b8a284' : '#a89276')
          rect(c, x + (j % 2) * 2, base - 3 - j * 3, w, 1, '#e2ceaa')
        }
      }
      // ahlat: yabani armut, eğri gövde, seyrek yuvarlak taç
      const tx = 310
      for (let i = 0; i < 18; i++) rect(c, tx + Math.round(Math.sin(i * 0.25) * 2), base - i, 3, 1, '#5e4232')
      rect(c, tx - 4, base - 16, 5, 1, '#5e4232')
      for (const [dx, dy, rr] of [[0, -22, 9], [-8, -18, 6], [8, -18, 6], [-3, -27, 5]] as const) {
        disc(c, tx + dx, base + dy, rr, '#6a7a3a')
        disc(c, tx + dx - 1, base + dy - 1, rr - 2, '#8a9a48')
        rect(c, tx + dx - 2, base + dy - rr + 2, 2, 1, '#c4c070')
      }
      // sedir ve bağlama: tahta sedirde kilim, dayalı saz (armut gövde, uzun sap, burgular)
      const sx = 444
      rect(c, sx, base - 7, 34, 2, '#8a6440')
      rect(c, sx, base - 7, 34, 1, '#b08a5a')
      rect(c, sx + 1, base - 5, 2, 5, '#6a4a30')
      rect(c, sx + 31, base - 5, 2, 5, '#6a4a30')
      for (let k = 0; k < 8; k++) rect(c, sx + 2 + k * 4, base - 9, 4, 2, k % 2 ? '#a8302a' : '#e0a83a')
      const bgx = sx + 22
      for (let i = 0; i < 7; i++) {
        const hw = Math.round(3.5 * Math.sin(((i + 1) / 8) * Math.PI))
        rect(c, bgx - hw, base - 9 - i, hw * 2 + 1, 1, i < 2 ? '#7a4a2a' : '#a8683a')
        rect(c, bgx - hw, base - 9 - i, 1, 1, '#d89a5a')
      }
      rect(c, bgx, base - 13, 1, 1, '#2e2420')
      for (let i = 0; i < 18; i++) rect(c, bgx + Math.round(i * 0.35), base - 16 - i, 1, 1, '#6a4428')
      for (let k = 0; k < 3; k++) rect(c, bgx + 6 + (k & 1), base - 31 - k * 2, 2, 1, '#e8dcc0')
      for (const x of [30, 590]) {
        rect(c, x, base - 4, 7, 4, '#a89a86')
        rect(c, x, base - 4, 7, 1, '#d8cab0')
      }
    }),
  }
}

/** Muş: uzakta Süphan'ın karlı koni doruğu ve Nemrut'un yassı kalderası, önünde ovanın yeşil sırtları ve kırmızı lale lekeleri;
 *  ortada kıyıları buzlu Murat Nehri, tümsekte Malazgirt Kalesi'nin koyu bazalt surları ve yuvarlak burçları, Malazgirt
 *  Meydan Muharebesi anıtının basamaklı kaidesi ve yükselen taş sütunları, Haspet'in sarp kaya sütunları ve dibindeki taş
 *  köy, kıyıda kavaklar; önde Muş lalesi tarlası, ot yığınları ve taş çit */
function musLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      const peak = (x: number, px: number, w: number, h: number, flat: number) => {
        const d = Math.abs(x - px) / w
        if (d >= 1) return 0
        return h * Math.min(1, Math.pow(1 - d, 1.25) / (1 - flat))
      }
      const mtn = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const ridge = 22 + 6 * Math.sin(t * 3 + 0.4) + 2 * Math.sin(t * 11)
        return B - 120 - Math.max(ridge, peak(x, 176, 190, 92, 0.04) + 2 * Math.sin(x * 0.3), peak(x, 500, 150, 54, 0.3) + 1.5 * Math.sin(x * 0.4))
      }
      ridgeFill(c, mtn, B, '#aab0cc', '#8a8eb2', '#fde8d0', 0, LAYER_W, 7, '#9aa0c0', 22)
      // kar: doruktan oluk oluk iner, gölge yüzünde serin mavi
      const snowLine = B - 168
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(mtn(x))
        if (y >= snowLine + 6) continue
        const lit = mtn(x + 6) - mtn(x - 6) < 0
        const h = Math.max(1, Math.round(snowLine - y + 4 * snowGully(x)))
        rect(c, x, y, 1, h, lit ? '#f6f6fa' : '#cdd4ea')
        if (lit) rect(c, x, y, 1, 1, '#fffaf0')
      }
      // Nemrut'un kalderası: yassı tepede gölge çizgisi
      for (let x = 470; x < 530; x++) rect(c, x, Math.round(mtn(x)) + 2, 1, 1, 'rgba(110,110,150,0.45)')
      mist(c, B - 170, B - 116, '244,226,210', 0, 0.55)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 120 - 5 * Math.sin(t * 3 + 2.4) - 3 * Math.sin(t * 7 + 1.1) - Math.sin(t * 19)
      }
      ridgeFill(c, front, B, '#8eaa64', '#6c8c5e', '#f0eab0', 0, LAYER_W, 7, '#7e9a5e', 10)
      // ovada lale tarlaları: kırmızı lekeler
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(front(x))
        const patch = Math.sin(x * 0.045 + 1.2) + 0.6 * Math.sin(x * 0.13)
        if (patch < 0.5) continue
        for (let yy = y + 3; yy < B - 102; yy += 2) if ((x * 5 + yy * 3) % 4 === 0) rect(c, x, yy, 1, 1, yy < y + 6 ? 'rgba(240,90,70,0.75)' : 'rgba(200,44,40,0.6)')
      }
      rect(c, 0, B - 102, LAYER_W, B - (B - 102), '#7e9658')
      rect(c, 0, B - 102, LAYER_W, 1, '#a8bc78')
      // ova: incelen tarla şeritleri, yer yer kırmızı lale serpintisi
      for (let y = B - 99, k = 0; y < B; y += 4 + (k >> 1), k++) rect(c, 0, y, LAYER_W, 1 + (k >> 2), k % 2 ? 'rgba(200,220,140,0.2)' : 'rgba(60,84,44,0.16)')
      for (let i = 0; i < 60; i++) {
        const x = (i * 47 + 11) % LAYER_W
        if (Math.sin(x * 0.03 + 0.7) < 0.2) continue
        rect(c, x, B - 98 + ((i * 13) % 44), 2, 1, 'rgba(214,52,42,0.7)')
      }
      for (let i = 0; i < 7; i++) rect(c, (i * 113 + 60) % LAYER_W, B - 250 + ((i * 29) % 50), 28 + (i % 3) * 20, 2, 'rgba(255,232,214,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8861)
      const base = B - 58
      const gy = base + 10
      const swell = (x: number) => gy - 5 - 3 * Math.sin(x * 0.017 + 1.3) - 1.5 * Math.sin(x * 0.051)
      ridgeFill(c, swell, gy + 2, '#88a45a', '#6a8a54', '#eaecac', 0, LAYER_W, 8)
      // Malazgirt Kalesi: tümsek üstünde koyu bazalt sur, yuvarlak burçlar, mazgal dişleri
      const mound = (x: number) => gy - 26 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 10) / 190))), 0.8) - 1.5 * Math.sin(x * 0.3)
      ridgeFill(c, mound, gy + 2, '#b09a74', '#867462', '#f6e2b8', 10, 200, 6, '#9a866c', 8)
      for (let x = 34; x < 176; x++) {
        const y = Math.round(mound(x)) + 1
        const col = x < 105 ? '#6a6268' : '#4e484e'
        rect(c, x, y - 11, 1, 11, col)
        if (x % 4 < 2) rect(c, x, y - 13, 1, 2, col)
        if ((x * 7) % 9 === 0) rect(c, x, y - 7, 1, 1, 'rgba(180,170,170,0.35)')
        rect(c, x, y - 11, 1, 1, x < 105 ? '#9a9298' : '#686068')
      }
      for (const bx of [40, 86, 132, 170]) {
        const y = Math.round(mound(bx)) + 1
        for (let i = 0; i < 20; i++) {
          const hw = 6
          rect(c, bx - hw, y - i, hw * 2, 1, '#5a5258')
          rect(c, bx - hw, y - i, 3, 1, '#847a80')
          rect(c, bx + hw - 2, y - i, 2, 1, '#3e383e')
        }
        for (let k = 0; k < 12; k += 3) rect(c, bx - 6 + k, y - 22, 2, 2, '#5a5258')
        rect(c, bx - 6, y - 20, 12, 1, '#9a9096')
        rect(c, bx, y - 14, 1, 3, '#221e22')
        for (let yy = y - 16; yy < y; yy += 4) rect(c, bx - 6, yy, 12, 1, 'rgba(30,26,30,0.3)')
      }
      // Malazgirt anıtı: basamaklı kaide, yükselen üç taş sütun, tepede altın top
      const ax = 270
      const ay = Math.round(swell(ax)) + 2
      for (let k = 0; k < 3; k++) {
        rect(c, ax - 22 + k * 5, ay - 3 - k * 3, 44 - k * 10, 3, k % 2 ? '#d8ccb6' : '#e6dcc6')
        rect(c, ax - 22 + k * 5, ay - 3 - k * 3, 44 - k * 10, 1, '#fff6e2')
      }
      for (const [dx, h] of [[-8, 30], [0, 42], [8, 30]] as const) {
        for (let i = 0; i < h; i++) {
          const w = Math.max(2, Math.round(5 - (i / h) * 3))
          rect(c, ax + dx - (w >> 1), ay - 12 - i, w, 1, '#e8dcc4')
          rect(c, ax + dx - (w >> 1), ay - 12 - i, 1, 1, '#fffaee')
          rect(c, ax + dx + w - (w >> 1) - 1, ay - 12 - i, 1, 1, '#b4a690')
        }
      }
      disc(c, ax, ay - 57, 2, '#e8b840')
      rect(c, ax - 1, ay - 58, 1, 1, '#fff0b0')
      // Murat Nehri: kıvrılan mavi su, kıyılarında buz, yer yer buz kalıbı
      const river = (x: number) => Math.round(gy - 2 + 2 * Math.sin(x * 0.02) + Math.sin(x * 0.07))
      for (let x = 190; x < LAYER_W; x++) {
        const ry = river(x)
        rect(c, x, ry, 1, 4, '#5a98b6')
        rect(c, x, ry, 1, 1, '#eef6fa')
        rect(c, x, ry + 3, 1, 1, '#dcecf4')
        if ((x * 7) % 23 < 4) rect(c, x, ry + 1, 1, 2, '#f2f8fc')
      }
      // Haspet: sarp kaya sütunları, dikey çatlaklar; dibinde taş köy
      const crag = (x: number) => {
        const k = ease01((x - 404) / 36) * ease01((640 - x) / 70)
        const spires = 10 * Math.abs(Math.sin(x * 0.07 + 0.4)) + 4 * Math.abs(Math.sin(x * 0.19 + 1))
        return gy - (26 + spires + 8 * Math.sin(x * 0.021)) * k
      }
      ridgeFill(c, crag, gy - 2, '#c4ae88', '#8e7c72', '#fbe4bc', 396, LAYER_W, 3, '#a8957e', 10)
      for (let x = 404; x < LAYER_W; x++) {
        const y = Math.round(crag(x))
        if ((x * 11) % 7 === 0) rect(c, x, y + 3, 1, gy - y - 6, 'rgba(90,70,70,0.25)')
        if ((x * 5) % 13 === 0) rect(c, x, y + 2, 1, Math.round((gy - y) * 0.4), 'rgba(255,236,206,0.2)')
      }
      for (const [hx, hw] of [[470, 12], [486, 10], [560, 14], [578, 10]] as const) {
        const hy = gy - 4
        rect(c, hx, hy - 8, hw, 8, '#b8a488')
        rect(c, hx, hy - 8, 2, 8, '#d8c4a4')
        rect(c, hx - 1, hy - 9, hw + 2, 1, '#7a6a58')
        rect(c, hx + 3, hy - 6, 2, 3, '#3e3430')
      }
      // kavaklar
      for (const x of [214, 228, 330, 344, 356, 448, 610, 624]) slimTree(c, x, river(x) + 1, 20 + ((x * 5) % 8), 3, '#4e7a42', '#86ac5a')
      for (let i = 0; i < 12; i++) {
        const x = 190 + Math.floor(r() * 200)
        const y = Math.round(swell(x)) + 2
        rect(c, x, y, 1, 1, 'rgba(220,50,40,0.8)')
      }
      rect(c, 0, gy + 2, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy + 2, LAYER_W, 1, '#9aba64')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8863)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#8aac4e')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#567a36' : '#78a046')
      }
      // Muş lalesi: tarla tarla kırmızı kupa, dipte koyu leke, ince sap
      for (const [x0, x1] of [[4, 196], [276, 420], [500, 640]] as const) {
        for (let x = x0; x < x1; x += 3) {
          const h = 4 + ((x * 7) % 4)
          const off = ((x * 13) % 3) - 1
          rect(c, x, base - h + 1, 1, h, '#4a7a34')
          if ((x * 3) % 5 === 0) rect(c, x + 1, base - 3, 1, 2, '#6a9a44')
          rect(c, x - 1 + off, base - h - 2, 3, 3, '#d8302a')
          rect(c, x - 1 + off, base - h - 2, 1, 2, '#f46a50')
          rect(c, x + off, base - h - 3, 1, 1, '#e84436')
          rect(c, x + 1 + off, base - h - 1, 1, 1, '#9a1e1e')
        }
      }
      // ot yığınları: konik, tepesi bağlı
      for (const x of [232, 456]) {
        for (let i = 0; i < 16; i++) {
          const w = Math.round(1 + i * 0.7)
          rect(c, x - w, base - 16 + i, w * 2, 1, i % 3 ? '#c8a84e' : '#b8963e')
          rect(c, x - w, base - 16 + i, Math.max(1, w >> 1), 1, '#e8cc72')
        }
        rect(c, x - 1, base - 18, 2, 3, '#8a6a34')
      }
      // taş çit: iri yuvarlak tarla taşları
      for (let x = 196; x < 276; x += 6) {
        disc(c, x, base - 2, 3, '#8a8078')
        disc(c, x - 1, base - 3, 2, '#b0a69a')
      }
      for (let x = 420; x < 500; x += 7) {
        disc(c, x, base - 2, 3, '#8a8078')
        disc(c, x - 1, base - 3, 2, '#b0a69a')
      }
      for (const x of [140, 590]) {
        rect(c, x, base - 14, 2, 14, '#5a4232')
        disc(c, x + 1, base - 20, 8, '#4e7a3e')
        disc(c, x - 1, base - 22, 5, '#78a450')
        for (let i = -8; i <= 8; i += 2) rect(c, x + 1 + i, base - 20 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.6), 1, 5 + (i & 3), i % 4 ? '#5e8a44' : '#86b058')
      }
    }),
  }
}

/** Kilis: uzakta kireçtaşı tepelerin gümüşi zeytinlik sıraları ve Oylum Höyük'ün yassı tepeli kazı basamakları; ortada sarp kayalık
 *  tepede Ravanda Kalesi'nin surları ve yuvarlak burçları, kesme taş konakların kemerli pencereleri, demir balkonları ve
 *  avlu duvarları, Cuma Camii'nin kubbesi ve kesme taş minaresi, servi; önde yaşlı zeytin ağaçları, bezde toplanmış kara
 *  zeytin, yağ küpleri ve kuru taş duvar */
function kilisLayers(s: CityStyle, B: number): Layers {
  const OLIVE: [string, string, string] = ['#56664a', '#7a8a62', '#b4bc96']
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 146 - 10 * Math.sin(t * 2 + 0.9) - 5 * Math.sin(t * 6 + 2.4) - 1.5 * Math.sin(t * 15)
      }
      ridgeFill(c, back, B, '#bcb0ac', '#9c96a4', '#fde4be', 0, LAYER_W, 8, '#ada4a8', 14)
      mist(c, B - 162, B - 112, '250,228,192', 0, 0.5)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 122 - 7 * Math.sin(t * 3 + 1.6) - 3 * Math.sin(t * 8 + 0.5) - Math.sin(t * 18)
      }
      ridgeFill(c, front, B, '#c6b48a', '#a2947a', '#fde8b8', 0, LAYER_W, 7, '#b4a482', 10)
      // zeytinlik: yamaçta sıra sıra gümüşi yeşil yuvarlak ağaçlar
      for (let x = 0; x < LAYER_W; x += 5) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 104; yy += 4) {
          const ox = x + ((yy >> 2) & 1) * 2
          rect(c, ox, yy, 3, 2, 'rgba(90,108,74,0.6)')
          rect(c, ox, yy, 2, 1, 'rgba(176,186,146,0.55)')
        }
      }
      // Oylum Höyük: düz tepeli yapay tepe, kazı basamakları ve ak katman çizgileri
      const hx = 456
      for (let x = -56; x <= 56; x++) {
        const d = Math.abs(x) / 56
        const h = Math.round(15 * ease01((1 - d) * 2.6))
        const y = Math.round(front(hx + x)) - h + 4
        rect(c, hx + x, y, 1, B - 104 - y, x < 0 ? '#d0b88e' : '#ae9878')
        rect(c, hx + x, y, 1, 1, x < 0 ? '#fde6ba' : '#d0bc98')
      }
      const top = Math.round(front(hx)) - 10
      for (let k = 0; k < 4; k++) {
        rect(c, hx - 4 + k * 3, top + k * 2, 22 - k * 3, 1, '#f2e4c6')
        rect(c, hx - 4 + k * 3, top + k * 2 + 1, 22 - k * 3, 1, '#9a7e5e')
      }
      rect(c, 0, B - 104, LAYER_W, B - (B - 104), '#b0a07a')
      rect(c, 0, B - 104, LAYER_W, 1, '#dccaa0')
      // ova: zeytinlik sıraları uzaklaştıkça sıklaşır, aralarda kızıl toprak
      for (let y = B - 100, k = 0; y < B; y += 4 + (k >> 1), k++) {
        rect(c, 0, y + 2, LAYER_W, 1, 'rgba(150,96,60,0.14)')
        for (let x = (k * 3) % 7; x < LAYER_W; x += 6 + (k >> 1)) {
          rect(c, x, y, 2 + (k >> 2), 2, 'rgba(92,110,74,0.5)')
          rect(c, x, y, 1, 1, 'rgba(184,192,150,0.5)')
        }
      }
      for (let i = 0; i < 8; i++) rect(c, (i * 101 + 20) % LAYER_W, B - 244 + ((i * 27) % 54), 30 + (i % 3) * 18, 2, 'rgba(255,232,200,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(8871)
      const base = B - 58
      const gy = base + 10
      // Ravanda Kalesi: sarp kalker kaya, sırtta sur, yuvarlak burçlar
      const crag = (x: number) => gy + 2 - 64 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 6) / 196))), 0.7) - 3 * Math.sin(x * 0.29) - 1.2 * Math.sin(x * 0.8)
      ridgeFill(c, crag, gy + 2, '#d0bc94', '#9a8a7a', '#fbe6c0', 0, 190, 5, '#b4a286', 10)
      for (let i = 0; i < 20; i++) {
        const x = 6 + Math.floor(r() * 180)
        const y = Math.round(crag(x)) + 6 + Math.floor(r() * 22)
        if (y >= gy) continue
        rect(c, x, y, 3, 1, 'rgba(110,90,70,0.3)')
        if (i % 3 === 0) disc(c, x, y - 2, 2, '#7a8a5a')
      }
      ridgeWall(c, crag, 36, 152, [], '#e2d0aa', '#b0a084', '#f8e8c8')
      for (const bx of [38, 94, 150]) {
        const y = Math.round(crag(bx)) + 1
        for (let i = 0; i < 22; i++) {
          rect(c, bx - 6, y - i, 12, 1, '#dccaa4')
          rect(c, bx - 6, y - i, 3, 1, '#f6e6c4')
          rect(c, bx + 4, y - i, 2, 1, '#a89a80')
        }
        for (let k = 0; k < 12; k += 3) rect(c, bx - 6 + k, y - 24, 2, 2, '#dccaa4')
        rect(c, bx - 6, y - 22, 12, 1, '#fff2d6')
        rect(c, bx, y - 15, 1, 3, '#4e3e36')
        for (let yy = y - 18; yy < y; yy += 4) rect(c, bx - 6, yy, 12, 1, 'rgba(120,100,80,0.25)')
      }
      // taş konaklar: kesme kireçtaşı, düz dam, kemerli pencere, demir balkon, avlu duvarı
      const konak = (x: number, w: number, h: number, seed: number) => {
        const y = gy
        rect(c, x, y - h, w, h, '#e2d0aa')
        rect(c, x, y - h, 2, h, '#f8e8c4')
        rect(c, x + w - 2, y - h, 2, h, '#ae9a7c')
        for (let yy = y - h + 4; yy < y; yy += 4) rect(c, x, yy, w, 1, 'rgba(140,116,86,0.2)')
        rect(c, x - 1, y - h - 2, w + 2, 2, '#f2e2bc')
        rect(c, x - 1, y - h, w + 2, 1, 'rgba(90,70,50,0.35)')
        for (let k = 0; k < Math.floor((w - 4) / 8); k++) {
          const wx = x + 4 + k * 8
          for (const wy of [y - h + 5, y - 12]) {
            if (wy > y - 8) continue
            rect(c, wx, wy, 4, 6, '#4a3a36')
            disc(c, wx + 2, wy, 2, '#4a3a36', true)
            rect(c, wx - 1, wy + 6, 6, 1, '#c8b48e')
            if ((seed + k) % 3 === 0) rect(c, wx + 1, wy + 2, 2, 3, '#f6c46a')
          }
        }
        if (h > 22) {
          const bx = x + Math.round(w / 2) - 6
          rect(c, bx, y - h + 12, 12, 1, '#3e3638')
          for (let k = 0; k < 12; k += 2) rect(c, bx + k, y - h + 13, 1, 3, '#3e3638')
          rect(c, bx, y - h + 16, 12, 1, '#3e3638')
        }
      }
      rect(c, 196, gy - 8, 244, 8, '#d8c6a0')
      rect(c, 196, gy - 8, 244, 1, '#f4e4c0')
      for (let x = 198; x < 440; x += 7) rect(c, x, gy - 6, 1, 6, 'rgba(140,116,86,0.2)')
      konak(206, 34, 28, 1)
      konak(244, 26, 20, 2)
      konak(372, 30, 26, 3)
      konak(406, 26, 18, 4)
      // Cuma Camii: kesme taş harim, kurşun kubbe, kare kaideli minare, avlu kapısı
      const mx = 318
      rect(c, mx - 24, gy - 22, 48, 22, '#e6d4ae')
      rect(c, mx - 24, gy - 22, 3, 22, '#fbeccc')
      rect(c, mx + 21, gy - 22, 3, 22, '#b09c7e')
      for (let yy = gy - 18; yy < gy; yy += 4) rect(c, mx - 24, yy, 48, 1, 'rgba(140,116,86,0.2)')
      rect(c, mx - 25, gy - 23, 50, 2, '#f6e6c4')
      for (const dx of [-16, -6, 4, 14]) {
        rect(c, mx + dx, gy - 17, 3, 6, '#4a3a36')
        disc(c, mx + dx + 1, gy - 17, 1, '#4a3a36', true)
      }
      rect(c, mx - 3, gy - 12, 6, 12, '#5a4234')
      disc(c, mx, gy - 12, 3, '#5a4234', true)
      rect(c, mx - 10, gy - 28, 20, 5, '#dccaa4')
      rect(c, mx - 10, gy - 28, 3, 5, '#f4e2bc')
      disc(c, mx, gy - 28, 11, '#8a96a2', true)
      disc(c, mx - 3, gy - 31, 7, '#aeb8c2', true)
      disc(c, mx - 5, gy - 34, 2, '#d6dee2', true)
      rect(c, mx, gy - 44, 1, 5, '#d8a840')
      rect(c, mx + 27, gy - 14, 7, 14, '#e2d0aa')
      rect(c, mx + 27, gy - 14, 2, 14, '#f8e8c4')
      minaret(c, mx + 29, gy - 14, 40, '#ecdcb8', 3)
      rect(c, mx + 29, gy - 54, 1, 40, '#fff4d8')
      // serviler
      for (const [x, h] of [[194, 26], [290, 30], [350, 24], [442, 28]] as const) slimTree(c, x, gy, h, 3, '#3e5434', '#5e7448')
      // zeytinlik: sağda gümüşi taçlı ağaç sıraları
      for (let k = 0; k < 9; k++) {
        const x = 462 + k * 20 + ((k * 7) % 5)
        const y = gy - (k % 2) * 3
        rect(c, x, y - 6, 2, 6, '#6a5240')
        disc(c, x + 1, y - 10, 7, OLIVE[0])
        disc(c, x, y - 11, 5, OLIVE[1])
        rect(c, x - 3, y - 15, 3, 1, OLIVE[2])
        rect(c, x + 2, y - 13, 2, 1, OLIVE[2])
      }
      rect(c, 0, gy + 2, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy + 2, LAYER_W, 1, '#a8b070')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(8873)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#94a056')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 1 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#7a8442' : '#a0a858')
        if (r() > 0.94) rect(c, x, base - h - 1, 1, 1, '#f4e6a8')
      }
      // yaşlı zeytin: burgu burgu kalın gövde, oyuklu; seyrek gümüşi taç
      const olive = (x: number, sz: number, seed: number) => {
        const rr = rng(seed)
        for (let i = 0; i < sz; i++) {
          const tw = Math.round(Math.sin(i * 0.4 + seed) * 2)
          const w = Math.max(2, Math.round(5 - i * 0.18))
          rect(c, x + tw - (w >> 1), base - i, w, 1, '#6a5444')
          rect(c, x + tw - (w >> 1), base - i, 1, 1, '#a08870')
          if (i % 4 === 1) rect(c, x + tw, base - i, 1, 2, '#3e3028')
        }
        rect(c, x - 6, base - sz + 2, 5, 1, '#6a5444')
        rect(c, x + 3, base - sz + 1, 5, 1, '#6a5444')
        for (let k = 0; k < 7; k++) {
          const ox = Math.round((rr() - 0.5) * sz * 1.8)
          const oy = Math.round(base - sz - 2 - rr() * sz * 0.6)
          disc(c, x + ox, oy, Math.round(sz * 0.4), OLIVE[0])
          disc(c, x + ox - 1, oy - 1, Math.round(sz * 0.28), OLIVE[1])
          rect(c, x + ox - 2, oy - Math.round(sz * 0.3), 3, 1, OLIVE[2])
        }
        for (let k = 0; k < 6; k++) rect(c, x + Math.round((rr() - 0.5) * sz * 1.6), Math.round(base - sz - rr() * sz * 0.5), 1, 1, '#2e2434')
      }
      for (const [x, sz] of [[34, 16], [150, 14], [430, 15], [600, 17]] as const) olive(x, sz, x + 3)
      // hasat bezi: kara zeytinler, tahta sepet
      rect(c, 176, base - 2, 70, 3, '#e6dcc4')
      rect(c, 176, base - 2, 70, 1, '#fff6e2')
      for (let k = 0; k < 44; k++) rect(c, 179 + ((k * 11) % 64), base - 2 + (k % 2), 1, 1, k % 4 ? '#3a2a3a' : '#6a7a3a')
      rect(c, 252, base - 7, 10, 7, '#a0703e')
      rect(c, 252, base - 7, 10, 1, '#c8945a')
      for (let k = 0; k < 4; k++) rect(c, 253 + k * 2, base - 9 + (k % 2), 2, 2, k % 2 ? '#3a2a3a' : '#4a3a4a')
      // yağ küpleri: toprak küp, ağzı dar
      for (const [x, h] of [[290, 14], [304, 11]] as const) {
        for (let i = 0; i < h; i++) {
          const w = Math.round(3 + 2.5 * Math.sin((i / h) * Math.PI))
          rect(c, x - w, base - i - 1, w * 2, 1, '#b8744a')
          rect(c, x - w, base - i - 1, 2, 1, '#dc9a68')
          rect(c, x + w - 1, base - i - 1, 1, 1, '#8a4e30')
        }
        rect(c, x - 2, base - h - 2, 4, 2, '#a8643e')
      }
      // kuru taş duvar
      for (let x = 330; x < 410; x += 6) {
        for (let j = 0; j < 3; j++) {
          const w = 5 + ((x + j) % 2)
          rect(c, x + (j % 2) * 3, base - 3 - j * 3, w, 3, j % 2 ? '#d8c6a2' : '#c8b490')
          rect(c, x + (j % 2) * 3, base - 3 - j * 3, w, 1, '#f6e6c4')
        }
      }
      for (const x of [500, 540]) {
        disc(c, x, base - 3, 4, '#7a8a52')
        disc(c, x - 1, base - 4, 2, '#a4ae74')
      }
    }),
  }
}

/** Buhar ya da duman tüyü: yukarı açılan, rüzgârla yana kıvrılıp sönen yarı saydam öbekler (katman kurulurken bir kez) */
function plume(c: Ctx, x: number, y: number, h: number, a: number, rgb: string, drift: number, spread = 5) {
  for (let i = 0; i < h; i += 2) {
    const k = i / h
    const r = Math.max(1, Math.round(1.5 + k * spread))
    disc(c, x + Math.round(Math.sin(i * 0.16) * 2.5 * k + drift * k * k), y - i, r, `rgba(${rgb},${(a * (1 - k) * (1 - k * 0.6)).toFixed(3)})`)
  }
}

/** Yalova: uzakta Samanlı Dağları'nın ormanlı sırtları, ormanın arasından tüten Termal buharı; ortada Marmara koyunda iskele ve
 *  yanaşmış feribot, Karaca Arboretumu'nun dört yandan gelmiş ağaçları (sekoya, mavi atlas sediri, kızıl akçaağaç, altın
 *  ginkgo, salkım söğüt) ve göleti, Termal'de kubbeleri buhar tüten Kurşunlu hamam, Yürüyen Köşk ve yaşlı çınar; önde
 *  fidanlığın camlı seraları, sıra sıra çiçek tarhları ve saksıda fideler */
function yalovaLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 162 - 18 * Math.sin(t * 2 + 1.1) - 7 * Math.sin(t * 5 + 0.3) - 2 * Math.sin(t * 13)
      }
      ridgeFill(c, back, B, '#9cb8c4', '#7c98b0', '#fbe4c2', 0, LAYER_W, 7, '#8aa6ba', 18)
      mist(c, B - 186, B - 96, '240,236,222', 0, 0.7)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 128 - 14 * Math.sin(t * 3 + 0.2) - 6 * Math.sin(t * 7 + 1.4) - 1.5 * Math.sin(t * 17)
      }
      ridgeFill(c, front, B, '#6aa062', '#4a7a5a', '#eef0a8', 0, LAYER_W, 6, '#548858', 12)
      // Samanlı Dağları'nın ormanı: yamaçta sık yuvarlak taçlar, tepesi ışıkta
      for (let x = 0; x < LAYER_W; x += 3) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 96; yy += 4)
          if ((x * 7 + yy * 5) % 11 < 5) {
            const o = ((yy >> 2) & 1) * 2
            rect(c, x + o, yy, 3, 2, 'rgba(30,70,40,0.4)')
            rect(c, x + o, yy, 1, 1, 'rgba(160,210,110,0.4)')
          }
      }
      // Termal vadisi: ormanın arasından yükselen kaplıca buharı
      for (const [x, h] of [[520, 50], [536, 36], [300, 30]] as const) plume(c, x, Math.round(front(x)) + 16, h, 0.12, '250,248,242', 8)
      for (let i = 0; i < 8; i++) rect(c, (i * 97 + 30) % LAYER_W, B - 246 + ((i * 31) % 56), 26 + (i % 3) * 18, 2, 'rgba(255,236,206,0.3)')
    }),
    mid: layer((c) => {
      const base = B - 58
      const gy = base + 10
      // Marmara koyu: kıyının ardında ılık mavi su, iki ucu kumsalla kapanır
      const sea = gy - 13
      for (let x = 24; x < 250; x++) {
        const d = Math.round(Math.max(0, 40 - x, x - 234) * 0.6)
        if (sea + d >= gy) continue
        rect(c, x, sea + d, 1, gy - sea - d, '#3e8eac')
        rect(c, x, sea + d, 1, 1, d ? '#f0e2bc' : '#e4f4f0')
        if (!d) rect(c, x, sea + 1, 1, 2, '#62a8c0')
      }
      for (let i = 0; i < 18; i++) rect(c, 44 + ((i * 37) % 180), sea + 4 + ((i * 5) % 8), 4 + (i % 3) * 3, 1, i % 3 ? 'rgba(222,242,242,0.5)' : 'rgba(255,240,214,0.6)')
      // feribot: ak gövde, mavi kuşak, iki kat güverte, pencere dizisi, bacası
      const fx = 70
      const fw = 76
      for (let i = 0; i < 9; i++) {
        const ins = i > 5 ? i - 5 : 0
        rect(c, fx + ins + (i < 2 ? 2 - i : 0), sea - 7 + i, fw - ins * 2 - (i < 2 ? 2 - i : 0), 1, i === 4 || i === 5 ? '#2e5a9a' : i > 6 ? '#3a4a5a' : '#f4f2ea')
      }
      rect(c, fx + 10, sea - 15, 50, 8, '#f4f2ea')
      rect(c, fx + 10, sea - 15, 50, 1, '#ffffff')
      rect(c, fx + 58, sea - 15, 2, 8, '#c4c8cc')
      for (let wx = fx + 12; wx < fx + 58; wx += 4) rect(c, wx, sea - 12, 2, 2, '#3e5a70')
      rect(c, fx + 18, sea - 21, 30, 6, '#eceae2')
      for (let wx = fx + 20; wx < fx + 46; wx += 4) rect(c, wx, sea - 19, 2, 2, '#3e5a70')
      rect(c, fx + 40, sea - 29, 6, 8, '#c8302a')
      rect(c, fx + 40, sea - 29, 6, 2, '#2e2e34')
      rect(c, fx + 40, sea - 29, 1, 8, '#e8604a')
      plume(c, fx + 43, sea - 31, 18, 0.1, '240,236,232', 10, 3)
      rect(c, fx - 4, sea + 3, fw + 10, 1, 'rgba(240,250,250,0.7)')
      // iskele: kazıklı tahta yol, ucunda fener direği
      rect(c, fx + fw - 2, sea - 2, 64, 2, '#8a6440')
      rect(c, fx + fw - 2, sea - 2, 64, 1, '#b48a5a')
      for (let px = fx + fw; px < fx + fw + 62; px += 8) rect(c, px, sea, 2, gy - sea, '#5a4030')
      rect(c, fx + fw + 2, sea - 14, 1, 12, '#4a4448')
      rect(c, fx + fw + 1, sea - 16, 3, 2, '#f2c64a')
      // Karaca Arboretumu: yumuşak tümsek, dört yandan gelmiş ağaçlar, göletin aynası
      const knoll = (x: number) => gy - 16 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 236) / 210))), 0.9) - 1.5 * Math.sin(x * 0.2)
      ridgeFill(c, knoll, gy + 1, '#6aa452', '#4e8250', '#eef0a8', 236, 446, 6)
      const sequoia = (x: number, h: number) => {
        rect(c, x - 1, gy - h * 0.3, 3, h * 0.3, '#8a4a32')
        rect(c, x - 1, gy - h * 0.3, 1, h * 0.3, '#b86a48')
        for (let i = 0; i < h; i++) {
          const k = i / h
          const hw = Math.max(1, Math.round(1 + k * 6 + Math.sin(i * 0.9) * 1.2))
          if (i > h * 0.82) continue
          rect(c, x - hw, gy - h + i, hw * 2 + 1, 1, '#2c5636')
          rect(c, x - hw, gy - h + i, Math.max(1, hw >> 1), 1, '#4e7e4a')
        }
      }
      sequoia(262, 62)
      sequoia(282, 50)
      // mavi atlas sediri: yassı katlar, gümüşi mavi
      rect(c, 318, gy - 22, 2, 22, '#5a4434')
      for (let i = 0; i < 5; i++) {
        const w = 16 - i * 3
        const y = gy - 12 - i * 6
        rect(c, 319 - w, y, w * 2, 3, '#4e6e7a')
        rect(c, 320 - w, y - 1, w * 2 - 2, 2, '#7a9aa4')
        rect(c, 320 - w, y - 1, Math.max(1, w - 2), 1, '#a8c4c6')
      }
      orchardTree(c, 352, gy - 4, 10, ['#a83a24', '#d8602e', '#f4a04a'], null, 9111)
      orchardTree(c, 392, gy - 2, 8, ['#b88a2a', '#e0b83a', '#fae07a'], null, 9112)
      // gölet: düz ayna, ışık şeritleri
      rect(c, 336, gy - 3, 92, 3, '#6eaec0')
      rect(c, 336, gy - 3, 92, 1, '#e4f4ee')
      for (let i = 0; i < 6; i++) rect(c, 340 + i * 15, gy - 2, 6, 1, 'rgba(255,240,210,0.55)')
      // salkım söğüt
      rect(c, 426, gy - 16, 2, 14, '#5a4232')
      disc(c, 427, gy - 22, 9, '#6a9a4a')
      disc(c, 425, gy - 24, 5, '#94be62')
      for (let i = -9; i <= 9; i += 2) rect(c, 427 + i, gy - 22 + Math.round(Math.sqrt(Math.max(0, 81 - i * i)) * 0.6), 1, 7 + (i & 3), i % 4 ? '#76a452' : '#a0c86a')
      // Termal: ormanlı yamaç, kubbeleri buhar tüten Kurşunlu hamam
      const slope = (x: number) => gy - (40 + 8 * Math.sin(x * 0.05) + 3 * Math.sin(x * 0.19)) * ease01((x - 446) / 40) * ease01((640 - x) / 30)
      ridgeFill(c, slope, gy, '#4e8a4a', '#3a6a46', '#e2ea9c', 440, LAYER_W, 5, '#3e7246', 10)
      for (let x = 452; x < 634; x += 7 + (x % 4)) {
        const y = Math.round(slope(x))
        if (y > gy - 14) continue
        disc(c, x, y + 1, 5, '#2e5a36')
        disc(c, x - 1, y, 3, '#4a7e46')
        rect(c, x - 2, y - 2, 2, 1, '#7aaa5a')
      }
      const hx = 474
      rect(c, hx, gy - 18, 70, 18, '#d8c8a8')
      rect(c, hx, gy - 18, 70, 1, '#f6e8c8')
      rect(c, hx, gy - 18, 2, 18, '#f0e0c0')
      rect(c, hx + 68, gy - 18, 2, 18, '#a89676')
      for (let y = gy - 14; y < gy; y += 4) rect(c, hx, y, 70, 1, 'rgba(150,120,90,0.3)')
      for (const ax of [hx + 8, hx + 26, hx + 44, hx + 58]) {
        rect(c, ax, gy - 11, 5, 8, '#4a3a34')
        disc(c, ax + 2, gy - 11, 2, '#4a3a34', true)
      }
      for (const [dx, r] of [[18, 12], [48, 9]] as const) {
        disc(c, hx + dx, gy - 18, r, '#8e96a2', true)
        disc(c, hx + dx - 2, gy - 19, r - 3, '#aab2bc', true)
        rect(c, hx + dx - Math.round(r * 0.6), gy - 18 - Math.round(r * 0.7), 2, 1, '#dce2e8')
        for (let k = -2; k <= 2; k++) rect(c, hx + dx + k * Math.round(r / 3), gy - 18 - Math.round(r * 0.45) + Math.abs(k), 1, 1, '#f4eeda')
        rect(c, hx + dx, gy - 18 - r - 3, 1, 3, '#c8a040')
      }
      plume(c, hx + 18, gy - 32, 40, 0.16, '252,250,246', 12, 6)
      plume(c, hx + 48, gy - 28, 32, 0.14, '252,250,246', 9, 5)
      // Yürüyen Köşk: ak ahşap köşk, kırma çatı; yanında yaşlı çınar
      const kx = 568
      rect(c, kx, gy - 24, 26, 24, '#f2ece0')
      rect(c, kx, gy - 24, 2, 24, '#ffffff')
      rect(c, kx + 24, gy - 24, 2, 24, '#c8c0b0')
      rect(c, kx, gy - 13, 26, 1, '#b8ae9c')
      for (const [dx, dy] of [[4, -21], [11, -21], [18, -21], [4, -10], [18, -10]] as const) {
        rect(c, kx + dx, gy + dy, 4, 5, '#3e5060')
        rect(c, kx + dx, gy + dy, 4, 1, '#ffffff')
      }
      rect(c, kx + 11, gy - 9, 4, 9, '#7a5638')
      for (let i = 0; i < 6; i++) rect(c, kx - 3 + i * 2, gy - 25 - i, 32 - i * 4, 1, i % 2 ? '#b85a3a' : '#a44e32')
      rect(c, kx - 3, gy - 25, 32, 1, '#d87a52')
      orchardTree(c, 616, gy, 16, ['#2e5a32', '#4a8a44', '#86b85a'], null, 9113)
      rect(c, 0, gy, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy, LAYER_W, 1, '#88bc60')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(9114)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7aac4a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#4a8238' : '#6aa448')
      }
      // sera: ak çerçeveli beşik çatılı camlı ev, içinde fide ve çiçek
      const glasshouse = (x: number, w: number, h: number) => {
        for (let i = 0; i < w; i += 2) {
          const pk = Math.round(h * 0.35 * (1 - Math.abs(i - w / 2) / (w / 2)))
          rect(c, x + i, base - h - pk, 2, h + pk, i < w / 2 ? 'rgba(206,232,226,0.5)' : 'rgba(170,204,206,0.5)')
        }
        for (let k = 0; k < w; k += 3) {
          const fx = x + 2 + ((k * 7) % (w - 4))
          rect(c, fx, base - 5 - (k % 3), 2, 4 + (k % 3), '#3e7a3a')
          rect(c, fx, base - 6 - (k % 3), 2, 1, ['#f06a8a', '#f4e0e8', '#f2c040', '#e8463a'][k % 4])
        }
        for (let i = 0; i <= w; i += 6) {
          const pk = Math.round(h * 0.35 * (1 - Math.abs(i - w / 2) / (w / 2)))
          rect(c, x + i, base - h - pk, 1, h + pk, '#f4f6f2')
        }
        rect(c, x, base - h, w + 1, 1, '#f4f6f2')
        seg(c, x, base - h, x + w / 2, base - h - Math.round(h * 0.35), '#ffffff')
        seg(c, x + w / 2, base - h - Math.round(h * 0.35), x + w, base - h, '#d4dad8')
        rect(c, x + 3, base - h + 2, 1, h - 4, 'rgba(255,255,255,0.6)')
      }
      glasshouse(18, 60, 16)
      glasshouse(84, 48, 14)
      glasshouse(452, 64, 16)
      // çiçek tarhları: sıra sıra karanfil, kasımpatı, petunya
      const COLS: [string, string][] = [['#e8463a', '#ff8a6a'], ['#f2c040', '#fff08a'], ['#f06a9a', '#ffb4cc'], ['#f4f0ea', '#ffffff'], ['#a45ac8', '#d49ae8']]
      for (let row = 0; row < 2; row++)
        for (let x = 150 + row * 3; x < 430; x += 3) {
          const k = Math.floor((x - 150) / 46) + row
          const [a, b] = COLS[k % COLS.length]
          const y = base - 4 - row * 3 + ((x * 7) % 2)
          rect(c, x, y + 1, 1, 3, '#3e7a36')
          rect(c, x - 1, y - 1, 2, 2, a)
          rect(c, x - 1, y - 1, 1, 1, b)
        }
      // saksıda fideler: kara saksılar, küçük taçlı fidanlar
      for (let x = 534; x < 630; x += 9) {
        const h = 6 + ((x * 3) % 5)
        rect(c, x - 2, base - 4, 5, 4, '#3a3230')
        rect(c, x - 2, base - 4, 5, 1, '#5a504a')
        rect(c, x, base - 4 - h, 1, h, '#6a4a30')
        disc(c, x, base - 5 - h, 3, x % 2 ? '#3e7a3a' : '#4a8a42')
        rect(c, x - 2, base - 7 - h, 2, 1, '#86b85a')
        if (x % 3 === 0) rect(c, x + 1, base - 6 - h, 1, 1, '#f06a8a')
      }
      palm(c, 140, base, '#4a6a3a')
      palm(c, 436, base, '#4a6a3a')
    }),
  }
}

/** Bartın: uzakta ormanlı Küre dağlarının mavi-yeşil sırtları, kıyıya inen koyu orman ve açık Karadeniz; ortada Bartın Irmağı
 *  kıyısında çıkmalı ahşap yalılar ve ırmakta yük teknesi, Amasra'nın Büyük Liman'ında renkli balıkçı tekneleri, yamaca dizilmiş
 *  kiremit damlı evler, Kemere Köprüsü'nün tek kemeri ve Boztepe yarımadasında Ceneviz surları; önde Kuşkayası Yol Anıtı'nın
 *  nişli kayası ve Roma yolu, kıyıya çekilmiş tekneler, kurumaya asılmış ağlar ve orman tomrukları */
function bartinLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 158 - 14 * Math.sin(t * 2 + 0.6) - 7 * Math.sin(t * 5 + 2.1) - 2 * Math.sin(t * 13)
      }
      ridgeFill(c, back, B, '#8aa4ae', '#6c869a', '#f8e4c4', 0, LAYER_W, 7, '#7a96a6', 18)
      mist(c, B - 180, B - 118, '232,240,236', 0, 0.5)
      // kıyıya inen ormanlı sırt: iki ucu denize kavuşur
      const front = (x: number) => B - 104 - (30 + 8 * Math.sin(x * 0.03) + 3 * Math.sin(x * 0.11)) * ease01((x - 20) / 60) * ease01((380 - x) / 70)
      ridgeFill(c, front, B - 103, '#4e8a52', '#36664a', '#e2eaa4', 10, 390, 6, '#3e7650', 10)
      // karaçam ve kayın: sivri koyu tepeler
      for (let x = 24; x < 380; x += 4) {
        const y = Math.round(front(x))
        if (y > B - 108) continue
        for (let yy = y + 2; yy < B - 106; yy += 5)
          if ((x * 5 + yy * 3) % 7 < 3) {
            rect(c, x, yy, 1, 3, 'rgba(24,56,36,0.5)')
            rect(c, x - 1, yy + 1, 3, 2, 'rgba(24,56,36,0.4)')
            rect(c, x - 1, yy + 1, 1, 1, 'rgba(140,190,110,0.4)')
          }
      }
      // Karadeniz: yeşil-mavi, ufukta açık çizgi, pırıltılar ve uzak bir balıkçı teknesi
      const sea = B - 104
      rect(c, 0, sea, LAYER_W, B - sea, '#3a7e92')
      rect(c, 0, sea, 10, 1, '#e2f2ee')
      rect(c, 390, sea, LAYER_W - 390, 1, '#e2f2ee')
      rect(c, 0, sea + 1, LAYER_W, 3, '#56a0ac')
      for (let i = 0; i < 34; i++) rect(c, (i * 71 + 13) % LAYER_W, sea + 6 + ((i * 17) % 50), 5 + (i % 4) * 4, 1, i % 3 ? 'rgba(220,240,240,0.45)' : 'rgba(255,246,220,0.6)')
      for (const bx of [460, 570]) {
        rect(c, bx, sea + 9, 10, 2, '#d8463a')
        rect(c, bx + 1, sea + 11, 8, 1, '#f2ece0')
        rect(c, bx + 4, sea + 3, 1, 6, '#6a5040')
      }
      for (let i = 0; i < 8; i++) rect(c, (i * 97 + 30) % LAYER_W, B - 244 + ((i * 31) % 56), 26 + (i % 3) * 18, 2, 'rgba(255,236,206,0.3)')
    }),
    mid: layer((c) => {
      const base = B - 58
      const gy = base + 10
      // Bartın Irmağı: kıyıda çıkmalı ahşap yalılar, önünde ağır akan yeşil su
      const yali = (x: number, w: number, h: number, wall: string) => {
        const y0 = gy - 7
        rect(c, x + 2, y0 - h * 0.45, w - 4, h * 0.45, '#b8ac96')
        rect(c, x + 2, y0 - h * 0.45, 2, h * 0.45, '#d8ccb4')
        rect(c, x, y0 - h, w, h * 0.55, wall)
        rect(c, x, y0 - h, 2, h * 0.55, '#ffffff')
        rect(c, x + w - 2, y0 - h, 2, h * 0.55, 'rgba(120,100,80,0.4)')
        rect(c, x, y0 - h * 0.45, w, 1, '#6a4a34')
        for (let wx = x; wx <= x + w - 1; wx += 6) rect(c, wx, y0 - h, 1, h * 0.55, '#7a5a40')
        for (let wx = x + 2; wx < x + w - 3; wx += 6) {
          rect(c, wx + 1, y0 - h + 3, 3, 4, '#3e4a58')
          rect(c, wx + 1, y0 - h * 0.35, 3, 4, '#3e4a58')
        }
        for (let i = 0; i < 6; i++) rect(c, x - 3 + i, y0 - h - 1 - i, w + 6 - i * 2, 1, i % 2 ? '#b0503a' : '#9c4632')
        rect(c, x - 3, y0 - h - 1, w + 6, 1, '#d4785a')
      }
      yali(20, 30, 30, '#f2ece0')
      yali(58, 26, 26, '#ecd8b4')
      yali(92, 34, 32, '#f4eee2')
      yali(134, 24, 24, '#e2e6dc')
      yali(166, 30, 28, '#f0e2c8')
      for (const x of [52, 128, 204]) orchardTree(c, x, gy - 6, 7, ['#2e5a34', '#447a42', '#76a456'], null, x + 9200)
      const river = gy - 6
      for (let x = 6; x < 236; x++) {
        const d = Math.round(Math.max(0, 14 - x, x - 222) * 0.5)
        rect(c, x, river + d, 1, gy - river - d, '#3e7a6e')
        rect(c, x, river + d, 1, 1, '#c8e2d6')
      }
      for (let i = 0; i < 12; i++) rect(c, 16 + ((i * 41) % 200), river + 2 + (i % 3), 5 + (i % 3) * 3, 1, 'rgba(230,244,236,0.5)')
      // ırmak teknesi: ahşap gövde, kaptan köşkü
      rect(c, 118, river - 3, 30, 3, '#7a4e32')
      rect(c, 118, river - 3, 30, 1, '#a87250')
      rect(c, 120, river, 26, 1, '#2e2a26')
      rect(c, 138, river - 9, 7, 6, '#f2ece0')
      rect(c, 139, river - 7, 5, 2, '#3e4a58')
      rect(c, 124, river - 5, 10, 2, '#5a8a4a')
      // Amasra: Büyük Liman, yamaçta evler, Kemere Köprüsü, Boztepe ve surları
      const sea = gy - 14
      for (let x = 240; x < 490; x++) {
        const d = Math.round(Math.max(0, 254 - x) * 0.7)
        if (sea + d >= gy) continue
        rect(c, x, sea + d, 1, gy - sea - d, '#3a7e92')
        rect(c, x, sea + d, 1, 1, d ? '#e8dcb4' : '#dcf0ec')
      }
      for (let i = 0; i < 14; i++) rect(c, 256 + ((i * 29) % 220), sea + 3 + ((i * 7) % 9), 4 + (i % 3) * 3, 1, 'rgba(226,244,240,0.5)')
      // Tavşan Adası: küçük yeşil ada
      for (let x = -12; x <= 12; x++) {
        const h = Math.round(7 * Math.sqrt(1 - (x * x) / 144))
        rect(c, 268 + x, sea + 4 - h, 1, h, x < 0 ? '#5e8a4a' : '#4a7044')
      }
      // balıkçı tekneleri
      for (const [bx, col] of [[284, '#d8463a'], [300, '#2e6aa0'], [314, '#e8b84a']] as const) {
        rect(c, bx, sea + 7, 10, 2, col)
        rect(c, bx + 1, sea + 9, 8, 1, '#f2ece0')
        rect(c, bx + 6, sea + 3, 3, 4, '#f2ece0')
        rect(c, bx + 3, sea + 1, 1, 6, '#5a4030')
      }
      const town = (x: number) => gy - 34 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 320) / 140))), 0.8) - 1.5 * Math.sin(x * 0.3)
      ridgeFill(c, town, gy - 6, '#9a9a6e', '#76765e', '#f0e2b4', 320, 460, 5)
      for (let x = 330; x < 450; x += 11) {
        const y = Math.round(town(x + 4)) + 3
        const w = 9
        rect(c, x, y - 8, w, 8, (x >> 3) % 3 ? '#f2ece0' : '#ecd8b4')
        rect(c, x, y - 8, 1, 8, '#ffffff')
        rect(c, x + 3, y - 5, 2, 2, '#3e4a58')
        for (let i = 0; i < 3; i++) rect(c, x - 1 + i, y - 9 - i, w + 2 - i * 2, 1, i % 2 ? '#b0503a' : '#9c4632')
      }
      rect(c, 320, gy - 6, 150, 6, '#3a7e92')
      rect(c, 320, gy - 6, 150, 1, '#dcf0ec')
      // Kemere Köprüsü: kara ile Boztepe arasında tek kemer
      const kb = 454
      rect(c, kb, gy - 22, 34, 4, '#c4b48a')
      rect(c, kb, gy - 22, 34, 1, '#ece0b8')
      rect(c, kb, gy - 18, 34, 12, '#ae9e7a')
      for (let dx = -10; dx <= 10; dx++) {
        const h = Math.round(10 * Math.sqrt(1 - (dx * dx) / 121))
        c.clearRect(kb + 17 + dx, gy - 6 - h, 1, h)
      }
      rect(c, kb + 6, gy - 6, 22, 6, '#3a7e92')
      rect(c, kb + 6, gy - 6, 22, 1, '#dcf0ec')
      for (let x = kb; x < kb + 34; x += 3) rect(c, x, gy - 24, 1, 2, '#8a7a5a')
      const tip = (x: number) => gy - (46 + 6 * Math.sin(x * 0.06) + 2 * Math.sin(x * 0.27)) * ease01((x - 480) / 30) * ease01((640 - x) / 40)
      ridgeFill(c, tip, gy, '#c4b48a', '#8e8070', '#f6e6bc', 476, LAYER_W, 5, '#a89a80', 12)
      for (let x = 484; x < 636; x++) {
        const y = Math.round(tip(x))
        if (y >= gy - 4) continue
        rect(c, x, y, 1, 3 + (x % 3), x % 5 ? '#5e8e48' : '#7aac56')
        if ((x * 7) % 9 === 0) rect(c, x, y + 8, 1, gy - y - 12, 'rgba(90,76,60,0.25)')
      }
      ridgeWall(c, tip, 500, 620, [512, 560, 604], '#d4c49a', '#a49470', '#f2e4bc')
      for (let x = 476; x < LAYER_W; x += 3) rect(c, x, gy - 2 - ((x * 7) % 3), 3, 2 + ((x * 7) % 3), 'rgba(244,250,248,0.6)')
      rect(c, 0, gy, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy, LAYER_W, 1, '#7ab060')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(9204)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6aa44a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#3e7a3a' : '#5e9a48')
      }
      // Kuşkayası Yol Anıtı: yol kenarında yontulmuş kaya, alınlıklı niş ve kartal kabartması; önünde Roma yolunun taşları
      const rock = (x: number) => base - (34 + 4 * Math.sin(x * 0.2)) * ease01((x - 14) / 14) * ease01((96 - x) / 16)
      ridgeFill(c, rock, base, '#c8b08a', '#8e7a68', '#f4e0b8', 10, 100, 4, '#a8927a', 10)
      rect(c, 44, base - 26, 18, 20, '#7a6656')
      rect(c, 46, base - 24, 14, 18, '#4a3e38')
      for (let i = 0; i < 5; i++) rect(c, 43 + i * 2, base - 27 - i, 20 - i * 4, 1, i % 2 ? '#d8c4a0' : '#b8a284')
      rect(c, 52, base - 22, 2, 8, '#a8927a')
      rect(c, 49, base - 21, 8, 2, '#a8927a')
      rect(c, 50, base - 23, 2, 2, '#c8b08a')
      for (let x = 0; x < 130; x += 6) {
        rect(c, x, base - 2, 5, 2, (x >> 1) % 3 ? '#9a8a78' : '#b4a48e')
        rect(c, x, base - 2, 5, 1, '#d4c4ac')
      }
      // kıyıya çekilmiş kayıklar
      for (const [x, hull] of [[150, '#d8463a'], [196, '#2e6aa0']] as const) {
        rect(c, x, base - 13, 3, 4, hull)
        rect(c, x + 31, base - 12, 3, 3, hull)
        for (let i = 0; i < 8; i++) {
          const ins = Math.round(i * 0.5 + (i > 5 ? i - 5 : 0))
          rect(c, x + ins, base - 9 + i, 34 - ins * 2, 1, i === 0 || i === 3 ? '#f4efe2' : i === 7 ? '#2e2620' : hull)
        }
        rect(c, x + 4, base - 8, 26, 1, '#4a3a2e')
      }
      // kurumaya asılmış ağlar: iki direk arasında sarkan ağ, kırmızı mantarlar
      for (const x0 of [252, 318]) {
        rect(c, x0, base - 26, 2, 26, '#6a4a32')
        rect(c, x0 + 52, base - 26, 2, 26, '#6a4a32')
        for (let x = x0 + 2; x < x0 + 52; x++) {
          const sag = Math.round(Math.sin(((x - x0) / 52) * Math.PI) * 4)
          rect(c, x, base - 25 + sag, 1, 14, 'rgba(70,90,96,0.28)')
          if ((x - x0) % 3 === 0) rect(c, x, base - 25 + sag, 1, 14, 'rgba(60,76,84,0.35)')
          if ((x - x0) % 6 === 0) rect(c, x, base - 26 + sag, 2, 2, '#d8463a')
        }
        for (let y = base - 22; y < base - 11; y += 3) rect(c, x0 + 2, y + 2, 50, 1, 'rgba(60,76,84,0.25)')
      }
      // orman tomrukları: kesik uçları halkalı
      for (let k = 0; k < 6; k++) {
        const [dx, dy] = [[0, 0], [8, 0], [16, 0], [4, -7], [12, -7], [8, -14]][k]
        disc(c, 420 + dx, base - 4 + dy, 4, '#a07a50')
        disc(c, 420 + dx, base - 4 + dy, 2, '#d8b484')
        rect(c, 420 + dx, base - 4 + dy, 1, 1, '#8a6440')
      }
      tierPine(c, 480, base, 30, false)
      orchardTree(c, 530, base, 11, ['#2e5a34', '#447a42', '#76a456'], null, 9205)
      tierPine(c, 600, base, 26, false)
    }),
  }
}

/** Kırıkkale: uzakta gün batımında bozkırın lila tepeleri, Kapulukaya Barajı'nın beton seddi ve ardındaki gölün turuncu aynası,
 *  rafinerinin damıtma kuleleri, tankları ve alevli bacası; ortada Makine Kimya fabrikasının testere dişi çatılı tuğla salonları,
 *  duman tüten bacaları ve su kulesi, Kızılırmak üstünde Çeşnigir Köprüsü'nün sivri kemerleri ve kavaklar, Hasandede tepesinde
 *  türbe, minare ve şenlik çadırları; önde fabrika rayında boru yüklü vagon, yere bırakılmış dişli çarklar, varil ve kuru bozkır otu */
function kirikkaleLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 146 - 12 * Math.sin(t * 2 + 0.9) - 6 * Math.sin(t * 5 + 0.2) - 1.5 * Math.sin(t * 13)
      }
      ridgeFill(c, back, B, '#b494a2', '#8e7892', '#ffd6aa', 0, LAYER_W, 7, '#a08aa0', 16)
      mist(c, B - 168, B - 96, '252,204,166', 0, 0.7)
      // Kapulukaya: iki tepenin arasında baraj gölü ve beton set
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const gap = 26 * Math.exp(-Math.pow((x - 140) / 30, 2))
        return B - 120 - 10 * Math.sin(t * 3 + 1.4) - 4 * Math.sin(t * 7 + 0.4) - Math.sin(t * 19) + gap
      }
      rect(c, 92, B - 118, 96, 4, '#f0a878')
      rect(c, 92, B - 118, 96, 1, '#ffe2c0')
      for (let i = 0; i < 6; i++) rect(c, 100 + i * 14, B - 116, 6, 1, 'rgba(255,236,206,0.6)')
      ridgeFill(c, front, B, '#b89a74', '#8a7466', '#ffe0b0', 0, LAYER_W, 6, '#9e8670', 10)
      for (let x = 116; x < 166; x++) {
        const y = B - 114
        if (y >= Math.round(front(x))) continue
        rect(c, x, y, 1, Math.round(front(x)) - y + 2, x < 140 ? '#c8b4aa' : '#a49494')
      }
      rect(c, 116, B - 115, 50, 1, '#fff0dc')
      for (let x = 120; x < 164; x += 6) rect(c, x, B - 112, 1, 8, 'rgba(120,100,100,0.3)')
      // bozkır tarlaları
      for (let x = 0; x < LAYER_W; x += 3) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 96; yy += 5) if ((x * 3 + yy * 7) % 13 < 3) rect(c, x, yy, 3, 1, 'rgba(230,190,110,0.35)')
      }
      // rafineri: damıtma kuleleri, küre ve silindir tanklar, alevli baca
      const rx = 440
      const ry = Math.round(front(rx + 60)) + 8
      for (const [dx, h, w] of [[0, 44, 5], [10, 34, 4], [18, 52, 4], [70, 30, 6]] as const) {
        rect(c, rx + dx, ry - h, w, h, '#8a7888')
        rect(c, rx + dx, ry - h, 1, h, '#c8aab0')
        for (let y = ry - h + 6; y < ry; y += 8) rect(c, rx + dx - 1, y, w + 2, 1, '#6e5e70')
      }
      for (const dx of [32, 50]) {
        disc(c, rx + dx, ry - 6, 7, '#a894a0', true)
        rect(c, rx + dx - 7, ry - 6, 15, 6, '#a894a0')
        rect(c, rx + dx - 6, ry - 12, 4, 1, '#e8ccc8')
      }
      rect(c, rx + 90, ry - 64, 2, 64, '#7a6a7a')
      disc(c, rx + 91, ry - 68, 3, '#ffb050')
      rect(c, rx + 90, ry - 71, 2, 3, '#ffe8a0')
      disc(c, rx + 91, ry - 68, 6, 'rgba(255,180,90,0.25)')
      plume(c, rx + 92, ry - 72, 34, 0.1, '120,100,110', 22, 6)
      for (let i = 0; i < 7; i++) rect(c, (i * 113 + 60) % LAYER_W, B - 252 + ((i * 29) % 56), 30 + (i % 3) * 22, 2, 'rgba(255,214,180,0.3)')
    }),
    mid: layer((c) => {
      const base = B - 58
      const gy = base + 10
      // Makine Kimya fabrikası: testere dişi çatılı tuğla salonlar; dişlerin dik camı batan güneşi yansıtır
      const hall = (x: number, w: number, h: number) => {
        rect(c, x, gy - h, w, h, '#9a5a44')
        rect(c, x, gy - h, 2, h, '#bc7a5e')
        rect(c, x + w - 2, gy - h, 2, h, '#6e3e32')
        for (let y = gy - h + 3; y < gy; y += 3) rect(c, x, y, w, 1, 'rgba(60,30,24,0.22)')
        for (let wx = x + 4; wx < x + w - 4; wx += 6) {
          rect(c, wx, gy - h + 4, 3, 5, '#ffb86a')
          rect(c, wx, gy - h + 4, 3, 1, '#ffe2a8')
        }
        for (let tx = x; tx < x + w; tx += 10) {
          for (let i = 0; i < 8; i++) rect(c, tx + i, gy - h - 7 + Math.round(i * 0.9), 10 - i, 1, '#7a6a72')
          rect(c, tx, gy - h - 7, 2, 7, '#f6c48a')
          rect(c, tx + 1, gy - h - 6, 1, 6, '#ffe6b4')
        }
      }
      hall(10, 80, 18)
      hall(96, 70, 22)
      hall(172, 54, 16)
      for (const [cx, h] of [[64, 72], [150, 84]] as const) {
        rect(c, cx, gy - h, 6, h - 18, '#8a4a3a')
        rect(c, cx, gy - h, 2, h - 18, '#b46a54')
        for (let y = gy - h + 6; y < gy - 20; y += 10) rect(c, cx - 1, y, 8, 1, '#5a3028')
        rect(c, cx - 1, gy - h, 8, 2, '#3a2a2a')
        plume(c, cx + 3, gy - h - 2, 60, 0.14, '160,140,150', 40, 8)
      }
      // su kulesi
      for (const dx of [-5, 5]) seg(c, 236 + dx, gy - 26, 236 + dx * 1.5, gy - 1, '#5e5058')
      disc(c, 236, gy - 32, 8, '#a8a0a8')
      disc(c, 234, gy - 34, 4, '#d4ccd0')
      rect(c, 228, gy - 26, 17, 1, '#6e6070')
      // Kızılırmak: kızıl-kahve su; Çeşnigir Köprüsü
      const river = gy - 6
      for (let x = 250; x < 492; x++) {
        const d = Math.round(Math.max(0, 262 - x, x - 480) * 0.5)
        rect(c, x, river + d, 1, gy - river - d, '#b06a4e')
        rect(c, x, river + d, 1, 1, '#f4c8a4')
      }
      for (let i = 0; i < 12; i++) rect(c, 266 + ((i * 37) % 210), river + 2 + (i % 3), 5 + (i % 3) * 3, 1, 'rgba(255,220,190,0.45)')
      const deck = (x: number) => gy - 20 - 7 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 286) / 168)))
      for (let x = 286; x < 454; x++) {
        const y = Math.round(deck(x))
        rect(c, x, y, 1, river - y, x < 370 ? '#d0aa84' : '#a88a70')
        rect(c, x, y, 1, 1, '#f6dcb4')
        if ((x * 7) % 5 === 0) rect(c, x, y + 3, 1, 1, 'rgba(110,80,60,0.35)')
      }
      // sivri kemerler: ortadaki en yüksek; kemerin içinden uzak tepeler görünür
      for (const [ax, hw, h] of [[300, 7, 8], [322, 9, 11], [347, 11, 14], [370, 13, 17], [394, 11, 14], [418, 9, 11], [440, 7, 8]] as const) {
        for (let dx = -hw; dx <= hw; dx++) {
          const k = Math.abs(dx) / (hw + 0.5)
          const a = Math.round(h * Math.pow(1 - Math.pow(k, 1.6), 0.6))
          if (a > 0) c.clearRect(ax + dx, river - a, 1, a)
        }
        rect(c, ax - hw - 1, river - Math.round(h * 0.4), 1, Math.round(h * 0.4), 'rgba(80,56,44,0.4)')
      }
      for (const x of [262, 272, 466, 478]) slimTree(c, x, river + 1, 22 + ((x * 5) % 8), 3, '#5a6a3a', '#a8a050')
      // Hasandede: tepede türbe, minare, yaşlı ağaçlar, şenlik çadırları ve flamalar
      const hill = (x: number) => gy - 30 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 486) / 160))), 0.8) - 1.5 * Math.sin(x * 0.3)
      ridgeFill(c, hill, gy + 1, '#b8a462', '#8e7c5a', '#ffe6a8', 486, LAYER_W, 6)
      const tx = 556
      const ty = Math.round(hill(tx)) + 2
      rect(c, tx - 9, ty - 14, 18, 14, '#f0e6d4')
      rect(c, tx - 9, ty - 14, 2, 14, '#fff8ea')
      rect(c, tx + 7, ty - 14, 2, 14, '#c4b8a4')
      rect(c, tx - 6, ty - 17, 12, 3, '#e4d8c4')
      disc(c, tx, ty - 17, 6, '#4a8a6a', true)
      disc(c, tx - 2, ty - 18, 3, '#6aaa86', true)
      rect(c, tx, ty - 26, 1, 3, '#e0b040')
      rect(c, tx - 2, ty - 9, 4, 9, '#5a4434')
      minaret(c, tx + 22, ty + 2, 34, '#ece2d0')
      orchardTree(c, tx - 26, ty + 4, 9, ['#3e5a34', '#5a7a44', '#8aa45a'], null, 9301)
      orchardTree(c, tx + 40, ty + 6, 8, ['#3e5a34', '#5a7a44', '#8aa45a'], null, 9302)
      for (const [cx, col] of [[506, '#f4ecdc'], [528, '#e8d0a8'], [604, '#f4ecdc']] as const) {
        const y = Math.round(hill(cx)) + 3
        for (let i = 0; i < 6; i++) rect(c, cx - i, y - 6 + i, i * 2 + 1, 1, col)
        rect(c, cx, y - 8, 1, 2, '#6a4a32')
        rect(c, cx, y - 3, 1, 3, '#5a3c2a')
      }
      for (let x = 500; x < 620; x++) {
        const y = Math.round(hill(x)) - 16 + Math.round(Math.sin(((x - 500) / 60) * Math.PI) * 4)
        if ((x - 500) % 60 === 0) continue
        rect(c, x, y, 1, 1, 'rgba(90,70,60,0.6)')
        if (x % 5 === 0) rect(c, x, y + 1, 2, 2, ['#e8463a', '#f2c040', '#3a8aa8', '#f4f0ea'][(x / 5) % 4])
      }
      rect(c, 0, gy, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy, LAYER_W, 1, '#c4ae6a')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(9304)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#b49a5a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#9a8448' : '#c4a85a')
      }
      // fabrika rayı: traversler ve parlak raylar
      for (let x = 0; x < LAYER_W; x += 5) rect(c, x, base - 1, 3, 2, '#5a4434')
      rect(c, 0, base - 2, LAYER_W, 1, '#c8c0c0')
      // boru yüklü düz vagon
      const wx = 70
      rect(c, wx, base - 8, 70, 3, '#4a3e40')
      rect(c, wx, base - 8, 70, 1, '#7a6e70')
      for (const dx of [8, 20, 50, 62]) {
        disc(c, wx + dx, base - 4, 3, '#2e2628')
        rect(c, wx + dx - 1, base - 5, 1, 1, '#9a9090')
      }
      for (let row = 0; row < 3; row++)
        for (let k = 0; k < 6 - row; k++) {
          const px = wx + 8 + row * 5 + k * 10
          const py = base - 13 - row * 8
          rect(c, wx + 4, py - 3, 62, 1, 'rgba(60,50,56,0.35)')
          disc(c, px, py, 4, '#8a8e98')
          disc(c, px, py, 2, '#3e3a40')
          rect(c, px - 3, py - 3, 2, 1, '#e0e4ea')
        }
      // dişli çarklar: biri yere yatık, biri dikilmiş
      const gear = (gx: number, gyy: number, R: number) => {
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2
          rect(c, gx + Math.round(Math.cos(a) * R) - 1, gyy + Math.round(Math.sin(a) * R) - 1, 3, 3, '#6a6670')
        }
        disc(c, gx, gyy, R, '#8a8690')
        disc(c, gx - 1, gyy - 1, R - 2, '#a8a4ae')
        disc(c, gx, gyy, Math.max(1, R >> 2), '#3a3640')
      }
      gear(196, base - 11, 9)
      gear(214, base - 6, 5)
      // variller
      for (const [x, col] of [[240, '#3a6aa0'], [249, '#c8402a'], [244, '#3a6aa0']] as const) {
        const y = x === 244 ? base - 20 : base - 10
        rect(c, x, y, 8, 10, col)
        rect(c, x, y, 2, 10, 'rgba(255,255,255,0.3)')
        rect(c, x, y + 3, 8, 1, 'rgba(0,0,0,0.25)')
      }
      // telgraf direkleri ve teli
      for (const x of [310, 470, 630]) {
        rect(c, x, base - 40, 2, 40, '#6a4a34')
        rect(c, x - 4, base - 38, 10, 1, '#6a4a34')
      }
      wire(c, 311, 470, (x) => base - 37 + Math.sin(((x - 311) / 159) * Math.PI) * 4, '#4a3e3e', 1)
      wire(c, 471, 630, (x) => base - 37 + Math.sin(((x - 471) / 159) * Math.PI) * 4, '#4a3e3e', 1)
      // bozkır: geven ve kuru ot öbekleri, kavaklar
      for (const x of [360, 400, 520, 590]) {
        disc(c, x, base - 3, 4, '#8a8a52')
        disc(c, x - 1, base - 4, 2, '#b4ae74')
      }
      for (const x of [430, 442, 552]) slimTree(c, x, base, 34, 4, '#6a7a3e', '#c4b85a')
    }),
  }
}

/** Şırnak: uzakta akşam kızıllığına bürünmüş Cudi Dağı'nın karlı kütlesi ve Gabar'ın sarp sırtları, önde kuru meşeli tepeler;
 *  ortada Dicle'nin yeşil suyu, Cizre'nin düz damlı taş evleri, Kırmızı Medrese'nin kızıl taç kapısı ve kubbesi, Mem û Zin
 *  Türbesi'nin iki kubbesi, Ulu Cami'nin minaresi, ırmakta yıkık taş köprünün ayakları, sağda Uludere yaylasının taraçaları ve
 *  kıl çadırları; önde kuru ot, meşe çalısı, kızıl sumak, taş duvar, kıl çadırın gölgesinde kilim ve keklik kafesi */
function sirnakLayers(s: CityStyle, B: number): Layers {
  return {
    far: layer((c) => {
      const peak = (x: number, px: number, w: number, h: number) => {
        const d = Math.abs(x - px) / w
        return d >= 1 ? 0 : h * Math.pow(1 - d, 1.15)
      }
      const mtn = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const ridge = 26 + 8 * Math.sin(t * 3 + 0.4) + 3 * Math.sin(t * 9 + 1) + 1.5 * Math.sin(t * 23)
        return B - 120 - Math.max(ridge, peak(x, 200, 200, 104) + 2 * Math.sin(x * 0.13) + 0.8 * Math.sin(x * 0.41), peak(x, 500, 120, 70) + 4 * Math.abs(Math.sin(x * 0.11)))
      }
      ridgeFill(c, mtn, B, '#9a92b6', '#726c9a', '#ffc8aa', 0, LAYER_W, 6, '#8680a8', 24)
      // kar: Cudi'nin doruğundan oluk oluk iner; ışık yüzü akşam pembesi, gölgede serin mavi
      const snowLine = B - 182
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(mtn(x))
        if (y >= snowLine + 6) continue
        const lit = mtn(x + 6) - mtn(x - 6) < 0
        const h = Math.max(1, Math.round(snowLine - y + 5 * snowGully(x)))
        rect(c, x, y, 1, h, lit ? '#fbe6e0' : '#c4c4e0')
        if (lit) rect(c, x, y, 1, 1, '#fff4e8')
      }
      // kayalık oluklar
      for (let x = 0; x < LAYER_W; x++) {
        const y = Math.round(mtn(x))
        if ((x * 11) % 9 === 0) rect(c, x, y + 10, 1, Math.round((B - 120 - y) * 0.5), 'rgba(70,60,100,0.18)')
      }
      mist(c, B - 172, B - 96, '250,204,184', 0, 0.7)
      const front = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 116 - 9 * Math.sin(t * 3 + 2.1) - 5 * Math.sin(t * 7 + 0.6) - 1.5 * Math.sin(t * 17)
      }
      ridgeFill(c, front, B, '#b89c70', '#8a7462', '#ffe0a8', 0, LAYER_W, 6, '#9e8668', 10)
      // meşe çalıları: yamaçta seyrek koyu zeytin benekler
      for (let x = 0; x < LAYER_W; x += 4) {
        const y = Math.round(front(x))
        for (let yy = y + 4; yy < B - 96; yy += 5)
          if ((x * 5 + yy * 7) % 17 < 3) {
            rect(c, x, yy, 3, 2, 'rgba(70,74,40,0.45)')
            rect(c, x, yy, 1, 1, 'rgba(190,190,110,0.4)')
          }
      }
      for (let i = 0; i < 7; i++) rect(c, (i * 113 + 60) % LAYER_W, B - 256 + ((i * 29) % 56), 30 + (i % 3) * 22, 2, 'rgba(255,214,190,0.3)')
    }),
    mid: layer((c) => {
      const base = B - 58
      const gy = base + 10
      // Dicle: baştan başa yeşil su
      const river = gy - 6
      rect(c, 0, river, LAYER_W, 6, '#3a8a7a')
      rect(c, 0, river, LAYER_W, 1, '#d6ece2')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 7) % LAYER_W, river + 2 + (i % 3), 5 + (i % 3) * 3, 1, 'rgba(230,246,236,0.45)')
      // Cizre: düz damlı taş evler
      const STONE: [string, string, string] = ['#d4b48a', '#f2d8ae', '#a88a6c']
      const house = (x: number, w: number, h: number) => {
        const y0 = river
        rect(c, x, y0 - h, w, h, STONE[0])
        rect(c, x, y0 - h, 2, h, STONE[1])
        rect(c, x + w - 2, y0 - h, 2, h, STONE[2])
        rect(c, x - 1, y0 - h - 1, w + 2, 1, '#8a6e54')
        rect(c, x - 1, y0 - h, w + 2, 1, STONE[1])
        for (let wx = x + 3; wx < x + w - 3; wx += 6) {
          rect(c, wx, y0 - h + 4, 2, 3, '#3e3030')
          if (h > 16) rect(c, wx, y0 - h + 12, 2, 3, '#3e3030')
        }
      }
      for (const [x, w, h] of [[6, 18, 14], [26, 14, 20], [42, 20, 12], [150, 16, 16], [168, 12, 12], [236, 18, 18], [282, 16, 12], [300, 14, 16]] as const) house(x, w, h)
      // Kırmızı Medrese: kızıl taç kapı, sivri kemerli niş, kubbe
      const mx = 96
      rect(c, mx - 26, river - 22, 52, 22, '#b4604a')
      rect(c, mx - 26, river - 22, 2, 22, '#d8826a')
      rect(c, mx + 24, river - 22, 2, 22, '#8a4434')
      for (let y = river - 18; y < river; y += 4) rect(c, mx - 26, y, 52, 1, 'rgba(90,40,30,0.25)')
      rect(c, mx - 9, river - 32, 18, 32, '#c06a50')
      rect(c, mx - 9, river - 32, 2, 32, '#e08a6e')
      rect(c, mx - 10, river - 33, 20, 1, '#7a3a2e')
      rect(c, mx - 5, river - 22, 10, 22, '#4a2e2a')
      for (let i = 0; i < 6; i++) rect(c, mx - 5 + Math.round(i * 0.8), river - 22 - i, 10 - Math.round(i * 1.6), 1, '#4a2e2a')
      for (let y = river - 30; y < river - 2; y += 4) {
        rect(c, mx - 8, y, 1, 2, '#f2c890')
        rect(c, mx + 7, y, 1, 2, '#f2c890')
      }
      disc(c, mx - 16, river - 22, 7, '#c4a888', true)
      disc(c, mx - 18, river - 23, 4, '#e2c8a6', true)
      // Mem û Zin Türbesi: kare gövde üstünde iki ak kubbe
      const tx = 206
      rect(c, tx - 16, river - 14, 32, 14, '#ece0c8')
      rect(c, tx - 16, river - 14, 2, 14, '#fff6e2')
      rect(c, tx + 14, river - 14, 2, 14, '#c0b29a')
      for (const dx of [-8, 8]) {
        disc(c, tx + dx, river - 14, 7, '#e2d6be', true)
        disc(c, tx + dx - 2, river - 15, 4, '#fff6e2', true)
        rect(c, tx + dx, river - 24, 1, 3, '#c8a040')
        rect(c, tx + dx - 2, river - 10, 4, 6, '#3e3434')
        disc(c, tx + dx, river - 10, 2, '#3e3434', true)
      }
      rect(c, tx - 1, river - 12, 2, 12, '#5a8a6a')
      // Ulu Cami minaresi: sekizgen gövde, tuğla kuşaklar, şerefe
      const nx = 264
      for (let i = 0; i < 54; i++) rect(c, nx, river - i, 5, 1, i % 9 < 2 ? '#a8704e' : '#dcbc94')
      rect(c, nx, river - 54, 1, 54, '#f6dcb4')
      rect(c, nx - 2, river - 40, 9, 2, '#b89a7a')
      rect(c, nx + 1, river - 62, 3, 8, '#dcbc94')
      for (let i = 0; i < 5; i++) rect(c, nx + 2 - Math.max(0, 1 - i / 3), river - 63 - i, i < 3 ? 2 : 1, 1, '#8a8a92')
      // yıkık taş köprü: Dicle'de iki iri ayak, birinin üstünde kırık kemer ucu
      for (const [px, h] of [[370, 24], [420, 18]] as const) {
        rect(c, px - 6, gy - h, 12, h, '#a8906e')
        rect(c, px - 6, gy - h, 3, h, '#d0b48c')
        rect(c, px + 4, gy - h, 2, h, '#7e6a54')
        for (let y = gy - h + 3; y < gy; y += 4) rect(c, px - 6, y, 12, 1, 'rgba(80,60,44,0.3)')
        for (let i = 0; i < 4; i++) rect(c, px - 7 + i, gy - h + 6 + i * 2, 1, 2, 'rgba(240,250,244,0.5)')
      }
      for (let i = 0; i < 12; i++) rect(c, 376 + i, gy - 24 - Math.round(Math.sqrt(Math.max(0, 144 - (12 - i) * (12 - i))) * 0.5) + 2, 1, 4, i < 6 ? '#c4a882' : '#9a8266')
      // Uludere yaylası: taraçalı yamaç, kıl çadırları ve sürü
      const slope = (x: number) => gy - (44 + 8 * Math.sin(x * 0.04) + 3 * Math.sin(x * 0.17)) * ease01((x - 446) / 60) * ease01((640 - x) / 26)
      ridgeFill(c, slope, river, '#b4a06e', '#857258', '#ffe2aa', 440, LAYER_W, 5, '#9a8868', 12)
      for (let y = river - 6; y > river - 50; y -= 6)
        for (let x = 452; x < 636; x++) if (slope(x) < y - 2 && (x * 3 + y) % 11 < 8) rect(c, x, y, 1, 1, 'rgba(90,70,50,0.35)')
      for (const [cx, w] of [[520, 16], [566, 12], [604, 14]] as const) {
        const y = Math.round(slope(cx)) + 8
        for (let i = 0; i < 5; i++) rect(c, cx - w / 2 + i, y - 5 + i, w - i * 2 + i * 2, 1, i ? '#2e2a2c' : '#4a4446')
        rect(c, cx - w / 2 - 1, y, w + 2, 1, '#2e2a2c')
        rect(c, cx - 2, y - 3, 5, 3, '#6a4e3a')
        rect(c, cx - 2, y - 1, 5, 1, '#c83a2a')
        for (let k = 0; k < 4; k++) rect(c, cx + w / 2 + 3 + k * 3, y - (k % 2), 2, 1, '#f4ecdc')
      }
      rect(c, 0, gy, LAYER_W, B - gy, s.mid)
      rect(c, 0, gy, LAYER_W, 1, '#c4aa6a')
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(9404)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#a49058')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 2 + Math.floor(r() * 4)
        rect(c, x, base - h, 1, h, x % 4 ? '#8a7a44' : '#b8a056')
      }
      // iri dağ taşları
      for (const [x, R] of [[30, 6], [44, 4], [250, 5], [520, 7], [536, 4]] as const) {
        disc(c, x, base - R + 2, R, '#8a7a6a')
        disc(c, x - 1, base - R + 1, R - 2, '#b4a490')
        rect(c, x - R + 2, base - R * 2 + 3, 2, 1, '#e2d2b8')
      }
      // kuru taş duvar
      for (let x = 140; x < 236; x += 6) {
        disc(c, x, base - 2, 3, '#9a8a74')
        disc(c, x + 3, base - 6, 3, '#a89880')
        rect(c, x - 1, base - 4, 2, 1, '#d4c4aa')
        rect(c, x + 2, base - 8, 2, 1, '#d8c8ae')
      }
      // kıl çadır: keçi kılından kara örtü, direkler, gergin ipler; gölgesinde kilim ve yük
      const cx = 300
      const cw = 64
      for (let i = 0; i < 10; i++) {
        const y = base - 22 + i
        const sag = Math.round(Math.sin((i / 10) * Math.PI) * 2)
        rect(c, cx - i * 0.6, y + sag * 0, cw + i * 1.2, 1, i === 0 ? '#5a5254' : i % 3 === 0 ? '#2a2628' : '#363032')
      }
      rect(c, cx + 2, base - 12, cw - 4, 12, 'rgba(30,24,26,0.55)')
      for (const dx of [6, 32, 58]) rect(c, cx + dx, base - 22, 1, 22, '#6a4a32')
      seg(c, cx - 6, base - 13, cx - 16, base - 1, '#c8b48a')
      seg(c, cx + cw + 6, base - 13, cx + cw + 16, base - 1, '#c8b48a')
      rect(c, cx + 10, base - 3, 40, 3, '#c83a2a')
      for (let k = 0; k < 10; k++) rect(c, cx + 11 + k * 4, base - 2, 2, 1, k % 2 ? '#f2c040' : '#2e3a6a')
      rect(c, cx + 40, base - 9, 8, 6, '#d8c49a')
      rect(c, cx + 40, base - 9, 2, 6, '#f0e0ba')
      // keklik kafesi: hasır kubbe, içinde keklik
      const kx = 392
      disc(c, kx, base - 8, 7, 'rgba(200,160,100,0.35)', true)
      for (let dx = -6; dx <= 6; dx += 3) rect(c, kx + dx, base - 8 - Math.round(Math.sqrt(Math.max(0, 49 - dx * dx))), 1, Math.round(Math.sqrt(Math.max(0, 49 - dx * dx))) + 8, '#b88a50')
      rect(c, kx - 7, base - 1, 15, 1, '#8a6440')
      rect(c, kx - 2, base - 6, 5, 4, '#b4a49a')
      rect(c, kx - 2, base - 4, 5, 1, '#8a6a5a')
      rect(c, kx + 2, base - 8, 2, 2, '#c4b4a8')
      rect(c, kx + 3, base - 8, 1, 1, '#d8402a')
      rect(c, kx, base - 15, 1, 2, '#8a6440')
      // kızıl sumak ve meşe çalıları
      for (const x of [96, 470, 610]) {
        disc(c, x, base - 5, 6, '#8a2e24')
        disc(c, x - 1, base - 6, 4, '#c84a30')
        rect(c, x - 3, base - 9, 2, 1, '#f08a4a')
      }
      for (const x of [76, 566]) orchardTree(c, x, base, 10, ['#4a5232', '#6a7442', '#9aa060'], null, x + 9405)
    }),
  }
}

/** Yatay oval (katman kurulurken): satır satır kesirli dikdörtgen; `bump` kenarı yaprak öbeği gibi dalgalandırır */
function oval(c: Ctx, cx: number, cy: number, rx: number, ry: number, color: string, bump = 0, seed = 0) {
  for (let dy = -ry; dy <= ry; dy += 0.5) {
    const k = dy / ry
    const hw = rx * Math.sqrt(Math.max(0, 1 - k * k)) * (1 + bump * Math.sin(dy * 1.7 + seed) * Math.sin(dy * 0.6 + seed * 2.3))
    if (hw > 0.3) rect(c, cx - hw, cy + dy, hw * 2, 0.5, color)
  }
}

/** Zeytin ağacı: iki kollu, burgulu kısa gövde; gümüşi-yeşil, öbek öbek seyrek taç (ışık sol üstte), yaprak altlarının gümüş beneği */
function oliveTree(c: Ctx, x: number, base: number, r: number, seed: number, far = false) {
  const rr = rng(seed)
  const trunk = far ? '#7a6a5a' : '#5e4a3a'
  const bark = far ? '#a08e78' : '#8e735a'
  const th = r * 0.9
  for (let i = 0; i < th; i += 0.5) {
    const k = i / th
    const w = 2.6 - k * 0.8 + (i < 2 ? 1.2 - i * 0.6 : 0)
    const sx = Math.sin(k * 3.1 + seed) * 1.2
    rect(c, x + sx - w / 2, base - i, w, 0.5, trunk)
    rect(c, x + sx - w / 2, base - i, 0.6, 0.5, bark)
  }
  seg(c, x, base - th * 0.7, x - r * 0.5, base - th - r * 0.2, trunk)
  seg(c, x + 1, base - th * 0.8, x + r * 0.45, base - th - r * 0.35, trunk)
  const L = far ? ['#7e8a6a', '#98a282', '#bcc2a2'] : ['#4e5a36', '#6e7a4e', '#9aa478']
  const cy = base - th - r * 0.35
  const lumps: [number, number, number][] = []
  for (let i = 0; i < 6; i++) lumps.push([x + (rr() - 0.5) * r * 1.6, cy + (rr() - 0.6) * r * 0.7, r * (0.42 + rr() * 0.22)])
  for (const [lx, ly, lr] of lumps) oval(c, lx, ly, lr * 1.25, lr * 0.8, L[0], 0.12, lx)
  for (const [lx, ly, lr] of lumps) oval(c, lx - lr * 0.2, ly - lr * 0.2, lr * 0.9, lr * 0.5, L[1], 0.15, ly)
  for (const [lx, ly, lr] of lumps.slice(0, 4)) oval(c, lx - lr * 0.45, ly - lr * 0.4, lr * 0.45, lr * 0.25, L[2])
  for (let k = 0; k < r * 1.4; k++) rect(c, x + (rr() - 0.5) * r * 2, cy + (rr() - 0.5) * r, 1, 0.5, far ? 'rgba(236,240,220,0.5)' : 'rgba(214,222,196,0.7)')
}

/** Şemsiye çamı (Roma çamı): ince, hafif eğik kızıl gövde, tepede yassı, geniş, öbekli taç; altı koyu, üstü akşam ışığında */
function stonePine(c: Ctx, x: number, base: number, h: number, w: number, lean: number, D: [string, string, string, string], trunk: [string, string]) {
  for (let i = 0; i < h; i += 0.5) {
    const k = i / h
    const sx = lean * h * (k * k * 0.6 + k * 0.4)
    rect(c, x + sx, base - i, 1.8 - k * 0.5, 0.5, trunk[0])
    rect(c, x + sx, base - i, 0.6, 0.5, trunk[1])
  }
  const tx = x + lean * h
  const ty = base - h
  seg(c, tx, ty + 2, tx - w * 0.35, ty - 1, trunk[0])
  seg(c, tx, ty + 2, tx + w * 0.3, ty - 2, trunk[0])
  const ry = Math.max(2.5, w * 0.48)
  // taç: altı düz, üstü kubbe; tepe silueti öbek öbek kabarık, ışık sol üstte, altında koyu gölge bandı
  for (let dy = -ry; dy <= ry * 0.3; dy += 0.5) {
    const hw = w * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) * (1 + 0.05 * Math.sin(dy * 2.3 + x))
    rect(c, tx - hw, ty + dy, hw * 2, 0.5, D[0])
  }
  for (let i = 0; i < 7; i++) {
    const f = -0.86 + i * 0.29
    const py = ty - ry * Math.sqrt(Math.max(0, 1 - f * f)) + ry * 0.12
    oval(c, tx + f * w, py, w * 0.2, ry * 0.26, D[0])
  }
  for (const [dx, dy, sx, sy] of [[-0.55, -0.15, 0.42, 0.55], [-0.05, -0.4, 0.5, 0.6], [0.5, -0.1, 0.4, 0.5]] as const) oval(c, tx + dx * w, ty + dy * ry, w * sx, ry * sy, D[1], 0.12, dx + x)
  for (const [dx, dy, sx, sy] of [[-0.6, -0.5, 0.26, 0.3], [-0.15, -0.75, 0.3, 0.3], [0.32, -0.55, 0.18, 0.25]] as const) oval(c, tx + dx * w, ty + dy * ry, w * sx, ry * sy, D[2], 0.1, dy + x)
  for (const [dx, sx] of [[-0.62, 0.18], [-0.2, 0.22]] as const) rect(c, tx + dx * w, ty - ry * 0.95, w * sx, 0.5, D[3])
  rect(c, tx - w * 0.8, ty + ry * 0.3, w * 1.6, 0.6, 'rgba(20,30,20,0.35)')
}

/** Atina: arkada Hymettos'un lavanta sırtı; sağda Likavitos'un sivri tepesi ve beyaz şapeli; solda kayalık Akropolis, üstünde
 *  Parthenon, Erechtheion ve Propylaia; ortada Plaka ve Anafiotika'nın beyaz badanalı kübik evleri, kiremit damlar, mavi pancurlar,
 *  bizans kilisesinin kiremit kubbesi, servi ve zeytin; önde zeytinlik, badanalı alçak duvar, bugenvil ve amforalar */
function atinaLayers(s: CityStyle, B: number): Layers {
  // dor sütunlu tapınak cephesi: basamaklar, sütunlar (ışık solda), arşitrav, alınlık; `broken` sağ alınlık köşesi düşmüş
  const temple = (c: Ctx, cx: number, base: number, w: number, h: number, n: number, lit: string, body: string, shade: string, broken: boolean) => {
    const x0 = cx - w / 2
    for (let i = 0; i < 3; i++) rect(c, x0 - 3 + i, base - i * 1.2 - 1.2, w + 6 - i * 2, 1.2, i % 2 ? body : lit)
    const top = base - 3.6 - h
    const step = (w - 3) / (n - 1)
    for (let i = 0; i < n; i++) {
      const px = x0 + i * step
      rect(c, px, top, 3, h, body)
      rect(c, px, top, 1, h, lit)
      rect(c, px + 2.2, top, 0.8, h, shade)
    }
    rect(c, x0 - 1, top - 3, w + 2, 3, body)
    rect(c, x0 - 1, top - 3, w + 2, 0.8, lit)
    for (let i = 0; i < n * 2; i++) rect(c, x0 + i * (w / (n * 2)), top - 2, 0.8, 1.2, shade)
    const ph = Math.max(4, w * 0.11)
    for (let i = 0; i < ph; i += 0.5) {
      const hw = (w / 2 + 1) * (1 - i / ph)
      const right = broken ? Math.min(hw, (w / 2) * 0.35 + (i / ph) * w * 0.1) : hw
      rect(c, cx - hw, top - 3 - i, hw + right, 0.5, i < 0.6 ? lit : body)
    }
    rect(c, cx - w * 0.36, top - 3 - ph * 0.45, w * 0.5, 0.6, 'rgba(120,90,70,0.35)')
  }
  // badanalı kübik ev: düz dam ve korkuluk ya da kiremit dam; sol yüz ılık ışıkta, sağ kenar serin; mavi pancur
  const cube = (c: Ctx, x: number, y0: number, w: number, h: number, roof: 'flat' | 'tile', r: () => number) => {
    rect(c, x, y0 - h, w, h, '#ece2d0')
    rect(c, x, y0 - h, w * 0.3, h, '#fbf4e4')
    rect(c, x + w - 2, y0 - h, 2, h, '#c4b8b4')
    if (roof === 'flat') {
      rect(c, x - 0.5, y0 - h - 1.5, w + 1, 1.5, '#fffaf0')
      rect(c, x - 0.5, y0 - h, w + 1, 0.6, '#b8aca4')
    } else {
      for (let i = 0; i < 4; i += 0.5) rect(c, x - 1.5 + i * 0.9, y0 - h - i, w + 3 - i * 1.8, 0.5, i < 0.6 ? '#8a3e2a' : i % 1 ? '#c2643e' : '#b0553a')
      rect(c, x - 1.5, y0 - h, w + 3, 0.6, '#7a3424')
    }
    for (let wy = y0 - h + 4; wy < y0 - 5; wy += 8)
      for (let wx = x + 3; wx < x + w - 4; wx += 7) {
        const blue = r() > 0.4
        rect(c, wx, wy, 3, 4, blue ? '#2a6ab8' : '#4a3a3a')
        if (blue) rect(c, wx, wy, 1.4, 4, '#4a8ad0')
      }
    if (r() > 0.55) rect(c, x + Math.floor(w / 2) - 2, y0 - 7, 4, 7, r() > 0.5 ? '#2a6ab8' : '#6a3e2a')
  }
  return {
    far: layer((c) => {
      // Hymettos: uzakta uzun lavanta sırtı
      const hym = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 150 - 10 * Math.sin(t * 2 + 0.8) - 4 * Math.sin(t * 5 + 1.7) - 1.2 * Math.sin(t * 13)
      }
      ridgeFill(c, hym, B, '#c8b4cc', '#a69ab8', '#ffdcc0', 0, LAYER_W, 6, '#b4a6c2', 14)
      mist(c, B - 172, B - 118, '252,222,196', 0, 0.6)
      // Likavitos: çam benekli sivri tepe
      const lyk = (x: number) => {
        const d = (x - 505) / 66
        if (Math.abs(d) >= 1) return B
        return B - 118 - 82 * Math.pow(Math.cos((d * Math.PI) / 2), 1.7) - 1.4 * Math.sin(x * 0.31) * (1 - Math.abs(d))
      }
      ridgeFill(c, lyk, B, '#bca67c', '#8e8078', '#ffe4b4', 438, 572, 5, '#a08c76', 12)
      for (let x = 446; x < 566; x += 3)
        for (let y = Math.round(lyk(x)) + 10; y < B - 116; y += 5) if ((x * 7 + y * 3) % 13 < 4) {
          rect(c, x, y, 2.5, 1.5, 'rgba(74,90,58,0.55)')
          rect(c, x, y, 1, 0.5, 'rgba(170,186,120,0.5)')
        }
      // Aziz Yorgi şapeli: tepede beyaz küp, kiremit damlı, çan kulesi
      const py = lyk(505)
      rect(c, 500, py - 5, 10, 5, '#f6eee0')
      rect(c, 500, py - 5, 3, 5, '#fffaf0')
      for (let i = 0; i < 2.5; i += 0.5) rect(c, 499 + i, py - 5 - i, 12 - i * 2, 0.5, '#b4583a')
      rect(c, 509, py - 10, 3, 5, '#f6eee0')
      rect(c, 510, py - 9, 1, 2, '#6a5a50')
      rect(c, 510.5, py - 12, 0.6, 2, '#8a7a6a')
      // Akropolis: düz tepeli kayalık; dik yarlar, yarın dibinde koyu gölge, eteklerde zeytin
      const acro = (x: number) => {
        const m = Math.min(ease01((x - 158) / 30), ease01((318 - x) / 26))
        return B - 116 - 30 * m - 1.5 * Math.sin(x * 0.23) * m
      }
      ridgeFill(c, acro, B, '#d8b688', '#a08472', '#ffe8bc', 140, 336, 3, '#b49878', 7)
      for (let x = 160; x < 318; x += 2) {
        const y = Math.round(acro(x))
        if ((x * 5) % 11 < 4) rect(c, x, y + 5, 1, Math.max(1, B - 120 - y - 6), 'rgba(110,80,70,0.22)')
        if ((x * 7) % 13 < 2) rect(c, x, y + 3, 2, 1, 'rgba(255,236,200,0.5)')
      }
      rect(c, 150, B - 124, 176, 8, 'rgba(120,96,100,0.18)')
      // sur: tepenin kenarında ince taş bant
      for (let x = 182; x < 312; x++) rect(c, x, acro(x) - 2, 1, 2, x < 196 ? '#eed4a8' : '#dcc094')
      // Parthenon
      temple(c, 256, B - 148, 54, 12, 8, '#fff2d0', '#eed6a8', '#b49478', true)
      // Erechtheion: küçük tapınak, solda
      temple(c, 214, B - 148, 20, 7, 4, '#fff2d0', '#e6cca2', '#b49478', false)
      // Propylaia: batı kapısı, tepenin sol kenarında
      rect(c, 186, B - 157, 11, 9, '#e4ca9e')
      rect(c, 186, B - 157, 3, 9, '#fbe8c0')
      for (let i = 0; i < 3; i++) rect(c, 187.5 + i * 3.2, B - 154, 1.2, 6, '#9a7a62')
      // Akropolis'in eteğinde zeytinlik ve uzak beyaz şehir
      for (let x = 120; x < 360; x += 9) oliveTree(c, x + ((x * 7) % 5), B - 114 + ((x * 3) % 4), 4, x, true)
      for (let x = 0; x < LAYER_W; x += 7) {
        const h = 3 + ((x * 13) % 5)
        const y = B - 112 + ((x * 11) % 4)
        rect(c, x, y - h, 6, h, (x / 7) % 3 ? '#efe4d6' : '#e2d2c4')
        rect(c, x, y - h, 2, h, '#fff8ec')
      }
      for (let i = 0; i < 6; i++) rect(c, (i * 113 + 40) % LAYER_W, B - 248 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,232,206,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(9501)
      const base = B - 58
      // Anafiotika yamacı: evler sol yukarı doğru tırmanır
      const hill = (x: number) => base - 26 * ease01((300 - x) / 220) - 3 * Math.sin(x * 0.05)
      ridgeFill(c, hill, B, '#bca878', '#94845e', '#f0e0a8', 0, LAYER_W, 6, '#a89668', 8)
      // kübik evler: yamaçta sıra sıra üst üste (arka sıra önce)
      for (let row = 0; row < 3; row++)
        for (let x = -4 - row * 9; x < LAYER_W; x += 0) {
          const w = 14 + Math.floor(r() * 12)
          const h = 12 + Math.floor(r() * 14)
          const y0 = Math.round(hill(x + w / 2)) + 4 + row * 13
          if (row === 0 || r() > 0.12) cube(c, x, y0, w, h, r() > 0.62 ? 'tile' : 'flat', r)
          if (r() > 0.68) {
            // bugenvil: dam kenarından duvara dökülen pembe öbek
            const bx = x + w - 4
            for (let k = 0; k < 4; k++) oval(c, bx + Math.sin(k * 2.1) * 1.2, y0 - h + 1 + k * 2.2, 3.2 - k * 0.5, 1.6, k % 2 ? '#b8306a' : '#d8488a', 0.25, x + k)
            rect(c, bx - 2, y0 - h, 1, 1, '#f490b8')
            rect(c, bx + 1, y0 - h + 3, 1, 1, '#f490b8')
          }
          x += w + Math.floor(r() * 4) - 1
          if (r() > 0.8) {
            slimTree(c, x + 2, y0, 18 + Math.floor(r() * 10), 3, '#2e4a34', '#4e6a44')
            x += 5
          }
        }
      // Kapnikarea: tuğla-taş bizans kilisesi, kiremit kubbeli
      const kx = 360
      const ky = Math.round(hill(kx)) + 4
      rect(c, kx - 20, ky - 18, 40, 18, '#c49478')
      rect(c, kx - 20, ky - 18, 8, 18, '#e2b494')
      for (let y = ky - 15; y < ky; y += 3) rect(c, kx - 20, y, 40, 0.6, 'rgba(150,80,60,0.45)')
      for (let i = 0; i < 4; i += 0.5) rect(c, kx - 22 + i * 1.2, ky - 18 - i, 44 - i * 2.4, 0.5, '#b0553a')
      rect(c, kx - 6, ky - 30, 12, 9, '#d4a484')
      rect(c, kx - 6, ky - 30, 3, 9, '#ecc4a0')
      for (let i = 0; i < 3; i++) rect(c, kx - 4 + i * 3.4, ky - 28, 1.2, 4, '#4a3030')
      disc(c, kx, ky - 30, 7, '#b0553a', true)
      disc(c, kx - 2, ky - 32, 3, '#d8805a', true)
      rect(c, kx - 0.5, ky - 41, 1, 4, '#c8a040')
      rect(c, kx - 1.5, ky - 39.5, 3, 0.8, '#c8a040')
      for (const dx of [-12, 0, 12]) {
        rect(c, kx + dx - 2, ky - 10, 4, 10, '#4a3030')
        disc(c, kx + dx, ky - 10, 2, '#4a3030', true)
      }
      // zeytin ve servi
      for (const x of [86, 236, 300, 430, 560]) oliveTree(c, x, Math.round(hill(x)) + 6, 7, x + 9502)
      for (const x of [404, 470, 606]) slimTree(c, x, Math.round(hill(x)) + 6, 30, 4, '#2a4430', '#4a6640')
    }),
    near: layer((c) => {
      const r = rng(9503)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#a8a06a')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 1 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 6 ? '#8a8a52' : '#c4b06a')
      }
      // badanalı alçak duvar, üstünde bugenvil
      for (const [x0, x1] of [[150, 260], [470, 560]] as const) {
        rect(c, x0, base - 9, x1 - x0, 9, '#efe6d6')
        rect(c, x0, base - 10, x1 - x0, 1.5, '#fffaf0')
        rect(c, x0, base - 9, 3, 9, '#fffaf0')
        rect(c, x1 - 2, base - 9, 2, 9, '#c4b8b0')
        // bugenvil: duvarın üstünü örten, yer yer yüze dökülen düzensiz pembe öbekler
        for (let x = x0 + 4; x < x1 - 4; x += 3 + Math.floor(r() * 4)) {
          const big = r() > 0.5
          oval(c, x, base - 10.5, big ? 4 : 3, big ? 2.4 : 1.8, '#8a2456', 0.3, x)
          oval(c, x - 0.8, base - 11.2, big ? 2.8 : 2, 1.3, '#d0407e', 0.3, x + 1)
          if (r() > 0.6) for (let k = 1; k < 3 + Math.floor(r() * 3); k++) oval(c, x + Math.sin(x + k) * 0.8, base - 10 + k * 1.8, 1.8 - k * 0.2, 1.1, k % 2 ? '#b8306a' : '#8a2456')
          if (r() > 0.5) rect(c, x - 2 + Math.floor(r() * 4), base - 12, 1, 1, '#f8a0c4')
        }
      }
      // amforalar ve saksılar
      for (const x of [100, 296, 320, 600]) {
        oval(c, x, base - 5, 4, 5, '#b4603a')
        oval(c, x - 1.2, base - 6.5, 2, 3, '#d8875a')
        rect(c, x - 1.5, base - 12, 3, 2.5, '#9a4e30')
        rect(c, x - 2.5, base - 12.5, 5, 1, '#c8704a')
        seg(c, x - 3.5, base - 11, x - 4, base - 7, '#9a4e30')
        seg(c, x + 2.5, base - 11, x + 3, base - 7, '#9a4e30')
      }
      // yıkık sütun gövdeleri: Antik Agora'dan
      for (const [x, h] of [[372, 18], [394, 11], [416, 22]] as const) {
        rect(c, x, base - h, 6, h, '#ecdcbc')
        rect(c, x, base - h, 2, h, '#fff4dc')
        rect(c, x + 4.5, base - h, 1.5, h, '#bca688')
        for (let i = 1; i < 3; i++) rect(c, x + i * 1.5 + 0.5, base - h, 0.5, h, 'rgba(150,120,90,0.35)')
        rect(c, x - 1, base - 2, 8, 2, '#d4c2a2')
        if (h > 15) {
          rect(c, x - 1.5, base - h - 2, 9, 2, '#e6d4b2')
          rect(c, x - 1.5, base - h - 2, 9, 0.6, '#fff4dc')
        }
      }
      for (const x of [30, 220, 520, 630]) oliveTree(c, x, base, 11, x + 9504)
    }),
  }
}

/** Roma: arkada puslu Gianicolo sırtı, Aziz Petrus'un kubbesi ve fenerli kubbeler, sırtta şemsiye çamları; ortada kemer kemer
 *  Kolezyum (sağ yanı yıkık), okra-pembe-kiremit evler, yeşil pancurlar, çan kulesi; altta Tiber ve kemerli taş köprü;
 *  önde şemsiye çamları, Forum'un yıkık sütunları, zakkum ve okra duvar */
function romaLayers(s: CityStyle, B: number): Layers {
  // kaburgalı kubbe: kasnak, kubbe, fener
  const cupola = (c: Ctx, cx: number, base: number, r: number, lit: string, body: string, shade: string) => {
    rect(c, cx - r * 0.95, base - r * 0.55, r * 1.9, r * 0.55, body)
    rect(c, cx - r * 0.95, base - r * 0.55, r * 0.4, r * 0.55, lit)
    for (let i = 0; i < 6; i++) rect(c, cx - r * 0.8 + i * r * 0.32, base - r * 0.45, r * 0.1, r * 0.32, shade)
    const top = base - r * 0.55
    for (let dy = 0; dy < r; dy += 0.5) {
      const hw = r * Math.sqrt(Math.max(0, 1 - (dy / r) ** 2)) * (1 - 0.1 * (dy / r))
      rect(c, cx - hw, top - dy, hw * 2, 0.5, body)
      rect(c, cx - hw, top - dy, hw * 0.45, 0.5, lit)
      rect(c, cx + hw * 0.6, top - dy, hw * 0.4, 0.5, shade)
    }
    for (const f of [-0.5, 0, 0.5]) rect(c, cx + f * r * 0.7, top - r * Math.sqrt(1 - f * f * 0.5) + 1, 0.5, r * 0.8, shade)
    rect(c, cx - r * 0.14, top - r - r * 0.32, r * 0.28, r * 0.34, body)
    rect(c, cx - r * 0.2, top - r - r * 0.34, r * 0.4, 0.6, lit)
    disc(c, cx, top - r - r * 0.36, Math.max(1, r * 0.1), body, true)
    rect(c, cx - 0.3, top - r - r * 0.62, 0.6, r * 0.22, shade)
  }
  // okra-pembe-kiremit sıvalı ev: kiremit saçak, yeşil pancurlu pencereler
  const mirror: [number, number, string][] = []
  const PLASTER: [string, string, string][] = [['#e8a65a', '#fac47c', '#b87a46'], ['#e09484', '#f4b4a2', '#ae6a60'], ['#c8643e', '#e2865a', '#984830'], ['#f0c88a', '#fde0a8', '#c09a66']]
  const palazzo = (c: Ctx, x: number, y0: number, w: number, h: number, r: () => number) => {
    const [body, lit, shade] = PLASTER[Math.floor(r() * PLASTER.length)]
    mirror.push([x, w, body])
    rect(c, x, y0 - h, w, h, body)
    rect(c, x, y0 - h, w * 0.25, h, lit)
    rect(c, x + w - 2, y0 - h, 2, h, shade)
    rect(c, x - 1, y0 - h - 1.5, w + 2, 1.5, '#a24a30')
    rect(c, x - 1, y0 - h - 2.2, w + 2, 0.7, '#d0704a')
    rect(c, x - 1, y0 - h, w + 2, 0.7, 'rgba(80,40,30,0.4)')
    for (let wy = y0 - h + 4; wy < y0 - 6; wy += 7)
      for (let wx = x + 2.5; wx < x + w - 4; wx += 6) {
        rect(c, wx, wy, 3, 4, '#4a3430')
        rect(c, wx - 1, wy, 1, 4, '#3e6a4a')
        rect(c, wx + 3, wy, 1, 4, '#3e6a4a')
      }
  }
  return {
    far: layer((c) => {
      const hillY = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return B - 128 - 10 * Math.sin(t * 2 + 2.2) - 4 * Math.sin(t * 5 + 0.4) - 1 * Math.sin(t * 15)
      }
      ridgeFill(c, hillY, B, '#c4a2a6', '#a08894', '#ffd4ac', 0, LAYER_W, 6, '#b2969e', 12)
      // sırtta şemsiye çamları
      for (let x = 8; x < LAYER_W; x += 30 + ((x * 7) % 19)) if (x < 380 || x > 500) stonePine(c, x, hillY(x) + 4, 9, 8, 0.05, ['#8a7a84', '#9a8a90', '#b4a0a0', '#d8bcae'], ['#8a7280', '#a8909a'])
      // Aziz Petrus Bazilikası: cephe ve kubbe, iki yanında küçük kubbeler
      const px = 440
      const pb = B - 128
      rect(c, px - 34, pb - 16, 68, 16, '#c6a8a8')
      rect(c, px - 34, pb - 16, 12, 16, '#e0c2b8')
      for (let i = 0; i < 10; i++) rect(c, px - 31 + i * 6.6, pb - 14, 1.2, 12, '#a08890')
      rect(c, px - 35, pb - 18, 70, 2, '#d6b8b2')
      for (let i = 0; i < 9; i++) rect(c, px - 30 + i * 7.5, pb - 20, 1, 2, '#b49aa2')
      cupola(c, px, pb - 18, 22, '#e8ccc0', '#c4a6a8', '#a08892')
      cupola(c, px - 27, pb - 18, 6, '#e0c4b8', '#bea2a4', '#a08892')
      cupola(c, px + 27, pb - 18, 6, '#e0c4b8', '#bea2a4', '#a08892')
      // Sant'Andrea della Valle ve çan kuleleri: soldaki daha küçük kubbe
      cupola(c, 180, B - 124, 11, '#e2c4b8', '#bea0a2', '#9e8490')
      for (const [x, h] of [[96, 34], [262, 28], [560, 30]] as const) {
        rect(c, x, B - 124 - h, 6, h, '#c0a2a4')
        rect(c, x, B - 124 - h, 2, h, '#dcbcb4')
        for (let y = B - 124 - h + 4; y < B - 130; y += 7) rect(c, x + 2, y, 2, 3, '#8a7080')
        for (let i = 0; i < 4; i += 0.5) rect(c, x + i * 0.75, B - 124 - h - i, 6 - i * 1.5, 0.5, '#a08490')
      }
      mist(c, B - 150, B - 112, '255,214,176', 0, 0.55)
      // uzak şehir: kiremit damların dizisi
      for (let x = 0; x < LAYER_W; x += 5 + ((x * 3) % 4)) {
        const h = 2 + ((x * 13) % 9)
        const y = B - 110 + ((x * 7) % 3)
        rect(c, x, y - h, 7, h, (x * 5) % 3 ? 'rgba(216,170,138,0.85)' : 'rgba(228,188,150,0.85)')
        if ((x * 11) % 3 === 0) rect(c, x, y - h - 0.5, 7, 1, 'rgba(180,106,82,0.7)')
      }
      for (let i = 0; i < 6; i++) rect(c, (i * 113 + 70) % LAYER_W, B - 246 + ((i * 29) % 60), 30 + (i % 3) * 24, 2, 'rgba(255,214,180,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(9601)
      const base = B - 58
      const gy = base + 10
      const river = gy - 7
      // Kolezyum: dört katlı eğri cephe; yükseklik kenarlara doğru alçalır, kemerler daralır (eliptik gövde, yerden bakış);
      // sağ yanı basamak basamak yıkık, ardında iç çanağın kademeleri
      const cx = 160
      const R = 96
      const floors = [15, 14, 14, 12]
      const lv = [0, 15, 29, 43, 55]
      const vs = (x: number) => 1 - 0.16 * ((x - cx) / R) ** 2
      const ruin = (x: number) => (x < cx + 24 ? 0 : Math.min(3, Math.floor((x - cx - 24) / 16) + 1))
      const TRAV: [string, string, string, string] = ['#f6d8a0', '#e4b880', '#c49468', '#a87a5c']
      for (let x = cx + 14; x < cx + R - 4; x++) {
        const k = (x - cx - 14) / (R - 18)
        const y = river - (lv[4] - 8 - k * 24) * vs(x)
        rect(c, x, y, 1, river - y, '#9a6e56')
        if ((Math.round(y) + x) % 3 === 0) rect(c, x, y, 1, 1, '#c89a74')
      }
      for (let x = cx - R; x < cx + R; x += 0.5) {
        const sn = (x - cx) / R
        const lost = ruin(x)
        const hgt = (lv[4 - lost] - (lost ? (Math.floor(x * 1.3) % 4) : 0)) * vs(x)
        const col = sn < -0.6 ? TRAV[0] : sn < 0.15 ? TRAV[1] : sn < 0.6 ? TRAV[2] : TRAV[3]
        rect(c, x, river - hgt, 0.5, hgt, col)
        if (!lost) rect(c, x, river - hgt - 1.2, 0.5, 1.2, sn < 0.3 ? '#fbe6b8' : '#c8a07a')
      }
      for (let f = 0; f < 4; f++) {
        const n = f === 3 ? 26 : 18
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + ((i + 0.5) / n) * Math.PI
          const ax = cx + Math.sin(a) * R * 0.96
          if (4 - ruin(ax) <= f) continue
          const v = vs(ax)
          const aw = Math.max(0.8, Math.cos(a) * (f === 3 ? 2.6 : 6.4))
          const y1 = river - lv[f] * v
          if (f === 3) {
            rect(c, ax - aw / 2, y1 - floors[f] * v + 4, aw, 2.5 * v, '#7a5444')
            continue
          }
          const ah = (floors[f] - 7) * v
          const top = y1 - 2 * v - ah
          rect(c, ax - aw / 2, top, aw, ah, '#5a3a34')
          for (let k = 0; k < aw / 2; k += 0.5) {
            const hh = Math.sqrt(Math.max(0, 1 - (1 - (2 * k) / aw) ** 2)) * aw * 0.5
            rect(c, ax - aw / 2 + k, top - hh, 0.5, hh, '#5a3a34')
            rect(c, ax + aw / 2 - k - 0.5, top - hh, 0.5, hh, '#5a3a34')
          }
          if (aw > 3) rect(c, ax + aw * 0.05, top + ah * 0.35, aw * 0.42, ah * 0.65, 'rgba(214,140,84,0.4)')
          if (aw > 2.5) rect(c, ax - aw / 2 - 1.2, top - aw * 0.5, 0.8, ah + aw * 0.5, 'rgba(255,236,200,0.35)')
        }
        if (f > 0)
          for (let x = cx - R; x < cx + R; x += 0.5) {
            if (4 - ruin(x) < f) continue
            const sn = (x - cx) / R
            rect(c, x, river - lv[f] * vs(x) - 1, 0.5, 1.2, sn < 0.3 ? '#fbe2b0' : '#b48a68')
          }
      }
      // evler: sağda okra-pembe-kiremit sıra, çan kulesi
      for (let x = 290; x < LAYER_W; x += 0) {
        const w = 16 + Math.floor(r() * 12)
        const h = 18 + Math.floor(r() * 16)
        palazzo(c, x, river, w, h, r)
        x += w + 1
        if (r() > 0.8) {
          stonePine(c, x + 4, river, 30, 14, 0.06, ['#2e4a30', '#3e5e38', '#5a7a44', '#a8a860'], ['#6a4232', '#a06a48'])
          x += 8
        }
      }
      const bx = 420
      rect(c, bx, river - 58, 9, 58, '#d89a6a')
      rect(c, bx, river - 58, 3, 58, '#f2b888')
      for (let y = river - 52; y < river - 20; y += 9) {
        rect(c, bx + 2, y, 2, 4, '#4a3430')
        rect(c, bx + 5, y, 2, 4, '#4a3430')
        rect(c, bx - 0.5, y + 6, 10, 0.8, '#f4d0a4')
      }
      for (let i = 0; i < 5; i += 0.5) rect(c, bx + i * 0.9, river - 58 - i, 9 - i * 1.8, 0.5, '#a24a30')
      // şemsiye çamları: Kolezyum'un yanında ve evlerin arasında
      for (const [x, h, w] of [[28, 40, 18], [276, 44, 20], [520, 36, 16]] as const) stonePine(c, x, river, h, w, 0.08, ['#2a442c', '#3a5a34', '#567842', '#b4ae64'], ['#6a4232', '#a06a48'])
      // Tiber: yeşil-kahve su, kemerli taş köprü
      rect(c, 0, river, LAYER_W, 7, '#5a8a6a')
      // kıyı evlerinin suya düşen titrek yansıması
      for (const [mx, mw, col] of mirror)
        for (let y = 1; y < 6; y++) rect(c, mx + ((y * 3) % 2), river + y, mw - 1, 0.5, col + (y < 3 ? '66' : '33'))
      rect(c, 0, river, LAYER_W, 1, '#e2ead2')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 11) % LAYER_W, river + 2 + (i % 4), 5 + (i % 3) * 3, 1, 'rgba(236,240,220,0.45)')
      const brx = 330
      rect(c, brx, river - 4, 150, 3, '#e2c49a')
      rect(c, brx, river - 4, 150, 0.8, '#fbe4bc')
      for (let i = 0; i < 5; i++) {
        const ax = brx + 15 + i * 30
        for (let k = -10; k <= 10; k += 0.5) {
          const hh = 6 * Math.sqrt(Math.max(0, 1 - (k / 10) ** 2))
          rect(c, ax + k, river - 1 + (6 - hh) * 0, 0.5, 1, '#c4a07a')
          rect(c, ax + k, river - 1 + 6 - hh, 0.5, hh, 'rgba(40,50,40,0.45)')
        }
        rect(c, ax + 13, river - 7, 4, 3, '#e2c49a')
        rect(c, ax + 14.4, river - 11, 1.2, 4, '#f4e2c4')
      }
      // Tiber'in travertin rıhtım duvarı (muraglione), altında çimenli kıyı
      rect(c, 0, river + 7, LAYER_W, 6, '#d8b888')
      rect(c, 0, river + 7, LAYER_W, 1, '#f6dcae')
      for (let x = 0; x < LAYER_W; x += 9) rect(c, x + ((x / 9) % 2) * 4, river + 9, 0.6, 4, 'rgba(140,100,70,0.45)')
      rect(c, 0, river + 10, LAYER_W, 0.5, 'rgba(140,100,70,0.35)')
      rect(c, 0, river + 13, LAYER_W, B - river - 13, '#8a8a4c')
      for (let x = 0; x < LAYER_W; x += 3)
        for (let y = river + 15; y < B; y += 4) if ((x * 7 + y * 3) % 11 < 3) rect(c, x, y, 2, 1, (x + y) % 2 ? 'rgba(60,70,30,0.35)' : 'rgba(200,196,110,0.35)')
    }),
    near: layer((c) => {
      const r = rng(9603)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#b49a62')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 1 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 6 ? '#7a8040' : '#a8a456')
      }
      // okra duvar, kemerli pencere, sarmaşık
      const wx = 200
      rect(c, wx, base - 22, 80, 22, '#e2a25e')
      rect(c, wx, base - 22, 16, 22, '#f6c07e')
      rect(c, wx + 78, base - 22, 2, 22, '#b07a46')
      rect(c, wx - 1, base - 24, 82, 2, '#a24a30')
      for (const dx of [24, 52]) {
        rect(c, wx + dx, base - 15, 8, 10, '#4a3430')
        disc(c, wx + dx + 4, base - 15, 4, '#4a3430', true)
        rect(c, wx + dx - 1, base - 5, 10, 1, '#f4d6a4')
      }
      for (let x = wx + 2; x < wx + 22; x += 3) oval(c, x, base - 18 + ((x * 7) % 9), 2.5, 2, '#4a6a34')
      // Forum'un yıkık sütunları ve devrik başlık
      for (const [x, h] of [[330, 26], [352, 16], [374, 30]] as const) {
        rect(c, x, base - h, 6, h, '#ecd2a6')
        rect(c, x, base - h, 2, h, '#fde8c0')
        rect(c, x + 4.5, base - h, 1.5, h, '#b8946c')
        for (let i = 1; i < 3; i++) rect(c, x + i * 1.5 + 0.5, base - h, 0.5, h, 'rgba(150,110,80,0.35)')
        rect(c, x - 1, base - 2, 8, 2, '#d8bc90')
        if (h > 20) {
          rect(c, x - 2, base - h - 3, 10, 3, '#e8cc9e')
          oval(c, x - 1.5, base - h - 2, 1.4, 1.4, '#c8a47a')
          oval(c, x + 7.5, base - h - 2, 1.4, 1.4, '#c8a47a')
        }
      }
      rect(c, 392, base - 5, 14, 5, '#e2c698')
      rect(c, 392, base - 5, 14, 1, '#fde8c0')
      // zakkum: pembe çiçekli çalı
      for (const x of [120, 460, 610]) {
        oval(c, x, base - 6, 9, 6, '#3e5a2e', 0.2, x)
        oval(c, x - 2, base - 8, 6, 3.5, '#567a3a', 0.2, x + 2)
        for (let k = 0; k < 8; k++) rect(c, x - 7 + Math.floor(r() * 14), base - 11 + Math.floor(r() * 8), 1.5, 1.5, k % 3 ? '#f07aa0' : '#ffc0d4')
      }
      for (const [x, h, w] of [[50, 54, 24], [540, 60, 26]] as const) stonePine(c, x, base, h, w, -0.07, ['#22381e', '#2e4a28', '#4a6a36', '#a4a058'], ['#5e3a2a', '#9a6444'])
      slimTree(c, 300, base, 40, 4, '#22381e', '#3e5a30')
      slimTree(c, 430, base, 34, 4, '#22381e', '#3e5a30')
    }),
  }
}

/** Kestane (Paris bulvarlarının at kestanesi): kısa koyu gövde, öbek öbek yuvarlak taç; ışık sol üstte, ilkbaharda krem mum
 *  çiçekleri; `far` puslu ve soluk */
function chestnut(c: Ctx, x: number, base: number, r: number, seed: number, far = false) {
  const rr = rng(seed)
  const L = far ? ['#8a9284', '#a2a894', '#bcbea6'] : ['#2a4428', '#3e6232', '#668a44']
  const th = r * 0.85
  rect(c, x - 1.2, base - th, 2.6, th, far ? '#857a78' : '#4a382c')
  rect(c, x - 1.2, base - th, 0.8, th, far ? '#a09490' : '#7a5c42')
  seg(c, x, base - th + 2, x - r * 0.45, base - th - r * 0.3, far ? '#857a78' : '#4a382c')
  seg(c, x + 1, base - th + 1, x + r * 0.4, base - th - r * 0.4, far ? '#857a78' : '#4a382c')
  const cy = base - th - r * 0.5
  for (let i = 0; i < 6; i++) oval(c, x + (rr() - 0.5) * r * 1.3, cy + (rr() - 0.5) * r * 0.7, r * (0.5 + rr() * 0.2), r * (0.4 + rr() * 0.14), L[0], 0.16, seed + i)
  for (let i = 0; i < 4; i++) oval(c, x - r * 0.25 + (rr() - 0.5) * r * 0.8, cy - r * 0.25 + (rr() - 0.5) * r * 0.4, r * 0.36, r * 0.26, L[1], 0.16, seed + i * 3)
  for (let i = 0; i < 3; i++) oval(c, x - r * 0.45 + (rr() - 0.5) * r * 0.5, cy - r * 0.45 + rr() * r * 0.2, r * 0.2, r * 0.13, L[2])
  if (!far)
    for (let k = 0; k < r * 0.7; k++) {
      const a = rr() * Math.PI * 2
      const d = rr() * r * 0.8
      rect(c, x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6 - 1, 0.8, 1.4, k % 2 ? '#f4ead4' : '#fff6e4')
    }
}

/** Paris: arkada lavanta pusunda Eyfel Kulesi ve Montmartre tepesinde Sacré-Cœur'ün ak kubbeleri; ortada krem Haussmann
 *  cepheleri, gri-mavi çinko mansard çatılar, baca saksıları, dökme demir balkonlar, Invalides'in yaldızlı kubbesi; altta Seine,
 *  taş rıhtım ve kemerli taş köprü; önde kestane ağaçları, yeşil kitapçı sandıkları, kırmızı tenteli kafe, Morris sütunu ve fener */
function parisLayers(s: CityStyle, B: number): Layers {
  // Haussmann binası (kat sayısıyla): krem kesme taş, kat silmeleri, uzun ince pencereler, birinci ve son katta boydan dökme
  // demir balkon; üstte gri-mavi çinko mansard, çatı pencereleri ve kiremit rengi baca saksıları
  const mirror: [number, number, string][] = []
  const haussmann = (c: Ctx, x: number, y0: number, w: number, floors: number, r: () => number) => {
    const body = r() > 0.5 ? '#ecd8b4' : '#e2ceac'
    mirror.push([x, w, body])
    const top = y0 - 9 - floors * 6
    rect(c, x, top, w, y0 - top, body)
    rect(c, x, top, w * 0.22, y0 - top, '#f8e8c8')
    rect(c, x + w - 1.5, top, 1.5, y0 - top, '#b8a284')
    // zemin katı: dükkân camları
    rect(c, x, y0 - 7, w, 0.8, '#c4ae8c')
    for (let wx = x + 2; wx < x + w - 4; wx += 6) {
      rect(c, wx, y0 - 5.5, 4, 5.5, '#4e4450')
      rect(c, wx, y0 - 5.5, 4, 0.6, '#8a5a4a')
    }
    for (let f = 0; f < floors; f++) {
      const wy = y0 - 9 - (f + 1) * 6 + 1.4
      rect(c, x, wy + 4.6, w, 0.5, 'rgba(150,120,90,0.45)')
      for (let wx = x + 2; wx < x + w - 2.5; wx += 4) {
        rect(c, wx, wy, 2, 3.8, '#5e5870')
        rect(c, wx, wy, 0.7, 3.8, '#8a86a0')
      }
      if (f === 0 || f === floors - 1) {
        rect(c, x + 0.5, wy + 2.4, w - 1, 0.4, '#3a3440')
        rect(c, x + 0.5, wy + 3.6, w - 1, 0.7, '#2e2a34')
      }
    }
    // korniş ve mansard
    rect(c, x - 0.6, top, w + 1.2, 1.2, '#f8ead0')
    rect(c, x - 0.6, top + 1.2, w + 1.2, 0.5, 'rgba(110,90,70,0.5)')
    for (let i = 0; i < 6; i += 0.5) {
      const inset = 0.6 + i * 0.45
      rect(c, x + inset, top - i - 0.5, w - inset * 2, 0.5, i < 0.6 ? '#5a6274' : i % 1 ? '#8e9aac' : '#7e8a9e')
    }
    rect(c, x + 3.3, top - 6, w - 6.6, 0.5, '#aab6c6')
    for (let wx = x + 3; wx < x + w - 4; wx += 6) {
      rect(c, wx, top - 4.4, 2.6, 3.4, '#ecdcc0')
      rect(c, wx + 0.5, top - 3.7, 1.6, 2.7, '#4a4458')
      for (let i = 0; i < 1.5; i += 0.5) rect(c, wx - 0.2 + i * 0.6, top - 4.9 - i, 3 - i * 1.2, 0.5, '#ecdcc0')
    }
    for (let cx = x + 2 + r() * 4; cx < x + w - 3; cx += 8 + r() * 6) {
      rect(c, cx, top - 9, 3, 3.6, '#c8aa8a')
      rect(c, cx, top - 9, 1, 3.6, '#e4c8a6')
      for (let k = 0; k < 2; k++) rect(c, cx + 0.3 + k * 1.4, top - 10, 0.8, 1, '#b8623e')
    }
  }
  // Eyfel Kulesi: dört ayak kemerle birleşir, gövde yukarı inceldikçe sık kafes; üç seyir katı ve anten (ışık sol yanda)
  const eiffel = (c: Ctx, cx: number, base: number, H: number, body: string, lit: string, dark: string) => {
    const half = (k: number) => 0.8 + H * 0.2 * Math.pow(1 - k, 2.6)
    for (let y = 0; y < H; y += 0.5) {
      const k = y / H
      const hw = half(k)
      const yy = base - y
      if (k < 0.16) {
        const leg = Math.max(1.4, hw * 0.3)
        const open = k < 0.1 ? hw - leg : (hw - leg) * Math.sqrt(Math.max(0, 1 - ((k - 0.1) / 0.06) ** 2))
        rect(c, cx - hw, yy, hw - open, 0.5, body)
        rect(c, cx + open, yy, hw - open, 0.5, body)
        rect(c, cx - hw, yy, Math.min(leg * 0.45, hw - open), 0.5, lit)
        if (Math.round(y * 2) % 5 === 0) rect(c, cx - hw + 0.5, yy, Math.max(0, hw - open - 1), 0.5, dark)
      } else {
        rect(c, cx - hw, yy, hw * 2, 0.5, body)
        rect(c, cx - hw, yy, Math.max(0.5, hw * 0.4), 0.5, lit)
        rect(c, cx + hw - Math.max(0.5, hw * 0.25), yy, Math.max(0.5, hw * 0.25), 0.5, dark)
        // kafes: aralıklı yatay dikiş ve ortada açık çapraz örgü
        if (hw > 1.6 && Math.round(y * 2) % 6 === 0) rect(c, cx - hw + 0.5, yy, hw * 2 - 1, 0.5, dark)
        if (hw > 3) {
          const ph = ((y * 0.7) % (hw * 0.8)) - hw * 0.4
          rect(c, cx + ph, yy, 0.5, 0.5, dark)
          rect(c, cx - ph, yy, 0.5, 0.5, dark)
        }
      }
    }
    for (const [k, ext] of [[0.16, 2.2], [0.42, 1.4], [0.8, 0.7]] as const) {
      const hw = half(k)
      rect(c, cx - hw - ext, base - k * H - 1, (hw + ext) * 2, 1.6, dark)
      rect(c, cx - hw - ext, base - k * H - 1, (hw + ext) * 2, 0.5, lit)
    }
    rect(c, cx - 0.3, base - H - 7, 0.6, 7, dark)
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      // uzak sırt: Meudon ve Saint-Cloud tepeleri
      const ridge = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 12 - 6 * Math.sin(t * 2 + 1.1) - 3 * Math.sin(t * 5 + 0.3) - 0.8 * Math.sin(t * 17)
      }
      ridgeFill(c, ridge, B, '#bcaec6', '#a49ab6', '#fcd8c6', 0, LAYER_W, 6, '#b0a4bc', 10)
      mist(c, hz - 44, hz, '252,216,198', 0, 0.55)
      // Eyfel Kulesi: pusun içinde lavanta-gri
      eiffel(c, 150, hz + 2, 120, '#8e88a6', '#b2aac2', '#706a8a')
      // Montmartre: sağda yuvarlak tepe, yamacında evler
      const mont = (x: number) => {
        const d = (x - 480) / 118
        if (Math.abs(d) >= 1) return B
        return hz - 38 * Math.pow(Math.cos((d * Math.PI) / 2), 1.6) - 1.2 * Math.sin(x * 0.3) * (1 - Math.abs(d))
      }
      ridgeFill(c, mont, B, '#bcaeb6', '#9e94a8', '#ffe2ca', 362, 598, 5, '#aea0b0', 10)
      for (let x = 380; x < 580; x += 5) {
        const y = mont(x)
        if (y > hz - 3) continue
        for (let yy = y + 5; yy < hz; yy += 6) if ((x * 7 + yy * 3) % 11 < 6) {
          rect(c, x, yy - 3, 4, 3, (x + yy) % 3 ? '#d8ccce' : '#cabcc4')
          rect(c, x, yy - 3.5, 4, 0.6, '#9a98b2')
        }
      }
      // Sacré-Cœur: ak travertin; arkada çan kulesi, önde kemerli gövde, iki küçük kubbe, yüksek kasnaklı yumurta kubbe ve fener
      const sx = 480
      const sy = mont(480) + 3
      const W1 = '#fff8f2'
      const W2 = '#e6dce2'
      const W3 = '#c2b6ca'
      rect(c, sx + 15, sy - 32, 5, 26, W2)
      rect(c, sx + 15, sy - 32, 1.6, 26, W1)
      rect(c, sx + 16.5, sy - 28, 2, 3, W3)
      disc(c, sx + 17.5, sy - 32, 2.5, W2, true)
      rect(c, sx + 17.2, sy - 37, 0.6, 2.5, W3)
      rect(c, sx - 17, sy - 10, 34, 10, W2)
      rect(c, sx - 17, sy - 10, 9, 10, W1)
      for (let i = 0; i < 6; i++) {
        rect(c, sx - 14 + i * 5.2, sy - 7, 2, 5, W3)
        disc(c, sx - 13 + i * 5.2, sy - 7, 1, W3, true)
      }
      for (const dx of [-11, 11]) {
        rect(c, sx + dx - 3, sy - 15, 6, 5, W2)
        rect(c, sx + dx - 3, sy - 15, 2, 5, W1)
        for (let dy = 0; dy < 4; dy += 0.5) {
          const hw = 3.2 * Math.sqrt(1 - (dy / 4) ** 2)
          rect(c, sx + dx - hw, sy - 15 - dy, hw * 2, 0.5, W2)
          rect(c, sx + dx - hw, sy - 15 - dy, hw * 0.7, 0.5, W1)
        }
        rect(c, sx + dx - 0.3, sy - 21, 0.6, 2.2, W3)
      }
      rect(c, sx - 6.5, sy - 21, 13, 11, W2)
      rect(c, sx - 6.5, sy - 21, 3.5, 11, W1)
      for (let i = 0; i < 5; i++) rect(c, sx - 4.5 + i * 2.4, sy - 19, 0.8, 6, W3)
      for (let dy = 0; dy < 15; dy += 0.5) {
        const k = dy / 15
        const hw = 7 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.22 * k)
        rect(c, sx - hw, sy - 21 - dy, hw * 2, 0.5, W2)
        rect(c, sx - hw, sy - 21 - dy, hw * 0.7, 0.5, W1)
        rect(c, sx + hw * 0.6, sy - 21 - dy, hw * 0.4, 0.5, W3)
      }
      rect(c, sx - 1.3, sy - 39, 2.6, 4, W2)
      disc(c, sx, sy - 39, 1.3, W2, true)
      rect(c, sx - 0.3, sy - 43, 0.6, 3, W3)
      // uzak şehir: lavanta pusunda krem cepheler, çinko damlar
      for (let x = 0; x < LAYER_W; x += 6 + ((x * 3) % 4)) {
        if (x > 372 && x < 590) continue
        const h = 3 + ((x * 13) % 7)
        const y = hz + 3 + ((x * 7) % 3)
        rect(c, x, y - h, 7, h, (x * 5) % 3 ? 'rgba(222,206,204,0.9)' : 'rgba(210,196,200,0.9)')
        rect(c, x, y - h - 1, 7, 1.2, 'rgba(150,150,178,0.85)')
      }
      for (let i = 0; i < 6; i++) rect(c, (i * 113 + 40) % LAYER_W, B - 246 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,228,214,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(9701)
      const base = B - 58
      const river = base + 3
      // arka sıra: daha uzak, daha soluk damlar ve Invalides'in yaldızlı kubbesi
      for (let x = -6; x < LAYER_W; ) {
        const w = 18 + Math.floor(r() * 16)
        const h = 46 + Math.floor(r() * 12)
        rect(c, x, river - h, w, h, '#dccab6')
        rect(c, x, river - h, w * 0.25, h, '#ead8c0')
        for (let i = 0; i < 4; i += 0.5) rect(c, x + 0.5 + i * 0.4, river - h - i - 0.5, w - 1 - i * 0.8, 0.5, i % 1 ? '#a8b0c2' : '#9aa2b6')
        for (let wy = river - h + 4; wy < river - 36; wy += 6) for (let wx = x + 2; wx < x + w - 3; wx += 4) rect(c, wx, wy, 1.6, 3, 'rgba(110,100,130,0.55)')
        x += w
      }
      const ix = 330
      const iy = river - 56
      rect(c, ix - 9, iy - 8, 18, 8, '#e4d2b8')
      rect(c, ix - 9, iy - 8, 4, 8, '#f4e4c8')
      for (let i = 0; i < 6; i++) rect(c, ix - 7.5 + i * 3, iy - 7, 0.8, 6, '#b8a080')
      for (let dy = 0; dy < 12; dy += 0.5) {
        const k = dy / 12
        const hw = 8 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.18 * k)
        rect(c, ix - hw, iy - 8 - dy, hw * 2, 0.5, '#d4a44a')
        rect(c, ix - hw, iy - 8 - dy, hw * 0.7, 0.5, '#f6d27a')
        rect(c, ix + hw * 0.55, iy - 8 - dy, hw * 0.45, 0.5, '#a87a30')
      }
      for (const f of [-0.5, 0, 0.5]) rect(c, ix + f * 7, iy - 18 + Math.abs(f) * 4, 0.5, 9 - Math.abs(f) * 4, '#a87a30')
      rect(c, ix - 1.2, iy - 23, 2.4, 3.5, '#d4a44a')
      rect(c, ix - 0.3, iy - 29, 0.6, 6, '#c8962e')
      // ön sıra: Haussmann cepheleri, araya kestane
      for (let x = -4; x < LAYER_W; ) {
        const w = 20 + Math.floor(r() * 12)
        haussmann(c, x, river, w, 3 + Math.floor(r() * 2), r)
        x += w
        if (r() > 0.78) {
          chestnut(c, x + 6, river, 11, x + 9702)
          x += 12
        }
      }
      // Seine: serin yeşil-gri su, cephelerin titrek yansıması, kemerli taş köprü (Pont Neuf)
      rect(c, 0, river, LAYER_W, 8, '#5e8c92')
      for (const [mx, mw, col] of mirror)
        for (let y = 1; y < 7; y++) rect(c, mx + ((y * 3) % 2), river + y, mw - 1, 0.5, col + (y < 3 ? '55' : '2a'))
      rect(c, 0, river, LAYER_W, 1, '#dcecea')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 17) % LAYER_W, river + 2 + (i % 5), 5 + (i % 3) * 3, 1, 'rgba(236,244,236,0.45)')
      const brx = 60
      const brw = 210
      rect(c, brx, river - 6, brw, 4, '#e2cca4')
      rect(c, brx, river - 6, brw, 0.8, '#fbe6c0')
      rect(c, brx, river - 7.5, brw, 1.5, '#d4bc94')
      for (let i = 0; i < 6; i++) {
        const ax = brx + 18 + i * 35
        for (let k = -12; k <= 12; k += 0.5) {
          const hh = 6.5 * Math.sqrt(Math.max(0, 1 - (k / 12) ** 2))
          rect(c, ax + k, river - 2, 0.5, 2, '#c8ae86')
          rect(c, ax + k, river + 6.5 - hh, 0.5, hh, 'rgba(36,52,56,0.5)')
          rect(c, ax + k, river - 2 + (6.5 - hh) * 0, 0.5, 0.5, '#f0dcb4')
        }
        // ayak burnu: yarım yuvarlak balkon ve fener
        rect(c, ax + 15, river - 9, 5, 3, '#e8d4ac')
        rect(c, ax + 17.2, river - 14, 0.6, 5, '#3a3a40')
        rect(c, ax + 16.6, river - 15.5, 1.8, 1.8, '#f4e0a0')
      }
      // rıhtım duvarı ve alt rıhtımın parke taşı
      rect(c, 0, river + 8, LAYER_W, 5, '#d4be98')
      rect(c, 0, river + 8, LAYER_W, 1, '#f2dcb4')
      for (let x = 0; x < LAYER_W; x += 8) rect(c, x + ((x / 8) % 2) * 4, river + 10, 0.6, 3, 'rgba(140,110,80,0.45)')
      rect(c, 0, river + 13, LAYER_W, B - river - 13, '#8e8a72')
      for (let x = 0; x < LAYER_W; x += 3)
        for (let y = river + 15; y < B; y += 3) if ((x * 7 + y * 5) % 9 < 3) rect(c, x, y, 2, 1, (x + y) % 2 ? 'rgba(70,64,56,0.3)' : 'rgba(220,210,180,0.35)')
    }),
    near: layer((c) => {
      const r = rng(9703)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#9a9a66')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 1 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 6 ? '#6e7a44' : '#9aa456')
      }
      // rıhtım korkuluğu ve kitapçı sandıkları (bouquinistes): koyu yeşil, kapağı açık, içinde renk renk kitap sırtları
      rect(c, 110, base - 8, 230, 8, '#dcc6a0')
      rect(c, 110, base - 9, 230, 1.5, '#f6e2bc')
      rect(c, 110, base - 8, 3, 8, '#f6e2bc')
      rect(c, 338, base - 8, 2, 8, '#b49a78')
      const BOOKS = ['#c83a2e', '#e8c45a', '#3a6aa8', '#f2e8d4', '#6a3a5a', '#4a8a5a']
      for (let bx = 118; bx < 326; bx += 26) {
        rect(c, bx, base - 14, 21, 5, '#2e5a3e')
        rect(c, bx, base - 14, 21, 0.8, '#4e8a5e')
        rect(c, bx, base - 14, 2, 5, '#4e8a5e')
        for (let i = 0; i < 6; i++) rect(c, bx + 0.4 + i * 0.25, base - 15 - i, 20.2, 1, i < 1 ? '#3a6a4a' : '#2a5038')
        rect(c, bx + 0.5, base - 21, 20, 0.6, '#4e8a5e')
        for (let k = 0; k < 9; k++) rect(c, bx + 1.5 + k * 2.1, base - 16.5 + (k % 3) * 0.3, 1.5, 2.6, BOOKS[(k + bx) % BOOKS.length])
      }
      // kafe: krem cephe, kırmızı tente ve dalgalı saçak, iki yuvarlak mermer masa, hasır sandalyeler
      const cx0 = 400
      rect(c, cx0, base - 30, 64, 30, '#ecd8b4')
      rect(c, cx0, base - 30, 12, 30, '#f8e8c8')
      rect(c, cx0 + 62, base - 30, 2, 30, '#b8a284')
      for (const dx of [6, 26, 46]) {
        rect(c, cx0 + dx, base - 26, 12, 14, '#4a4050')
        rect(c, cx0 + dx, base - 26, 12, 1, '#f4e6c8')
        rect(c, cx0 + dx + 1, base - 25, 3, 12, 'rgba(255,220,160,0.35)')
      }
      for (let i = 0; i < 6; i += 0.5) rect(c, cx0 - 2 + i * 0.3, base - 32 + i, 68 - i * 0.6, 0.5, i < 0.6 ? '#7a1e22' : Math.floor(i) % 2 ? '#b8323a' : '#a02830')
      for (let k = 0; k < 17; k++) disc(c, cx0 + k * 4, base - 26, 1.6, '#a02830', false)
      rect(c, cx0, base - 31, 64, 0.6, '#f4e6c8')
      for (const tx of [cx0 + 14, cx0 + 44]) {
        rect(c, tx - 4, base - 9, 8, 1.4, '#f2ece2')
        rect(c, tx - 4, base - 9, 3, 0.6, '#ffffff')
        rect(c, tx - 0.4, base - 8, 0.8, 8, '#3a3438')
        rect(c, tx - 2, base - 0.8, 4, 0.8, '#3a3438')
        for (const sx of [-7, 6]) {
          rect(c, tx + sx, base - 6, 2.4, 1, '#c8a060')
          rect(c, tx + sx + (sx < 0 ? 0 : 1.8), base - 11, 0.8, 11, '#6a4a30')
          rect(c, tx + sx, base - 5, 0.6, 5, '#6a4a30')
        }
      }
      // Morris sütunu: koyu yeşil silindir, renkli afişler, pullu kubbe
      const mx = 370
      rect(c, mx - 4, base - 22, 8, 22, '#2e5a3e')
      rect(c, mx - 4, base - 22, 2, 22, '#4e8a5e')
      for (const [y, col] of [[-19, '#e8c45a'], [-13, '#c8463a'], [-7, '#f2e8d4']] as const) {
        rect(c, mx - 3, base + y, 6, 5, col)
        rect(c, mx - 2, base + y + 1, 3, 1, 'rgba(40,30,40,0.5)')
      }
      rect(c, mx - 5, base - 24, 10, 2, '#3a6a4a')
      disc(c, mx, base - 24, 4, '#2e5a3e', true)
      disc(c, mx - 1, base - 25, 2, '#4e8a5e', true)
      rect(c, mx - 0.3, base - 30, 0.6, 2.5, '#c8a040')
      // dökme demir sokak feneri
      for (const lx of [92, 540]) {
        rect(c, lx, base - 30, 1.4, 30, '#2a3430')
        rect(c, lx - 1, base - 3, 3.4, 3, '#2a3430')
        rect(c, lx - 1.6, base - 34, 4.6, 4, '#2a3430')
        rect(c, lx - 1, base - 33.4, 3.4, 2.8, '#ffe4a0')
        rect(c, lx - 2, base - 35, 5.4, 1, '#2a3430')
      }
      chestnut(c, 40, base, 18, 9704)
      chestnut(c, 250, base - 9, 12, 9705)
      chestnut(c, 600, base, 20, 9706)
    }),
  }
}

/** Amsterdam: arkada düz polderde yel değirmenleri, sıra sıra lale tarlaları ve Westerkerk'in kulesi; ortada kanal boyunca
 *  dar uzun kanal evleri (basamaklı, çan ve boyun alınlıklı; koyu tuğla, beyaz pencere, alınlıkta yük kirişi), karaağaçlar,
 *  kanalda yansımalar, kambur köprü ve ev teknesi; önde kanal korkuluğu, bisikletler, Amsterdammertje direkleri ve lale saksıları */
function amsterdamLayers(s: CityStyle, B: number): Layers {
  const BRICK: [string, string, string][] = [
    ['#8a3e2e', '#a85a42', '#5e261c'],
    ['#5e3a30', '#7a5440', '#3e2620'],
    ['#9a5a3a', '#ba7854', '#6a3826'],
    ['#3e3a3c', '#5c5654', '#2a2628'],
    ['#e6ded0', '#fbf4e6', '#b8ae9e'],
    ['#2e4a3e', '#46685a', '#1e3028'],
  ]
  const TRIM = '#f4f0e6'
  const mirror: [number, number, string][] = []
  // kanal evi: dar, uzun; beyaz çerçeveli sürgülü pencereler, ışık sol yanda; alınlık türü: basamak, çan, boyun, sivri
  const canalHouse = (c: Ctx, x: number, y0: number, w: number, h: number, kind: number, r: () => number) => {
    const [body, lit, shade] = BRICK[Math.floor(r() * BRICK.length)]
    mirror.push([x, w, body])
    const top = y0 - h
    rect(c, x, top, w, h, body)
    rect(c, x, top, w * 0.24, h, lit)
    rect(c, x + w - 1.2, top, 1.2, h, shade)
    const cols = w > 13 ? 3 : 2
    const gap = (w - cols * 2.6) / (cols + 1)
    for (let wy = top + 4; wy < y0 - 7; wy += 7)
      for (let i = 0; i < cols; i++) {
        const wx = x + gap + i * (2.6 + gap)
        rect(c, wx - 0.5, wy - 0.5, 3.6, 5.2, TRIM)
        rect(c, wx, wy, 2.6, 4.2, '#34384a')
        rect(c, wx, wy, 1, 4.2, '#5a6278')
        rect(c, wx, wy + 1.9, 2.6, 0.5, TRIM)
      }
    // kapı ve stoep basamağı
    const dx = x + (r() > 0.5 ? 1.5 : w - 5.5)
    rect(c, dx, y0 - 6, 4, 6, '#2a2a30')
    rect(c, dx - 0.4, y0 - 6.6, 4.8, 0.8, TRIM)
    rect(c, dx + 0.5, y0 - 5.6, 3, 1.6, '#8ab0c0')
    // alınlık
    const gx = x + w / 2
    if (kind === 0) {
      // basamaklı alınlık
      const n = 4
      for (let i = 0; i < n; i++) {
        const sw = w * (1 - (i + 1) / (n + 1)) + 1
        rect(c, gx - sw / 2, top - (i + 1) * 2.6, sw, 2.6, body)
        rect(c, gx - sw / 2, top - (i + 1) * 2.6, Math.min(sw, w * 0.24), 2.6, lit)
        rect(c, gx - sw / 2 - 0.3, top - (i + 1) * 2.6, sw + 0.6, 0.5, TRIM)
      }
    } else if (kind === 1) {
      // çan alınlık: kumtaşı kıvrım kenarlı, tepede yay
      const gh = 10
      for (let dy = 0; dy < gh; dy += 0.5) {
        const k = dy / gh
        const hw = (w / 2) * (0.3 + 0.7 * Math.pow(Math.cos((k * Math.PI) / 2), 0.7))
        rect(c, gx - hw, top - dy - 0.5, hw * 2, 0.5, body)
        rect(c, gx - hw, top - dy - 0.5, Math.max(0.5, hw * 0.45), 0.5, lit)
        rect(c, gx - hw - 0.5, top - dy - 0.5, 0.6, 0.5, TRIM)
        rect(c, gx + hw - 0.1, top - dy - 0.5, 0.6, 0.5, TRIM)
      }
      disc(c, gx, top - gh, (w / 2) * 0.3, body, true)
      rect(c, gx - (w / 2) * 0.32, top - gh, (w / 2) * 0.64, 0.6, TRIM)
    } else if (kind === 2) {
      // boyun alınlık: omuzlarda kıvrım, dar boyun, üçgen tepelik
      for (let dy = 0; dy < 3; dy += 0.5) rect(c, gx - w / 2 + dy * 1.2, top - dy - 0.5, w - dy * 2.4, 0.5, dy < 0.5 ? TRIM : body)
      const nw = w * 0.42
      rect(c, gx - nw / 2, top - 10, nw, 8, body)
      rect(c, gx - nw / 2, top - 10, nw * 0.3, 8, lit)
      for (let i = 0; i < 2.5; i += 0.5) rect(c, gx - nw / 2 - 0.4 + i * 0.9, top - 10.5 - i, nw + 0.8 - i * 1.8, 0.5, i < 0.6 ? TRIM : body)
    } else {
      // sivri alınlık
      for (let dy = 0; dy < w * 0.5; dy += 0.5) {
        const hw = w / 2 - dy
        if (hw < 0.3) break
        rect(c, gx - hw, top - dy - 0.5, hw * 2, 0.5, body)
        rect(c, gx - hw, top - dy - 0.5, Math.max(0.5, hw * 0.4), 0.5, lit)
      }
    }
    // alınlık penceresi ve yük kirişi
    rect(c, gx - 1, top - 5, 2, 2.6, '#34384a')
    rect(c, gx - 1.4, top - 5.4, 2.8, 0.5, TRIM)
    rect(c, gx - 0.4, top - 7.6, 3.2, 0.8, '#3a2a20')
    rect(c, gx + 2.4, top - 7, 0.3, 3, 'rgba(60,50,40,0.6)')
  }
  // yel değirmeni: sekizgen gövde (ışık solda), kalpak çatı, dört kanat (kafesli yelken), galeri
  const windmill = (c: Ctx, x: number, base: number, h: number, rot: number, far: boolean) => {
    const body = far ? '#8a8a9a' : '#4a4e4a'
    const lit = far ? '#a8a6b4' : '#6a706a'
    const sail = far ? 'rgba(236,228,222,0.75)' : '#e8dcc8'
    const arm = far ? '#6e6c80' : '#3a2e28'
    for (let i = 0; i < h; i += 0.5) {
      const hw = h * 0.22 - (i / h) * h * 0.1
      rect(c, x - hw, base - i, hw * 2, 0.5, body)
      rect(c, x - hw, base - i, hw * 0.6, 0.5, lit)
    }
    rect(c, x - h * 0.26, base - h * 0.35, h * 0.52, 1, arm)
    const cy = base - h
    for (let dy = 0; dy < h * 0.14; dy += 0.5) {
      const hw = h * 0.13 * Math.sqrt(1 - dy / (h * 0.14))
      rect(c, x - hw, cy - dy, hw * 2, 0.5, far ? '#7a7890' : '#3e3a3a')
    }
    rect(c, x - 1.2, base - h * 0.18, 2.4, h * 0.18, far ? '#6e6c80' : '#3a2e28')
    const L = h * 0.85
    for (let k = 0; k < 4; k++) {
      const a = rot + (k * Math.PI) / 2
      const ex = x + Math.cos(a) * L
      const ey = cy + Math.sin(a) * L
      seg(c, x, cy, ex, ey, arm, 0.8)
      // yelken: kolun bir yanında kafesli dikdörtgen
      const nx = -Math.sin(a)
      const ny = Math.cos(a)
      for (let t = 0.2; t < 1; t += 0.06) {
        const px = x + Math.cos(a) * L * t
        const py = cy + Math.sin(a) * L * t
        seg(c, px, py, px + nx * h * 0.16, py + ny * h * 0.16, sail, 0.5)
      }
    }
    disc(c, x, cy, Math.max(1, h * 0.05), arm)
  }
  return {
    far: layer((c) => {
      const hz = B - 104
      // düz polder: ufukta ince ağaç çizgisi, gökle buluşan serin yeşil
      rect(c, 0, hz, LAYER_W, B - hz, '#8e9c80')
      rect(c, 0, hz, LAYER_W, 1, '#c8d0b4')
      for (let x = 0; x < LAYER_W; x += 3) {
        const h = 1.5 + Math.abs(Math.sin(x * 0.11) * Math.sin(x * 0.037)) * 5
        rect(c, x, hz - h, 3, h, x % 9 ? 'rgba(120,134,124,0.85)' : 'rgba(140,150,136,0.85)')
      }
      // lale tarlaları: renk renk uzun şeritler, uzaklaştıkça incelir
      const FIELDS = ['#d8485a', '#f2c84a', '#e874a0', '#f4f0e4', '#c83a3a', '#9a68b8']
      for (let row = 0; row < 7; row++) {
        const y = hz + 2 + row * row * 0.9 + row * 1.2
        const th = 0.8 + row * 0.55
        for (let x = -20 + row * 13; x < LAYER_W; x += 62 + row * 6) {
          rect(c, x, y, 40 + row * 4, th, FIELDS[(row * 3 + Math.floor(x / 62)) % FIELDS.length] + 'cc')
          rect(c, x + 40 + row * 4, y, 22 + row * 2, th, 'rgba(110,140,90,0.7)')
        }
      }
      mist(c, hz - 30, hz + 4, '248,226,200', 0, 0.5)
      // yel değirmenleri
      windmill(c, 92, hz + 1, 30, 0.35, true)
      windmill(c, 268, hz + 1, 22, 0.9, true)
      windmill(c, 520, hz + 2, 36, 0.15, true)
      // Westerkerk: tuğla kule, kademe kademe, tepede mavi-altın taç
      const wx = 400
      rect(c, wx - 4, hz - 34, 8, 34, '#a8909a')
      rect(c, wx - 4, hz - 34, 2.5, 34, '#c4acb0')
      for (let y = hz - 30; y < hz - 4; y += 7) rect(c, wx - 1, y, 2, 4, '#7a6a7e')
      rect(c, wx - 3, hz - 42, 6, 8, '#b4a0a8')
      rect(c, wx - 2, hz - 49, 4, 7, '#bca8ae')
      rect(c, wx - 1.2, hz - 54, 2.4, 5, '#8ea0c0')
      disc(c, wx, hz - 54, 1.4, '#e0c060', true)
      rect(c, wx - 0.3, hz - 60, 0.6, 5, '#c8a040')
      for (let i = 0; i < 6; i++) rect(c, (i * 109 + 30) % LAYER_W, B - 240 + ((i * 37) % 70), 34 + (i % 3) * 22, 2, 'rgba(255,236,214,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(9711)
      const base = B - 58
      const river = base + 3
      // kanal boyunca evler; araya karaağaç
      for (let x = -3; x < LAYER_W; ) {
        const w = 11 + Math.floor(r() * 6)
        const h = 34 + Math.floor(r() * 14)
        canalHouse(c, x, river, w, h, Math.floor(r() * 4), r)
        x += w
        if (r() > 0.84) {
          const tx = x + 7
          rect(c, tx - 1, river - 18, 2.4, 18, '#4a3a2e')
          for (const [dx, dy, rr2] of [[-4, -24, 7], [4, -26, 7], [0, -32, 6], [-6, -30, 4], [6, -21, 5]] as const) oval(c, tx + dx, river + dy, rr2, rr2 * 0.8, '#3e5a34', 0.15, tx + dx)
          for (const [dx, dy] of [[-5, -29], [-1, -34], [2, -28]] as const) oval(c, tx + dx, river + dy, 3, 2, '#5e7e44', 0.1, dy)
          x += 13
        }
      }
      // kanal: koyu yeşil-gri su, evlerin titrek yansıması
      rect(c, 0, river, LAYER_W, 8, '#4e7672')
      for (const [mx, mw, col] of mirror)
        for (let y = 1; y < 7; y++) rect(c, mx + ((y * 3) % 2), river + y, mw - 1, 0.5, col + (y < 3 ? '66' : '2e'))
      rect(c, 0, river, LAYER_W, 1, '#d8e8e2')
      for (let i = 0; i < 30; i++) rect(c, (i * 47 + 9) % LAYER_W, river + 2 + (i % 5), 4 + (i % 3) * 3, 1, 'rgba(226,240,232,0.42)')
      // ev teknesi: yeşil gövde, pencereli kabin, saksı çiçekleri
      const hb = 440
      rect(c, hb, river - 1, 52, 4, '#2e4a3e')
      rect(c, hb, river - 1, 52, 0.8, '#4e7a5e')
      rect(c, hb + 6, river - 8, 40, 7, '#e8dcc4')
      rect(c, hb + 6, river - 8, 8, 7, '#fbf0dc')
      for (let k = 0; k < 5; k++) rect(c, hb + 9 + k * 7.5, river - 6.5, 4, 3, '#3a4a5a')
      rect(c, hb + 5, river - 9, 42, 1.2, '#7a3a2e')
      for (let k = 0; k < 8; k++) rect(c, hb + 8 + k * 4.6, river - 10.4, 1.6, 1.4, k % 2 ? '#e8485a' : '#f2c84a')
      // kambur köprü: tuğla kemer, beyaz korkuluk, üstünde bisikletler; kemerin altında ampul dizisi
      const bx = 150
      const bw = 70
      for (let k = 0; k <= bw; k += 0.5) {
        const u = (k / bw) * 2 - 1
        const deck = river - 8 - 3 * (1 - u * u)
        rect(c, bx + k, deck, 0.5, river - deck + 1, '#8a4a36')
        rect(c, bx + k, deck, 0.5, 0.8, '#c48a6a')
        rect(c, bx + k, deck - 3, 0.5, 0.5, TRIM)
        if (Math.round(k * 2) % 7 === 0) rect(c, bx + k, deck - 3, 0.5, 3, TRIM)
        const ah = 6.5 * Math.sqrt(Math.max(0, 1 - ((k - bw / 2) / 20) ** 2))
        if (ah > 0) rect(c, bx + k, river + 1 - ah, 0.5, ah, '#24363a')
      }
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (0.12 + (i / 8) * 0.76)
        rect(c, bx + bw / 2 - Math.cos(a) * 19, river + 1 - Math.sin(a) * 6, 0.8, 0.8, '#ffe8a0')
      }
      for (const [px, flip] of [[bx + 16, 1], [bx + 46, -1]] as const) {
        const u = ((px - bx) / bw) * 2 - 1
        const y = river - 8 - 3 * (1 - u * u)
        for (const wx of [px - 3, px + 3]) {
          for (let a = 0; a < 6.3; a += 0.5) rect(c, wx + Math.cos(a) * 1.8, y - 2.4 + Math.sin(a) * 1.8, 0.5, 0.5, '#2a2a30')
        }
        seg(c, px - 3, y - 2.4, px, y - 4.4, '#2a2a30', 0.5)
        seg(c, px, y - 4.4, px + 3, y - 2.4, '#2a2a30', 0.5)
        seg(c, px - 1, y - 4.4, px + 2 * flip, y - 5.6, '#2a2a30', 0.5)
        rect(c, px + 2 * flip - 0.8, y - 5.8, 1.6, 0.6, '#2a2a30')
      }
      // rıhtım: tuğla kenar, altında parke
      rect(c, 0, river + 8, LAYER_W, 4, '#7a4a3a')
      rect(c, 0, river + 8, LAYER_W, 1, '#a87058')
      rect(c, 0, river + 12, LAYER_W, B - river - 12, '#7a6e62')
      for (let x = 0; x < LAYER_W; x += 3)
        for (let y = river + 14; y < B; y += 3) if ((x * 5 + y * 7) % 9 < 3) rect(c, x, y, 2, 1, (x + y) % 2 ? 'rgba(60,40,36,0.3)' : 'rgba(200,170,150,0.35)')
    }),
    near: layer((c) => {
      const r = rng(9713)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#7a8a5e')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 1 + Math.floor(r() * 3)
        rect(c, x, base - h, 1, h, x % 6 ? '#566a3e' : '#7e9450')
      }
      // kanal korkuluğu: siyah demir, aralıklı dikmeler
      rect(c, 0, base - 10, LAYER_W, 1, '#2a2a30')
      for (let x = 4; x < LAYER_W; x += 12) rect(c, x, base - 10, 1, 10, '#2a2a30')
      // bisikletler: korkuluğa dayalı, kimi sepetli, kimi renkli
      const bike = (x: number, col: string, basket: boolean) => {
        const y = base - 3.6
        for (const wx of [x - 4.4, x + 4.4]) {
          for (let a = 0; a < 6.3; a += 0.25) rect(c, wx + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 0.6, 0.6, '#2a2a30')
          rect(c, wx - 0.3, y - 0.3, 0.6, 0.6, '#8a8a90')
        }
        seg(c, x - 4.4, y, x - 1, y - 4, col, 0.7)
        seg(c, x - 1, y - 4, x + 3.4, y - 4, col, 0.7)
        seg(c, x - 1, y - 4, x + 0.6, y, col, 0.7)
        seg(c, x + 0.6, y, x + 3.4, y - 4, col, 0.7)
        seg(c, x + 3.4, y - 4, x + 4.4, y, col, 0.7)
        rect(c, x - 2.2, y - 5.2, 2.6, 0.9, '#3a2a24')
        seg(c, x + 3.4, y - 4, x + 3.8, y - 6.2, '#2a2a30', 0.6)
        rect(c, x + 2.6, y - 6.6, 2.8, 0.6, '#2a2a30')
        if (basket) {
          rect(c, x + 4.4, y - 7, 3.4, 2.6, '#b88a4a')
          rect(c, x + 4.4, y - 7, 3.4, 0.6, '#d8aa6a')
          rect(c, x + 5, y - 8.2, 1.2, 1.4, '#e8485a')
          rect(c, x + 6.4, y - 8, 1.2, 1.2, '#f2c84a')
        }
      }
      for (const [x, col, bk] of [[60, '#2a2a30', false], [76, '#c83a3a', true], [92, '#3a5a8a', false], [300, '#4a7a5a', true], [316, '#2a2a30', false], [508, '#e0d4bc', true]] as const) bike(x, col, bk)
      // Amsterdammertje: kızıl-kahve demir direkler, üç Andreas haçı
      for (let x = 160; x < 270; x += 14) {
        rect(c, x, base - 9, 2.4, 9, '#6a2a20')
        rect(c, x, base - 9, 0.8, 9, '#9a4a36')
        disc(c, x + 1.2, base - 9, 1.2, '#6a2a20', true)
        for (let k = 0; k < 3; k++) rect(c, x + 0.4, base - 7 + k * 1.6, 1.6, 0.5, '#f4ece0')
      }
      // lale saksıları: tahta kasa, kırmızı-sarı-pembe laleler
      for (const x0 of [360, 420, 560]) {
        rect(c, x0, base - 6, 24, 6, '#7a5434')
        rect(c, x0, base - 6, 24, 1, '#a87a4e')
        for (let k = 0; k < 8; k++) {
          const fx = x0 + 2 + k * 2.8
          const fh = 4 + ((k * 7) % 3)
          rect(c, fx + 0.6, base - 6 - fh, 0.6, fh, '#4e7a34')
          rect(c, fx - 0.2, base - 6 - fh - 2, 2, 2.2, ['#d8384a', '#f2c84a', '#e874a0', '#f4f0e4'][(k + x0) % 4])
          rect(c, fx - 0.2, base - 6 - fh - 2, 0.6, 2.2, 'rgba(255,255,255,0.35)')
          if (k % 3 === 0) oval(c, fx + 1.4, base - 8, 1.2, 0.6, '#5e8a3e')
        }
      }
      // sokak feneri
      for (const lx of [140, 470]) {
        rect(c, lx, base - 30, 1.2, 30, '#2a2a30')
        rect(c, lx - 2, base - 34, 5.2, 4, '#2a2a30')
        rect(c, lx - 1.4, base - 33.4, 4, 2.8, '#ffe4a0')
        rect(c, lx - 2.6, base - 35, 6.4, 1, '#2a2a30')
      }
      // karaağaçlar
      for (const [x, rr2] of [[20, 16], [620, 18]] as const) {
        rect(c, x - 1.2, base - rr2 * 1.4, 2.8, rr2 * 1.4, '#3e3028')
        rect(c, x - 1.2, base - rr2 * 1.4, 0.8, rr2 * 1.4, '#6a5440')
        for (let i = 0; i < 6; i++) oval(c, x + Math.sin(i * 2.1) * rr2 * 0.6, base - rr2 * 1.9 + Math.cos(i * 1.7) * rr2 * 0.35, rr2 * 0.5, rr2 * 0.4, '#2e4a2a', 0.16, x + i)
        for (let i = 0; i < 3; i++) oval(c, x - rr2 * 0.3 + i * 2, base - rr2 * 2.1 - i, rr2 * 0.3, rr2 * 0.2, '#56763e', 0.12, i)
      }
    }),
  }
}

/** Prag: alacakaranlıkta arkada Hradčany sırtı, Prag Kalesi'nin uzun sarayı ve St. Vitus'un gotik ikiz kuleleri, pencerelerde
 *  yanan lambalar; ortada kızıl kiremit denizi, pastel barok cepheler, Týn Kilisesi'nin kara sivri kuleleri ve Aziz Nikola'nın
 *  yeşil bakır kubbesi; önde Karlův Most'un taş korkuluğu, kaidelerde kara barok heykeller (Nepomuk'un yıldız halesi),
 *  gaz lambaları ve Eski Şehir köprü kulesi */
function pragLayers(s: CityStyle, B: number): Layers {
  // gotik sivri kule: gövde, dört köşede ve yarı boyda sivri kuleler, uçlarda altın top; ışık solda
  const spire = (c: Ctx, x: number, base: number, w: number, bodyH: number, spH: number, body: string, lit: string, shade: string, gold: string) => {
    rect(c, x - w / 2, base - bodyH, w, bodyH, body)
    rect(c, x - w / 2, base - bodyH, w * 0.25, bodyH, lit)
    rect(c, x + w / 2 - 1, base - bodyH, 1, bodyH, shade)
    for (let y = base - bodyH + 5; y < base - 6; y += 9) {
      rect(c, x - 1, y, 2, 5, '#2a2230')
      disc(c, x, y, 1, '#2a2230', true)
    }
    const top = base - bodyH
    for (let i = 0; i < spH; i += 0.5) {
      const hw = (w / 2) * 0.86 * (1 - i / spH)
      rect(c, x - hw, top - i, hw * 2, 0.5, body)
      rect(c, x - hw, top - i, hw * 0.4, 0.5, lit)
    }
    disc(c, x, top - spH, 1, gold)
    for (const [dx, hh, yy] of [[-w / 2, spH * 0.4, 0], [w / 2, spH * 0.4, 0], [-w * 0.3, spH * 0.3, spH * 0.35], [w * 0.3, spH * 0.3, spH * 0.35]] as const) {
      for (let i = 0; i < hh; i += 0.5) {
        const hw = 1.3 * (1 - i / hh)
        rect(c, x + dx - hw, top - yy - i, hw * 2, 0.5, body)
        rect(c, x + dx - hw, top - yy - i, hw * 0.5, 0.5, lit)
      }
      disc(c, x + dx, top - yy - hh, 0.6, gold)
    }
    rect(c, x - w / 2 - 0.6, top - 0.8, w + 1.2, 1, lit)
  }
  // kiremit çatılı ev: pastel cephe, dik kızıl çatı (cepheden alınlık ya da yandan uzun dam), çatı penceresi, baca
  const PASTEL: [string, string, string][] = [
    ['#e8b4b0', '#f6d0c8', '#b88a8c'],
    ['#ecd28e', '#f8e6b0', '#b8a06e'],
    ['#b4d0c0', '#d0e6d6', '#8aa294'],
    ['#b8c4e0', '#d4dcf0', '#8e98b8'],
    ['#f0e2cc', '#fff4e2', '#bcae9c'],
    ['#e0a884', '#f2c4a2', '#aa7a64'],
  ]
  const roofHouse = (c: Ctx, x: number, y0: number, w: number, h: number, r: () => number) => {
    const [body, lit, shade] = PASTEL[Math.floor(r() * PASTEL.length)]
    rect(c, x, y0 - h, w, h, body)
    rect(c, x, y0 - h, w * 0.22, h, lit)
    rect(c, x + w - 1.2, y0 - h, 1.2, h, shade)
    for (let wy = y0 - h + 3; wy < y0 - 3; wy += 6)
      for (let wx = x + 2; wx < x + w - 3; wx += 5) {
        rect(c, wx, wy, 2.4, 3.4, '#4a3a4a')
        if (r() > 0.6) rect(c, wx + 0.3, wy + 0.4, 1.8, 2.6, 'rgba(255,206,130,0.85)')
        rect(c, wx - 0.4, wy - 0.7, 3.2, 0.6, lit)
      }
    const gable = r() > 0.5
    const rh = gable ? w * 0.75 : 8 + r() * 4
    for (let i = 0; i < rh; i += 0.5) {
      const k = i / rh
      const ins = gable ? (w / 2) * k : k * k * 3 + k * 2
      const rw = w + 2 - ins * 2
      if (rw <= 0) break
      rect(c, x - 1 + ins, y0 - h - i, rw, 0.5, Math.round(i * 2) % 4 === 0 ? '#8e3426' : '#b84a32')
      rect(c, x - 1 + ins, y0 - h - i, Math.min(rw, gable ? 1 : rw * 0.25), 0.5, '#d8684a')
    }
    if (gable) {
      rect(c, x + w / 2 - 1.2, y0 - h - rh * 0.45, 2.4, 3, '#4a3a4a')
      rect(c, x + w / 2 - 1.2, y0 - h - rh * 0.45, 2.4, 1, 'rgba(255,206,130,0.7)')
    } else {
      for (let dx = x + 3; dx < x + w - 4; dx += 8) {
        rect(c, dx, y0 - h - 5, 3, 3, body)
        for (let i = 0; i < 1.5; i += 0.5) rect(c, dx - 0.5 + i, y0 - h - 5 - i, 4 - i * 2, 0.5, '#8e3426')
        rect(c, dx + 0.8, y0 - h - 4.4, 1.4, 2, '#4a3a4a')
      }
      if (r() > 0.5) {
        rect(c, x + w - 5, y0 - h - rh - 2, 2.4, 5, '#a87a6a')
        rect(c, x + w - 5.4, y0 - h - rh - 2.6, 3.2, 0.8, '#6a4a44')
      }
    }
  }
  // kara barok heykel: kaide ve cüppeli figür; Nepomuk'un başında beş altın yıldız
  const statue = (c: Ctx, x: number, base: number, kind: number) => {
    rect(c, x - 4, base - 9, 8, 9, '#5a4e56')
    rect(c, x - 4, base - 9, 2, 9, '#7a6e74')
    rect(c, x - 5, base - 10, 10, 1.4, '#6a5e66')
    const K = '#2a2430'
    const top = base - 10
    for (let i = 0; i < 14; i += 0.5) {
      const hw = 2.6 - (i / 14) * 1.2 + (i < 3 ? 0.6 : 0)
      rect(c, x - hw, top - i, hw * 2, 0.5, K)
    }
    disc(c, x, top - 16, 1.8, K)
    if (kind === 0) {
      seg(c, x + 1, top - 10, x + 4, top - 15, K, 0.9)
      rect(c, x + 3.5, top - 18, 0.8, 5, K)
      rect(c, x + 2.4, top - 16.5, 3, 0.8, K)
      for (let k = 0; k < 5; k++) {
        const a = Math.PI + (k / 4) * Math.PI
        rect(c, x + Math.cos(a) * 3.6 - 0.4, top - 16 + Math.sin(a) * 3.6 - 0.4, 0.9, 0.9, '#f2c860')
      }
    } else if (kind === 1) {
      seg(c, x - 1, top - 10, x - 4, top - 16, K, 0.9)
      seg(c, x + 1, top - 9, x + 3.5, top - 6, K, 0.9)
    } else {
      seg(c, x - 1, top - 9, x - 3.5, top - 12, K, 0.9)
      seg(c, x + 1, top - 9, x + 3.5, top - 12, K, 0.9)
      rect(c, x - 5, top - 6, 2.5, 6, K)
    }
    rect(c, x - 2.2, top - 13, 0.8, 9, 'rgba(255,190,160,0.35)')
  }
  // gaz lambası: ince kara direk, dört camlı fener, çevresinde ılık hale
  const gasLamp = (c: Ctx, x: number, base: number, h: number) => {
    disc(c, x, base - h - 2, 7, 'rgba(255,200,120,0.14)')
    disc(c, x, base - h - 2, 4, 'rgba(255,210,140,0.22)')
    rect(c, x - 1.5, base - 2, 3, 2, '#2a2430')
    rect(c, x - 0.5, base - h, 1, h, '#2a2430')
    rect(c, x - 2, base - h - 5, 4, 5, '#ffd890')
    rect(c, x - 2, base - h - 5, 1.2, 5, '#fff2c8')
    rect(c, x - 0.3, base - h - 5, 0.6, 5, '#2a2430')
    for (let i = 0; i < 2.5; i += 0.5) rect(c, x - 2.6 + i * 0.8, base - h - 5.5 - i, 5.2 - i * 1.6, 0.5, '#2a2430')
    rect(c, x - 2.4, base - h - 0.4, 4.8, 0.8, '#2a2430')
  }
  return {
    far: layer((c) => {
      // Hradčany sırtı ve Petřín yamacı
      const hill = (x: number) => B - 110 - 8 * ease01((x - 20) / 120) * ease01((470 - x) / 90) - 3 * Math.sin(x * 0.03) - 1.2 * Math.sin(x * 0.17)
      ridgeFill(c, hill, B, '#a48aac', '#86729a', '#ffc4b4', 0, LAYER_W, 6, '#947ea4', 10)
      for (let x = 0; x < LAYER_W; x += 3)
        for (let y = Math.round(hill(x)) + 6; y < B - 110; y += 4) if ((x * 7 + y * 3) % 13 < 4) rect(c, x, y, 2.5, 1.5, 'rgba(70,64,90,0.4)')
      // Prag Kalesi: uzun saray cephesi, sıra sıra yanık pencereler
      const kb = Math.round(hill(250)) - 4
      // kale burcu: sarayın altında yamaca inen istinat duvarı
      rect(c, 132, kb, 246, 14, '#9a82a4')
      rect(c, 132, kb, 246, 1, '#c8aec4')
      for (let x = 136; x < 376; x += 9) rect(c, x, kb + 2, 0.6, 12, 'rgba(70,56,86,0.45)')
      rect(c, 140, kb - 16, 230, 16, '#c4aec4')
      rect(c, 140, kb - 16, 230, 1, '#ead2d4')
      rect(c, 140, kb - 18, 230, 2, '#8e7090')
      for (let x = 144; x < 366; x += 4)
        for (let y = kb - 13; y < kb - 2; y += 5) rect(c, x, y, 1.6, 2.4, (x * 7 + y) % 5 < 2 ? 'rgba(255,214,140,0.9)' : '#7a6688')
      // St. Vitus: nef ve uçan payandalar, ikiz batı kuleleri, rönesans kubbeli büyük kule
      const vx = 290
      rect(c, vx - 40, kb - 34, 74, 18, '#7a6688')
      rect(c, vx - 40, kb - 34, 74, 1, '#a48ab0')
      for (let x = vx - 38; x < vx + 32; x += 5) {
        seg(c, x, kb - 34, x + 2.5, kb - 18, '#6a5878', 0.8)
        rect(c, x, kb - 37, 0.8, 3, '#6a5878')
        rect(c, x + 2, kb - 30, 1, 6, 'rgba(255,200,140,0.6)')
      }
      for (let i = 0; i < 8; i += 0.5) rect(c, vx - 40 + i, kb - 34 - i, 74 - i * 2, 0.5, '#5a4a6a')
      spire(c, vx - 46, kb - 16, 7, 38, 18, '#6e5c80', '#9a86aa', '#54465e', '#f2c860')
      spire(c, vx - 36, kb - 16, 7, 38, 18, '#6e5c80', '#9a86aa', '#54465e', '#f2c860')
      rect(c, vx + 14, kb - 54, 14, 38, '#6e5c80')
      rect(c, vx + 14, kb - 54, 4, 38, '#9a86aa')
      disc(c, vx + 21, kb - 54, 7, '#5a8a7e', true)
      disc(c, vx + 19, kb - 56, 3, '#7aaa9a', true)
      rect(c, vx + 19.5, kb - 64, 3, 3, '#5a8a7e')
      disc(c, vx + 21, kb - 65, 2, '#5a8a7e')
      rect(c, vx + 20.6, kb - 71, 0.8, 5, '#f2c860')
      mist(c, B - 150, B - 106, '255,190,180', 0, 0.55)
      // uzak kuleler: yüz kuleli şehrin sivrileri
      for (const [x, h] of [[30, 28], [90, 22], [430, 34], [500, 24], [560, 30], [620, 20]] as const) {
        rect(c, x - 2, B - 106 - h, 4, h, 'rgba(130,104,140,0.85)')
        for (let i = 0; i < 8; i += 0.5) rect(c, x - 2 + i * 0.25, B - 106 - h - i, 4 - i * 0.5, 0.5, 'rgba(110,88,124,0.85)')
      }
      for (let x = 0; x < LAYER_W; x += 6 + ((x * 3) % 4)) {
        const h = 3 + ((x * 13) % 7)
        const y = B - 102 + ((x * 7) % 3)
        rect(c, x, y - h, 7, h, 'rgba(210,170,180,0.85)')
        rect(c, x, y - h - 1, 7, 1.5, 'rgba(190,110,100,0.8)')
      }
    }),
    mid: layer((c) => {
      const r = rng(9901)
      const base = B - 50
      // kiremit denizi: üç sıra, arkadakiler yüksekte
      for (let row = 0; row < 3; row++) {
        const y0 = base - 22 + row * 11
        for (let x = -8 - row * 7; x < LAYER_W; x += 0) {
          const w = 16 + Math.floor(r() * 14)
          const h = 16 + Math.floor(r() * 10) - row * 2
          if (!(row === 0 && x > 330 && x < 430)) roofHouse(c, x, y0, w, h, r)
          x += w + Math.floor(r() * 3)
        }
        if (row === 0) {
          // Týn Kilisesi: iki kara gotik kule, arada alınlık; kuleler sırayı aşar
          const tx = 380
          const tb = y0
          rect(c, tx - 18, tb - 46, 36, 46, '#4a3e50')
          rect(c, tx - 18, tb - 46, 6, 46, '#6a5a70')
          for (let i = 0; i < 16; i += 0.5) rect(c, tx - 10 + i * 0.6, tb - 46 - i, 20 - i * 1.2, 0.5, '#3e3446')
          rect(c, tx - 2, tb - 40, 4, 9, '#2a2230')
          disc(c, tx, tb - 40, 2, '#2a2230', true)
          rect(c, tx - 1.4, tb - 38, 2.8, 5, 'rgba(255,200,130,0.6)')
          spire(c, tx - 12, tb - 30, 10, 44, 34, '#3a3040', '#5e5068', '#241c2a', '#f2c860')
          spire(c, tx + 12, tb - 30, 10, 44, 34, '#3a3040', '#5e5068', '#241c2a', '#f2c860')
          // Aziz Nikola: yeşil bakır kubbe, fener ve çan kulesi
          const nx = 150
          rect(c, nx - 14, tb - 24, 28, 24, '#ecd8c4')
          rect(c, nx - 14, tb - 24, 6, 24, '#fff0dc')
          for (let i = 0; i < 4; i++) rect(c, nx - 11 + i * 7, tb - 20, 2, 8, '#8a7a7a')
          rect(c, nx - 9, tb - 32, 18, 8, '#e4d0bc')
          rect(c, nx - 9, tb - 32, 4, 8, '#fff0dc')
          disc(c, nx, tb - 32, 11, '#4e8e7a', true)
          disc(c, nx - 3, tb - 36, 5, '#78b4a0', true)
          for (const f of [-0.55, 0, 0.55]) rect(c, nx + f * 10, tb - 32 - 10 * Math.sqrt(1 - f * f) + 1, 0.6, 9, 'rgba(40,80,70,0.5)')
          rect(c, nx - 2, tb - 48, 4, 5, '#4e8e7a')
          disc(c, nx, tb - 49, 2, '#4e8e7a')
          rect(c, nx - 0.4, tb - 55, 0.8, 5, '#f2c860')
          rect(c, nx + 20, tb - 56, 10, 56, '#e4d0bc')
          rect(c, nx + 20, tb - 56, 3, 56, '#fff0dc')
          for (let y = tb - 50; y < tb - 8; y += 10) rect(c, nx + 24, y, 2, 5, '#5a4a54')
          disc(c, nx + 25, tb - 56, 5, '#4e8e7a', true)
          rect(c, nx + 24, tb - 64, 2, 3, '#4e8e7a')
          disc(c, nx + 25, tb - 64, 1.2, '#4e8e7a')
          rect(c, nx + 24.6, tb - 69, 0.8, 4, '#f2c860')
        }
      }
      // Vltava'nın serin kıyısı: alt bant
      rect(c, 0, base, LAYER_W, B - base, '#5a5468')
      rect(c, 0, base, LAYER_W, 1, '#8a7a90')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // Karlův Most korkuluğu: koyu kumtaşı, bloklar, üstte ılık kenar
      rect(c, 0, base - 9, LAYER_W, 9, '#5a4e56')
      rect(c, 0, base - 9, LAYER_W, 1.2, '#8a7a7e')
      rect(c, 0, base - 7.8, LAYER_W, 0.6, 'rgba(255,190,150,0.3)')
      for (let x = 0; x < LAYER_W; x += 12) {
        rect(c, x, base - 8, 0.6, 8, 'rgba(30,24,34,0.5)')
        rect(c, x + 6, base - 4, 0.6, 4, 'rgba(30,24,34,0.4)')
      }
      rect(c, 0, base - 4, LAYER_W, 0.5, 'rgba(30,24,34,0.35)')
      for (const [x, k] of [[60, 0], [200, 1], [330, 2], [470, 1]] as const) statue(c, x, base - 9, k)
      for (const x of [130, 265, 400, 540]) gasLamp(c, x, base - 9, 24)
      // Eski Şehir köprü kulesi: gotik kara kule, sivri dam, kapı kemeri
      const tx = 600
      rect(c, tx - 16, base - 58, 32, 58, '#4a4050')
      rect(c, tx - 16, base - 58, 6, 58, '#6a5e70')
      rect(c, tx + 14, base - 58, 2, 58, '#2e2834')
      rect(c, tx - 8, base - 20, 16, 20, '#1e1824')
      disc(c, tx, base - 20, 8, '#1e1824', true)
      rect(c, tx - 7, base - 12, 14, 12, 'rgba(255,200,130,0.18)')
      for (const dx of [-8, 4]) {
        rect(c, dx + tx, base - 46, 4, 8, '#2a2230')
        disc(c, dx + tx + 2, base - 46, 2, '#2a2230', true)
      }
      for (let i = 0; i < 26; i += 0.5) {
        const hw = 17 * (1 - i / 26)
        rect(c, tx - hw, base - 58 - i, hw * 2, 0.5, '#3a3040')
        rect(c, tx - hw, base - 58 - i, hw * 0.35, 0.5, '#5a4e62')
      }
      for (const dx of [-16, 16]) {
        for (let i = 0; i < 12; i += 0.5) rect(c, tx + dx - 1.6 * (1 - i / 12), base - 58 - i, 3.2 * (1 - i / 12), 0.5, '#3a3040')
        disc(c, tx + dx, base - 70, 0.8, '#f2c860')
      }
      disc(c, tx, base - 84, 1, '#f2c860')
    }),
  }
}

/** Viyana: arkada Viyana Ormanı'nın yeşil-mavi tepeleri ve Kahlenberg bağları, sağda Prater'in Riesenrad dönme dolabı, Karlskirche'nin
 *  yeşil kubbesi ve iki sütunu; ortada Stephansdom'un yüksek gotik kulesi ve zikzak desenli çinili çatısı, Schönbrunn'un uzun sarı
 *  barok cephesi; önde saray bahçesi: koni budanmış ağaçlar, çit, çiçek tarhı, kaide üstünde barok heykel ve fener */
function viyanaLayers(s: CityStyle, B: number): Layers {
  const GOLD = '#e8b84a'
  // Riesenrad: ince çelik çember, tel kollar, kırmızı kabinler; sabit
  const wheel = (c: Ctx, cx: number, cy: number, R: number) => {
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      rect(c, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 0.7, 0.7, '#8a8698')
      rect(c, cx + Math.cos(a) * (R - 1.6), cy + Math.sin(a) * (R - 1.6), 0.5, 0.5, '#9a96a8')
    }
    for (let k = 0; k < 15; k++) {
      const a = (k / 15) * Math.PI * 2
      seg(c, cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 'rgba(140,136,156,0.6)', 0.4)
      rect(c, cx + Math.cos(a) * R - 1.4, cy + Math.sin(a) * R, 2.8, 2.2, '#b8504a')
      rect(c, cx + Math.cos(a) * R - 1.4, cy + Math.sin(a) * R, 0.8, 2.2, '#d8706a')
    }
    seg(c, cx, cy, cx - R * 0.55, cy + R + 4, '#7a768a', 0.9)
    seg(c, cx, cy, cx + R * 0.55, cy + R + 4, '#7a768a', 0.9)
    disc(c, cx, cy, 1.6, '#7a768a')
  }
  // Schönbrunn sarısı barok cephe: kat silmeleri, ak çerçeveli sıra pencereler, orta risalit ve alınlık, yeşil bakır dam
  const palace = (c: Ctx, x: number, y0: number, w: number, h: number) => {
    rect(c, x, y0 - h, w, h, '#ecc458')
    rect(c, x, y0 - h, w * 0.2, h, '#f8d878')
    rect(c, x + w - 2, y0 - h, 2, h, '#b8902e')
    for (const fy of [y0 - h * 0.36, y0 - h * 0.7]) rect(c, x, fy, w, 0.8, '#f8ead0')
    for (let wx = x + 3; wx < x + w - 4; wx += 5)
      for (const wy of [y0 - h * 0.3, y0 - h * 0.64, y0 - h * 0.94]) {
        rect(c, wx - 0.5, wy, 3.2, 5, '#f8f0e0')
        rect(c, wx, wy + 0.5, 2.2, 4, '#5a6470')
        rect(c, wx, wy + 0.5, 0.8, 4, '#8a96a2')
      }
    const mx = x + w / 2
    rect(c, mx - 14, y0 - h - 4, 28, h + 4, '#f0ca62')
    rect(c, mx - 14, y0 - h - 4, 5, h + 4, '#fbdc84')
    for (let i = 0; i < 6; i++) rect(c, mx - 11 + i * 4.4, y0 - h - 2, 1.2, h * 0.7, '#f8ead0')
    for (let i = 0; i < 5; i += 0.5) {
      const hw = 15 * (1 - i / 5)
      rect(c, mx - hw, y0 - h - 4 - i, hw * 2, 0.5, i < 0.6 ? '#f8ead0' : '#ecc458')
    }
    rect(c, x - 1, y0 - h - 1.5, w + 2, 1.5, '#f8ead0')
    for (let i = 0; i < 3; i += 0.5) rect(c, x + i * 0.8, y0 - h - 1.5 - i - 0.5, w - i * 1.6, 0.5, i < 0.6 ? '#4e7a6a' : '#6e9e8a')
    for (let i = 0; i < 10; i++) {
      const vx = x + 6 + (i * (w - 12)) / 9
      rect(c, vx - 0.6, y0 - h - 7, 1.2, 2.5, '#f4ead4')
      disc(c, vx, y0 - h - 7.4, 0.8, '#f4ead4')
    }
    rect(c, mx - 1.5, y0 - h - 12, 3, 3, GOLD)
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      const woods = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 22 - 12 * Math.sin(t * 2 + 2.4) - 5 * Math.sin(t * 5 + 1.1) - 1 * Math.sin(t * 19)
      }
      ridgeFill(c, woods, B, '#8eaa98', '#728e96', '#f8e0c0', 0, LAYER_W, 6, '#7e9a96', 12)
      for (let x = 0; x < LAYER_W; x += 3)
        for (let y = Math.round(woods(x)) + 3; y < hz; y += 3) if ((x * 5 + y * 7) % 11 < 4) rect(c, x, y, 2.5, 1.5, (x + y) % 2 ? 'rgba(58,92,78,0.4)' : 'rgba(176,200,150,0.35)')
      // Kahlenberg bağları: yamaçta ince sıra çizgileri
      for (let y = hz - 18; y < hz; y += 2.5) for (let x = 20; x < 220; x += 1) if (y > woods(x) + 6 && (x + y * 3) % 4 < 2) rect(c, x, y, 1, 0.5, 'rgba(160,176,120,0.5)')
      mist(c, hz - 40, hz + 2, '252,226,196', 0, 0.5)
      // Karlskirche: yeşil kubbe, iki yanında sarmal kabartmalı sütun
      const kx = 150
      rect(c, kx - 16, hz - 10, 32, 10, '#d8ccb8')
      rect(c, kx - 16, hz - 10, 8, 10, '#ece2d0')
      rect(c, kx - 6, hz - 18, 12, 8, '#d8ccb8')
      for (let dy = 0; dy < 12; dy += 0.5) {
        const k = dy / 12
        const hw = 7.4 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.12 * k)
        rect(c, kx - hw, hz - 18 - dy, hw * 2, 0.5, '#7aa894')
        rect(c, kx - hw, hz - 18 - dy, hw * 0.6, 0.5, '#a0c8b4')
      }
      rect(c, kx - 1, hz - 33, 2, 3, '#7aa894')
      rect(c, kx - 0.3, hz - 36, 0.6, 3, GOLD)
      for (const dx of [-22, 22]) {
        rect(c, kx + dx - 1.6, hz - 26, 3.2, 26, '#d8ccb8')
        rect(c, kx + dx - 1.6, hz - 26, 1, 26, '#ece2d0')
        for (let y = hz - 24; y < hz - 2; y += 2.5) rect(c, kx + dx - 1.6, y, 3.2, 0.5, 'rgba(140,120,110,0.55)')
        rect(c, kx + dx - 2.2, hz - 27, 4.4, 1.2, '#c8bca8')
        rect(c, kx + dx - 0.9, hz - 30, 1.8, 3, '#7aa894')
      }
      // Riesenrad
      wheel(c, 520, hz - 24, 22)
      for (let x = 0; x < LAYER_W; x += 6 + ((x * 3) % 4)) {
        const h = 3 + ((x * 11) % 6)
        const y = hz + 3 + ((x * 7) % 3)
        rect(c, x, y - h, 7, h, (x * 5) % 3 ? 'rgba(200,204,190,0.5)' : 'rgba(214,206,170,0.5)')
        rect(c, x, y - h - 1, 7, 1.2, 'rgba(110,140,130,0.45)')
      }
      for (let i = 0; i < 6; i++) rect(c, (i * 107 + 50) % LAYER_W, B - 244 + ((i * 33) % 60), 32 + (i % 3) * 22, 2, 'rgba(255,236,210,0.32)')
    }),
    mid: layer((c) => {
      const base = B - 58
      const gy = base + 3
      // Stephansdom: uzun nef, çinili çatıda sarı-yeşil-siyah zikzak, yüksek güney kulesi (sivri, kademeli), kuzey kulesi kısa kubbeli
      const sx = 110
      const nefY = gy - 30
      rect(c, sx - 40, nefY, 70, 30, '#c8bcae')
      rect(c, sx - 40, nefY, 14, 30, '#ddd2c4')
      for (let i = 0; i < 8; i++) {
        rect(c, sx - 36 + i * 8.4, nefY + 6, 2.6, 14, '#6a6070')
        disc(c, sx - 34.7 + i * 8.4, nefY + 6, 1.3, '#6a6070', true)
      }
      const rh = 22
      for (let i = 0; i < rh; i += 0.5) {
        const hw = 36 * (1 - i / rh) + 1
        const y = nefY - i - 0.5
        for (let x = sx - 5 - hw; x < sx - 5 + hw; x += 2) {
          const zig = Math.floor((x + Math.abs(((i * 2) % 8) - 4) * 1.2) / 4) % 3
          rect(c, x, y, 2, 0.5, zig === 0 ? '#d8a83a' : zig === 1 ? '#3e6a54' : '#2e2a34')
        }
        rect(c, sx - 5 - hw, y, Math.max(0.5, hw * 0.25), 0.5, 'rgba(255,240,200,0.18)')
      }
      // çatıda arma kartalı lekesi
      rect(c, sx - 9, nefY - 10, 8, 4, '#2e2a34')
      rect(c, sx - 8, nefY - 9, 6, 2, '#d8a83a')
      // güney kulesi
      const tw = sx + 30
      for (let i = 0; i < 100; i += 0.5) {
        const k = i / 100
        const hw = k < 0.45 ? 7 - k * 5 : (7 - 0.45 * 5) * (1 - (k - 0.45) / 0.55) + 0.4
        rect(c, tw - hw, gy - i, hw * 2, 0.5, '#bcae9e')
        rect(c, tw - hw, gy - i, hw * 0.4, 0.5, '#d8ccbc')
        rect(c, tw + hw * 0.6, gy - i, hw * 0.4, 0.5, '#9a8c80')
        if (k > 0.45 && Math.round(i * 2) % 8 === 0) {
          rect(c, tw - hw - 0.8, gy - i, 0.8, 0.5, '#8a7e74')
          rect(c, tw + hw, gy - i, 0.8, 0.5, '#8a7e74')
        }
      }
      for (let y = gy - 40; y < gy - 8; y += 9) rect(c, tw - 1, y, 2, 5, '#6a6070')
      rect(c, tw - 0.3, gy - 104, 0.6, 4, GOLD)
      // kuzey kulesi: kısa, Rönesans kubbeli
      const nt = sx - 46
      rect(c, nt - 6, gy - 46, 12, 46, '#bcae9e')
      rect(c, nt - 6, gy - 46, 3.5, 46, '#d8ccbc')
      for (let dy = 0; dy < 6; dy += 0.5) {
        const hw = 6 * Math.sqrt(Math.max(0, 1 - (dy / 6) ** 2))
        rect(c, nt - hw, gy - 46 - dy, hw * 2, 0.5, '#6e9a8a')
      }
      rect(c, nt - 1, gy - 56, 2, 4, '#6e9a8a')
      // Schönbrunn
      palace(c, 230, gy, 260, 30)
      // Gloriette: sağ tepede ince kolonadlı kemer dizisi
      const gx = 560
      rect(c, gx - 34, gy - 14, 68, 14, '#9aac78')
      rect(c, gx - 30, gy - 30, 60, 16, '#ece4d4')
      rect(c, gx - 30, gy - 30, 10, 16, '#f8f2e4')
      for (let i = 0; i < 9; i++) {
        rect(c, gx - 27 + i * 6.4, gy - 26, 3.2, 12, '#8a9aa8')
        disc(c, gx - 25.4 + i * 6.4, gy - 26, 1.6, '#8a9aa8', true)
      }
      rect(c, gx - 31, gy - 32, 62, 2, '#f8f2e4')
      rect(c, gx - 4, gy - 36, 8, 4, '#ece4d4')
      rect(c, gx - 1.5, gy - 39, 3, 3, GOLD)
      // bahçe çiti: kesik koyu yeşil duvar, budanmış koniler
      rect(c, 0, gy - 6, LAYER_W, 6, '#3e6236')
      rect(c, 0, gy - 6, LAYER_W, 1, '#6a8e4a')
      for (let x = 12; x < LAYER_W; x += 26) {
        for (let i = 0; i < 14; i += 0.5) {
          const hw = 3.6 * (1 - i / 14) + 0.4
          rect(c, x - hw, gy - 6 - i, hw * 2, 0.5, '#2e5230')
          rect(c, x - hw, gy - 6 - i, hw * 0.5, 0.5, '#4e7a40')
        }
      }
      // çakıl alan
      rect(c, 0, gy, LAYER_W, B - gy, '#cdbf9e')
      for (let x = 0; x < LAYER_W; x += 3)
        for (let y = gy + 2; y < B; y += 3) if ((x * 7 + y * 5) % 9 < 3) rect(c, x, y, 1.5, 1, (x + y) % 2 ? 'rgba(120,100,80,0.3)' : 'rgba(255,246,220,0.45)')
      for (let x = 0; x < LAYER_W; x += 60) {
        rect(c, x + 10, gy + 4, 40, 4, '#5e8a46')
        for (let k = 0; k < 10; k++) rect(c, x + 12 + k * 4, gy + 5 + (k % 2), 1.4, 1.4, k % 3 ? '#e85a6a' : '#f4e2a0')
      }
    }),
    near: layer((c) => {
      const r = rng(9733)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#8aa058')
      for (let x = 0; x < LAYER_W; x += 2) {
        const h = 1 + Math.floor(r() * 2)
        rect(c, x, base - h, 1, h, x % 6 ? '#5a7a3a' : '#86a250')
      }
      // budanmış çit ve koni ağaçlar
      for (const [x0, x1] of [[120, 300], [430, 540]] as const) {
        rect(c, x0, base - 9, x1 - x0, 9, '#2e5230')
        rect(c, x0, base - 10, x1 - x0, 2, '#4e7a40')
        rect(c, x0, base - 9, 3, 9, '#4e7a40')
        for (let x = x0 + 2; x < x1; x += 3) rect(c, x, base - 10 - (x % 7 === 0 ? 0.5 : 0), 1.5, 0.5, '#6e9a50')
      }
      for (const x of [110, 310, 420, 550]) {
        rect(c, x - 3, base - 5, 6, 5, '#b4784a')
        rect(c, x - 3, base - 5, 6, 1, '#d8a070')
        for (let i = 0; i < 24; i += 0.5) {
          const hw = 5 * (1 - i / 24) + 0.4
          rect(c, x - hw, base - 5 - i, hw * 2, 0.5, '#2a4a2c')
          rect(c, x - hw, base - 5 - i, hw * 0.5, 0.5, '#4a7a3e')
        }
      }
      // barok heykel: kaide üstünde ak mermer figür, kolunu kaldırmış
      const hx = 370
      rect(c, hx - 6, base - 14, 12, 14, '#e2d8c6')
      rect(c, hx - 6, base - 14, 3, 14, '#f4ecdc')
      rect(c, hx - 7, base - 15.5, 14, 1.6, '#ece2d0')
      rect(c, hx - 7, base - 3, 14, 3, '#d4c8b4')
      oval(c, hx, base - 22, 3.4, 6.5, '#ece6da')
      oval(c, hx - 1, base - 24, 1.6, 4, '#fbf8f0')
      disc(c, hx + 0.5, base - 30.5, 2, '#ece6da')
      seg(c, hx + 2, base - 25, hx + 5, base - 32, '#ece6da', 1.2)
      seg(c, hx - 2.5, base - 22, hx - 5, base - 18, '#d8d0c2', 1.2)
      // fener
      for (const lx of [70, 600]) {
        rect(c, lx, base - 30, 1.4, 30, '#2a2a30')
        rect(c, lx - 1, base - 4, 3.4, 4, '#2a2a30')
        rect(c, lx - 2, base - 35, 5.4, 5, '#2a2a30')
        rect(c, lx - 1.4, base - 34.4, 4.2, 3.8, '#ffe2a0')
        rect(c, lx - 0.6, base - 37, 2.6, 2, GOLD)
      }
      // gül tarhı
      for (const x0 of [10, 200, 470]) {
        oval(c, x0 + 14, base - 3, 14, 3.4, '#3e6a32', 0.2, x0)
        for (let k = 0; k < 10; k++) rect(c, x0 + 2 + k * 2.6, base - 5 + (k % 2), 1.6, 1.6, k % 3 ? '#d8485a' : '#f4c2c8')
      }
    }),
  }
}

/** Akdeniz hurma palmiyesi: ince, hafif kavisli, halka izli gövde; tepede kemerlenip sarkan yaprak demeti (ışık sol üstte),
 *  taç altında turuncu hurma salkımı. Barselona ve Lizbon */
function medPalm(c: Ctx, x: number, base: number, h: number, lean: number, far = false) {
  const tr = far ? ['#9c8a80', '#bcaa9a', 'rgba(110,90,84,0.45)'] : ['#7a5a3e', '#b08a60', 'rgba(70,46,30,0.5)']
  for (let i = 0; i < h; i += 0.5) {
    const k = i / h
    const sx = lean * h * k * k
    const w = 2.4 - k * 0.7
    rect(c, x + sx - w / 2, base - i, w, 0.5, tr[0])
    rect(c, x + sx - w / 2, base - i, 0.7, 0.5, tr[1])
    if (Math.round(i * 2) % 4 === 0) rect(c, x + sx - w / 2, base - i, w, 0.5, tr[2])
  }
  const tx = x + lean * h
  const ty = base - h
  const L = far ? ['#7c8a72', '#94a286', '#b4bea0'] : ['#2e5a2e', '#4a7e38', '#86b052']
  // yapraklar: soldan sağa dokuz kol; yukarı bakanlar kemerlenip geri düşer
  for (let f = 0; f < 9; f++) {
    const a = -Math.PI + (f / 8) * Math.PI
    const len = h * (0.34 + (f % 2) * 0.06) * (far ? 0.9 : 1)
    const droop = 0.55 + Math.abs(Math.cos(a)) * 0.25
    const lit = Math.cos(a) < 0.2
    for (let u = 0; u <= 1; u += 0.04) {
      const px = tx + Math.cos(a) * len * u
      const py = ty + Math.sin(a) * len * u * 0.75 + droop * len * u * u
      const leaf = (1 - u) * 2.2 + 0.6
      rect(c, px - 0.4, py, 1, 0.8, L[0])
      rect(c, px, py + 0.4, 0.6, leaf, L[f % 2])
      if (lit && u < 0.7) rect(c, px - 0.4, py - 0.2, 0.8, 0.5, L[2])
    }
  }
  if (!far) for (let i = 0; i < 4; i++) disc(c, tx - 1.5 + i, ty + 2 + (i % 2), 0.8, i % 2 ? '#e8902a' : '#c8701e')
}

/** Barselona: arkada Collserola sırtı, Tibidabo'nun tepesindeki kilise ve Collserola kulesi; pusun içinde Sagrada Família'nın
 *  delikli şişe kuleleri, ortadaki yüksek İsa kulesi ve sarı vinçler; sağda Montjuïc'in kale taçlı tepesi ve Akdeniz.
 *  Ortada Eixample'ın modernist cepheleri (yeşil panjur, dökme demir balkon), Gaudí'nin Casa Batlló'su (ejder sırtı dam,
 *  çini pullu cephe, kemik balkonlar) ve Casa Milà'sı (dalgalı taş katlar, deniz yosunu balkonlar, miğferli bacalar),
 *  palmiyeler; sağda Barceloneta: kum, şemsiyeler, altın balık ve yelken otel. Önde Park Güell'in yılan bankı (trencadís),
 *  Passeig de Gràcia'nın bank-feneri, La Rambla'nın çiçek kulübesi, portakal ağacı ve bugenvilli duvar */
function barselonaLayers(s: CityStyle, B: number): Layers {
  // trencadís: kırık çini mozaiği; renkler konumdan türer
  const TREN = ['#2e7ab8', '#4aaec0', '#e8c43a', '#d8542e', '#f4efe2', '#6aa84a', '#e87a9a']
  const trencadis = (c: Ctx, x0: number, x1: number, top: (x: number) => number, bot: (x: number) => number, seed: number) => {
    for (let x = x0; x < x1; x += 1.5)
      for (let y = top(x); y < bot(x); y += 1.5) {
        const k = Math.abs(Math.floor(x * 7.3 + y * 3.1 + seed * 13)) % TREN.length
        rect(c, x, y, 1.2, 1.1, TREN[k])
      }
  }
  // Sagrada Família kulesi: şişe biçimli, yukarı incelen delikli gövde, tepede renkli tepelik
  const spire = (c: Ctx, cx: number, base: number, h: number, w: number, col: [string, string, string], tip: string) => {
    for (let i = 0; i < h; i += 0.5) {
      const k = i / h
      const hw = w * Math.pow(1 - k, 0.55) * (1 + 0.12 * Math.sin(k * 9)) + 0.3
      rect(c, cx - hw, base - i, hw * 2, 0.5, col[0])
      rect(c, cx - hw, base - i, Math.max(0.5, hw * 0.45), 0.5, col[1])
      if (k > 0.2 && k < 0.85 && Math.round(i * 2) % 5 === 0) rect(c, cx - hw * 0.4 + ((i * 1.7) % (hw * 0.8 + 0.1)), base - i, 0.6, 0.6, col[2])
    }
    disc(c, cx, base - h - 1, Math.max(1, w * 0.35), tip)
  }
  // sarı kule vinci: kafes direk, uzun kol, karşı ağırlık, kabin
  const crane = (c: Ctx, x: number, base: number, h: number, arm: number, col: string, dark: string) => {
    for (let y = base - h; y < base; y += 0.5) {
      rect(c, x - 1, y, 0.5, 0.5, col)
      rect(c, x + 1, y, 0.5, 0.5, col)
      if (Math.round(y * 2) % 6 === 0) rect(c, x - 1, y, 2.5, 0.5, dark)
    }
    rect(c, x - arm * 0.3, base - h, arm * 1.3, 1, col)
    rect(c, x - arm * 0.3, base - h + 1, arm * 1.3, 0.4, dark)
    rect(c, x - arm * 0.3, base - h + 1, 3, 2.4, dark)
    rect(c, x - 0.5, base - h - 4, 1, 4, col)
    seg(c, x, base - h - 4, x + arm, base - h, col, 0.4)
    rect(c, x + 1.2, base - h + 1.2, 2, 2, dark)
    rect(c, x + arm * 0.7, base - h + 1, 0.4, 8, dark)
  }
  // modernist Eixample cephesi: renkli sıva, kat silmeleri, yeşil panjurlu uzun pencereler, dökme demir balkonlar, kıvrık tepe
  const MOD = [['#ecd2a4', '#f8e4bc', '#c8a87c'], ['#e8b89a', '#f6cfb2', '#c08e74'], ['#dcc8a8', '#eee0c4', '#b4a07e'], ['#f0dcb8', '#fcecd0', '#c8b08a']]
  const modern = (c: Ctx, x: number, y0: number, w: number, h: number, r: () => number) => {
    const [body, lit, dark] = MOD[Math.floor(r() * MOD.length)]
    rect(c, x, y0 - h, w, h, body)
    rect(c, x, y0 - h, w * 0.2, h, lit)
    rect(c, x + w - 1.2, y0 - h, 1.2, h, dark)
    rect(c, x, y0 - 6, w, 6, dark)
    for (let wx = x + 2; wx < x + w - 4; wx += 6) {
      rect(c, wx, y0 - 5, 4, 5, '#4a3a3a')
      disc(c, wx + 2, y0 - 5, 2, '#4a3a3a', true)
    }
    const shut = r() > 0.5 ? '#4e7a4a' : '#3e6a5e'
    for (let wy = y0 - 14; wy > y0 - h + 6; wy -= 8) {
      rect(c, x, wy + 6, w, 0.6, 'rgba(120,90,70,0.4)')
      for (let wx = x + 2.4; wx < x + w - 3.5; wx += 5.2) {
        rect(c, wx, wy, 2.4, 5, '#4a4250')
        rect(c, wx - 0.7, wy, 0.7, 5, shut)
        rect(c, wx + 2.4, wy, 0.7, 5, shut)
        rect(c, wx - 1, wy + 4.2, 4.4, 0.5, '#2e2a30')
        rect(c, wx - 1, wy + 5, 4.4, 0.5, '#3a3236')
      }
    }
    // kıvrık parapet ve küçük kubbecik
    for (let i = 0; i < w; i += 0.5) rect(c, x + i, y0 - h - 1.5 - Math.sin((i / w) * Math.PI) * 2.5, 0.5, 2 + Math.sin((i / w) * Math.PI) * 2.5, body)
    rect(c, x, y0 - h - 1, w, 0.6, lit)
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      // Collserola sırtı ve Tibidabo
      const ridge = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 26 - 9 * Math.sin(t * 2 + 0.6) - 4 * Math.sin(t * 5 + 2.1) - 0.8 * Math.sin(t * 19)
      }
      ridgeFill(c, ridge, B, '#b6a8c0', '#9c94b2', '#fcdcc0', 0, LAYER_W, 6, '#a89eb8', 10)
      const tbx = 330
      const tby = Math.round(ridge(tbx)) + 1
      rect(c, tbx - 6, tby - 8, 12, 8, '#cabcc8')
      rect(c, tbx - 6, tby - 8, 3, 8, '#e0d4dc')
      rect(c, tbx - 2, tby - 16, 4, 8, '#cabcc8')
      rect(c, tbx - 0.4, tby - 22, 0.8, 6, '#b0a4b8')
      disc(c, tbx, tby - 22, 1, '#e8d0a0')
      const tcx = 392
      const tcy = Math.round(ridge(tcx)) + 1
      rect(c, tcx - 0.4, tcy - 40, 0.8, 40, '#a49ab4')
      rect(c, tcx - 2.5, tcy - 26, 5, 2, '#b4aac2')
      rect(c, tcx - 2.5, tcy - 26, 5, 0.5, '#d8cede')
      // Montjuïc: limana inen yeşil tepe, tepesinde kale
      const mont = (x: number) => {
        const d = (x - 540) / 100
        if (Math.abs(d) >= 1) return B
        return hz - 34 * Math.pow(Math.cos((d * Math.PI) / 2), 1.3) + 2
      }
      ridgeFill(c, mont, B, '#9cac98', '#84948e', '#fce0c0', 440, 640, 5, '#8e9e92', 10)
      for (let x = 450; x < 630; x += 4) {
        const y = mont(x)
        if (y > hz - 6) continue
        for (let yy = y + 4; yy < hz - 2; yy += 5) if ((x * 3 + yy * 5) % 9 < 4) disc(c, x, yy, 1.4, (x + yy) % 3 ? 'rgba(96,120,96,0.6)' : 'rgba(130,150,110,0.6)')
      }
      const kx = 548
      const ky = Math.round(mont(kx)) + 1
      rect(c, kx - 12, ky - 5, 24, 5, '#c8b4a0')
      rect(c, kx - 12, ky - 5, 6, 5, '#dccab4')
      for (let i = 0; i < 6; i++) rect(c, kx - 12 + i * 4.4, ky - 6.5, 2.2, 1.5, '#c8b4a0')
      rect(c, kx - 3, ky - 11, 6, 6, '#c8b4a0')
      rect(c, kx - 3, ky - 11, 2, 6, '#dccab4')
      mist(c, hz - 46, hz + 2, '252,220,190', 0, 0.5)
      // Sagrada Família: pusun içinde kumtaşı; Doğuş cephesinin dört kulesi solda, Tutku'nunki sağda, ortada Meryem ve İsa kuleleri
      const sx = 150
      const SG: [string, string, string] = ['#c6a896', '#e4c8ae', '#8e7880']
      rect(c, sx - 36, hz - 26, 72, 28, SG[0])
      rect(c, sx - 36, hz - 26, 14, 28, SG[1])
      for (let i = 0; i < 9; i++) rect(c, sx - 32 + i * 7.6, hz - 20, 2, 12, 'rgba(120,96,104,0.55)')
      for (const [dx, h, w] of [[-33, 62, 3.4], [-27, 72, 3.6], [-20, 72, 3.6], [-14, 62, 3.4], [14, 62, 3.4], [20, 72, 3.6], [27, 72, 3.6], [33, 62, 3.4]] as const)
        spire(c, sx + dx, hz - 24, h, w, SG, '#e8c45a')
      for (const [dx, h, w] of [[-7, 84, 4.6], [7, 84, 4.6]] as const) spire(c, sx + dx, hz - 26, h, w, SG, '#d8d8d0')
      spire(c, sx, hz - 26, 104, 6.2, SG, '#f4f0e8')
      rect(c, sx - 0.4, hz - 138, 0.8, 7, '#f4f0e8')
      rect(c, sx - 2.4, hz - 136, 4.8, 0.8, '#f4f0e8')
      crane(c, sx - 52, hz - 2, 92, 34, '#e0b45a', '#a88a5a')
      crane(c, sx + 50, hz - 2, 78, 28, '#e0b45a', '#a88a5a')
      // Torre Glòries: mermi biçimli cam kule
      const gx = 262
      for (let i = 0; i < 46; i += 0.5) {
        const k = i / 46
        const hw = 6 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, k - 0.55) / 0.45, 2)))
        rect(c, gx - hw, hz - i, hw * 2, 0.5, Math.round(i * 2) % 4 ? '#9aa4c0' : '#b89aa8')
        rect(c, gx - hw, hz - i, hw * 0.5, 0.5, '#c4cade')
      }
      // uzak Eixample: düz damlı, köşesi pahlı bloklar
      for (let x = 0; x < 440; x += 7 + ((x * 3) % 4)) {
        const h = 4 + ((x * 13) % 6)
        const y = hz + 3 + ((x * 7) % 3)
        rect(c, x, y - h, 8, h, (x * 5) % 3 ? 'rgba(226,204,190,0.9)' : 'rgba(214,190,184,0.9)')
        rect(c, x, y - h - 0.6, 8, 0.8, 'rgba(176,140,130,0.8)')
      }
      for (let i = 0; i < 6; i++) rect(c, (i * 113 + 40) % LAYER_W, B - 246 + ((i * 31) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,230,206,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(9811)
      const base = B - 58
      // Barceloneta: deniz, kum, şemsiyeler, altın balık ve yelken otel (430-640)
      const sea0 = base - 30
      rect(c, 430, sea0, LAYER_W - 430, base - sea0, '#3e8ab8')
      for (let y = sea0; y < base - 8; y += 2) rect(c, 430, y, LAYER_W - 430, 1, (y - sea0) % 4 ? 'rgba(90,170,200,0.35)' : 'rgba(30,90,140,0.25)')
      rect(c, 430, sea0, LAYER_W - 430, 1, '#cfe6ee')
      for (let i = 0; i < 18; i++) rect(c, 436 + ((i * 47) % 196), sea0 + 3 + (i % 6) * 3, 5 + (i % 3) * 3, 0.6, 'rgba(240,250,250,0.6)')
      // yelkenli
      for (const [bx, sh] of [[478, 9], [596, 7]] as const) {
        rect(c, bx - 4, sea0 + 6, 9, 1.4, '#f4f0e6')
        for (let i = 0; i < sh; i += 0.5) rect(c, bx, sea0 + 5 - i, (sh - i) * 0.5, 0.5, '#fbf8f0')
        rect(c, bx - 0.3, sea0 - sh + 5, 0.6, sh, '#5a4a40')
      }
      // W oteli: denize bakan yelken biçimli mavi cam kule
      const wx = 618
      for (let i = 0; i < 52; i += 0.5) {
        const k = i / 52
        const hw = 9 * Math.sqrt(Math.max(0, 1 - k * k * k))
        rect(c, wx - hw * 0.4, sea0 + 2 - i, hw * 1.2, 0.5, Math.round(i * 2) % 6 ? '#8ab4d0' : '#c8dcec')
        rect(c, wx - hw * 0.4, sea0 + 2 - i, hw * 0.3, 0.5, '#d8eaf4')
      }
      // kum
      const sand = base - 8
      rect(c, 430, sand, LAYER_W - 430, 8, '#ecd2a0')
      rect(c, 430, sand, LAYER_W - 430, 1, '#f8e6be')
      rect(c, 430, sand + 0.5, LAYER_W - 430, 0.6, 'rgba(255,255,255,0.7)')
      for (let x = 432; x < LAYER_W; x += 3) if ((x * 7) % 5 < 2) rect(c, x, sand + 3 + (x % 4), 1.5, 0.6, 'rgba(190,150,100,0.5)')
      const PAR = [['#d8542e', '#f4efe2'], ['#2e7ab8', '#f4efe2'], ['#e8c43a', '#d8542e']]
      for (let i = 0; i < 5; i++) {
        const px = 452 + i * 34 + (i % 2) * 6
        const [p1, p2] = PAR[i % 3]
        rect(c, px - 0.3, sand - 6, 0.6, 8, '#6a5a4a')
        for (let k = 0; k < 4; k += 0.5) {
          const hw = 6 * (k / 4)
          rect(c, px - hw, sand - 9 + k, hw, 0.5, p1)
          rect(c, px, sand - 9 + k, hw, 0.5, p2)
        }
        rect(c, px - 4, sand + 3, 7, 1.2, i % 2 ? '#e8762a' : '#4aaec0')
      }
      // altın balık (Peix): bakır-altın kafes gövde; burnu sola, gövde hafif eğik, kuyruk yelpazesi yukarı kalkık
      const fx = 530
      const fy = sand - 24
      for (let i = 0; i <= 28; i += 0.5) {
        const u = i / 28
        const hh = 6.4 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.7) + 0.4
        const cy = fy - i * 0.3
        rect(c, fx + i, cy - hh, 0.5, hh * 2, Math.round(i * 2) % 3 ? '#d8a848' : '#a87a30')
        rect(c, fx + i, cy - hh, 0.5, hh * 0.6, '#f6d888')
        rect(c, fx + i, cy + hh * 0.5, 0.5, hh * 0.5, 'rgba(120,80,30,0.4)')
      }
      for (let i = 0; i < 9; i += 0.5) {
        const spread = 1 + i * 0.75
        rect(c, fx + 28 + i * 0.6, fy - 8.4 - i * 0.9 - spread * 0.4, 0.5, spread, '#d8a848')
        rect(c, fx + 28 + i * 0.6, fy - 8.4 - i * 0.9 - spread * 0.4, 0.5, spread * 0.4, '#f6d888')
      }
      for (const lx of [6, 14, 22]) rect(c, fx + lx, fy - lx * 0.3 + 4, 0.8, sand - fy + lx * 0.3 - 4, '#8a7a6a')
      // Eixample (0-430): modernist cepheler; arada palmiye
      const mx = 280
      for (let x = -4; x < 428; ) {
        const w = 22 + Math.floor(r() * 10)
        if (x + w > 104 && x < 152) {
          x = 152
          continue
        }
        if (x + w > mx - 26 && x < mx + 26) {
          x = mx + 26
          continue
        }
        modern(c, x, base, Math.min(w, 428 - x), 40 + Math.floor(r() * 12), r)
        x += w
      }
      // Casa Batlló: çini pullu mavi-yeşil cephe, kemik sütunlar, maske balkonlar, ejder sırtı dam ve haçlı kule
      const bx = 104
      const bw = 48
      const bh = 50
      const by = base - bh
      trencadis(c, bx, bx + bw, () => by, () => base - 9, 1)
      rect(c, bx, by, bw, base - by, 'rgba(110,170,190,0.45)')
      rect(c, bx, by, bw * 0.2, base - by, 'rgba(250,240,220,0.3)')
      rect(c, bx, base - 9, bw, 9, '#d8ccb0')
      for (let i = 0; i < 5; i++) {
        const cx = bx + 5 + i * 9.4
        rect(c, cx - 2.6, base - 9, 5.2, 9, '#3a3438')
        disc(c, cx, base - 9, 2.6, '#3a3438', true)
        rect(c, cx + 2.2, base - 12, 1.2, 12, '#ece2c8')
      }
      for (let wy = by + 6; wy < base - 14; wy += 9)
        for (let wx = bx + 4; wx < bx + bw - 6; wx += 9) {
          disc(c, wx + 2.5, wy + 2, 2.4, '#3e4658')
          rect(c, wx, wy + 2, 5, 4, '#3e4658')
          // maske balkon: kemik rengi, iki göz deliği
          rect(c, wx - 0.6, wy + 4.6, 6.2, 2.2, '#f0e6cc')
          rect(c, wx + 0.8, wy + 5.2, 1, 0.8, '#6a5a50')
          rect(c, wx + 3.4, wy + 5.2, 1, 0.8, '#6a5a50')
        }
      for (let i = 0; i < bw; i += 0.5) {
        const k = i / bw
        const hump = Math.sin(k * Math.PI) * 7 + 2
        const sc = Math.floor(i / 2.5) % 3
        rect(c, bx + i, by - hump, 0.5, hump, sc === 0 ? '#4a9a8a' : sc === 1 ? '#3a7aa0' : '#c86a7a')
        rect(c, bx + i, by - hump, 0.5, 1, k < 0.4 ? '#c8ecd8' : '#7ab4b0')
        if (Math.round(i * 2) % 5 === 0) rect(c, bx + i, by - hump + 2, 0.5, 0.5, 'rgba(40,60,70,0.5)')
      }
      const tx = bx + 5
      rect(c, tx - 2.4, by - 16, 4.8, 14, '#e6d8bc')
      rect(c, tx - 2.4, by - 16, 1.4, 14, '#f8eedc')
      disc(c, tx, by - 17, 2.6, '#d8a848')
      disc(c, tx - 0.8, by - 17.8, 1, '#f8d888')
      rect(c, tx - 0.4, by - 23, 0.8, 4, '#d8c8a8')
      rect(c, tx - 2, by - 21.6, 4, 0.8, '#d8c8a8')
      // Casa Milà (La Pedrera): dalgalı krem taş katlar, deniz yosunu gibi dökme demir balkonlar, damda miğferli bacalar
      const pw = 50
      const p0 = mx - pw / 2
      const ph = 46
      for (let i = 0; i < pw; i += 0.5) {
        const k = i / pw
        const top = base - ph - Math.sin(k * Math.PI * 3) * 2.2
        rect(c, p0 + i, top, 0.5, base - top, '#ece0c8')
        if (k < 0.22) rect(c, p0 + i, top, 0.5, base - top, '#f8f0de')
        if (k > 0.94) rect(c, p0 + i, top, 0.5, base - top, '#c8b8a0')
        for (let f = 0; f < 5; f++) rect(c, p0 + i, base - 8 - f * 8.4 + Math.sin(k * Math.PI * 4 + f * 1.3) * 1.8, 0.5, 0.8, '#c4b49a')
      }
      for (let f = 1; f < 5; f++)
        for (let j = 0; j < 8; j++) {
          const wx = p0 + 3 + j * 6 + Math.sin(j * 1.7 + f) * 0.7
          const fy = base - 8 - f * 8.4 + Math.sin(((wx - p0) / pw) * Math.PI * 4 + f * 1.3) * 1.8
          rect(c, wx, fy - 5.6, 3.2, 4.6, '#4e4856')
          rect(c, wx, fy - 5.6, 0.8, 4.6, '#6e6a78')
          for (let t = 0; t < 4; t += 0.5) rect(c, wx - 0.4 + t, fy - 1.6 + Math.sin(t * 3 + j + f) * 0.7, 0.6, 0.6, '#2e2a2e')
        }
      for (let k = 0; k < 4; k++) {
        const wx = p0 + 6 + k * 12
        rect(c, wx, base - 7, 6, 7, '#3a3438')
        disc(c, wx + 3, base - 7, 3, '#3a3438', true)
      }
      for (const [dx, hh] of [[8, 6], [18, 8], [31, 7], [42, 6]] as const) {
        const cx = p0 + dx
        const top = base - ph - Math.sin((dx / pw) * Math.PI * 3) * 2.2
        rect(c, cx - 1.4, top - hh, 2.8, hh, '#e6dac2')
        rect(c, cx - 1.4, top - hh, 0.8, hh, '#f8f0de')
        disc(c, cx, top - hh, 1.8, '#e6dac2', true)
        rect(c, cx - 0.8, top - hh + 1.6, 1.6, 0.6, '#5a4e48')
      }
      // palmiyeler
      for (const [px, ph2, ln] of [[98, 46, 0.08], [160, 40, -0.06], [336, 48, 0.1], [420, 44, 0.12], [500, 38, -0.1], [636, 46, -0.08]] as const) medPalm(c, px, base, ph2, ln)
      // kaldırım
      rect(c, 0, base, LAYER_W, B - base, '#c8b092')
      rect(c, 0, base, LAYER_W, 1, '#ecd8b4')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#c8b48a')
      // panot karoları: çiçek desenli gri kaldırım
      for (let x = 0; x < LAYER_W; x += 4) {
        rect(c, x, base + 1, 3.5, 2.5, (x / 4) % 2 ? '#8e8672' : '#9a927c')
        rect(c, x + 1.4, base + 1.8, 0.8, 0.8, '#6e6858')
      }
      // Park Güell'in yılan bankı: dalgalı, trencadís kaplı
      const b0 = 40
      const b1 = 220
      const btop = (x: number) => base - 9 - Math.sin(((x - b0) / (b1 - b0)) * Math.PI * 4) * 2
      trencadis(c, b0, b1, btop, () => base, 7)
      for (let x = b0; x < b1; x += 0.5) {
        rect(c, x, btop(x) - 1, 0.5, 1.4, '#f4efe2')
        rect(c, x, btop(x) + 3, 0.5, 0.6, 'rgba(255,255,255,0.35)')
      }
      rect(c, b0, base - 2, b1 - b0, 2, 'rgba(50,40,40,0.35)')
      // Passeig de Gràcia: trencadís bank ve kıvrık kollu dökme demir fener
      const lx = 286
      trencadis(c, lx - 14, lx + 14, () => base - 7, () => base, 3)
      rect(c, lx - 14, base - 8, 28, 1.2, '#f4efe2')
      rect(c, lx - 0.8, base - 44, 1.6, 37, '#2e3a34')
      rect(c, lx - 0.8, base - 44, 0.6, 37, '#4e6a5a')
      for (const d of [-1, 1]) {
        for (let i = 0; i < 9; i += 0.5) rect(c, lx + d * i, base - 38 - Math.sin((i / 9) * Math.PI) * 4, 0.8, 0.8, '#2e3a34')
        rect(c, lx + d * 9 - 1.4, base - 38, 2.8, 3.4, '#ffe4a0')
        rect(c, lx + d * 9 - 1.8, base - 39, 3.6, 1, '#2e3a34')
      }
      rect(c, lx - 1.6, base - 48, 3.2, 3.4, '#ffe4a0')
      rect(c, lx - 2, base - 49, 4, 1, '#2e3a34')
      // La Rambla çiçek kulübesi: yeşil demir dam, kovalarda renk renk çiçek
      const kx = 340
      rect(c, kx, base - 26, 58, 2, '#2e5a3e')
      for (let i = 0; i < 4; i += 0.5) rect(c, kx - 2 + i, base - 30 + i, 62 - i * 2, 0.5, i < 0.6 ? '#4e8a5e' : '#3a6a4a')
      for (const dx of [1, 56]) rect(c, kx + dx, base - 24, 1.2, 24, '#2e5a3e')
      rect(c, kx + 2, base - 10, 54, 10, '#3a6a4a')
      rect(c, kx + 2, base - 10, 54, 1, '#5e9a6e')
      const FL = ['#e8546a', '#f4c43a', '#f4efe2', '#e8762a', '#a866c8', '#e87a9a']
      for (let i = 0; i < 9; i++) {
        const fx = kx + 5 + i * 6
        rect(c, fx, base - 14, 4, 4, '#8a8a90')
        for (let k = 0; k < 4; k++) disc(c, fx + 0.5 + (k % 2) * 3, base - 16 - Math.floor(k / 2) * 2, 1.4, FL[(i + k) % FL.length])
      }
      for (let i = 0; i < 6; i++) disc(c, kx + 8 + i * 9, base - 22, 1.6, FL[(i * 2) % FL.length])
      // portakal ağacı saksıda
      const ox = 452
      rect(c, ox - 5, base - 7, 10, 7, '#c8643a')
      rect(c, ox - 5, base - 7, 3, 7, '#e8885a')
      rect(c, ox - 0.8, base - 16, 1.6, 9, '#5a4030')
      oval(c, ox, base - 22, 9, 7, '#2e5a2e', 0.15, 3)
      oval(c, ox - 2, base - 24, 6, 4, '#4a7e38', 0.15, 5)
      oval(c, ox - 4, base - 26, 3, 2, '#7aa84a')
      for (let i = 0; i < 7; i++) disc(c, ox - 6 + ((i * 5) % 12), base - 26 + ((i * 3) % 8), 1, '#f0901e')
      // bugenvilli okra duvar
      const wx0 = 488
      rect(c, wx0, base - 14, 74, 14, '#d8a46a')
      rect(c, wx0, base - 14, 74, 1.4, '#f2c88e')
      rect(c, wx0 + 72, base - 14, 2, 14, '#a87444')
      for (let i = 0; i < 26; i++) {
        const bx = wx0 + 2 + ((i * 29) % 70)
        const by = base - 20 + ((i * 7) % 9)
        disc(c, bx, by, 2 + (i % 2), i % 3 ? '#d82a7a' : '#f05a9a')
        if (i % 4 === 0) disc(c, bx + 1, by + 1, 1.2, '#3e6a32')
      }
      medPalm(c, 16, base, 60, 0.06)
      medPalm(c, 606, base, 54, -0.08)
    }),
  }
}

/** Lizbon: arkada Tejo'nun geniş, ışıl ışıl suyu, karşı kıyının lavanta tepeleri, kızıl 25 de Abril asma köprüsü ve yarın
 *  üstünde kollarını açmış Cristo Rei; kıyıda Belém Kulesi'nin ak Manuelin burcu. Ortada Alfama'nın tepeye tırmanan pastel
 *  evleri (kiremit damlar, azulejo cepheler, yeşil panjur, ip üstünde çamaşır), Panteão'nun ak kubbesi, Sé'nin mazgallı iki
 *  kulesi, tepede São Jorge Kalesi ve şemsiye çamları; sokakta sarı 28 tramvayı ve teli, mor jakarandalar. Önde miradouro'nun
 *  azulejo panolu duvarı, siyah-beyaz calçada, dökme demir fener, Santo António şenliğinin renkli bayrakları, yeşil quiosque,
 *  limon ağacı ve jakaranda */
function lizbonLayers(s: CityStyle, B: number): Layers {
  const PASTEL = [['#f2cc62', '#fbe08a', '#c89e3a'], ['#eaa898', '#f6c4b4', '#bc7a6c'], ['#9cc4d8', '#c0dcea', '#6e98ae'], ['#f4ece0', '#fffaf2', '#c8bca8'], ['#b8d0a4', '#d4e6c0', '#86a274'], ['#e88a5a', '#f6aa7e', '#b45e3a']]
  // azulejo: beyaz zeminde mavi desen (yıldız-artı), konumdan türeyen sıra
  const azulejo = (c: Ctx, x0: number, y0: number, w: number, h: number, blue: string, ground = '#f2f0ea') => {
    rect(c, x0, y0, w, h, ground)
    for (let y = y0; y < y0 + h - 1; y += 2.5)
      for (let x = x0; x < x0 + w - 1; x += 2.5) {
        rect(c, x + 0.8, y, 0.8, 2.2, blue)
        rect(c, x, y + 0.8, 2.2, 0.8, blue)
      }
  }
  // Alfama evi: pastel sıva ya da azulejo cephe, kiremit dam, ak çerçeveli pencereler, yeşil panjur, ara sıra çamaşır
  const casa = (c: Ctx, x: number, y0: number, w: number, h: number, r: () => number) => {
    const tiled = r() < 0.22
    const [body, lit, dark] = PASTEL[Math.floor(r() * PASTEL.length)]
    if (tiled) azulejo(c, x, y0 - h, w, h, r() < 0.5 ? '#3a64b0' : '#3a8a8a')
    else rect(c, x, y0 - h, w, h, body)
    rect(c, x, y0 - h, Math.max(1, w * 0.18), h, tiled ? 'rgba(255,255,255,0.35)' : lit)
    rect(c, x + w - 1, y0 - h, 1, h, dark)
    for (let wy = y0 - h + 3; wy < y0 - 3; wy += 5.5)
      for (let wx = x + 2; wx < x + w - 2.5; wx += 4.2) {
        rect(c, wx - 0.5, wy - 0.5, 2.8, 3.6, '#f8f4ea')
        rect(c, wx, wy, 1.8, 2.8, r() < 0.3 ? '#4e7a4a' : '#4a4452')
      }
    // kiremit dam: kısa saçak, sıra sıra oluk
    const roof = 3
    for (let i = 0; i < roof; i += 0.5) rect(c, x - 0.8 + i * 0.6, y0 - h - i - 0.5, w + 1.6 - i * 1.2, 0.5, i < 0.6 ? '#8a3a24' : '#c8603a')
    for (let gx = x; gx < x + w; gx += 1.6) rect(c, gx, y0 - h - roof + 0.5, 0.5, roof - 0.5, 'rgba(120,40,20,0.45)')
    rect(c, x - 0.8, y0 - h - roof, w * 0.4, 0.5, '#e88a5a')
    if (r() < 0.25) {
      const ly = y0 - h * 0.45
      rect(c, x - 2, ly, w + 4, 0.4, '#8a8478')
      const CL = ['#f4f0e8', '#e85a5a', '#6a9ad8', '#f2c84a']
      for (let k = 0; k < w / 3; k++) rect(c, x + 0.5 + k * 3, ly + 0.4, 2, 2.2, CL[(k + Math.floor(x)) % CL.length])
    }
  }
  // jakaranda: ince gövde, mor taç
  const jacaranda = (c: Ctx, x: number, base: number, r: number, seed: number) => {
    const rr = rng(seed)
    rect(c, x - 0.8, base - r, 1.6, r, '#5a4434')
    seg(c, x, base - r * 0.8, x - r * 0.5, base - r * 1.3, '#5a4434')
    seg(c, x, base - r * 0.8, x + r * 0.5, base - r * 1.25, '#5a4434')
    const cy = base - r * 1.4
    for (let i = 0; i < 6; i++) oval(c, x + (rr() - 0.5) * r * 1.4, cy + (rr() - 0.5) * r * 0.5, r * 0.55, r * 0.35, '#7a5aa8', 0.15, seed + i)
    for (let i = 0; i < 4; i++) oval(c, x - r * 0.25 + (rr() - 0.5) * r, cy - r * 0.2 + (rr() - 0.5) * r * 0.3, r * 0.35, r * 0.22, '#9a7ac8', 0.15, seed + i * 2)
    for (let i = 0; i < 3; i++) oval(c, x - r * 0.4 + rr() * r * 0.4, cy - r * 0.35, r * 0.18, r * 0.1, '#c4a8e8')
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      // Tejo: geniş, ışıl ışıl
      const river = hz - 14
      rect(c, 0, river, LAYER_W, B - river, '#94b8c8')
      for (let y = river + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - river) % 4 < 2 ? 'rgba(220,236,240,0.35)' : 'rgba(90,130,150,0.2)')
      for (let i = 0; i < 24; i++) rect(c, (i * 71 + 13) % LAYER_W, river + 3 + (i % 7) * 2, 4 + (i % 4) * 3, 0.5, 'rgba(255,246,226,0.7)')
      // karşı kıyı: Almada'nın lavanta tepeleri ve yarları
      const bank = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return river - 8 - 5 * Math.sin(t * 2 + 0.4) - 2.5 * Math.sin(t * 6 + 1.7) - 0.6 * Math.sin(t * 23)
      }
      ridgeFill(c, (x) => bank(x), river + 0.5, '#b4a8c2', '#9e96b4', '#fcdcc4', 0, LAYER_W, 6, '#a69eba', 6)
      for (let x = 0; x < LAYER_W; x += 5) if ((x * 7) % 3 === 0) rect(c, x, bank(x) + 3, 4, 2, 'rgba(232,220,224,0.7)')
      rect(c, 0, river, LAYER_W, 1, '#e4eef0')
      // 25 de Abril köprüsü: iki kızıl kule, sarkan ana kablolar, askı telleri, yatay tabliye
      const L0 = 230
      const T1 = 330
      const T2 = 500
      const L1 = 600
      const deck = river - 12
      const top = deck - 40
      const RED = '#be5e52'
      const RL = '#dc8476'
      const cable = (x: number) => {
        if (x < T1) return top + (deck - 2 - top) * Math.pow((T1 - x) / (T1 - L0), 1.2)
        if (x > T2) return top + (deck - 2 - top) * Math.pow((x - T2) / (L1 - T2), 1.2)
        const m = (T1 + T2) / 2
        return top + (deck - 6 - top) * (1 - ((x - m) / ((T2 - T1) / 2)) ** 2)
      }
      for (let x = L0; x < L1; x += 3) rect(c, x, cable(x), 0.4, deck - cable(x), 'rgba(200,90,70,0.45)')
      wire(c, L0, L1, cable, RED, 1)
      rect(c, L0 - 6, deck, L1 - L0 + 12, 2.2, RED)
      rect(c, L0 - 6, deck, L1 - L0 + 12, 0.6, RL)
      rect(c, L0 - 6, deck + 2.2, L1 - L0 + 12, 0.8, 'rgba(90,40,40,0.5)')
      for (const tx of [T1, T2]) {
        for (const d of [-2.4, 1.2]) {
          rect(c, tx + d, top - 2, 1.4, river - top + 2, RED)
          rect(c, tx + d, top - 2, 0.5, river - top + 2, RL)
        }
        for (const yy of [top, top + 14, deck - 6]) rect(c, tx - 2.4, yy, 5, 1.2, RED)
        rect(c, tx - 3.4, river - 1, 7, 2, '#a89aa4')
      }
      for (const px of [L0 + 30, T2 + 60]) {
        rect(c, px - 1.2, deck + 2, 2.4, river - deck - 2, '#b8aab4')
        rect(c, px - 1.2, deck + 2, 0.8, river - deck - 2, '#d4c8d0')
      }
      // Cristo Rei: yarın üstünde dört ayaklı kaide, kollarını açmış ak heykel
      const cx = 612
      const cy = bank(cx)
      rect(c, cx - 4, cy - 26, 8, 26, '#cabcca')
      rect(c, cx - 4, cy - 26, 2.4, 26, '#e4dae4')
      rect(c, cx - 1.6, cy - 18, 3.2, 14, 'rgba(150,140,164,0.7)')
      rect(c, cx - 5, cy - 27.5, 10, 1.5, '#d8ccd8')
      rect(c, cx - 1, cy - 36, 2, 8.5, '#ece4ec')
      rect(c, cx - 6, cy - 34, 12, 1.2, '#ece4ec')
      disc(c, cx, cy - 37, 1.2, '#ece4ec')
      // Belém Kulesi: suyun içinde ak burç (mazgallı bastiyon), kare kule, köşelerde kubbeli gözcü kuleleri
      const bx = 128
      const by = river + 4
      rect(c, bx - 12, by - 9, 24, 9, '#ece2d2')
      rect(c, bx - 12, by - 9, 6, 9, '#fbf4e6')
      for (let i = 0; i < 7; i++) {
        rect(c, bx - 12 + i * 3.6, by - 11, 2, 2, '#ece2d2')
        disc(c, bx - 11 + i * 3.6, by - 11, 1, '#ece2d2', true)
      }
      rect(c, bx - 4, by - 30, 10, 21, '#ece2d2')
      rect(c, bx - 4, by - 30, 3, 21, '#fbf4e6')
      rect(c, bx + 4.5, by - 30, 1.5, 21, '#c8bcae')
      for (const wy of [by - 26, by - 19]) {
        rect(c, bx - 1, wy, 4, 3, '#8a8494')
        rect(c, bx - 2, wy + 3, 6, 0.8, '#c8bcae')
      }
      for (const dx of [-5, 6]) {
        rect(c, bx + dx - 1, by - 33, 2, 3, '#ece2d2')
        disc(c, bx + dx, by - 33, 1.2, '#ece2d2', true)
      }
      for (let i = 0; i < 4; i++) rect(c, bx - 3.6 + i * 2.6, by - 31.5, 1.6, 1.5, '#ece2d2')
      rect(c, bx - 14, by, 28, 1.4, 'rgba(70,100,120,0.4)')
      mist(c, river - 30, river + 4, '252,224,200', 0, 0.42)
      for (let i = 0; i < 6; i++) rect(c, (i * 109 + 30) % LAYER_W, B - 248 + ((i * 29) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,232,210,0.3)')
    }),
    mid: layer((c) => {
      const r = rng(9871)
      const base = B - 58
      // Alfama tepesi: solda kale tepesi, sağda daha alçak Graça sırtı
      const hill = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 34 - 38 * Math.exp(-(((x - 190) / 110) ** 2)) - 18 * Math.exp(-(((x - 470) / 90) ** 2)) - 3 * Math.sin(t * 3 + 0.5)
      }
      ridgeFill(c, hill, base, '#b4b088', '#9a9a7e', '#fce0bc', 0, LAYER_W, 6, '#a8a482', 8)
      for (let x = 0; x < LAYER_W; x += 4)
        for (let y = Math.round(hill(x)) + 3; y < base - 50; y += 4) if ((x * 5 + y * 3) % 7 < 3) disc(c, x, y, 1.6, (x + y) % 3 ? 'rgba(80,110,70,0.55)' : 'rgba(120,140,90,0.55)')
      // São Jorge Kalesi: tepede mazgallı surlar ve kare kuleler, yanında şemsiye çamları
      const kx = 190
      const ky = hill(kx) + 2
      const KS = ['#d8c8a8', '#ece0c4', '#a8987e']
      rect(c, kx - 30, ky - 12, 60, 12, KS[0])
      rect(c, kx - 30, ky - 12, 12, 12, KS[1])
      for (let i = 0; i < 15; i++) rect(c, kx - 30 + i * 4.2, ky - 14, 2.4, 2, KS[0])
      for (const [dx, h] of [[-26, 22], [-8, 26], [10, 20], [26, 24]] as const) {
        rect(c, kx + dx - 4, ky - h, 8, h, KS[0])
        rect(c, kx + dx - 4, ky - h, 2.4, h, KS[1])
        rect(c, kx + dx + 3, ky - h, 1, h, KS[2])
        for (let i = 0; i < 3; i++) rect(c, kx + dx - 4 + i * 3.2, ky - h - 2, 1.8, 2, KS[0])
        rect(c, kx + dx - 0.6, ky - h + 5, 1.2, 2.4, '#5a5060')
      }
      stonePine(c, kx - 44, ky + 2, 14, 9, 0.1, ['#3e5a34', '#56743e', '#7a9650', '#9ab466'], ['#6a4a34', '#8a6448'])
      stonePine(c, kx + 42, ky + 4, 12, 8, -0.12, ['#3e5a34', '#56743e', '#7a9650', '#9ab466'], ['#6a4a34', '#8a6448'])
      // evler: arka sıralardan öne, tepenin yamacına basamak basamak
      for (let j = 0; j < 8; j++) {
        const y0 = base - 4 - (7 - j) * 10
        for (let x = -6 + ((j * 7) % 9); x < LAYER_W; ) {
          const w = 10 + Math.floor(r() * 7)
          const h = 11 + Math.floor(r() * 5)
          const mid = x + w / 2
          const nearCastle = Math.abs(mid - kx) < 40 && y0 < ky + 6
          if (y0 - h > hill(mid) + 1 && !nearCastle) casa(c, x, y0, w, h, r)
          x += w + (r() < 0.12 ? 3 : 0)
        }
        // Panteão'nun ak kubbesi ve Sé'nin mazgallı kuleleri araya, ilgili sırada
        if (j === 4) {
          const px = 470
          const py = y0 - 14
          rect(c, px - 12, py, 24, 14, '#f4ece0')
          rect(c, px - 12, py, 6, 14, '#fffaf2')
          for (let i = 0; i < 5; i++) rect(c, px - 9 + i * 4.4, py + 3, 1.4, 9, '#d8ccb8')
          rect(c, px - 8, py - 6, 16, 6, '#f4ece0')
          for (let dy = 0; dy < 11; dy += 0.5) {
            const k = dy / 11
            const hw = 8 * Math.sqrt(Math.max(0, 1 - k * k))
            rect(c, px - hw, py - 6 - dy, hw * 2, 0.5, '#f4ece0')
            rect(c, px - hw, py - 6 - dy, hw * 0.6, 0.5, '#fffaf2')
            rect(c, px + hw * 0.6, py - 6 - dy, hw * 0.4, 0.5, '#d4c8b4')
          }
          rect(c, px - 1, py - 21, 2, 4, '#f4ece0')
          rect(c, px - 0.3, py - 24, 0.6, 3, '#c8a040')
        }
        if (j === 6) {
          const sx = 330
          const sy = y0
          rect(c, sx - 14, sy - 22, 28, 22, '#e2d4b8')
          rect(c, sx - 14, sy - 22, 6, 22, '#f2e6cc')
          for (const dx of [-14, 7]) {
            rect(c, dx + sx, sy - 34, 7, 34, '#e2d4b8')
            rect(c, dx + sx, sy - 34, 2, 34, '#f2e6cc')
            for (let i = 0; i < 3; i++) rect(c, dx + sx + i * 2.6, sy - 36, 1.6, 2, '#e2d4b8')
            rect(c, dx + sx + 2.5, sy - 30, 2, 4, '#5a5060')
          }
          disc(c, sx, sy - 14, 3.4, '#b4a488')
          disc(c, sx, sy - 14, 2.2, '#5a5060')
          rect(c, sx - 2.5, sy - 7, 5, 7, '#5a4a44')
          disc(c, sx, sy - 7, 2.5, '#5a4a44', true)
        }
      }
      // jakarandalar
      for (const [jx, jr] of [[60, 11], [404, 12], [584, 10]] as const) jacaranda(c, jx, base, jr, jx)
      // sokak: tramvay teli ve direkleri, sarı 28 tramvayı
      rect(c, 0, base, LAYER_W, B - base, '#b4a084')
      rect(c, 0, base, LAYER_W, 1, '#e8d8b8')
      const wy = base - 26
      wire(c, 0, LAYER_W, (x) => wy + Math.abs(Math.sin((x / 80) * Math.PI)) * 2.2, '#3a3440', 1)
      for (let px = 40; px < LAYER_W; px += 80) {
        rect(c, px - 0.6, wy - 2, 1.2, base - wy + 2, '#4a4450')
        rect(c, px - 3, wy - 2, 6, 0.8, '#4a4450')
      }
      const tx = 250
      rect(c, tx - 15, base - 17, 30, 14, '#f2c232')
      rect(c, tx - 15, base - 17, 30, 1.6, '#fbe08a')
      rect(c, tx - 15, base - 17, 4, 14, '#fbd860')
      rect(c, tx - 15, base - 8, 30, 3, '#fbf2dc')
      rect(c, tx - 15, base - 5, 30, 1, '#5a4a3a')
      for (let i = 0; i < 6; i++) rect(c, tx - 12 + i * 4.4, base - 15, 3, 5, '#4a5060')
      rect(c, tx - 12, base - 15, 1, 5, '#8a9aa8')
      rect(c, tx - 16, base - 18.5, 32, 1.6, '#e8b42a')
      for (const d of [-9, 9]) disc(c, tx + d, base - 2.5, 2, '#2e2a2e')
      seg(c, tx + 4, base - 19, tx - 4, wy + 1.4, '#3a3440', 0.5)
      rect(c, tx - 6, base - 13, 0.8, 1, '#c8323a')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // calçada: kireçtaşı beyazı küp taşlar, siyah dalga
      rect(c, 0, base, LAYER_W, 7, '#eee6d4')
      for (let x = 0; x < LAYER_W; x += 1.5) {
        rect(c, x, base + 3.2 + Math.sin(x / 7) * 2, 1.2, 1.6, '#2e2a2e')
        if ((x * 2) % 3 === 0) rect(c, x, base + 0.5 + ((x * 3) % 6), 1.2, 1.2, 'rgba(170,156,130,0.4)')
      }
      rect(c, 0, base, LAYER_W, 0.8, '#fffaf0')
      // miradouro: azulejo panolu alçak duvar, taş silme, korkuluk
      const m0 = 24
      const m1 = 204
      rect(c, m0, base - 14, m1 - m0, 14, '#e8dcc4')
      for (let px = m0 + 4; px < m1 - 26; px += 30) {
        azulejo(c, px, base - 12, 24, 10, '#3a64b0')
        rect(c, px - 0.6, base - 12.6, 25.2, 0.6, '#c8a040')
        rect(c, px - 0.6, base - 2, 25.2, 0.6, '#c8a040')
      }
      rect(c, m0 - 1, base - 16, m1 - m0 + 2, 2, '#f4ece0')
      rect(c, m0 - 1, base - 16, m1 - m0 + 2, 0.6, '#fffaf2')
      for (let x = m0; x < m1; x += 4) rect(c, x, base - 24, 0.8, 8, '#3a3440')
      rect(c, m0, base - 24, m1 - m0, 1, '#3a3440')
      // dökme demir fener
      for (const lx of [16, 232]) {
        rect(c, lx - 0.8, base - 38, 1.6, 38, '#2e2a30')
        rect(c, lx - 2, base - 3, 4, 3, '#2e2a30')
        rect(c, lx - 0.8, base - 38, 0.5, 38, '#5a5662')
        rect(c, lx - 2.4, base - 44, 4.8, 6, '#2e2a30')
        rect(c, lx - 1.8, base - 43.4, 3.6, 4.8, '#ffe4a0')
        rect(c, lx - 3, base - 45, 6, 1, '#2e2a30')
        rect(c, lx - 1, base - 47, 2, 2, '#2e2a30')
      }
      // Santo António şenliği: iki direk arası sarkan renkli kâğıt bayraklar
      const FLAG = ['#e8546a', '#f4c43a', '#4aaec0', '#6aa84a', '#e8762a', '#a866c8']
      for (const [x0, x1, y0] of [[250, 330, base - 40], [330, 420, base - 42], [420, 500, base - 38]] as const) {
        const sag = (x: number) => y0 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 9
        wire(c, x0, x1, sag, '#5a5050', 1)
        for (let x = x0 + 3; x < x1 - 2; x += 4) {
          const y = sag(x) + 0.6
          const col = FLAG[Math.floor(x / 4) % FLAG.length]
          for (let k = 0; k < 3; k += 0.5) rect(c, x - (1.5 - k * 0.5), y + k, 3 - k, 0.5, col)
        }
      }
      for (const px of [250, 330, 420, 500]) rect(c, px - 0.6, base - 44, 1.2, 44, '#6a5040')
      // quiosque: sekizgen yeşil kulübe, kubbeli dam
      const qx = 372
      rect(c, qx - 9, base - 20, 18, 20, '#2e6a4e')
      rect(c, qx - 9, base - 20, 5, 20, '#4e8e6a')
      rect(c, qx - 6, base - 16, 12, 6, '#f2e2b4')
      rect(c, qx - 6, base - 16, 12, 1, '#c8a040')
      for (let dy = 0; dy < 8; dy += 0.5) {
        const k = dy / 8
        const hw = 11 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.3 * k)
        rect(c, qx - hw, base - 21 - dy, hw * 2, 0.5, '#2e6a4e')
        rect(c, qx - hw, base - 21 - dy, hw * 0.6, 0.5, '#5e9e7a')
      }
      rect(c, qx - 0.5, base - 32, 1, 3, '#c8a040')
      rect(c, qx - 11, base - 21, 22, 1, '#c8a040')
      // limon ağacı saksıda ve sardunya saksıları
      const lx2 = 540
      rect(c, lx2 - 5, base - 7, 10, 7, '#c8643a')
      rect(c, lx2 - 5, base - 7, 3, 7, '#e8885a')
      rect(c, lx2 - 0.8, base - 15, 1.6, 8, '#5a4030')
      oval(c, lx2, base - 21, 8, 6, '#2e5a2e', 0.15, 4)
      oval(c, lx2 - 2, base - 23, 5, 3.5, '#4a7e38', 0.15, 6)
      for (let i = 0; i < 6; i++) disc(c, lx2 - 5 + ((i * 5) % 10), base - 24 + ((i * 3) % 7), 1, '#f4dc3a')
      for (let i = 0; i < 3; i++) {
        const gx = 556 + i * 8
        rect(c, gx, base - 4, 5, 4, '#b8583a')
        for (let k = 0; k < 3; k++) disc(c, gx + 1 + k * 1.5, base - 6 - (k % 2), 1.2, k % 2 ? '#e83a4a' : '#3e6a32')
      }
      jacaranda(c, 616, base, 16, 616)
    }),
  }
}

/** Londra: arkada pus içinde St Paul's'ün kubbesi, Shard'ın cam sivrisi, Gherkin ve Thames kıyısında London Eye. Ortada
 *  Thames'in gri-yeşil suyu; solda Westminster Sarayı'nın gotik cephesi, Victoria Kulesi ve Elizabeth Kulesi (Big Ben: saat
 *  kadranı, çan katı, sivri dam), yeşil Westminster Köprüsü; sağda Tower Bridge'in iki gotik kulesi, mavi yüksek geçitleri ve
 *  zincirleri; Portland taşı ve kırmızı tuğla cepheler, çınarlar. Önde Victoria Embankment'ın granit rıhtımı ve yunuslu fenerleri,
 *  kırmızı çift katlı otobüs, kara taksi, çınarlar, demir parmaklık ve bank */
function londraLayers(s: CityStyle, B: number): Layers {
  // Londra çınarı: alacalı gövde, geniş, öbekli taç
  const plane = (c: Ctx, x: number, base: number, r: number, seed: number, far = false) => {
    const rr = rng(seed)
    const th = r * 0.95
    rect(c, x - 1.4, base - th, 2.8, th, far ? '#8a8a7e' : '#7a6e5a')
    for (let i = 0; i < th; i += 2) rect(c, x - 1.4 + ((i * 7) % 2), base - i, 1.4, 1.4, far ? '#a8a898' : '#c8c0a0')
    seg(c, x, base - th + 2, x - r * 0.5, base - th - r * 0.3, far ? '#8a8a7e' : '#6a5e4a')
    seg(c, x + 1, base - th + 1, x + r * 0.45, base - th - r * 0.4, far ? '#8a8a7e' : '#6a5e4a')
    const L = far ? ['#8a9a84', '#a2ae94', '#bcc4a6'] : ['#3a5a30', '#567a3e', '#86a456']
    const cy = base - th - r * 0.5
    for (let i = 0; i < 7; i++) oval(c, x + (rr() - 0.5) * r * 1.5, cy + (rr() - 0.5) * r * 0.7, r * (0.48 + rr() * 0.2), r * (0.38 + rr() * 0.12), L[0], 0.18, seed + i)
    for (let i = 0; i < 4; i++) oval(c, x - r * 0.25 + (rr() - 0.5) * r * 0.9, cy - r * 0.25 + (rr() - 0.5) * r * 0.4, r * 0.36, r * 0.24, L[1], 0.18, seed + i * 3)
    for (let i = 0; i < 3; i++) oval(c, x - r * 0.45 + (rr() - 0.5) * r * 0.5, cy - r * 0.45 + rr() * r * 0.2, r * 0.2, r * 0.12, L[2])
  }
  // gotik dikey ritim: ince payeler ve uçlarında pinakl
  const gothic = (c: Ctx, x: number, y0: number, w: number, h: number, col: [string, string, string], step = 3.2) => {
    rect(c, x, y0 - h, w, h, col[0])
    rect(c, x, y0 - h, Math.max(1, w * 0.16), h, col[1])
    for (let px = x + 1; px < x + w - 0.5; px += step) {
      rect(c, px, y0 - h - 2, 0.6, h + 2, col[2])
      rect(c, px - 0.2, y0 - h - 3.5, 1, 1.5, col[0])
    }
    for (let wy = y0 - h + 4; wy < y0 - 3; wy += 6)
      for (let px = x + 2; px < x + w - 1.5; px += step) rect(c, px, wy, 1.2, 3.4, 'rgba(70,70,90,0.6)')
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      // uzak şehir: pus içinde sıra sıra dam ve kuleler
      for (let x = 0; x < LAYER_W; x += 6 + ((x * 3) % 5)) {
        const h = 6 + ((x * 13) % 12)
        rect(c, x, hz - h, 7, h + 4, (x * 5) % 3 ? '#b4b4c4' : '#a8aabc')
        rect(c, x, hz - h, 2, h + 4, '#c4c4d2')
      }
      // St Paul's: sütunlu kasnak, büyük kubbe, fener ve haç; batı cephesinin iki kulesi
      const px = 150
      const SP = ['#c8c4ce', '#e2dee4', '#9e9aae']
      rect(c, px - 26, hz - 18, 52, 18, SP[0])
      rect(c, px - 26, hz - 18, 10, 18, SP[1])
      for (const dx of [-22, 22]) {
        rect(c, px + dx - 3, hz - 34, 6, 16, SP[0])
        rect(c, px + dx - 3, hz - 34, 2, 16, SP[1])
        disc(c, px + dx, hz - 34, 3, SP[0], true)
        rect(c, px + dx - 0.4, hz - 41, 0.8, 4, SP[2])
      }
      rect(c, px - 12, hz - 30, 24, 12, SP[0])
      for (let i = 0; i < 8; i++) rect(c, px - 11 + i * 3, hz - 29, 1, 10, SP[2])
      rect(c, px - 13, hz - 31, 26, 1.4, SP[1])
      for (let dy = 0; dy < 18; dy += 0.5) {
        const k = dy / 18
        const hw = 12 * Math.sqrt(Math.max(0, 1 - k * k))
        rect(c, px - hw, hz - 31 - dy, hw * 2, 0.5, '#b4b4c4')
        rect(c, px - hw, hz - 31 - dy, hw * 0.6, 0.5, '#d4d4de')
        if (Math.round(dy * 2) % 4 === 0) rect(c, px - hw, hz - 31 - dy, hw * 2, 0.5, 'rgba(130,130,150,0.35)')
      }
      rect(c, px - 2, hz - 54, 4, 6, SP[0])
      rect(c, px - 2, hz - 54, 1.4, 6, SP[1])
      disc(c, px, hz - 54, 2, SP[0], true)
      rect(c, px - 0.4, hz - 61, 0.8, 5, '#d8c080')
      rect(c, px - 1.6, hz - 59.5, 3.2, 0.7, '#d8c080')
      // Gherkin ve Shard
      const gx = 270
      for (let i = 0; i < 50; i += 0.5) {
        const k = i / 50
        const hw = 7 * Math.sin(Math.min(1, 0.25 + k * 0.85) * Math.PI) ** 0.7
        rect(c, gx - hw, hz - i, hw * 2, 0.5, (Math.floor(i * 0.5 + k * 8) % 3 === 0) ? '#8a96a8' : '#a4aec0')
        rect(c, gx - hw, hz - i, hw * 0.45, 0.5, '#c4ccd8')
      }
      const sx = 340
      for (let i = 0; i < 96; i += 0.5) {
        const k = i / 96
        const hw = 11 * (1 - k) + 0.4
        const split = k > 0.88 ? 0.8 : 0
        rect(c, sx - hw, hz - i, hw - split, 0.5, '#aab6c8')
        rect(c, sx + split, hz - i, hw - split, 0.5, '#94a0b6')
        rect(c, sx - hw, hz - i, hw * 0.5, 0.5, '#cad4e0')
        if (Math.round(i * 2) % 6 === 0) rect(c, sx - hw, hz - i, hw * 2, 0.5, 'rgba(120,130,150,0.3)')
      }
      // London Eye: ak çember, tel kollar, yumurta kabinler; A ayaklar Thames kıyısında
      const ex = 520
      const er = 40
      const ey = hz - er - 6
      for (let a = 0; a < Math.PI * 2; a += 0.015) {
        rect(c, ex + Math.cos(a) * er, ey + Math.sin(a) * er, 0.8, 0.8, '#d8dce4')
        rect(c, ex + Math.cos(a) * (er - 2.4), ey + Math.sin(a) * (er - 2.4), 0.5, 0.5, '#b8bccc')
      }
      for (let k = 0; k < 32; k++) {
        const a = (k / 32) * Math.PI * 2
        seg(c, ex, ey, ex + Math.cos(a) * er, ey + Math.sin(a) * er, 'rgba(190,196,210,0.5)', 0.3)
        disc(c, ex + Math.cos(a) * (er + 1.6), ey + Math.sin(a) * (er + 1.6), 1.2, '#eef0f4')
      }
      disc(c, ex, ey, 2.4, '#b8bccc')
      seg(c, ex, ey, ex - 16, hz, '#a8acbc', 1.2)
      seg(c, ex, ey, ex - 6, hz, '#a8acbc', 1)
      mist(c, hz - 70, hz + 4, '246,224,208', 0, 0.5)
      for (let i = 0; i < 7; i++) rect(c, (i * 97 + 20) % LAYER_W, B - 250 + ((i * 37) % 70), 34 + (i % 3) * 24, 2.4, 'rgba(255,236,216,0.35)')
    }),
    mid: layer((c) => {
      const r = rng(9931)
      const base = B - 58
      const river = base - 12
      const PORT: [string, string, string] = ['#e2dccc', '#f4eee0', '#a8a294']
      const BRICK: [string, string, string] = ['#a8604c', '#c47e64', '#6e3e30']
      // rıhtım boyu cepheler (arka sıra): Portland taşı ve kırmızı tuğla, sıra pencereler
      for (let x = -4; x < LAYER_W; ) {
        const w = 16 + Math.floor(r() * 14)
        const h = 22 + Math.floor(r() * 14)
        const col = r() < 0.5 ? PORT : BRICK
        rect(c, x, river - h, w, h, col[0])
        rect(c, x, river - h, w * 0.2, h, col[1])
        rect(c, x + w - 1, river - h, 1, h, col[2])
        for (let wy = river - h + 3; wy < river - 3; wy += 5) for (let wx = x + 2; wx < x + w - 3; wx += 4) rect(c, wx, wy, 1.8, 3, 'rgba(70,70,90,0.55)')
        rect(c, x - 0.5, river - h - 1, w + 1, 1.2, col === PORT ? '#f8f4ea' : '#e8dcc8')
        x += w
      }
      // Westminster Sarayı: uzun gotik cephe, Victoria Kulesi ve orta sivri
      const WP: [string, string, string] = ['#d8c49a', '#eedcb2', '#a8946e']
      gothic(c, 0, river, 240, 30, WP)
      const vx = 26
      gothic(c, vx - 12, river, 24, 66, WP, 4)
      for (const dx of [-12, 11]) {
        rect(c, vx + dx, river - 72, 1.6, 6, WP[0])
        rect(c, vx + dx + 0.3, river - 75, 1, 3, '#c8a040')
      }
      rect(c, vx - 12, river - 67, 24, 1.4, WP[1])
      for (let i = 0; i < 4; i++) rect(c, vx - 11 + i * 6.4, river - 70, 2.4, 3, WP[0])
      const cs = 120
      for (let i = 0; i < 26; i += 0.5) {
        const hw = 3.4 * (1 - i / 26) + 0.3
        rect(c, cs - hw, river - 30 - i, hw * 2, 0.5, WP[0])
        rect(c, cs - hw, river - 30 - i, hw * 0.5, 0.5, WP[1])
      }
      // Elizabeth Kulesi (Big Ben)
      const bx = 252
      const bw = 12
      const bTop = river - 74
      gothic(c, bx - bw / 2, river, bw, 60, WP, 3)
      rect(c, bx - bw / 2 - 1, bTop, bw + 2, 14, WP[0])
      rect(c, bx - bw / 2 - 1, bTop, 3, 14, WP[1])
      rect(c, bx + bw / 2 - 1, bTop, 2, 14, WP[2])
      disc(c, bx, bTop + 7, 4.6, '#c8a040')
      disc(c, bx, bTop + 7, 3.8, '#f4ecd4')
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2
        rect(c, bx + Math.cos(a) * 3, bTop + 7 + Math.sin(a) * 3, 0.5, 0.5, '#3a3440')
      }
      seg(c, bx, bTop + 7, bx + 1.2, bTop + 4.6, '#2a2430', 0.5)
      seg(c, bx, bTop + 7, bx + 2.4, bTop + 7.6, '#2a2430', 0.5)
      rect(c, bx - bw / 2, bTop - 8, bw, 8, WP[0])
      for (let i = 0; i < 3; i++) rect(c, bx - bw / 2 + 1.4 + i * 3.6, bTop - 7, 2, 5, 'rgba(70,64,80,0.7)')
      rect(c, bx - bw / 2 - 1, bTop - 9, bw + 2, 1.2, WP[1])
      for (let i = 0; i < 22; i += 0.5) {
        const hw = (bw / 2) * (1 - i / 22) + 0.2
        rect(c, bx - hw, bTop - 9 - i, hw * 2, 0.5, '#5a5a6a')
        rect(c, bx - hw, bTop - 9 - i, hw * 0.5, 0.5, '#8a8aa0')
        if (Math.round(i * 2) % 6 === 0) rect(c, bx - hw, bTop - 9 - i, hw * 2, 0.5, '#c8a040')
      }
      for (const dx of [-bw / 2 - 1, bw / 2]) {
        rect(c, bx + dx, bTop - 14, 1, 5, WP[0])
        rect(c, bx + dx, bTop - 16, 1, 2, '#c8a040')
      }
      rect(c, bx - 0.3, bTop - 36, 0.6, 5, '#c8a040')
      // Westminster Köprüsü: alçak yeşil kemerler
      rect(c, 258, river - 3, 82, 2, '#4e7a5e')
      rect(c, 258, river - 3, 82, 0.6, '#7aaa8a')
      for (let i = 0; i < 5; i++)
        for (let k = -7; k <= 7; k += 0.5) {
          const hh = 3.4 * Math.sqrt(Math.max(0, 1 - (k / 7) ** 2))
          rect(c, 266 + i * 16 + k, river - 1, 0.5, 1 + (3.4 - hh), '#4e7a5e')
        }
      // Tower Bridge: iki gotik kule (Portland taşı, kara sivri damlar), mavi geçitler, zincirler
      const TB: [string, string, string] = ['#d4ccbc', '#ece6d8', '#9a9284']
      const BLUE = '#4a7ab0'
      const t1 = 455
      const t2 = 545
      const walk = river - 48
      for (const [ax, tx] of [[392, t1], [608, t2]] as const) {
        const lo = river - 4
        const hi = walk + 4
        for (let x = Math.min(ax, tx); x < Math.max(ax, tx); x += 0.5) {
          const k = (x - ax) / (tx - ax)
          const y = lo + (hi - lo) * k - Math.sin(k * Math.PI) * 6
          rect(c, x, y, 0.6, 1.4, BLUE)
          if (Math.round(x * 2) % 8 === 0) rect(c, x, y + 1, 0.4, lo - y, 'rgba(74,122,176,0.6)')
        }
      }
      rect(c, t1 + 6, walk, t2 - t1 - 12, 3, BLUE)
      rect(c, t1 + 6, walk + 5, t2 - t1 - 12, 3, BLUE)
      for (let x = t1 + 6; x < t2 - 6; x += 2.5) {
        rect(c, x, walk, 0.5, 8, '#e8eef4')
        seg(c, x, walk + 3, x + 2.5, walk + 5, '#e8eef4', 0.4)
      }
      rect(c, t1 + 6, river - 6, t2 - t1 - 12, 2.2, BLUE)
      rect(c, t1 + 6, river - 6, t2 - t1 - 12, 0.6, '#7aa6d4')
      for (const tx of [t1, t2]) {
        rect(c, tx - 9, river - 4, 18, 4, TB[2])
        rect(c, tx - 7, walk - 6, 14, river - 4 - walk + 6, TB[0])
        rect(c, tx - 7, walk - 6, 4, river - 4 - walk + 6, TB[1])
        rect(c, tx + 5.6, walk - 6, 1.4, river - 4 - walk + 6, TB[2])
        for (let wy = walk; wy < river - 10; wy += 9) {
          rect(c, tx - 1.6, wy, 3.2, 5, '#5a5a6e')
          disc(c, tx, wy, 1.6, '#5a5a6e', true)
        }
        for (let i = 0; i < 12; i += 0.5) {
          const hw = 6 * (1 - i / 12) + 0.3
          rect(c, tx - hw, walk - 6 - i, hw * 2, 0.5, '#4a4a5a')
          rect(c, tx - hw, walk - 6 - i, hw * 0.5, 0.5, '#7a7a90')
        }
        for (const dx of [-7, 6]) {
          rect(c, tx + dx, walk - 10, 1.6, 4, TB[0])
          for (let i = 0; i < 5; i += 0.5) rect(c, tx + dx + 0.8 - (1.4 - i * 0.28), walk - 10 - i, 2.8 - i * 0.56, 0.5, '#4a4a5a')
        }
        rect(c, tx - 0.3, walk - 21, 0.6, 3, '#c8a040')
      }
      // çınarlar
      for (const [tx, tr] of [[350, 10], [370, 8], [624, 10]] as const) plane(c, tx, river, tr, tx, true)
      // Thames: gri-yeşil su, cephelerin titrek yansıması
      rect(c, 0, river, LAYER_W, base - river + 2, '#6e8e94')
      for (let y = river + 1; y < base; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - river) % 4 < 2 ? 'rgba(220,226,214,0.3)' : 'rgba(40,70,80,0.25)')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 11) % LAYER_W, river + 2 + (i % 5) * 2, 5 + (i % 3) * 4, 0.6, 'rgba(250,236,214,0.5)')
      rect(c, 0, river, LAYER_W, 1, '#dce6e2')
      // rıhtım duvarı
      rect(c, 0, base, LAYER_W, B - base, '#8e8a80')
      rect(c, 0, base, LAYER_W, 1.4, '#c4beb0')
      for (let x = 0; x < LAYER_W; x += 7) rect(c, x + ((x / 7) % 2) * 3, base + 2, 0.6, 4, 'rgba(70,66,60,0.45)')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // granit rıhtım duvarı ve yunuslu fenerler (Victoria Embankment)
      rect(c, 0, base - 9, LAYER_W, 9, '#9a968c')
      rect(c, 0, base - 9, LAYER_W, 1.4, '#cac4b6')
      for (let x = 0; x < LAYER_W; x += 12) rect(c, x, base - 7, 0.6, 7, 'rgba(60,56,52,0.4)')
      rect(c, 0, base - 4, LAYER_W, 0.6, 'rgba(60,56,52,0.35)')
      for (let lx = 40; lx < LAYER_W; lx += 150) {
        rect(c, lx - 3, base - 12, 6, 3, '#4a5a4e')
        // gövdeye sarılı yunuslar
        for (let i = 0; i < 8; i++) {
          const sx = Math.sin(i * 0.9) * 2
          rect(c, lx - 1.4 + sx, base - 13 - i, 2.8, 1, i % 2 ? '#3e4e44' : '#5a6e5e')
        }
        rect(c, lx - 0.8, base - 34, 1.6, 14, '#3e4e44')
        rect(c, lx - 0.8, base - 34, 0.5, 14, '#6a7e6e')
        disc(c, lx, base - 37, 3, '#fff0c4')
        disc(c, lx - 1, base - 38, 1.2, '#fffaf0')
        rect(c, lx - 2, base - 41, 4, 1.2, '#3e4e44')
        rect(c, lx - 0.4, base - 43, 0.8, 2, '#c8a040')
      }
      // kırmızı çift katlı otobüs (Routemaster)
      const ox = 260
      const ow = 46
      rect(c, ox, base - 30, ow, 26, '#c8202a')
      rect(c, ox, base - 30, ow, 1.6, '#e84a4a')
      rect(c, ox, base - 30, 3, 26, '#e04040')
      disc(c, ox + 3, base - 27, 3, '#c8202a', true)
      disc(c, ox + ow - 3, base - 27, 3, '#c8202a', true)
      rect(c, ox, base - 17, ow, 1.2, '#f2e8d4')
      for (const wy of [base - 27, base - 14]) for (let i = 0; i < 6; i++) rect(c, ox + 4 + i * 7, wy, 5, 5, '#4a5262')
      for (const wy of [base - 27, base - 14]) for (let i = 0; i < 6; i++) rect(c, ox + 4 + i * 7, wy, 1.2, 5, '#8a96a8')
      rect(c, ox + ow - 7, base - 14, 5, 10, '#3a3a44')
      rect(c, ox + 4, base - 22, 12, 2, '#f2c84a')
      rect(c, ox, base - 5, ow, 1.4, '#8a1418')
      for (const d of [8, ow - 9]) {
        disc(c, ox + d, base - 3, 3.4, '#2a2830')
        disc(c, ox + d, base - 3, 1.4, '#9a9aa4')
      }
      // kara taksi
      const tx = 344
      rect(c, tx, base - 10, 26, 6, '#262830')
      rect(c, tx + 5, base - 16, 15, 6, '#262830')
      rect(c, tx + 5, base - 16, 15, 1, '#4a4e5a')
      rect(c, tx + 7, base - 14.6, 5, 4, '#7a8a9e')
      rect(c, tx + 13.5, base - 14.6, 5, 4, '#7a8a9e')
      rect(c, tx, base - 10, 26, 1, '#4a4e5a')
      rect(c, tx + 11, base - 18, 3, 2, '#f2b42a')
      rect(c, tx + 24, base - 9, 2, 1.4, '#ffe4a0')
      for (const d of [5, 21]) {
        disc(c, tx + d, base - 3.5, 2.8, '#1a1a20')
        disc(c, tx + d, base - 3.5, 1, '#9a9aa4')
      }
      // demir parmaklık ve bank
      for (let x = 420; x < 520; x += 3) {
        rect(c, x, base - 22, 0.8, 13, '#2a2e34')
        rect(c, x - 0.2, base - 23.5, 1.2, 1.5, '#2a2e34')
      }
      rect(c, 420, base - 19, 100, 0.8, '#2a2e34')
      rect(c, 448, base - 15, 30, 2, '#7a5236')
      rect(c, 448, base - 19, 30, 1.6, '#8a6040')
      for (const d of [449, 476]) rect(c, d, base - 15, 1.4, 6, '#2a2e34')
      plane(c, 140, base - 6, 22, 9941)
      plane(c, 590, base - 6, 20, 9942)
    }),
  }
}

/** Ihlamur (Unter den Linden): ince koyu gövde, yukarı doğru oval, öbek öbek gri-yeşil taç; ışık sol üstte; `far` puslu */
function linden(c: Ctx, x: number, base: number, r: number, seed: number, far = false) {
  const rr = rng(seed)
  const L = far ? ['#8e9888', '#a6ae9a', '#c0c4ac'] : ['#36502e', '#4e6e3a', '#7e9a52']
  const th = r * 0.9
  rect(c, x - 1, base - th, 2.2, th, far ? '#8a8680' : '#4a3e34')
  rect(c, x - 1, base - th, 0.7, th, far ? '#a6a29a' : '#76665a')
  const cy = base - th - r * 0.7
  for (let i = 0; i < 7; i++) oval(c, x + (rr() - 0.5) * r * 1.1, cy + (rr() - 0.5) * r * 1.1, r * (0.42 + rr() * 0.16), r * (0.46 + rr() * 0.16), L[0], 0.2, seed + i)
  for (let i = 0; i < 4; i++) oval(c, x - r * 0.2 + (rr() - 0.5) * r * 0.7, cy - r * 0.3 + (rr() - 0.5) * r * 0.6, r * 0.3, r * 0.3, L[1], 0.18, seed + i * 3)
  for (let i = 0; i < 3; i++) oval(c, x - r * 0.35 + (rr() - 0.5) * r * 0.4, cy - r * 0.55 + rr() * r * 0.3, r * 0.16, r * 0.13, L[2])
}

/** Berlin: arkada pus içinde Fernsehturm'un küresi ve kırmızı-beyaz anteni, Rotes Rathaus, Marienkirche'nin sivrisi, Siegessäule'nin
 *  altın Viktorya'sı; ortada Spree kıyısında Reichstag'ın cam kubbesi, Berliner Dom'un yeşil bakır kubbeleri, Oberbaum Köprüsü'nün
 *  kızıl tuğla kuleleri ve üst katında sarı U-Bahn; önde Kuadriga'lı Brandenburg Kapısı, East Side Gallery'nin boyalı duvarı
 *  (duvarı delen Trabant), Litfaß direkleri, gaz fenerleri ve ıhlamurlar */
function berlinLayers(s: CityStyle, B: number): Layers {
  const SAND: [string, string, string] = ['#d8ccb4', '#eee4cc', '#a89c86']
  const COPPER = ['#6aa48e', '#94c8b0', '#46786a']
  // Berlin Altbau cephesi: sıva, kat silmeleri, sıra pencere, mansart dam
  const altbau = (c: Ctx, x: number, y0: number, w: number, h: number, r: () => number) => {
    const P = [['#e6d6b8', '#f6ead2', '#b8a68a'], ['#d8b48a', '#ecceaa', '#a88660'], ['#c8c4bc', '#e0dcd4', '#9a968e'], ['#e2c4a8', '#f2dcc4', '#b2947a'], ['#b8c0b0', '#d4dac8', '#8a927e']][Math.floor(r() * 5)]
    rect(c, x, y0 - h, w, h, P[0])
    rect(c, x, y0 - h, Math.max(1, w * 0.16), h, P[1])
    rect(c, x + w - 1, y0 - h, 1, h, P[2])
    for (let wy = y0 - h + 3; wy < y0 - 3; wy += 5) {
      rect(c, x, wy - 1, w, 0.5, 'rgba(255,250,240,0.4)')
      for (let wx = x + 2; wx < x + w - 2.5; wx += 4) rect(c, wx, wy, 1.8, 2.8, 'rgba(70,72,88,0.6)')
    }
    for (let i = 0; i < 3; i += 0.5) rect(c, x + i * 0.7, y0 - h - i - 0.5, w - i * 1.4, 0.5, i < 0.6 ? '#5a5e6a' : '#7a7e8a')
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      // uzak şehir: pus içinde dam sıraları, yer yer Plattenbau blokları
      for (let x = 0; x < LAYER_W; x += 6 + ((x * 3) % 5)) {
        const h = 5 + ((x * 13) % 11) + ((x * 7) % 29 === 0 ? 14 : 0)
        rect(c, x, hz - h, 7, h + 4, (x * 5) % 3 ? '#b8bccc' : '#acb0c2')
        rect(c, x, hz - h, 2, h + 4, '#c8ccd8')
        if (h > 14) for (let wy = hz - h + 2; wy < hz; wy += 2) rect(c, x + 1, wy, 5, 0.5, 'rgba(140,146,170,0.5)')
      }
      // Siegessäule: kızıl granit kaide, sütun, altın Viktorya
      const vx = 604
      rect(c, vx - 7, hz - 8, 14, 8, '#b8aab4')
      rect(c, vx - 7, hz - 8, 4, 8, '#ccc0c8')
      rect(c, vx - 2, hz - 40, 4, 32, '#c4bccc')
      rect(c, vx - 2, hz - 40, 1.4, 32, '#dcd6e0')
      for (const y of [hz - 30, hz - 22, hz - 14]) rect(c, vx - 2.6, y, 5.2, 1.4, '#d8b860')
      rect(c, vx - 3.4, hz - 42, 6.8, 2, '#c4bccc')
      rect(c, vx - 1, hz - 49, 2.2, 7, '#e2bc50')
      rect(c, vx - 1, hz - 49, 0.8, 7, '#fbe090')
      disc(c, vx, hz - 50, 1.2, '#e2bc50')
      rect(c, vx - 4.6, hz - 47, 3.6, 1.2, '#e2bc50')
      rect(c, vx + 1, hz - 47, 3.6, 1.2, '#e2bc50')
      // Marienkirche: tuğla gövde, yeşil sivri
      const mx = 340
      rect(c, mx - 5, hz - 26, 10, 26, '#b8a4a8')
      rect(c, mx - 5, hz - 26, 3, 26, '#ccbcbe')
      for (let i = 0; i < 18; i += 0.5) {
        const hw = 4 * (1 - i / 18) + 0.2
        rect(c, mx - hw, hz - 26 - i, hw * 2, 0.5, '#98b4aa')
        rect(c, mx - hw, hz - 26 - i, hw * 0.6, 0.5, '#b4ccc2')
      }
      // Rotes Rathaus: kızıl tuğla blok ve saat kulesi
      const rx = 490
      rect(c, rx - 30, hz - 18, 60, 18, '#c49a96')
      rect(c, rx - 30, hz - 18, 12, 18, '#d4aea8')
      for (let wy = hz - 15; wy < hz - 2; wy += 5) for (let wx = rx - 28; wx < rx + 28; wx += 4) rect(c, wx, wy, 1.6, 3, 'rgba(120,96,110,0.5)')
      rect(c, rx - 6, hz - 46, 12, 28, '#c49a96')
      rect(c, rx - 6, hz - 46, 3.4, 28, '#d4aea8')
      for (const wy of [hz - 40, hz - 32]) {
        rect(c, rx - 3, wy, 6, 5, 'rgba(120,96,110,0.55)')
        disc(c, rx, wy, 3, 'rgba(120,96,110,0.55)', true)
      }
      rect(c, rx - 7, hz - 47, 14, 1.4, '#dcbab4')
      for (let i = 0; i < 5; i++) rect(c, rx - 6.5 + i * 3, hz - 49, 1.6, 2, '#c49a96')
      rect(c, rx - 0.4, hz - 54, 0.8, 5, '#b4a4ac')
      // Fernsehturm: incelen beton gövde, aynalı çelik küre (ışık ile çapraz parıltı), ince boyun, kırmızı-beyaz anten
      const fx = 418
      const sy = hz - 66
      for (let y = hz; y > sy + 6; y -= 0.5) {
        const k = (hz - y) / (hz - sy)
        const hw = 4.2 - k * 2.2
        rect(c, fx - hw, y, hw * 2, 0.5, '#bcbcca')
        rect(c, fx - hw, y, hw * 0.7, 0.5, '#e2e2ea')
        rect(c, fx + hw - 0.6, y, 0.6, 0.5, '#a8a8b8')
      }
      rect(c, fx - 6, hz - 3, 12, 3, '#b8b4c4')
      disc(c, fx, sy, 8.6, '#a8b0c4')
      disc(c, fx - 1.4, sy - 1.6, 6.4, '#c4ccdc')
      disc(c, fx - 3, sy - 3.4, 2.6, '#eef2f8')
      // facet ızgarası ve teleCafé kuşağı
      for (let a = -7; a <= 7; a += 2.4) rect(c, fx + a, sy - Math.sqrt(Math.max(0, 74 - a * a)) + 0.5, 0.4, Math.sqrt(Math.max(0, 74 - a * a)) * 2 - 1, 'rgba(110,118,140,0.35)')
      rect(c, fx - 8.8, sy - 0.8, 17.6, 2.4, '#8a92a8')
      for (let wx = fx - 8; wx < fx + 8; wx += 1.6) rect(c, wx, sy - 0.4, 1, 1.4, '#e8d8a8')
      rect(c, fx - 1.4, sy - 16, 2.8, 8, '#d4d4dc')
      rect(c, fx - 1.4, sy - 16, 1, 8, '#ececf2')
      for (let i = 0; i < 26; i++) rect(c, fx - 0.6, sy - 16 - i - 1, 1.2, 1, Math.floor(i / 3) % 2 ? '#f2f0f0' : '#d4625a')
      rect(c, fx - 0.3, sy - 46, 0.6, 3, '#f2f0f0')
      mist(c, hz - 60, hz + 4, '248,226,206', 0, 0.48)
      for (let i = 0; i < 7; i++) rect(c, (i * 97 + 20) % LAYER_W, B - 250 + ((i * 37) % 70), 34 + (i % 3) * 24, 2.4, 'rgba(255,236,216,0.32)')
    }),
    mid: layer((c) => {
      const r = rng(4417)
      const base = B - 58
      const river = base - 12
      // Spree kıyısı boyunca Altbau cepheler (arka sıra)
      for (let x = -4; x < LAYER_W; ) {
        const w = 16 + Math.floor(r() * 12)
        altbau(c, x, river, w, 20 + Math.floor(r() * 12), r)
        x += w
      }
      // Reichstag: uzun kumtaşı blok, dört köşe kulesi, altı sütunlu revak ve alınlık, üstte cam kubbe; kulelerde bayrak
      const rx0 = 20
      const rw = 150
      const top = river - 34
      rect(c, rx0, top, rw, 34, SAND[0])
      rect(c, rx0, top, 18, 34, SAND[1])
      rect(c, rx0 + rw - 2, top, 2, 34, SAND[2])
      for (let wy = top + 5; wy < river - 4; wy += 7)
        for (let wx = rx0 + 22; wx < rx0 + rw - 22; wx += 5) if (wx < rx0 + rw / 2 - 20 || wx > rx0 + rw / 2 + 18) rect(c, wx, wy, 2, 4, 'rgba(80,80,96,0.55)')
      rect(c, rx0 - 1, top - 1.4, rw + 2, 1.6, '#f4ecd8')
      for (const tx of [rx0, rx0 + rw - 20]) {
        rect(c, tx, top - 10, 20, river - top + 10, SAND[0])
        rect(c, tx, top - 10, 5, river - top + 10, SAND[1])
        rect(c, tx + 18, top - 10, 2, river - top + 10, SAND[2])
        rect(c, tx - 0.5, top - 11, 21, 1.4, '#f4ecd8')
        for (let wy = top - 6; wy < river - 4; wy += 7) rect(c, tx + 8, wy, 4, 4, 'rgba(80,80,96,0.55)')
        // bayrak: siyah-kırmızı-altın
        rect(c, tx + 10, top - 24, 0.6, 13, '#6a6a72')
        rect(c, tx + 10.6, top - 24, 7, 1.6, '#2a2a2e')
        rect(c, tx + 10.6, top - 22.4, 7, 1.6, '#d8302a')
        rect(c, tx + 10.6, top - 20.8, 7, 1.6, '#f2c232')
      }
      const px = rx0 + rw / 2
      rect(c, px - 18, top + 4, 36, river - top - 4, SAND[1])
      for (let i = 0; i < 6; i++) {
        rect(c, px - 16 + i * 6.2, top + 8, 2.4, river - top - 9, '#fbf4e2')
        rect(c, px - 14.6 + i * 6.2, top + 8, 1, river - top - 9, 'rgba(150,140,120,0.5)')
      }
      rect(c, px - 19, top + 4, 38, 3.4, '#f4ecd8')
      rect(c, px - 12, top + 4.8, 24, 1.6, 'rgba(150,130,100,0.6)')
      for (let i = 0; i < 7; i += 0.5) rect(c, px - 19 + i * 2.6, top + 4 - i - 0.5, 38 - i * 5.2, 0.5, i < 0.6 ? '#bcae94' : SAND[0])
      // cam kubbe: ince çelik kaburgalar, gökyüzünü yansıtan açık mavi, tepede açık göz
      const dy0 = top - 2
      for (let dy = 0; dy < 20; dy += 0.5) {
        const k = dy / 20
        const hw = 17 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - k * 0.25)
        rect(c, px - hw, dy0 - dy, hw * 2, 0.5, 'rgba(170,200,224,0.85)')
        rect(c, px - hw, dy0 - dy, hw * 0.5, 0.5, 'rgba(240,248,252,0.8)')
        if (Math.round(dy * 2) % 6 === 0) rect(c, px - hw, dy0 - dy, hw * 2, 0.5, 'rgba(90,100,120,0.6)')
      }
      for (let a = -14; a <= 14; a += 4) seg(c, px + a, dy0, px + a * 0.25, dy0 - 19, 'rgba(90,100,120,0.55)', 0.4)
      rect(c, px - 3, dy0 - 20, 6, 1, '#7a8498')
      // Berliner Dom: kumtaşı gövde, büyük yeşil bakır kubbe ve fener, dört köşe kulesi, kemerli giriş
      const dx = 340
      const dtop = river - 30
      rect(c, dx - 40, dtop, 80, 30, '#c8bca6')
      rect(c, dx - 40, dtop, 12, 30, '#ddd2bc')
      rect(c, dx + 38, dtop, 2, 30, '#968a76')
      for (let i = -2; i <= 2; i++) {
        rect(c, dx + i * 12 - 3, dtop + 10, 6, 16, 'rgba(70,64,80,0.55)')
        disc(c, dx + i * 12, dtop + 10, 3, 'rgba(70,64,80,0.55)', true)
      }
      rect(c, dx - 41, dtop - 1.4, 82, 1.6, '#e8dcc6')
      rect(c, dx - 16, dtop - 10, 32, 10, '#c8bca6')
      for (let i = 0; i < 8; i++) rect(c, dx - 15 + i * 4, dtop - 9, 1.4, 8, '#e8dcc6')
      for (let ddy = 0; ddy < 24; ddy += 0.5) {
        const k = ddy / 24
        const hw = 17 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - k * 0.15)
        rect(c, dx - hw, dtop - 10 - ddy, hw * 2, 0.5, COPPER[0])
        rect(c, dx - hw, dtop - 10 - ddy, hw * 0.55, 0.5, COPPER[1])
        rect(c, dx + hw * 0.7, dtop - 10 - ddy, hw * 0.3, 0.5, COPPER[2])
      }
      for (let a = -12; a <= 12; a += 6) seg(c, dx + a, dtop - 11, dx + a * 0.3, dtop - 32, 'rgba(240,220,140,0.55)', 0.5)
      rect(c, dx - 2.4, dtop - 40, 4.8, 7, COPPER[0])
      rect(c, dx - 2.4, dtop - 40, 1.4, 7, COPPER[1])
      disc(c, dx, dtop - 41, 2.4, COPPER[0], true)
      rect(c, dx - 0.4, dtop - 48, 0.8, 6, '#e8c050')
      rect(c, dx - 1.6, dtop - 46.5, 3.2, 0.7, '#e8c050')
      for (const tx of [dx - 36, dx + 36]) {
        rect(c, tx - 5, dtop - 16, 10, 16, '#c8bca6')
        rect(c, tx - 5, dtop - 16, 3, 16, '#ddd2bc')
        rect(c, tx - 1.4, dtop - 12, 2.8, 6, 'rgba(70,64,80,0.55)')
        for (let ddy = 0; ddy < 8; ddy += 0.5) {
          const hw = 5 * Math.sqrt(Math.max(0, 1 - (ddy / 8) ** 2))
          rect(c, tx - hw, dtop - 16 - ddy, hw * 2, 0.5, COPPER[0])
          rect(c, tx - hw, dtop - 16 - ddy, hw * 0.55, 0.5, COPPER[1])
        }
        rect(c, tx - 0.4, dtop - 28, 0.8, 4, '#e8c050')
      }
      // Oberbaum Köprüsü: kızıl tuğla kemerler, ortada iki gotik kule (mazgallı taç, sivri kulecikler), üst katta sarı U-Bahn
      const BR = ['#b4523a', '#d0705a', '#7e3426']
      const b0 = 440
      const b1 = 620
      const deck = river - 12
      rect(c, b0, deck, b1 - b0, river - deck, BR[0])
      rect(c, b0, deck, b1 - b0, 1.4, BR[1])
      for (let x = b0 + 4; x < b1 - 6; x += 14) {
        rect(c, x + 2, deck + 4, 10, river - deck - 4, 'rgba(60,40,40,0.7)')
        disc(c, x + 7, deck + 5, 5, 'rgba(60,40,40,0.7)', true)
        rect(c, x + 1, deck + 3, 1, river - deck - 3, BR[1])
      }
      // arkad (U-Bahn viyadüğü): sıra sıra küçük kemerler, üstünde ray
      const ub = deck - 9
      rect(c, b0, ub, b1 - b0, 9, BR[0])
      for (let x = b0 + 2; x < b1 - 3; x += 5) {
        rect(c, x + 1, ub + 3, 3, 6, 'rgba(70,44,40,0.65)')
        disc(c, x + 2.5, ub + 3, 1.5, 'rgba(70,44,40,0.65)', true)
      }
      rect(c, b0, ub - 1.2, b1 - b0, 1.4, BR[2])
      // sarı U-Bahn treni
      const tx0 = 452
      for (let k = 0; k < 3; k++) {
        const x = tx0 + k * 22
        rect(c, x, ub - 8, 20, 7, '#f2c232')
        rect(c, x, ub - 8, 20, 1.2, '#fbe080')
        rect(c, x + 19, ub - 8, 1, 7, '#c89a1a')
        for (let i = 0; i < 4; i++) rect(c, x + 2 + i * 4.4, ub - 6, 3, 2.4, '#4a5262')
        rect(c, x, ub - 2.6, 20, 0.8, '#8a6a1a')
      }
      const tw = [516, 542]
      for (const t of tw) {
        rect(c, t - 6, ub - 40, 12, 40, BR[0])
        rect(c, t - 6, ub - 40, 3, 40, BR[1])
        rect(c, t + 5, ub - 40, 1, 40, BR[2])
        for (const wy of [ub - 34, ub - 22]) {
          rect(c, t - 1.6, wy, 3.2, 6, 'rgba(60,40,40,0.75)')
          disc(c, t, wy, 1.6, 'rgba(60,40,40,0.75)', true)
        }
        for (let y = ub - 30; y < ub; y += 10) rect(c, t - 6, y, 12, 0.8, '#e8dcc6')
        rect(c, t - 7, ub - 42, 14, 2, BR[2])
        for (let i = 0; i < 4; i++) rect(c, t - 6.5 + i * 3.6, ub - 45, 2, 3, BR[0])
        for (const d of [-6, 5]) {
          rect(c, t + d, ub - 48, 1.4, 6, BR[0])
          for (let i = 0; i < 4; i += 0.5) rect(c, t + d + 0.7 - (1 - i / 4), ub - 48 - i, 2 * (1 - i / 4), 0.5, '#5a6a72')
        }
        for (let i = 0; i < 8; i += 0.5) {
          const hw = 3 * (1 - i / 8) + 0.2
          rect(c, t - hw, ub - 45 - i, hw * 2, 0.5, '#5a6a72')
          rect(c, t - hw, ub - 45 - i, hw * 0.5, 0.5, '#7e9098')
        }
      }
      // kıyıda ıhlamurlar
      for (const [tx, tr] of [[196, 9], [214, 8], [410, 10], [428, 8]] as const) linden(c, tx, river, tr, tx, true)
      // Spree: yeşil-gri su, kıyı ve köprü yansıması
      rect(c, 0, river, LAYER_W, base - river + 2, '#6e8e98')
      for (let y = river + 1; y < base; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - river) % 4 < 2 ? 'rgba(220,230,228,0.3)' : 'rgba(40,70,84,0.25)')
      for (let x = b0; x < b1; x += 14) rect(c, x + 3, river + 2, 8, 5, 'rgba(150,70,50,0.25)')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 11) % LAYER_W, river + 2 + (i % 5) * 2, 5 + (i % 3) * 4, 0.6, 'rgba(250,238,216,0.5)')
      rect(c, 0, river, LAYER_W, 1, '#dce8ea')
      // gezi teknesi
      rect(c, 230, river + 1, 40, 4, '#f4f0e8')
      rect(c, 230, river + 4, 40, 1.2, '#3a5a7a')
      rect(c, 236, river - 3, 26, 4, 'rgba(120,150,170,0.8)')
      rect(c, 236, river - 3.6, 26, 0.8, '#f4f0e8')
      // rıhtım duvarı
      rect(c, 0, base, LAYER_W, B - base, '#8e8a84')
      rect(c, 0, base, LAYER_W, 1.4, '#c4c0b6')
      for (let x = 0; x < LAYER_W; x += 7) rect(c, x + ((x / 7) % 2) * 3, base + 2, 0.6, 4, 'rgba(70,66,60,0.45)')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // granit kaldırım şeridi
      rect(c, 0, base - 3, LAYER_W, 3, '#8a867e')
      rect(c, 0, base - 3, LAYER_W, 0.8, '#b4b0a6')
      for (let x = 0; x < LAYER_W; x += 9) rect(c, x, base - 2.2, 0.5, 2.2, 'rgba(60,58,54,0.4)')
      // Brandenburg Kapısı: kumtaşı, altı Dor sütunu, arşitrav, kabartmalı atik, basamaklı tepe; üstte yeşil bakır Kuadriga
      const gx = 240
      const gw = 84
      const gb = base - 3
      const colTop = gb - 32
      const G: [string, string, string] = ['#d6c296', '#eedcb0', '#9e8a62']
      // yan kanatlar (Torhaus)
      for (const sx of [gx - gw / 2 - 16, gx + gw / 2 + 2]) {
        rect(c, sx, gb - 22, 14, 22, G[0])
        rect(c, sx, gb - 22, 4, 22, G[1])
        for (let i = 0; i < 3; i++) rect(c, sx + 2 + i * 4, gb - 18, 1.6, 18, '#f8eed8')
        rect(c, sx - 0.5, gb - 24, 15, 2, G[2])
        for (let i = 0; i < 4; i += 0.5) rect(c, sx + i * 1.6, gb - 24 - i - 0.5, 14 - i * 3.2, 0.5, G[0])
      }
      rect(c, gx - gw / 2 - 2, gb - 2, gw + 4, 2, G[2])
      for (let i = 0; i < 6; i++) {
        const cx = gx - gw / 2 + 4 + i * ((gw - 10) / 5)
        rect(c, cx - 2.6, colTop, 5.2, 30, G[0])
        rect(c, cx - 2.6, colTop, 1.6, 30, G[1])
        rect(c, cx + 1.6, colTop, 1, 30, G[2])
        for (let k = -1.4; k <= 1.4; k += 1.4) rect(c, cx + k, colTop + 2, 0.3, 26, 'rgba(150,130,100,0.35)')
        rect(c, cx - 3.4, colTop, 6.8, 1.6, G[1])
      }
      // geçitlerin gölgesi
      for (let i = 0; i < 5; i++) {
        const a = gx - gw / 2 + 6.6 + i * ((gw - 10) / 5)
        const pw = (gw - 10) / 5 - 5.2
        rect(c, a, colTop + 1.6, pw, 28.4, '#8a7e70')
        rect(c, a, colTop + 1.6, pw, 3, '#6e6458')
        rect(c, a + pw * 0.25, colTop + 8, pw * 0.5, 22, 'rgba(232,226,210,0.55)')
        rect(c, a, colTop + 26, pw, 4, 'rgba(70,64,58,0.35)')
      }
      rect(c, gx - gw / 2 - 1, colTop - 6, gw + 2, 6, G[0])
      rect(c, gx - gw / 2 - 1, colTop - 6, gw + 2, 1.2, G[1])
      for (let x = gx - gw / 2 + 1; x < gx + gw / 2 - 1; x += 4) rect(c, x, colTop - 4, 1.6, 2.6, '#c8b896')
      rect(c, gx - gw / 2 - 2, colTop - 7.4, gw + 4, 1.4, '#f8eed8')
      // atik ve kabartma
      rect(c, gx - gw / 2 + 4, colTop - 15, gw - 8, 8, G[0])
      rect(c, gx - gw / 2 + 4, colTop - 15, 8, 8, G[1])
      rect(c, gx - 20, colTop - 13, 40, 4, '#cbbc98')
      for (let x = gx - 19; x < gx + 19; x += 3) rect(c, x, colTop - 12.4 + (x % 2), 1.4, 2.4, '#b0a07e')
      for (let i = 0; i < 4; i += 0.5) rect(c, gx - 26 + i * 3, colTop - 15 - i - 0.5, 52 - i * 6, 0.5, i < 0.6 ? '#f8eed8' : G[0])
      // Kuadriga (önden): yan yana şaha kalkmış dört at, ardında araba, ortada kanatlı Viktorya; asasında defne çelengi, Demir Haç
      // ve kartal. Koyu bakır pası gökten ayrılsın diye bir ton koyu
      const qy = colTop - 19
      const QD = '#3e7464'
      const QL = '#78b09a'
      rect(c, gx - 6, qy - 5, 12, 5, '#2e5a4e')
      for (const [d, turn] of [[-11, -1], [-4, -0.4], [4, 0.4], [11, 1]] as const) {
        const hx = gx + d
        oval(c, hx, qy - 3, 2.6, 3.4, QD)
        rect(c, hx - 1.8, qy - 0.4, 1, 2.6, QD)
        rect(c, hx + 0.8, qy - 1.6, 1, 2, QD)
        seg(c, hx, qy - 5, hx + turn * 1.6, qy - 9, QD, 2)
        oval(c, hx + turn * 2, qy - 10, 1.6, 1.2, QD)
        rect(c, hx + turn * 1.2 - 0.6, qy - 11.6, 0.8, 1.4, QD)
        rect(c, hx - 1.6, qy - 5, 1, 3.6, QL)
        rect(c, hx + turn * 1.6 - 0.8, qy - 9, 0.7, 2.6, QL)
      }
      // Viktorya: gövde, açık kanatlar, asa
      rect(c, gx - 1.4, qy - 15, 2.8, 9, QD)
      rect(c, gx - 1.4, qy - 15, 0.9, 9, QL)
      disc(c, gx, qy - 16.6, 1.5, QD)
      for (const d of [-1, 1]) {
        seg(c, gx + d * 1.2, qy - 13, gx + d * 6, qy - 18, QD, 1.4)
        seg(c, gx + d * 1.2, qy - 11.6, gx + d * 5.4, qy - 15, QD, 1)
      }
      seg(c, gx - 5.4, qy - 17.6, gx - 2, qy - 14, QL, 0.6)
      rect(c, gx + 3, qy - 27, 0.8, 16, QD)
      disc(c, gx + 3.4, qy - 27.4, 2.2, QD)
      disc(c, gx + 3.4, qy - 27.4, 1.1, '#9ac8b4')
      rect(c, gx + 2.4, qy - 31.6, 2, 0.8, '#d8c060')
      rect(c, gx + 3, qy - 32.6, 0.8, 2.8, '#d8c060')
      // East Side Gallery: borulu tepeli beton duvar, parçadan parçaya akan resimler (Thierry Noir'ın renkli başları, gökkuşağı
      // dalgası, kalpli gök, Kardeş Öpücüğü'nün iki yüzü); ortada duvarı delen ak Trabant ("Test the Best")
      const ex0 = 386
      const ex1 = 626
      const wb = base - 3
      const wt = wb - 17
      rect(c, ex0, wt, ex1 - ex0, 17, '#dcd8ce')
      const BW = 28.8
      for (let bx = ex0, k = 0; bx < ex1 - 1; bx += BW, k++) {
        const w = Math.min(BW, ex1 - bx)
        const th = k % 5
        if (th === 0) {
          rect(c, bx, wt + 1, w, 15, '#f2c232')
          const HC = ['#e85a4a', '#4a8ad8', '#5ab87a', '#e888b8']
          for (let i = 0; i < 4; i++) {
            const hx = bx + 4 + i * 6.8
            if (hx > bx + w - 3) break
            oval(c, hx, wt + 8, 2.8, 4, HC[i])
            rect(c, hx + 1.6, wt + 9.6, 2, 1.2, '#c8202a')
            disc(c, hx + 0.6, wt + 6.4, 0.8, '#ffffff')
            rect(c, hx + 0.8, wt + 6.4, 0.6, 0.6, '#2a2430')
            rect(c, hx - 1.4, wt + 12, 3, 3.4, HC[(i + 2) % 4])
          }
        } else if (th === 1) {
          const RB = ['#e85a4a', '#f29a3a', '#f2c232', '#5ab87a', '#4a8ad8', '#8a6ad8']
          for (let x = bx; x < bx + w; x += 0.5)
            for (let j = 0; j < 6; j++) rect(c, x, wt + 1.5 + j * 2.4 + Math.sin((x - ex0) / 4.4) * 1.4, 0.5, 2.4, RB[j])
        } else if (th === 2) {
          rect(c, bx, wt + 1, w, 15, '#6aa8d8')
          rect(c, bx, wt + 10, w, 6, '#4a8ad8')
          disc(c, bx + 7, wt + 5, 3, '#fbe080')
          const hx = bx + 18
          disc(c, hx - 2, wt + 6.4, 2.6, '#e8303a')
          disc(c, hx + 2, wt + 6.4, 2.6, '#e8303a')
          for (let i = 0; i < 5; i++) rect(c, hx - 4.4 + i * 0.9, wt + 7 + i, 8.8 - i * 1.8, 1, '#e8303a')
          rect(c, hx - 2.6, wt + 5, 1.2, 1, '#ff8a8a')
        } else if (th === 3) {
          // Kardeş Öpücüğü: kurşuni zeminde birbirine eğilmiş iki yüz
          rect(c, bx, wt + 1, w, 15, '#e2dccc')
          oval(c, bx + 10, wt + 8, 5, 6, '#c8a088')
          oval(c, bx + 18.6, wt + 8, 5, 6, '#b89078')
          rect(c, bx + 6, wt + 3, 8, 2.4, '#6a6a72')
          rect(c, bx + 15, wt + 3, 8, 2.4, '#4a4a52')
          rect(c, bx + 9, wt + 7, 1.6, 0.8, '#3a3034')
          rect(c, bx + 19, wt + 7, 1.6, 0.8, '#3a3034')
          rect(c, bx + 13.6, wt + 10, 1.8, 1, '#a8404a')
          rect(c, bx + 2, wt + 14, w - 4, 1, '#c8202a')
        } else {
          rect(c, bx, wt + 1, w, 15, '#3a7a5a')
          for (let i = 0; i < 9; i++) {
            const fx = bx + 2 + ((i * 11) % 25)
            const fy = wt + 3 + ((i * 7) % 10)
            disc(c, fx, fy, 1.6, ['#f2c232', '#e888b8', '#f4f0e6'][i % 3])
            disc(c, fx, fy, 0.6, '#e85a4a')
          }
        }
      }
      for (let x = ex0 + 7.2; x < ex1; x += 7.2) rect(c, x, wt, 0.5, 17, 'rgba(80,76,70,0.35)')
      rect(c, ex0, wt, 1.4, 17, 'rgba(255,252,244,0.45)')
      rect(c, ex1 - 1, wt, 1, 17, 'rgba(80,76,70,0.45)')
      // tepe borusu: ışıklı üst, altında gölge
      rect(c, ex0 - 1, wt - 2.6, ex1 - ex0 + 2, 3, '#e8e4da')
      rect(c, ex0 - 1, wt - 2.6, ex1 - ex0 + 2, 0.9, '#f8f6f0')
      rect(c, ex0 - 1, wt + 0.4, ex1 - ex0 + 2, 0.8, 'rgba(90,86,80,0.45)')
      // Trabant: duvardan burnu çıkmış ak araba, kırık beton
      const tx = 534
      rect(c, tx - 3, wb - 13, 20, 9, 'rgba(70,64,60,0.5)')
      rect(c, tx - 1, wb - 10, 17, 6, '#f2eee4')
      rect(c, tx - 1, wb - 10, 17, 1.2, '#fffaf2')
      rect(c, tx + 15, wb - 9, 1, 5, '#c8c0b4')
      for (let i = 0; i < 4; i += 0.5) rect(c, tx + 2 + i * 0.6, wb - 10 - i - 0.5, 10 - i * 1.2, 0.5, '#f2eee4')
      rect(c, tx + 3, wb - 13, 3.4, 2.6, '#7a8aa0')
      rect(c, tx + 7, wb - 13, 3.4, 2.6, '#7a8aa0')
      rect(c, tx + 3, wb - 13, 1, 2.6, '#b8c8d8')
      rect(c, tx + 14, wb - 8.6, 2, 1.4, '#ffe4a0')
      rect(c, tx - 1, wb - 6, 17, 0.8, '#a8a49a')
      disc(c, tx + 3, wb - 4, 2.4, '#2a2830')
      disc(c, tx + 12, wb - 4, 2.4, '#2a2830')
      disc(c, tx + 3, wb - 4, 0.8, '#9a9aa4')
      disc(c, tx + 12, wb - 4, 0.8, '#9a9aa4')
      for (const [dx, dy, w] of [[-5, -14, 2], [-6, -9, 1.6], [-4, -5, 1.4], [18, -12, 1.6], [19, -7, 1.2]] as const) rect(c, tx + dx, wb + dy, w, w, '#c8c4bc')
      // Litfaß direği: yeşil kubbeli silindir, renkli afişler
      for (const lx of [146, 352]) {
        rect(c, lx - 5, base - 26, 10, 23, '#e8e0cc')
        const PO = ['#e85a4a', '#4a8ad8', '#f2c232', '#5ab87a']
        for (let i = 0; i < 4; i++) rect(c, lx - 5, base - 25 + i * 5.4, 10, 4.6, PO[(i + lx) % 4])
        for (let i = 0; i < 4; i++) rect(c, lx - 3, base - 24 + i * 5.4, 4, 1, 'rgba(255,255,255,0.7)')
        rect(c, lx - 5, base - 26, 2.4, 23, 'rgba(255,250,240,0.3)')
        rect(c, lx + 3.6, base - 26, 1.4, 23, 'rgba(40,40,50,0.3)')
        rect(c, lx - 6, base - 27.4, 12, 1.6, '#3e6a4e')
        disc(c, lx, base - 27.4, 5, '#3e6a4e', true)
        disc(c, lx - 1.6, base - 29.4, 1.8, '#6a9a7a')
        rect(c, lx - 0.5, base - 35, 1, 3, '#3e6a4e')
        rect(c, lx - 6, base - 3.6, 12, 1.4, '#3e6a4e')
      }
      // Berlin gaz feneri: ince yeşil-gri direk, dört camlı fener
      for (const lx of [30, 162, 336, 372]) {
        rect(c, lx - 1, base - 34, 2, 31, '#3e4a48')
        rect(c, lx - 1, base - 34, 0.6, 31, '#6a7a76')
        rect(c, lx - 2, base - 6, 4, 3, '#3e4a48')
        rect(c, lx - 3.4, base - 41, 6.8, 7, '#3e4a48')
        rect(c, lx - 2.6, base - 40, 5.2, 5, '#fff0c4')
        rect(c, lx - 2.6, base - 40, 1.6, 5, '#fffaf0')
        rect(c, lx - 4.4, base - 42, 8.8, 1.2, '#3e4a48')
        rect(c, lx - 2, base - 43.4, 4, 1.4, '#3e4a48')
        rect(c, lx - 0.4, base - 45, 0.8, 1.6, '#3e4a48')
      }
      linden(c, 22, base - 3, 18, 7711)
      linden(c, 70, base - 3, 15, 7712)
      linden(c, 110, base - 3, 19, 7713)
      linden(c, 318, base - 3, 17, 7714)
    }),
  }
}

/** Venedik gondolu: uzun, kara, iki ucu kalkık; pruvada gümüş ferro (altı diş), ortada kırmızı kadife koltuk; `oar` kürekçi */
function gondola(c: Ctx, x: number, y: number, len: number, oar: boolean) {
  const K = '#1e1c24'
  for (let i = 0; i <= len; i += 0.5) {
    const k = i / len
    const lift = Math.pow(Math.abs(k - 0.5) * 2, 3) * 4.2
    rect(c, x + i, y - 1.6 - lift, 0.5, 2.2 + lift * 0.4, K)
  }
  rect(c, x + len * 0.18, y - 1.8, len * 0.64, 0.6, '#4a4656')
  rect(c, x + len * 0.18, y + 0.4, len * 0.64, 0.5, 'rgba(255,240,220,0.25)')
  // ferro: pruvada gümüş tarak
  const fx = x + len
  rect(c, fx - 0.6, y - 8, 1, 4, '#d8dce4')
  rect(c, fx - 1.4, y - 8.4, 2.6, 0.8, '#d8dce4')
  for (let k = 0; k < 3; k++) rect(c, fx - 2.8, y - 7 + k * 1.1, 2, 0.5, '#d8dce4')
  rect(c, x + len * 0.42, y - 3.4, 4, 1.8, '#b02a34')
  rect(c, x + len * 0.42, y - 3.4, 4, 0.6, '#d8505a')
  if (oar) {
    // kürekçi: çizgili tişört, hasır şapka, uzun kürek
    const gx = x + len * 0.12
    rect(c, gx - 1, y - 9, 2.2, 6, '#f4f0e8')
    for (let k = 0; k < 3; k++) rect(c, gx - 1, y - 8.4 + k * 2, 2.2, 0.8, '#2a3a6a')
    rect(c, gx - 0.8, y - 3.4, 0.8, 2, '#2a2a30')
    rect(c, gx + 0.4, y - 3.4, 0.8, 2, '#2a2a30')
    disc(c, gx, y - 10.4, 1.2, '#d8a888')
    rect(c, gx - 2, y - 11.6, 4, 0.7, '#e8c878')
    rect(c, gx - 1, y - 12.4, 2, 1, '#e8c878')
    rect(c, gx - 1, y - 11.8, 2, 0.4, '#2a3a6a')
    seg(c, gx + 1, y - 7, gx - 5, y + 2, '#6a4a30', 0.6)
  }
}

/** Palina: kanalda bağlama kazığı, sarmal boyalı (mavi-beyaz, kırmızı-beyaz), tepesinde altın topuz */
function palina(c: Ctx, x: number, base: number, h: number, col: string) {
  for (let y = 0; y < h; y += 0.5) rect(c, x - 0.9, base - y, 1.8, 0.5, Math.floor((y + (x % 3)) / 2.2) % 2 ? col : '#f4f0e6')
  rect(c, x - 0.9, base - h, 0.6, h, 'rgba(255,255,255,0.3)')
  disc(c, x, base - h - 0.6, 1.1, '#d8b04a')
}

/** Venedik: arkada lagünün ardında Redentore, San Giorgio Maggiore'nin Palladio cephesi ve çan kulesi, Salute'nin iri ak kubbesi;
 *  ortada San Marco havzasında Dükler Sarayı'nın pembe-ak baklava cephesi ve iki kat kemeri, aslanlı sütun, Campanile, Bazilika'nın
 *  beş kubbesi; önde Büyük Kanal'da pastel palazzolar (sivri gotik pencereler, huni bacalar), Rialto Köprüsü, çizgili paline'ler,
 *  gondollar */
function venedikLayers(s: CityStyle, B: number): Layers {
  const IST: [string, string, string] = ['#efe6d6', '#fcf6ea', '#b8ac98']
  // gotik pencere: sivri kemerli, ak çerçeveli (Istria taşı), içi koyu
  const ogee = (c: Ctx, x: number, y: number, w: number, h: number, dark = 'rgba(70,56,70,0.75)') => {
    rect(c, x - 0.5, y - 0.5, w + 1, h + 1, '#f6eee0')
    rect(c, x, y, w, h, dark)
    for (let i = 0; i < w / 2; i += 0.5) rect(c, x + i, y - i * 0.9 - 0.5, w - i * 2, 0.5, i < 0.6 ? '#f6eee0' : dark)
    rect(c, x + w / 2 - 0.25, y - w * 0.45 - 1.2, 0.5, 0.8, '#f6eee0')
  }
  const PAL = [['#e8a89a', '#f6c4b6', '#b47a6e'], ['#e8c27a', '#f6d89a', '#b89250'], ['#f2b48a', '#fccaa4', '#c0845e'], ['#e4d8c4', '#f4ecdc', '#b0a48e'], ['#d88878', '#eaa898', '#a45e52'], ['#c8b4c8', '#dccce0', '#9a86a0']]
  // palazzo: pastel sıva, kat kat gotik pencereler (ortada çoklu pencere ve balkon), kiremit saçak, huni bacalar
  const palazzo = (c: Ctx, x: number, y0: number, w: number, h: number, r: () => number) => {
    const [body, lit, dark] = PAL[Math.floor(r() * PAL.length)]
    rect(c, x, y0 - h, w, h, body)
    rect(c, x, y0 - h, Math.max(1, w * 0.14), h, lit)
    rect(c, x + w - 1.2, y0 - h, 1.2, h, dark)
    // su kapısı ve ıslak taban
    rect(c, x, y0 - 4, w, 4, IST[2])
    rect(c, x, y0 - 4, w, 0.8, IST[0])
    rect(c, x + w / 2 - 2.5, y0 - 9, 5, 9, 'rgba(50,40,50,0.8)')
    disc(c, x + w / 2, y0 - 9, 2.5, 'rgba(50,40,50,0.8)', true)
    rect(c, x, y0 - 2, w, 2, 'rgba(60,80,70,0.45)')
    const floors = Math.max(2, Math.floor((h - 14) / 10))
    for (let f = 0; f < floors; f++) {
      const wy = y0 - 18 - f * 10
      rect(c, x, wy + 6.6, w, 0.8, IST[0])
      const mid = f === floors - 2 || floors === 2 ? 1 : 0
      if (mid && w > 22) {
        // çoklu pencere (quadrifora) ve taş balkon
        const n = 4
        const pw = 2
        const tot = n * pw + (n - 1) * 1.2
        for (let i = 0; i < n; i++) ogee(c, x + w / 2 - tot / 2 + i * (pw + 1.2), wy, pw, 5)
        rect(c, x + w / 2 - tot / 2 - 1.4, wy + 5.2, tot + 2.8, 1.4, IST[1])
        for (let i = 0; i < tot + 2; i += 1.2) rect(c, x + w / 2 - tot / 2 - 1 + i, wy + 5.2, 0.5, 1.4, 'rgba(120,110,100,0.6)')
        for (const sx of [x + 3, x + w - 5]) ogee(c, sx, wy, 2, 5)
      } else for (let wx = x + 3; wx < x + w - 3.5; wx += 5) ogee(c, wx, wy, 2, 5)
    }
    // saçak ve kiremit dam
    rect(c, x - 0.6, y0 - h - 1, w + 1.2, 1.2, IST[1])
    for (let i = 0; i < 2.5; i += 0.5) rect(c, x + i * 0.8, y0 - h - 1.5 - i, w - i * 1.6, 0.5, i < 0.6 ? '#a8503a' : '#c8704e')
    // Venedik bacası: ince gövde, ters huni tepe
    for (let k = 0; k < 1 + Math.floor(w / 26); k++) {
      const cx = x + 4 + r() * (w - 8)
      const cy = y0 - h - 2.5
      rect(c, cx - 0.8, cy - 6, 1.6, 6, '#c88a6a')
      for (let i = 0; i < 3; i += 0.5) rect(c, cx - 1 - i * 0.5, cy - 6 - i, 2 + i, 0.5, i > 2.2 ? '#7a4a3a' : '#d8a080')
    }
  }
  return {
    far: layer((c) => {
      const hz = B - 116
      const sea = hz - 16
      // lagün: altın-pembe ışıkta sedef su
      rect(c, 0, sea, LAYER_W, B - sea, '#a8b8b6')
      for (let y = sea + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - sea) % 4 < 2 ? 'rgba(252,226,206,0.35)' : 'rgba(110,140,150,0.2)')
      for (let i = 0; i < 30; i++) rect(c, (i * 71 + 13) % LAYER_W, sea + 3 + (i % 9) * 3, 4 + (i % 4) * 3, 0.5, 'rgba(255,236,200,0.75)')
      // Giudecca ve Lido: alçak ev şeridi
      for (let x = 0; x < LAYER_W; x += 5 + ((x * 7) % 4)) {
        const h = 3 + ((x * 11) % 5)
        rect(c, x, sea - h, 6, h, (x * 3) % 4 ? '#d4bcc4' : '#c8b0bc')
        rect(c, x, sea - h, 1.4, h, '#e2ccd2')
      }
      // Redentore: ak kubbe, iki ince çan kulesi
      const rx = 96
      rect(c, rx - 10, sea - 12, 20, 9, '#e8dcdc')
      for (let i = 0; i < 5; i += 0.5) rect(c, rx - 10 + i * 2, sea - 12 - i - 0.5, 20 - i * 4, 0.5, '#e8dcdc')
      for (let dy = 0; dy < 9; dy += 0.5) {
        const hw = 7 * Math.sqrt(Math.max(0, 1 - (dy / 9) ** 2))
        rect(c, rx - hw, sea - 17 - dy, hw * 2, 0.5, '#e0d4d8')
        rect(c, rx - hw, sea - 17 - dy, hw * 0.6, 0.5, '#f4ecee')
      }
      rect(c, rx - 0.5, sea - 30, 1, 4, '#e0d4d8')
      for (const d of [-9, 9]) {
        rect(c, rx + d - 0.8, sea - 26, 1.6, 12, '#e0d4d8')
        rect(c, rx + d - 0.3, sea - 29, 0.6, 3, '#e0d4d8')
      }
      // San Giorgio Maggiore: adacık, Palladio'nun tapınak cephesi, kubbe, ince uzun çan kulesi (yeşil külah, melek)
      const gx = 300
      rect(c, gx - 40, sea - 4, 80, 4, '#d8c4c4')
      rect(c, gx - 30, sea - 18, 20, 14, '#ece0dc')
      rect(c, gx - 14, sea - 22, 28, 18, '#f4ecea')
      rect(c, gx - 14, sea - 22, 6, 18, '#fcf8f6')
      for (let i = 0; i < 4; i++) rect(c, gx - 11 + i * 7, sea - 21, 1.6, 17, '#d8ccca')
      for (let i = 0; i < 6; i += 0.5) rect(c, gx - 15 + i * 2.5, sea - 22 - i - 0.5, 30 - i * 5, 0.5, i < 0.6 ? '#d8ccca' : '#f4ecea')
      for (let dy = 0; dy < 12; dy += 0.5) {
        const hw = 9 * Math.sqrt(Math.max(0, 1 - (dy / 12) ** 2))
        rect(c, gx + 6 - hw, sea - 26 - dy, hw * 2, 0.5, '#d8ccd0')
        rect(c, gx + 6 - hw, sea - 26 - dy, hw * 0.6, 0.5, '#ece4e8')
      }
      rect(c, gx + 5.5, sea - 41, 1, 3, '#d8ccd0')
      const cx = gx + 26
      rect(c, cx - 3, sea - 50, 6, 46, '#dcc4c0')
      rect(c, cx - 3, sea - 50, 1.8, 46, '#ecdcd8')
      rect(c, cx - 3.6, sea - 56, 7.2, 6, '#f4ecea')
      for (let i = 0; i < 3; i++) rect(c, cx - 2.6 + i * 2, sea - 55, 1.2, 3.6, 'rgba(120,100,120,0.6)')
      for (let i = 0; i < 9; i += 0.5) {
        const hw = 3.4 * (1 - i / 9) + 0.2
        rect(c, cx - hw, sea - 56 - i, hw * 2, 0.5, '#a8c0b4')
        rect(c, cx - hw, sea - 56 - i, hw * 0.5, 0.5, '#c4d8cc')
      }
      rect(c, cx - 0.4, sea - 68, 0.8, 3, '#e8c060')
      // Santa Maria della Salute: sekizgen kasnak, kıvrık payandalar (orecchioni), iri ak kubbe ve fener; ardında küçük kubbe ve iki kule
      const sx = 520
      const sb = sea - 2
      rect(c, sx - 34, sb - 16, 68, 16, '#e8dcda')
      rect(c, sx + 20, sb - 16, 14, 16, '#cebec2')
      rect(c, sx - 34, sb - 16, 12, 16, '#fcf6f2')
      rect(c, sx - 10, sb - 22, 20, 22, '#f4ecea')
      for (let i = 0; i < 6; i += 0.5) rect(c, sx - 11 + i * 2, sb - 22 - i - 0.5, 22 - i * 4, 0.5, i < 0.6 ? '#d8ccca' : '#f4ecea')
      rect(c, sx - 3, sb - 14, 6, 14, 'rgba(130,110,120,0.55)')
      disc(c, sx, sb - 14, 3, 'rgba(130,110,120,0.55)', true)
      rect(c, sx - 18, sb - 34, 36, 12, '#e2d4d2')
      rect(c, sx + 10, sb - 34, 8, 12, '#c8b6bc')
      rect(c, sx - 18, sb - 34, 8, 12, '#faf4f0')
      for (let i = 0; i < 6; i++) rect(c, sx - 15 + i * 6, sb - 32, 2, 7, 'rgba(130,110,120,0.5)')
      for (const d of [-1, 1]) for (let k = 0; k < 4; k++) disc(c, sx + d * (20 + k * 1.2), sb - 26 + k * 2.4, 2.4 - k * 0.3, '#e4d8d6')
      for (let dy = 0; dy < 20; dy += 0.5) {
        const k = dy / 20
        const hw = 17 * Math.sqrt(Math.max(0, 1 - k * k))
        rect(c, sx - hw, sb - 34 - dy, hw * 2, 0.5, '#d2c4cc')
        rect(c, sx - hw, sb - 34 - dy, hw * 0.6, 0.5, '#f4eef0')
        rect(c, sx + hw * 0.6, sb - 34 - dy, hw * 0.4, 0.5, '#ae9cb0')
      }
      for (let a = -12; a <= 12; a += 6) seg(c, sx + a, sb - 35, sx + a * 0.35, sb - 52, 'rgba(160,140,160,0.45)', 0.4)
      rect(c, sx - 3, sb - 60, 6, 6, '#ece2de')
      disc(c, sx, sb - 60, 3, '#dcd2d8', true)
      rect(c, sx - 0.4, sb - 68, 0.8, 5, '#e0c070')
      for (let dy = 0; dy < 10; dy += 0.5) {
        const hw = 8 * Math.sqrt(Math.max(0, 1 - (dy / 10) ** 2))
        rect(c, sx + 32 - hw, sb - 22 - dy, hw * 2, 0.5, '#d4cad0')
      }
      for (const d of [24, 42]) {
        rect(c, sx + d - 1.4, sb - 36, 2.8, 20, '#e8dede')
        disc(c, sx + d, sb - 36, 1.4, '#d4cad0', true)
      }
      rect(c, sx - 40, sb, 90, 2, '#d0c0c0')
      mist(c, sea - 30, sea + 6, '252,214,196', 0, 0.42)
      for (let i = 0; i < 6; i++) rect(c, (i * 109 + 30) % LAYER_W, B - 248 + ((i * 29) % 60), 30 + (i % 3) * 22, 2, 'rgba(255,226,214,0.34)')
    }),
    mid: layer((c) => {
      const r = rng(5531)
      const base = B - 58
      const river = base - 12
      // Riva boyu palazzolar (arka sıra)
      for (let x = 330; x < LAYER_W + 4; ) {
        const w = 20 + Math.floor(r() * 16)
        const h = 26 + Math.floor(r() * 12)
        const [body, lit, dark] = PAL[Math.floor(r() * PAL.length)]
        rect(c, x, river - h, w, h, body)
        rect(c, x, river - h, w * 0.16, h, lit)
        rect(c, x + w - 1, river - h, 1, h, dark)
        for (let wy = river - h + 4; wy < river - 6; wy += 7) for (let wx = x + 2.5; wx < x + w - 3; wx += 4) ogee(c, wx, wy, 1.6, 3.6)
        rect(c, x - 0.5, river - h - 1, w + 1, 1.2, IST[1])
        for (let i = 0; i < 2; i += 0.5) rect(c, x + i, river - h - 1.5 - i, w - i * 2, 0.5, '#c06a4a')
        x += w
      }
      // Dükler Sarayı: altta kalın gotik kemerler, üstte sık kemerli loca ve dörtyaprak sırası, en üstte pembe-ak baklava duvar, ak tepelik
      const dx0 = 8
      const dw = 150
      const arc = river - 10
      const lg = arc - 9
      const wall = lg - 20
      rect(c, dx0, arc, dw, 10, IST[0])
      for (let x = dx0 + 2; x < dx0 + dw - 6; x += 8.6) {
        rect(c, x + 1.4, arc + 3.4, 5.8, 6.6, 'rgba(90,70,80,0.62)')
        for (let i = 0; i < 2.9; i += 0.5) rect(c, x + 1.4 + i, arc + 3.4 - i, 5.8 - i * 2, 0.5, 'rgba(90,70,80,0.62)')
        rect(c, x + 0.4, arc, 1, 10, IST[1])
      }
      rect(c, dx0, lg, dw, 9, IST[0])
      for (let x = dx0 + 1; x < dx0 + dw - 3; x += 4.3) {
        rect(c, x + 0.8, lg + 3.6, 2.6, 5.4, 'rgba(90,70,80,0.62)')
        for (let i = 0; i < 1.3; i += 0.5) rect(c, x + 0.8 + i, lg + 3.6 - i, 2.6 - i * 2, 0.5, 'rgba(90,70,80,0.62)')
        disc(c, x + 2.1, lg + 1.4, 0.8, 'rgba(90,70,80,0.5)')
      }
      rect(c, dx0, lg + 8.4, dw, 0.8, IST[1])
      rect(c, dx0, wall, dw, 20, '#f0c8bc')
      for (let y = wall; y < lg; y += 2.4)
        for (let x = dx0 + ((y - wall) / 2.4) % 2 * 1.6; x < dx0 + dw; x += 3.2) {
          rect(c, x, y, 1.6, 1.2, '#e2a89a')
          rect(c, x + 0.4, y + 1.2, 0.8, 0.6, '#fbe4da')
        }
      rect(c, dx0, wall, 12, 20, 'rgba(255,240,232,0.35)')
      for (const wx of [dx0 + 18, dx0 + 44, dx0 + 70, dx0 + 100, dx0 + 128]) ogee(c, wx, wall + 7, 4.4, 9, 'rgba(80,60,80,0.75)')
      ogee(c, dx0 + 84, wall + 4, 5, 12, 'rgba(80,60,80,0.75)')
      rect(c, dx0 - 0.5, wall - 1, dw + 1, 1.2, IST[1])
      for (let x = dx0; x < dx0 + dw - 1; x += 3.4) {
        rect(c, x + 0.6, wall - 3, 1.8, 2.2, IST[0])
        rect(c, x + 1.2, wall - 4, 0.6, 1, IST[0])
      }
      // San Marco ve San Todaro sütunları: gri granit, altın aslan
      for (const [cx, lion] of [[168, true], [186, false]] as const) {
        rect(c, cx - 2.4, river - 3, 4.8, 3, '#c4bcb0')
        rect(c, cx - 1.6, river - 34, 3.2, 31, '#a8a4a8')
        rect(c, cx - 1.6, river - 34, 1, 31, '#c8c4c8')
        rect(c, cx - 2.6, river - 36, 5.2, 2.2, '#e8e0d0')
        if (lion) {
          rect(c, cx - 3.4, river - 40, 6.8, 3.4, '#c8a040')
          rect(c, cx + 2, river - 42.4, 2, 3, '#c8a040')
          rect(c, cx - 3.4, river - 40, 6.8, 0.8, '#f2d27a')
          seg(c, cx - 1, river - 40, cx - 4, river - 44, '#c8a040', 1)
        } else {
          rect(c, cx - 0.8, river - 44, 2, 8, '#d8d4cc')
          disc(c, cx + 0.2, river - 45, 1.2, '#d8d4cc')
          rect(c, cx - 2.4, river - 38, 3, 1.6, '#a8a49c')
        }
      }
      // Basilica San Marco: beş büyük kemer (altın mozaik), üstte sivri tepelikler, ardında kurşun beş kubbe ve soğan fenerler
      const bx = 268
      const bt = river - 26
      for (const [dx, rr, h] of [[-26, 9, 6], [0, 12, 10], [26, 9, 6], [-13, 7, 4], [13, 7, 4]] as const) {
        const cy = bt - 6 - h
        rect(c, bx + dx - rr * 0.8, cy, rr * 1.6, h + 6, '#e8dcc8')
        for (let dy = 0; dy < rr; dy += 0.5) {
          const hw = rr * Math.sqrt(Math.max(0, 1 - (dy / rr) ** 2))
          rect(c, bx + dx - hw, cy - dy, hw * 2, 0.5, '#9a9aa6')
          rect(c, bx + dx - hw, cy - dy, hw * 0.6, 0.5, '#bcbcc6')
          rect(c, bx + dx + hw * 0.6, cy - dy, hw * 0.4, 0.5, '#80808e')
        }
        rect(c, bx + dx - 1, cy - rr - 3, 2, 3, '#9a9aa6')
        disc(c, bx + dx, cy - rr - 3.6, 1.4, '#c8a040')
        rect(c, bx + dx - 0.3, cy - rr - 7, 0.6, 2.6, '#c8a040')
      }
      rect(c, bx - 40, bt, 80, river - bt, '#eee2cc')
      rect(c, bx - 40, bt, 10, river - bt, '#faf2e2')
      for (let i = -2; i <= 2; i++) {
        const w = i === 0 ? 11 : 9
        const ax = bx + i * 16
        rect(c, ax - w / 2, bt + 10, w, river - bt - 10, 'rgba(90,70,80,0.55)')
        disc(c, ax, bt + 10, w / 2, '#d8a84a', true)
        rect(c, ax - w / 2 + 1, bt + 10, w - 2, 2.4, '#e8bc5a')
        for (let k = 0; k < 2; k++) rect(c, ax - 1.6 + k * 2.4, bt + 6.6, 0.8, 1.4, '#6a8ac0')
      }
      rect(c, bx - 41, bt + 8, 82, 1.2, '#f8f0e0')
      for (let i = -2; i <= 2; i++) {
        const ax = bx + i * 16
        for (let k = 0; k < 4; k += 0.5) rect(c, ax - 6 + k * 1.5, bt - k * 1.6, 12 - k * 3, 0.5, '#f2e8d4')
        rect(c, ax - 0.3, bt - 9, 0.6, 3, '#f8f0e0')
      }
      for (let x = bx - 40; x <= bx + 40; x += 8) {
        rect(c, x - 0.6, bt - 5, 1.2, 5, '#f8f0e0')
        rect(c, x - 0.2, bt - 7, 0.4, 2, '#c8a040')
      }
      // Campanile: kızıl tuğla gövde, ak kemerli çan katı, aslan kabartmalı atik, yeşil piramit külah, altın melek
      const kx = 210
      const kb = river
      rect(c, kx - 6, kb - 62, 12, 62, '#c4664a')
      rect(c, kx - 6, kb - 62, 3.4, 62, '#dc866a')
      rect(c, kx + 4.6, kb - 62, 1.4, 62, '#8e4430')
      for (const d of [-3, 0, 3]) rect(c, kx + d - 0.3, kb - 58, 0.6, 50, 'rgba(120,50,36,0.5)')
      rect(c, kx - 7, kb - 9, 14, 9, '#e8dcc8')
      for (let i = 0; i < 3; i++) {
        rect(c, kx - 5.4 + i * 4, kb - 6.6, 2.6, 6.6, 'rgba(90,70,80,0.55)')
        disc(c, kx - 4.1 + i * 4, kb - 6.6, 1.3, 'rgba(90,70,80,0.55)', true)
      }
      rect(c, kx - 6.6, kb - 64, 13.2, 1.6, IST[1])
      rect(c, kx - 6, kb - 72, 12, 8, '#f2ead8')
      for (let i = 0; i < 4; i++) {
        rect(c, kx - 5 + i * 2.8, kb - 71, 1.8, 6, 'rgba(90,70,80,0.6)')
        disc(c, kx - 4.1 + i * 2.8, kb - 71, 0.9, 'rgba(90,70,80,0.6)', true)
      }
      rect(c, kx - 6.6, kb - 73.4, 13.2, 1.4, IST[1])
      rect(c, kx - 6, kb - 79, 12, 5.6, '#e8dcc8')
      rect(c, kx - 2, kb - 78, 4, 3, '#c8a040')
      for (let i = 0; i < 18; i += 0.5) {
        const hw = 6 * (1 - i / 18) + 0.2
        rect(c, kx - hw, kb - 79 - i, hw * 2, 0.5, '#5e9a82')
        rect(c, kx - hw, kb - 79 - i, hw * 0.55, 0.5, '#86baa2')
      }
      rect(c, kx - 0.6, kb - 101, 1.2, 4, '#e8c050')
      rect(c, kx - 2, kb - 99.6, 4, 0.8, '#e8c050')
      // havza: yeşil lagün, altın ışık; bağlı gondollar ve paline sırası
      rect(c, 0, river, LAYER_W, base - river + 2, '#6e9c94')
      for (let y = river + 1; y < base; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - river) % 4 < 2 ? 'rgba(252,230,200,0.35)' : 'rgba(40,80,80,0.25)')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 11) % LAYER_W, river + 2 + (i % 5) * 2, 5 + (i % 3) * 4, 0.6, 'rgba(255,236,190,0.6)')
      rect(c, 0, river, LAYER_W, 1, '#f2e8d4')
      for (let x = 360; x < 630; x += 22) {
        palina(c, x, river + 3, 9, x % 44 ? '#2e5aa8' : '#c8323a')
        gondola(c, x + 2, river + 4, 16, false)
      }
      // rıhtım
      rect(c, 0, base, LAYER_W, B - base, '#a49c92')
      rect(c, 0, base, LAYER_W, 1.4, '#efe6d6')
      for (let x = 0; x < LAYER_W; x += 7) rect(c, x + ((x / 7) % 2) * 3, base + 2, 0.6, 4, 'rgba(70,60,60,0.4)')
    }),
    near: layer((c) => {
      const r = rng(6643)
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // Büyük Kanal: palazzoların ayağında yeşil su
      const wy = base - 7
      // palazzolar: solda ve sağda, Rialto'nun iki yanında
      for (let x = -6; x < 118; ) {
        const w = 26 + Math.floor(r() * 14)
        palazzo(c, x, wy, w, 34 + Math.floor(r() * 12), r)
        x += w
      }
      for (let x = 512; x < LAYER_W + 6; ) {
        const w = 26 + Math.floor(r() * 14)
        palazzo(c, x, wy, w, 34 + Math.floor(r() * 12), r)
        x += w
      }
      // Rialto Köprüsü: tek iri ak kemer, iki yanda dükkân kemerli rampalar, ortada alınlıklı geçit
      const rx = 340
      const span = 76
      const deckY = wy - 26
      for (let x = -span / 2 - 10; x <= span / 2 + 10; x += 0.5) {
        const k = Math.min(1, Math.abs(x) / (span / 2))
        const archTop = wy - 22 * Math.sqrt(Math.max(0, 1 - k * k))
        const ramp = deckY - 10 + Math.abs(x) * 0.22
        rect(c, rx + x, ramp, 0.5, (Math.abs(x) <= span / 2 ? archTop : wy) - ramp, Math.abs(x) < 12 ? IST[1] : IST[0])
        if (Math.abs(x) <= span / 2) rect(c, rx + x, archTop, 0.5, 1, '#d8ccb8')
        rect(c, rx + x, ramp, 0.5, 0.8, IST[1])
      }
      // kemer altı gölgesi ve suya inen yansıma
      for (let x = -span / 2; x <= span / 2; x += 0.5) {
        const k = Math.abs(x) / (span / 2)
        const archTop = wy - 22 * Math.sqrt(Math.max(0, 1 - k * k))
        rect(c, rx + x, archTop + 1, 0.5, Math.max(0, wy - archTop - 1), 'rgba(70,90,90,0.28)')
      }
      // rampa dükkânları: sıra sıra küçük kemerler
      for (const d of [-1, 1])
        for (let i = 0; i < 6; i++) {
          const ax = rx + d * (16 + i * 5.4)
          const ay = deckY - 6 + (16 + i * 5.4) * 0.22
          rect(c, ax - 1.6, ay, 3.2, 4.4, 'rgba(90,70,70,0.6)')
          disc(c, ax, ay, 1.6, 'rgba(90,70,70,0.6)', true)
          rect(c, ax - 2.4, ay - 2.4, 0.8, 7, IST[2])
        }
      rect(c, rx - 10, deckY - 16, 20, 14, IST[0])
      rect(c, rx - 10, deckY - 16, 4, 14, IST[1])
      rect(c, rx - 4, deckY - 11, 8, 9, 'rgba(90,70,70,0.6)')
      disc(c, rx, deckY - 11, 4, 'rgba(90,70,70,0.6)', true)
      for (let i = 0; i < 5; i += 0.5) rect(c, rx - 11 + i * 2.2, deckY - 16 - i - 0.5, 22 - i * 4.4, 0.5, i < 0.6 ? IST[2] : IST[0])
      rect(c, rx - 11, deckY - 16.6, 22, 1, IST[1])
      for (let x = rx - span / 2 - 8; x < rx + span / 2 + 8; x += 2.2) {
        const ry = deckY - 10 + Math.abs(x - rx) * 0.22
        rect(c, x, ry - 2.4, 0.6, 2.4, IST[2])
      }
      // kanal suyu: yeşil, altın pırıltı, palazzo yansımaları
      rect(c, 0, wy, LAYER_W, base - wy + 1, '#5e968c')
      for (let y = wy + 1; y < base; y += 1.5) rect(c, 0, y, LAYER_W, 0.5, (y - wy) % 3 < 1.5 ? 'rgba(255,232,196,0.3)' : 'rgba(30,70,70,0.25)')
      for (let i = 0; i < 40; i++) rect(c, (i * 37 + 5) % LAYER_W, wy + 1 + (i % 4) * 1.5, 3 + (i % 3) * 3, 0.5, 'rgba(255,240,200,0.7)')
      rect(c, 0, wy, LAYER_W, 0.8, 'rgba(250,240,220,0.7)')
      // paline ve gondollar
      for (const [px, col] of [[24, '#2e5aa8'], [30, '#2e5aa8'], [96, '#c8323a'], [102, '#c8323a'], [180, '#2e8a5a'], [186, '#2e8a5a'], [470, '#c8323a'], [530, '#2e5aa8'], [536, '#2e5aa8'], [604, '#e8b84a'], [610, '#e8b84a']] as const)
        palina(c, px, base - 1, 22, col)
      gondola(c, 36, base - 2, 30, false)
      gondola(c, 192, base - 2, 30, false)
      gondola(c, 240, base - 2, 34, true)
      gondola(c, 540, base - 2, 30, false)
    }),
  }
}

/** Zsolnay çini dam: baklava desenli sırlı kiremit (yeşil, altın, kiremit kırmızısı, koyu kahve); dikdörtgen bir alana sığar,
 *  `edge(y)` her sıranın sol-sağ sınırını verir (üçgen ya da kırma dam) */
function zsolnayRoof(c: Ctx, x0: number, x1: number, y0: number, y1: number, edge: (y: number) => [number, number], q = 2.2) {
  const Z = ['#3e8a5a', '#e8b83a', '#c8502e', '#5a3a2e', '#2e6a8a']
  for (let y = y0; y < y1; y += q / 2) {
    const [a, b] = edge(y)
    for (let x = Math.max(x0, a); x < Math.min(x1, b); x += q / 2) {
      const u = Math.floor((x - x0) / q + (y - y0) / q)
      const v = Math.floor((x - x0) / q - (y - y0) / q)
      const k = ((u % 4) + 4) % 4 === 0 || ((v % 4) + 4) % 4 === 0 ? (Math.floor(u / 4) + Math.floor(v / 4)) % 2 ? 1 : 2 : (u + v) % 2 ? 0 : 3
      rect(c, x, y, q / 2, q / 2, Z[k === 3 && (Math.floor(u / 2) % 3 === 0) ? 4 : k])
    }
  }
}

/** Budapeşte: arkada Buda tepeleri, Gellért Tepesi'nde Özgürlük Anıtı ve Citadella, Kale Tepesi'nde Kraliyet Sarayı'nın yeşil
 *  kubbesi, Matyas Kilisesi'nin çini damı ve oymalı kulesi, Balıkçı Tabyası'nın ak sivri kuleleri; ortada Tuna kıyısında
 *  Parlamento'nun ak gotiği ve kızıl kubbesi, Zincirli Köprü'nün taş zafer kemerli ayakları ve zincirleri, Pest damlarının
 *  üstünde Aziz István Bazilikası; önde Széchenyi Hamamı'nın sarı neobarok cephesi ve buğulu havuzu, sarı tramvay, Zsolnay
 *  çinili Büyük Çarşı, Tuna gezinti yolunun fenerleri ve kestaneler */
function budapesteLayers(s: CityStyle, B: number): Layers {
  const WHITE: [string, string, string] = ['#ece4d4', '#faf4e6', '#b4a890']
  const COPPER = ['#6aa48e', '#94c8b0', '#46786a']
  return {
    far: layer((c) => {
      const hz = B - 116
      // Buda tepeleri
      const hillsY = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 18 - 8 * Math.sin(t * 2 + 0.8) - 4 * Math.sin(t * 5 + 1.3)
      }
      ridgeFill(c, hillsY, B, '#aab0c0', '#9aa0b6', '#f6dcc4', 0, LAYER_W, 6, '#a2a8bc', 5)
      // Gellért Tepesi: yeşil sırt, Citadella duvarı, Özgürlük Anıtı (palm yaprağı tutan kadın)
      const gh = (x: number) => hz - 4 - 52 * Math.min(1, 1.25 * Math.exp(-(((x - 548) / 56) ** 2)))
      ridgeFill(c, gh, B, '#9aaa98', '#8a9a8e', '#f6dcc4', 470, 630, 6, '#92a292', 8)
      for (let x = 480; x < 620; x += 4) for (let y = Math.round(gh(x)) + 4; y < hz; y += 4) if ((x * 3 + y * 5) % 7 < 3) disc(c, x, y, 1.4, 'rgba(110,130,110,0.5)')
      const gt = gh(548)
      rect(c, 520, gt - 2, 46, 5, '#c4bcb4')
      rect(c, 520, gt - 2, 46, 1, '#dcd6ce')
      for (let x = 521; x < 566; x += 3) rect(c, x, gt - 3, 1.6, 1, '#c4bcb4')
      const lx = 540
      rect(c, lx - 3, gt - 16, 6, 14, '#d8d2ca')
      rect(c, lx - 3, gt - 16, 2, 14, '#ece8e2')
      rect(c, lx - 1.2, gt - 28, 2.6, 12, '#c8c2b4')
      rect(c, lx - 1.2, gt - 28, 0.9, 12, '#e2ded4')
      disc(c, lx, gt - 29, 1.2, '#c8c2b4')
      seg(c, lx + 0.6, gt - 27, lx + 2, gt - 33, '#c8c2b4', 0.8)
      for (let i = 0; i < 6; i += 0.5) rect(c, lx - 2 + i * 0.5, gt - 33 - i * 0.3, 6 - i, 0.6, '#c8c2b4')
      // Kale Tepesi: dik yamaç, surlar
      const castleY = (x: number) => hz - 34 - 4 * ease01((x - 40) / 40) + 4 * ease01((x - 380) / 40) + 30 * (1 - ease01((x - 20) / 50)) + 30 * ease01((x - 390) / 60)
      ridgeFill(c, castleY, B, '#9cac96', '#8c9c8a', '#f6dcc4', 0, 470, 6, '#94a490', 10)
      for (let x = 6; x < 466; x += 4) for (let y = Math.round(castleY(x)) + 8; y < hz + 6; y += 4) if ((x * 5 + y * 3) % 7 < 3) disc(c, x, y, 1.5, (x + y) % 3 ? 'rgba(100,124,100,0.5)' : 'rgba(130,150,120,0.5)')
      rect(c, 50, hz - 40, 340, 6, '#c4bca8')
      rect(c, 50, hz - 40, 340, 1, '#dcd4c0')
      for (let x = 52; x < 388; x += 9) rect(c, x, hz - 38, 0.6, 4, 'rgba(110,100,90,0.4)')
      // Kraliyet Sarayı: uzun krem kanat, sıra pencereler, ortada kasnak, yeşil bakır kubbe ve fener
      const px = 300
      rect(c, 220, hz - 58, 160, 18, '#e2d8c4')
      rect(c, 220, hz - 58, 14, 18, '#f0e8d6')
      for (let wy = hz - 55; wy < hz - 42; wy += 5) for (let wx = 224; wx < 376; wx += 4) rect(c, wx, wy, 1.6, 2.8, 'rgba(120,116,130,0.55)')
      rect(c, 219, hz - 59.6, 162, 1.6, '#f4ecdc')
      rect(c, px - 18, hz - 64, 36, 6, '#e2d8c4')
      for (let i = 0; i < 9; i++) rect(c, px - 17 + i * 4, hz - 63, 1.2, 5, '#f4ecdc')
      rect(c, px - 9, hz - 72, 18, 8, '#e2d8c4')
      for (let i = 0; i < 6; i++) rect(c, px - 8 + i * 3, hz - 71, 1, 6, 'rgba(120,116,130,0.55)')
      for (let dy = 0; dy < 12; dy += 0.5) {
        const hw = 10 * Math.sqrt(Math.max(0, 1 - (dy / 12) ** 2))
        rect(c, px - hw, hz - 72 - dy, hw * 2, 0.5, '#7eac98')
        rect(c, px - hw, hz - 72 - dy, hw * 0.55, 0.5, '#a2cab6')
      }
      rect(c, px - 1.6, hz - 89, 3.2, 5, '#7eac98')
      disc(c, px, hz - 89, 1.6, '#7eac98', true)
      rect(c, px - 0.3, hz - 94, 0.6, 3, '#d8c070')
      // Matyas Kilisesi: çini damlı nef, oymalı ak çan kulesi ve sivri külah
      const mx = 150
      const mb = hz - 40
      rect(c, mx - 20, mb - 16, 40, 16, '#ece4d6')
      rect(c, mx - 20, mb - 16, 8, 16, '#faf4ea')
      for (let i = 0; i < 4; i++) {
        rect(c, mx - 15 + i * 9, mb - 12, 3, 7, 'rgba(110,100,120,0.55)')
        disc(c, mx - 13.5 + i * 9, mb - 12, 1.5, 'rgba(110,100,120,0.55)', true)
      }
      zsolnayRoof(c, mx - 22, mx + 22, mb - 30, mb - 16, (y) => {
        const k = (y - (mb - 30)) / 14
        return [mx - 4 - k * 18, mx + 4 + k * 18]
      }, 1.6)
      rect(c, mx - 22, mb - 16.6, 44, 0.8, '#7a4a3a')
      const tx = mx + 22
      rect(c, tx - 4, mb - 46, 8, 46, '#ece4d6')
      rect(c, tx - 4, mb - 46, 2.4, 46, '#faf4ea')
      rect(c, tx + 3, mb - 46, 1, 46, '#bcb0a0')
      for (const wy of [mb - 42, mb - 32, mb - 22]) {
        rect(c, tx - 1.6, wy, 3.2, 6, 'rgba(110,100,120,0.6)')
        disc(c, tx, wy, 1.6, 'rgba(110,100,120,0.6)', true)
        rect(c, tx - 4.6, wy + 7, 9.2, 0.8, '#faf4ea')
      }
      for (const d of [-4, 3]) rect(c, tx + d, mb - 52, 1.2, 6, '#ece4d6')
      for (let i = 0; i < 18; i += 0.5) {
        const hw = 4 * (1 - i / 18) + 0.2
        rect(c, tx - hw, mb - 46 - i, hw * 2, 0.5, '#d8ccbc')
        rect(c, tx - hw, mb - 46 - i, hw * 0.5, 0.5, '#f4ece0')
        if (Math.round(i * 2) % 5 === 0) rect(c, tx - hw, mb - 46 - i, hw * 2, 0.5, '#a89a88')
      }
      rect(c, tx - 0.3, mb - 68, 0.6, 4, '#d8c070')
      // Balıkçı Tabyası: yamaç kenarında ak sur, kemerler, külahlı yuvarlak kuleler
      const fb = mb + 6
      rect(c, 60, fb - 10, 110, 10, '#f2ece0')
      for (let x = 64; x < 168; x += 6) {
        rect(c, x, fb - 7, 3, 5, 'rgba(120,110,120,0.5)')
        disc(c, x + 1.5, fb - 7, 1.5, 'rgba(120,110,120,0.5)', true)
      }
      for (const [bx, bh] of [[66, 10], [88, 14], [110, 18], [128, 12], [160, 10]] as const) {
        rect(c, bx - 3, fb - 10 - bh, 6, bh, '#f4eee2')
        rect(c, bx - 3, fb - 10 - bh, 2, bh, '#fffaf0')
        rect(c, bx - 1, fb - 10 - bh + 3, 2, 3, 'rgba(120,110,120,0.55)')
        for (let i = 0; i < 7; i += 0.5) {
          const hw = 3.6 * (1 - i / 7) + 0.2
          rect(c, bx - hw, fb - 10 - bh - i, hw * 2, 0.5, '#e8e0d0')
          rect(c, bx - hw, fb - 10 - bh - i, hw * 0.5, 0.5, '#fffaf0')
        }
      }
      mist(c, hz - 50, hz + 4, '248,224,204', 0, 0.45)
      for (let i = 0; i < 7; i++) rect(c, (i * 97 + 20) % LAYER_W, B - 250 + ((i * 37) % 70), 34 + (i % 3) * 24, 2.4, 'rgba(255,236,216,0.32)')
      // tepenin yapılardan ayrı boyanması için surun ve Citadella'nın altında ince saydam çizgi: paintLayer sütunun tepesinden
      // gölgelediği için yoksa kulelerin altında yamaçta dikey açık şerit kalıyor
      c.clearRect(50, hz - 34, 345, 0.5)
      c.clearRect(520, gt + 3, 46, 0.5)
    }),
    mid: layer((c) => {
      const r = rng(6151)
      const base = B - 58
      const river = base - 12
      // Pest damları (arka sıra)
      for (let x = 250; x < LAYER_W + 4; ) {
        const w = 16 + Math.floor(r() * 14)
        const h = 18 + Math.floor(r() * 12)
        const P = [['#e4d4b4', '#f2e6cc', '#b4a284'], ['#d8c0a0', '#ead6b8', '#a88e70'], ['#c8c8c0', '#e0e0d8', '#9a9a92'], ['#e2c8a4', '#f2dcbc', '#b29674']][Math.floor(r() * 4)]
        rect(c, x, river - h, w, h, P[0])
        rect(c, x, river - h, w * 0.18, h, P[1])
        rect(c, x + w - 1, river - h, 1, h, P[2])
        for (let wy = river - h + 3; wy < river - 3; wy += 5) for (let wx = x + 2; wx < x + w - 3; wx += 4) rect(c, wx, wy, 1.8, 3, 'rgba(70,70,90,0.5)')
        for (let i = 0; i < 2.5; i += 0.5) rect(c, x + i * 0.8, river - h - 0.5 - i, w - i * 1.6, 0.5, i < 0.6 ? '#7a4a3a' : '#a8604a')
        x += w
      }
      // Aziz István Bazilikası: iki çan kulesi, kasnaklı yeşil-gri kubbe, fener
      const sx = 440
      const sb = river - 18
      rect(c, sx - 26, sb - 14, 52, 14, '#e6dac2')
      rect(c, sx - 26, sb - 14, 8, 14, '#f4ead6')
      for (const d of [-20, 20]) {
        rect(c, sx + d - 4, sb - 34, 8, 34, '#e6dac2')
        rect(c, sx + d - 4, sb - 34, 2.4, 34, '#f4ead6')
        rect(c, sx + d - 1.4, sb - 30, 2.8, 5, 'rgba(90,90,110,0.55)')
        disc(c, sx + d, sb - 30, 1.4, 'rgba(90,90,110,0.55)', true)
        for (let dy = 0; dy < 6; dy += 0.5) {
          const hw = 4 * Math.sqrt(Math.max(0, 1 - (dy / 6) ** 2))
          rect(c, sx + d - hw, sb - 34 - dy, hw * 2, 0.5, '#6a8a84')
          rect(c, sx + d - hw, sb - 34 - dy, hw * 0.5, 0.5, '#8eaaa4')
        }
        rect(c, sx + d - 0.3, sb - 44, 0.6, 4, '#d8c070')
      }
      rect(c, sx - 11, sb - 30, 22, 16, '#e6dac2')
      for (let i = 0; i < 7; i++) rect(c, sx - 10 + i * 3.2, sb - 28, 1.2, 12, '#f8f0de')
      for (let dy = 0; dy < 16; dy += 0.5) {
        const k = dy / 16
        const hw = 12 * Math.sqrt(Math.max(0, 1 - k * k))
        rect(c, sx - hw, sb - 30 - dy, hw * 2, 0.5, '#6a8a84')
        rect(c, sx - hw, sb - 30 - dy, hw * 0.55, 0.5, '#90aca6')
        rect(c, sx + hw * 0.65, sb - 30 - dy, hw * 0.35, 0.5, '#4a6662')
      }
      for (let a = -9; a <= 9; a += 4.5) seg(c, sx + a, sb - 31, sx + a * 0.3, sb - 45, 'rgba(40,60,60,0.5)', 0.5)
      rect(c, sx - 2.4, sb - 52, 4.8, 7, '#e6dac2')
      disc(c, sx, sb - 52, 2.4, '#6a8a84', true)
      rect(c, sx - 0.4, sb - 59, 0.8, 5, '#d8c070')
      rect(c, sx - 1.6, sb - 57.4, 3.2, 0.7, '#d8c070')
      // Parlamento: uzun ak neogotik cephe, sık sivri kuleler, iki yanda dik kızıl damlı köşkler, ortada kaburgalı kızıl kubbe ve sivri
      const p0 = 6
      const p1 = 250
      const pt = river - 26
      rect(c, p0, pt, p1 - p0, 26, WHITE[0])
      rect(c, p0, pt, 12, 26, WHITE[1])
      rect(c, p0, river - 6, p1 - p0, 6, '#d8ccb4')
      for (let x = p0 + 2; x < p1 - 3; x += 4) {
        rect(c, x, river - 5, 2.4, 5, 'rgba(90,80,90,0.5)')
        disc(c, x + 1.2, river - 5, 1.2, 'rgba(90,80,90,0.5)', true)
      }
      for (let wy = pt + 4; wy < river - 9; wy += 6)
        for (let x = p0 + 3; x < p1 - 3; x += 3.6) {
          rect(c, x, wy, 1.6, 3.6, 'rgba(90,86,104,0.55)')
          rect(c, x + 0.4, wy - 0.8, 0.8, 0.8, 'rgba(90,86,104,0.55)')
        }
      for (let x = p0; x < p1; x += 3.6) {
        rect(c, x, pt - 4, 0.8, 4, WHITE[0])
        rect(c, x + 0.2, pt - 5.2, 0.4, 1.2, WHITE[2])
      }
      // kırmızı damlar
      const roof = (x0: number, x1: number, y: number, h: number) => {
        for (let i = 0; i < h; i += 0.5) {
          const k = i / h
          rect(c, x0 + k * 3, y - i, x1 - x0 - k * 6, 0.5, '#b4523e')
          rect(c, x0 + k * 3, y - i, (x1 - x0) * 0.2, 0.5, '#cc705a')
        }
      }
      roof(p0 + 4, p1 - 4, pt - 1, 5)
      for (const [kx, kw, kh] of [[p0 + 14, 22, 36], [p1 - 36, 22, 36], [p0 + 62, 14, 32], [p1 - 76, 14, 32]] as const) {
        rect(c, kx, river - kh, kw, kh, WHITE[0])
        rect(c, kx, river - kh, 4, kh, WHITE[1])
        rect(c, kx + kw - 1, river - kh, 1, kh, WHITE[2])
        for (let wy = river - kh + 4; wy < river - 8; wy += 6) for (let x = kx + 3; x < kx + kw - 3; x += 4) rect(c, x, wy, 1.6, 4, 'rgba(90,86,104,0.55)')
        for (let i = 0; i < 12; i += 0.5) {
          const hw = (kw / 2) * (1 - i / 12) + 0.3
          rect(c, kx + kw / 2 - hw, river - kh - i, hw * 2, 0.5, '#b4523e')
          rect(c, kx + kw / 2 - hw, river - kh - i, hw * 0.5, 0.5, '#d07a62')
        }
        for (const d of [0, kw]) {
          rect(c, kx + d - 0.8, river - kh - 8, 1.6, 8, WHITE[0])
          for (let i = 0; i < 4; i += 0.5) rect(c, kx + d - 0.8 + i * 0.2, river - kh - 8 - i, 1.6 - i * 0.4, 0.5, WHITE[2])
        }
      }
      const cx = (p0 + p1) / 2
      rect(c, cx - 16, river - 40, 32, 40, WHITE[0])
      rect(c, cx - 16, river - 40, 5, 40, WHITE[1])
      for (let i = 0; i < 8; i++) {
        rect(c, cx - 14 + i * 4, river - 36, 1.6, 10, 'rgba(90,86,104,0.6)')
        disc(c, cx - 13.2 + i * 4, river - 36, 0.8, 'rgba(90,86,104,0.6)', true)
      }
      for (let i = 0; i < 9; i++) rect(c, cx - 16 + i * 4, river - 44, 1, 4, WHITE[0])
      for (let dy = 0; dy < 22; dy += 0.5) {
        const k = dy / 22
        const hw = 15 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - k * 0.15)
        rect(c, cx - hw, river - 41 - dy, hw * 2, 0.5, '#a84e3a')
        rect(c, cx - hw, river - 41 - dy, hw * 0.55, 0.5, '#c86c54')
        rect(c, cx + hw * 0.65, river - 41 - dy, hw * 0.35, 0.5, '#843a2c')
      }
      for (let a = -12; a <= 12; a += 4) seg(c, cx + a, river - 42, cx + a * 0.3, river - 61, 'rgba(250,240,224,0.7)', 0.5)
      for (let i = 0; i < 26; i += 0.5) {
        const hw = 3 * (1 - i / 26) + 0.2
        rect(c, cx - hw, river - 62 - i, hw * 2, 0.5, WHITE[0])
        rect(c, cx - hw, river - 62 - i, hw * 0.5, 0.5, WHITE[1])
      }
      rect(c, cx - 0.3, river - 92, 0.6, 4, '#d8c070')
      // Zincirli Köprü: zafer kemeri biçimli iki taş ayak, sarkan zincirler, tabliye, uçlarda aslanlar
      const a0 = 270
      const t1 = 380
      const t2 = 560
      const a1 = 640
      const deck = river - 8
      const ptop = river - 40
      const chain = (x: number) => {
        if (x < t1) return ptop + 4 + (deck - 2 - ptop - 4) * ((t1 - x) / (t1 - a0)) ** 1.3
        if (x > t2) return ptop + 4 + (deck - 2 - ptop - 4) * ((x - t2) / (a1 - t2)) ** 1.3
        const m = (t1 + t2) / 2
        return ptop + 4 + (deck - 3 - ptop - 4) * (1 - ((x - m) / ((t2 - t1) / 2)) ** 2)
      }
      for (let x = a0; x < a1; x += 3) rect(c, x, chain(x), 0.4, deck - chain(x), 'rgba(80,80,90,0.45)')
      wire(c, a0, a1, chain, '#5a5a66', 1)
      wire(c, a0, a1, (x) => chain(x) + 1.6, '#6e6e7a', 1)
      rect(c, a0, deck, a1 - a0, 3, '#7a7a84')
      rect(c, a0, deck, a1 - a0, 0.8, '#a8a8b0')
      for (let x = a0; x < a1; x += 2.4) rect(c, x, deck - 2, 0.5, 2, '#5a5a66')
      for (const t of [t1, t2]) {
        rect(c, t - 12, ptop, 24, river - ptop, '#d8ccb4')
        rect(c, t - 12, ptop, 6, river - ptop, '#ece2cc')
        rect(c, t + 10, ptop, 2, river - ptop, '#a89a80')
        rect(c, t - 6, ptop + 12, 12, deck - ptop - 12, 'rgba(110,130,140,0.65)')
        disc(c, t, ptop + 12, 6, 'rgba(110,130,140,0.65)', true)
        rect(c, t - 13, ptop - 2, 26, 2.4, '#f2e8d4')
        rect(c, t - 12, ptop + 3, 24, 1, '#bcae94')
        rect(c, t - 3, ptop - 6, 6, 4, '#d8ccb4')
        rect(c, t - 2, ptop - 4.6, 4, 2, '#3e6a4e')
        rect(c, t - 13, river - 4, 26, 4, '#bcae94')
      }
      for (const lx of [a0 + 6, a1 - 10]) {
        rect(c, lx - 2, deck - 5, 8, 5, '#bcae94')
        rect(c, lx - 1, deck - 8, 6, 3, '#c8c0b0')
        disc(c, lx + 4, deck - 8.6, 1.6, '#c8c0b0')
      }
      // Tuna: geniş, yeşil-mavi, yansımalar; bir gezi teknesi
      rect(c, 0, river, LAYER_W, base - river + 2, '#6a9498')
      for (let y = river + 1; y < base; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - river) % 4 < 2 ? 'rgba(226,236,230,0.3)' : 'rgba(40,74,84,0.25)')
      for (let x = p0; x < p1; x += 6) rect(c, x, river + 2, 4, 3 + (x % 3), 'rgba(250,244,230,0.22)')
      rect(c, cx - 6, river + 2, 12, 6, 'rgba(180,82,62,0.25)')
      for (let i = 0; i < 26; i++) rect(c, (i * 53 + 11) % LAYER_W, river + 2 + (i % 5) * 2, 5 + (i % 3) * 4, 0.6, 'rgba(255,240,214,0.5)')
      rect(c, 0, river, LAYER_W, 1, '#e2ece8')
      rect(c, 300, river + 1, 44, 4, '#f4f0e8')
      rect(c, 300, river + 4, 44, 1.2, '#2a5a8a')
      rect(c, 306, river - 3, 30, 4, 'rgba(130,160,180,0.85)')
      rect(c, 306, river - 3.6, 30, 0.8, '#f4f0e8')
      // rıhtım
      rect(c, 0, base, LAYER_W, B - base, '#a49a88')
      rect(c, 0, base, LAYER_W, 1.4, '#d8ccb4')
      for (let x = 0; x < LAYER_W; x += 7) rect(c, x + ((x / 7) % 2) * 3, base + 2, 0.6, 4, 'rgba(70,64,56,0.45)')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base - 3, LAYER_W, 3, '#b4a88e')
      rect(c, 0, base - 3, LAYER_W, 0.8, '#dccfb2')
      for (let x = 0; x < LAYER_W; x += 6) rect(c, x, base - 2.2, 0.5, 2.2, 'rgba(80,70,56,0.4)')
      // Széchenyi Hamamı: sarı neobarok cephe, ak silmeler, kemerli pencereler; ortada yeşil bakır kubbe, yanlarda küçük kubbeler;
      // önde turkuaz havuz ve buğu
      const hx = 330
      const hb = base - 3
      const Y: [string, string, string] = ['#e8c45a', '#f6da82', '#b8943a']
      rect(c, hx - 58, hb - 30, 116, 30, Y[0])
      rect(c, hx - 58, hb - 30, 14, 30, Y[1])
      rect(c, hx + 56, hb - 30, 2, 30, Y[2])
      for (let x = hx - 54; x < hx + 52; x += 8) {
        rect(c, x, hb - 26, 4, 8, 'rgba(110,96,90,0.6)')
        disc(c, x + 2, hb - 26, 2, 'rgba(110,96,90,0.6)', true)
        rect(c, x - 0.5, hb - 29, 5, 0.8, '#fbf2dc')
        rect(c, x - 1.4, hb - 26, 0.8, 10, '#fbf2dc')
      }
      rect(c, hx - 59, hb - 31.4, 118, 1.6, '#fbf2dc')
      rect(c, hx - 59, hb - 17, 118, 1.2, '#fbf2dc')
      for (let x = hx - 58; x < hx + 58; x += 3) rect(c, x, hb - 34, 1.4, 2.6, '#fbf2dc')
      for (const [dx, rr] of [[-42, 7], [0, 14], [42, 7]] as const) {
        const by = hb - 34
        rect(c, hx + dx - rr * 0.7, by - 4, rr * 1.4, 4, Y[0])
        for (let dy = 0; dy < rr; dy += 0.5) {
          const hw = rr * 0.8 * Math.sqrt(Math.max(0, 1 - (dy / rr) ** 2))
          rect(c, hx + dx - hw, by - 4 - dy, hw * 2, 0.5, COPPER[0])
          rect(c, hx + dx - hw, by - 4 - dy, hw * 0.55, 0.5, COPPER[1])
          rect(c, hx + dx + hw * 0.65, by - 4 - dy, hw * 0.35, 0.5, COPPER[2])
        }
        rect(c, hx + dx - 1.2, by - rr - 8, 2.4, 4, COPPER[0])
        disc(c, hx + dx, by - rr - 8, 1.2, COPPER[0], true)
        rect(c, hx + dx - 0.3, by - rr - 12, 0.6, 3, '#e0c060')
      }
      rect(c, hx - 12, hb - 16, 24, 16, 'rgba(110,96,90,0.55)')
      disc(c, hx, hb - 16, 12, Y[1], true)
      disc(c, hx, hb - 16, 10, 'rgba(110,96,90,0.55)', true)
      // havuz ve buğu
      rect(c, hx - 52, hb - 5, 104, 5, '#5ac0c8')
      rect(c, hx - 52, hb - 5, 104, 1, '#f2ece0')
      for (let x = hx - 48; x < hx + 48; x += 7) rect(c, x, hb - 3, 4, 0.6, 'rgba(255,255,255,0.6)')
      for (let i = 0; i < 9; i++) {
        const px = hx - 46 + i * 11.4
        oval(c, px, hb - 10 - (i % 3) * 3, 5, 2.4, 'rgba(250,250,252,0.28)')
      }
      // Büyük Çarşı (Nagyvásárcsarnok): kızıl tuğla gotik kapı, Zsolnay çini kırma dam
      const mx = 572
      const mt = base - 30
      rect(c, mx - 52, mt, 104, 27, '#c4704e')
      rect(c, mx - 52, mt, 12, 27, '#d8896a')
      for (let x = mx - 48; x < mx + 48; x += 8) {
        rect(c, x, mt + 6, 4, 14, 'rgba(70,50,50,0.6)')
        disc(c, x + 2, mt + 6, 2, 'rgba(70,50,50,0.6)', true)
        rect(c, x - 0.6, mt + 4, 5.2, 0.8, '#f2e4c8')
      }
      rect(c, mx - 52, mt + 22, 104, 1, '#f2e4c8')
      zsolnayRoof(c, mx - 54, mx + 54, mt - 16, mt, (y) => {
        const k = (y - (mt - 16)) / 16
        return [mx - 30 - k * 24, mx + 30 + k * 24]
      })
      rect(c, mx - 54, mt - 0.8, 108, 1, '#7a3e2e')
      // ortada sivri alınlıklı kapı kulesi
      rect(c, mx - 12, mt - 10, 24, 37, '#c4704e')
      rect(c, mx - 12, mt - 10, 4, 37, '#d8896a')
      rect(c, mx - 6, mt + 4, 12, 23, 'rgba(70,50,50,0.65)')
      disc(c, mx, mt + 4, 6, 'rgba(70,50,50,0.65)', true)
      for (let i = 0; i < 14; i += 0.5) {
        const hw = 13 * (1 - i / 14)
        rect(c, mx - hw, mt - 10 - i, hw * 2, 0.5, i < 0.6 ? '#f2e4c8' : '#c4704e')
      }
      zsolnayRoof(c, mx - 12, mx + 12, mt - 24, mt - 11, (y) => {
        const k = (y - (mt - 24)) / 13
        return [mx - k * 11, mx + k * 11]
      }, 1.6)
      for (const d of [-13, 12]) {
        rect(c, mx + d, mt - 18, 1.6, 8, '#c4704e')
        rect(c, mx + d + 0.3, mt - 21, 1, 3, '#3e8a5a')
      }
      // sarı tramvay (2 numara, Tuna kıyısı)
      const tx = 410
      const tb = base - 3
      rect(c, tx, tb - 16, 56, 13, '#f2c232')
      rect(c, tx, tb - 16, 56, 1.4, '#fbe080')
      rect(c, tx, tb - 6, 56, 1.4, '#c89a1a')
      rect(c, tx + 1, tb - 17.6, 54, 1.6, '#f4f0e6')
      for (let i = 0; i < 7; i++) rect(c, tx + 3 + i * 7.4, tb - 13.6, 5.4, 5, '#4a5262')
      for (let i = 0; i < 7; i++) rect(c, tx + 3 + i * 7.4, tb - 13.6, 1.4, 5, '#8a96a8')
      rect(c, tx + 24, tb - 13.6, 5, 9.6, '#3a3a44')
      rect(c, tx + 54, tb - 12, 2, 1.6, '#fff0b0')
      for (const d of [8, 46]) {
        disc(c, tx + d, tb - 2.4, 2.4, '#2a2830')
        disc(c, tx + d, tb - 2.4, 0.9, '#9a9aa4')
      }
      seg(c, tx + 28, tb - 18, tx + 22, tb - 26, '#3a3a44', 0.6)
      seg(c, tx + 22, tb - 26, tx + 30, tb - 30, '#3a3a44', 0.6)
      rect(c, 396, tb - 31, 120, 0.5, '#3a3a44')
      // Tuna gezinti yolu fenerleri: koyu yeşil oymalı direk, üç kollu
      for (const lx of [34, 160, 262, 488]) {
        rect(c, lx - 1, base - 34, 2, 31, '#2e4a40')
        rect(c, lx - 1, base - 34, 0.6, 31, '#5a7a6e')
        rect(c, lx - 2.4, base - 7, 4.8, 4, '#2e4a40')
        for (const d of [-5, 0, 5]) {
          if (d) seg(c, lx, base - 32, lx + d, base - 35, '#2e4a40', 0.8)
          disc(c, lx + d, base - 37.4 - (d ? 0 : 2), 2, '#fff0c4')
          disc(c, lx + d - 0.6, base - 38 - (d ? 0 : 2), 0.8, '#fffaf0')
          rect(c, lx + d - 1.6, base - 40 - (d ? 0 : 2), 3.2, 0.8, '#2e4a40')
        }
      }
      // Tuna rıhtımının taş korkuluğu (Parlamento açıkta kalsın diye alçak)
      rect(c, 0, base - 9, 262, 6, '#c8bc9e')
      rect(c, 0, base - 9, 262, 1.2, '#ece0c2')
      for (let x = 2; x < 260; x += 4) {
        rect(c, x, base - 7.4, 1.6, 4.4, '#e2d6b8')
        rect(c, x + 1.2, base - 7.4, 0.5, 4.4, 'rgba(110,96,76,0.5)')
      }
      chestnut(c, 96, base - 3, 15, 8811)
      chestnut(c, 216, base - 3, 17, 8812)
      chestnut(c, 500, base - 3, 14, 8813)
    }),
  }
}

/* ── Düşmanlar: tür adları (çizimleri enemyDraw.ts) ───────────── */
const SNOWY: CityKey[] = ['sivas', 'ardahan', 'bayburt', 'erzurum']

/** Haritadaki düşman türünün o şehirdeki hayvanı (enemyDraw ve rehber aynı adı kullanır). */
export function enemySpecies(kind: 'ground' | 'fly' | 'hopper' | 'charger' | 'bat' | 'spiky' | 'magpie' | 'shark' | 'piranha' | 'aunt', city: CityKey): string {
  if (kind === 'aunt') return 'aunt'
  if (kind === 'magpie') return 'magpie'
  if (kind === 'shark') return 'shark'
  if (kind === 'piranha') return 'piranha'
  if (kind === 'hopper') return SNOWY.includes(city) ? 'hare' : 'frog'
  if (kind === 'charger') return 'ram'
  if (kind === 'bat') return 'bat'
  if (kind === 'spiky') return 'hedgehog'
  return kind === 'ground' ? CITY[city].enemyGround : CITY[city].enemyFly
}

export const CREATURE_NAMES: Record<string, string> = {
  gull: 'Gökçekuş', bee: 'Arı', raven: 'Kuzgun', mosquito: 'Sivrisinek', frog: 'Kurbağa', hare: 'Tavşan', ram: 'Koç', bat: 'Yarasa',
  hedgehog: 'Kirpi', boar: 'Yaban Domuzu', crab: 'Yengeç', pigeon: 'Güvercin', goat: 'Keçi', scorpion: 'Akrep', wolf: 'Gökçekurt',
  snake: 'Yılan', lizard: 'Kertenkele', rat: 'Fare', wasp: 'Eşek Arısı', magpie: 'Saksağan', shark: 'Esoli', piranha: 'Pirana',
  cat: 'Sokak Kedisi', flamingo: 'Flamingo', llama: 'Lama', angora: 'Ankara Keçisi', vanCat: 'Van Kedisi', lion: 'Hitit Aslanı', cow: 'İnek', kangal: 'Kangal', horse: 'At', partridge: 'Keklik', turtle: 'Caretta Caretta', aunt: 'Havuz Teyzesi',
  squirrel: 'Sincap', poodle: 'Kaniş', duck: 'Yeşilbaş Ördek', swan: 'Kuğu', peacock: 'Tavus Kuşu',
}

/** Aynı çizimin şehre göre doğru adı (Sakarya longozundaki kaplumbağa deniz kaplumbağası değildir) */
export const FRIEND_NAMES: Record<string, string> = { sakarya: 'Benekli Kaplumbağa' }

/* ── Amerika Defteri (12 Aralık 2026) ── */

function newyorkLayers(s: CityStyle, B: number): Layers {
  // gökdelen: gövde, ışık yanı, pencere ızgarası (akşam: kimi pencere sarı yanar), tepede setback ve anten
  const tower = (c: Ctx, x: number, base: number, w: number, h: number, body: string, lit: string, r: () => number, crown: 'flat' | 'step' | 'spire' = 'flat') => {
    rect(c, x, base - h, w, h, body)
    rect(c, x, base - h, w * 0.22, h, lit)
    for (let wy = base - h + 3; wy < base - 2; wy += 3)
      for (let wx = x + 1.2; wx < x + w - 1; wx += 2.2) rect(c, wx, wy, 1.1, 1.6, r() < 0.18 ? '#ffe4a0' : 'rgba(40,50,70,0.35)')
    if (crown === 'step') {
      rect(c, x + w * 0.15, base - h - 6, w * 0.7, 6, body)
      rect(c, x + w * 0.3, base - h - 11, w * 0.4, 5, body)
      rect(c, x + w * 0.48, base - h - 19, 0.8, 8, body)
    } else if (crown === 'spire') {
      for (let i = 0; i < 10; i += 0.5) rect(c, x + w / 2 - (w / 2) * (1 - i / 10), base - h - i, w * (1 - i / 10), 0.5, body)
      rect(c, x + w / 2 - 0.3, base - h - 18, 0.6, 8, lit)
    }
  }
  // su deposu: ahşap fıçı, konik dam, dört ayak
  const tank = (c: Ctx, x: number, top: number) => {
    for (const d of [-3, 3]) rect(c, x + d - 0.4, top + 7, 0.8, 5, '#3a2e2a')
    rect(c, x - 4, top, 8, 7, '#8a5a3a')
    rect(c, x - 4, top, 2, 7, '#aa7a52')
    for (const yy of [top + 2, top + 5]) rect(c, x - 4, yy, 8, 0.5, '#3a2e2a')
    for (let i = 0; i < 3; i += 0.5) rect(c, x - 4 + i * 1.3, top - i, 8 - i * 2.6, 0.5, '#5a3e2e')
  }
  return {
    far: layer((c) => {
      const r = rng(1883)
      const hz = B - 100
      // East River: gün batımı ışığı suda
      rect(c, 0, hz, LAYER_W, B - hz, '#7e9cb4')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(252,214,170,0.35)' : 'rgba(60,80,110,0.2)')
      // Manhattan silueti: uzak gökdelenler, Empire State ve Chrysler, ortada Özgürlük Anıtı uzakta
      for (let x = -4; x < LAYER_W; ) {
        const w = 8 + Math.floor(r() * 10)
        const h = 26 + Math.floor(r() * 46)
        tower(c, x, hz, w, h, '#8c94b4', '#a4acc8', r)
        x += w + Math.floor(r() * 3)
      }
      // Empire State: kademeli gövde, ince anten
      const ex = 210
      rect(c, ex - 12, hz - 80, 24, 80, '#7a7e9e')
      rect(c, ex - 12, hz - 80, 5, 80, '#989cbc')
      rect(c, ex - 8, hz - 100, 16, 20, '#7a7e9e')
      rect(c, ex - 5, hz - 112, 10, 12, '#7a7e9e')
      rect(c, ex - 2.4, hz - 120, 4.8, 8, '#7a7e9e')
      rect(c, ex - 0.5, hz - 140, 1, 20, '#989cbc')
      for (let wy = hz - 110; wy < hz - 2; wy += 3) for (let wx = ex - 10; wx < ex + 10; wx += 2.4) if ((wx * 3 + wy) % 5 < 1) rect(c, wx, wy, 1, 1.4, '#ffe4a0')
      // Chrysler: güneş ışınlı taç, iğne
      const cx = 420
      rect(c, cx - 8, hz - 86, 16, 86, '#848aa8')
      rect(c, cx - 8, hz - 86, 3.5, 86, '#a2a8c4')
      for (let i = 0; i < 5; i++) {
        const hw = 7 - i * 1.4
        rect(c, cx - hw, hz - 92 - i * 5, hw * 2, 5, '#c4c8dc')
        for (let k = -2; k <= 2; k++) disc(c, cx + k * hw * 0.4, hz - 88 - i * 5, 0.6, '#3a3e5a', true)
      }
      rect(c, cx - 0.4, hz - 132, 0.8, 16, '#d8dcec')
      // Özgürlük Anıtı: kaide, yeşil heykel, meşale
      const lx = 560
      rect(c, lx - 6, hz - 12, 12, 12, '#a49a8a')
      rect(c, lx - 4, hz - 18, 8, 6, '#a49a8a')
      rect(c, lx - 2, hz - 34, 4, 16, '#6aa88e')
      disc(c, lx, hz - 36, 1.8, '#6aa88e')
      seg(c, lx + 1.5, hz - 32, lx + 3.5, hz - 44, '#6aa88e', 1.2)
      disc(c, lx + 3.5, hz - 45, 1.2, '#ffd27a')
      for (let k = -2; k <= 2; k++) rect(c, lx + k * 0.9 - 0.2, hz - 39.5, 0.5, 1.6, '#6aa88e')
      mist(c, hz - 30, hz + 4, '252,214,180', 0, 0.4)
    }),
    mid: layer((c) => {
      const r = rng(1904)
      const base = B - 58
      // Lower East Side: tuğla apartmanlar, cephede zikzak yangın merdivenleri, çatılarda su depoları
      const BRICK = [['#9a4a3a', '#b8644e'], ['#7e5a4a', '#9a765e'], ['#a8664a', '#c48462'], ['#6a4a42', '#86645a']]
      for (let x = -6; x < LAYER_W; ) {
        const w = 22 + Math.floor(r() * 16)
        const h = 46 + Math.floor(r() * 30)
        const [body, lit] = BRICK[Math.floor(r() * BRICK.length)]
        rect(c, x, base - h, w, h, body)
        rect(c, x, base - h, 3, h, lit)
        for (let wy = base - h + 4; wy < base - 6; wy += 7)
          for (let wx = x + 3; wx < x + w - 3; wx += 5) {
            rect(c, wx - 0.4, wy - 0.4, 2.8, 4.2, '#e8dcc8')
            rect(c, wx, wy, 2, 3.4, r() < 0.2 ? '#ffd88a' : '#3a3444')
          }
        rect(c, x - 1, base - h - 1.5, w + 2, 1.5, '#4a3a36')
        // yangın merdiveni: kat kat sahanlık ve aralarında çapraz merdiven
        if (r() < 0.7) {
          const fx = x + w * 0.3
          for (let fy = base - h + 10; fy < base - 10; fy += 7) {
            rect(c, fx - 1, fy, w * 0.45, 0.8, '#2a2e2a')
            for (let k = 0; k < w * 0.45; k += 1.5) rect(c, fx - 1 + k, fy - 2.5, 0.4, 2.5, '#2a2e2a')
            seg(c, fx + 1, fy + 0.8, fx + w * 0.36, fy + 7, '#2a2e2a', 0.6)
          }
        }
        if (r() < 0.45) tank(c, x + w * 0.7, base - h - 13)
        x += w + Math.floor(r() * 2)
      }
      // sokak: sarı taksi, yangın musluğu, metro girişinin yeşil feneri
      rect(c, 0, base, LAYER_W, B - base, '#5a5a62')
      rect(c, 0, base, LAYER_W, 1, '#8a8a92')
      for (const tx of [120, 470]) {
        rect(c, tx - 11, base - 7, 22, 5, '#f2c232')
        rect(c, tx - 7, base - 11, 13, 4, '#f2c232')
        rect(c, tx - 6, base - 10.4, 5, 2.8, '#4a5a6a')
        rect(c, tx, base - 10.4, 5, 2.8, '#4a5a6a')
        rect(c, tx - 11, base - 7, 22, 1, '#fbe08a')
        for (let k = 0; k < 5; k++) rect(c, tx - 9 + k * 4, base - 5, 2, 0.8, k % 2 ? '#2a2a2a' : '#f8f0d8')
        rect(c, tx - 2, base - 12.5, 4, 1.5, '#f8f0d8')
        for (const d of [-7, 7]) disc(c, tx + d, base - 2, 2, '#222226')
      }
      const sx = 320
      rect(c, sx - 1, base - 18, 2, 18, '#2e5a3a')
      disc(c, sx, base - 20, 2.4, '#6ad08a')
      rect(c, sx - 8, base - 6, 16, 6, '#2e5a3a')
      rect(c, sx - 6, base - 5, 12, 5, '#1e2a24')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // kaldırım: gri beton plakalar, bordür
      rect(c, 0, base, LAYER_W, 6, '#b8b4ac')
      for (let x = 0; x < LAYER_W; x += 12) rect(c, x, base, 0.6, 6, 'rgba(90,86,80,0.5)')
      rect(c, 0, base, LAYER_W, 0.8, '#dedad2')
      // kahverengi taş evin basamakları (stoop), dökme demir korkuluk
      for (const bx of [30, 330]) {
        rect(c, bx, base - 30, 60, 30, '#7a5440')
        rect(c, bx, base - 30, 8, 30, '#946a52')
        for (let i = 0; i < 5; i++) rect(c, bx + 62 + i * 3, base - 15 + i * 3, 16 - i * 3, 3, '#8a624c')
        seg(c, bx + 62, base - 22, bx + 78, base - 4, '#1e1e22', 0.8)
        for (let i = 0; i < 4; i++) rect(c, bx + 64 + i * 4, base - 20 + i * 4, 0.6, 5, '#1e1e22')
        rect(c, bx + 40, base - 26, 10, 26, '#3a2a24')
        rect(c, bx + 41, base - 25, 8, 3, '#ffd88a')
        for (const wx of [bx + 8, bx + 22]) {
          rect(c, wx, base - 24, 9, 12, '#e8dcc8')
          rect(c, wx + 1, base - 23, 7, 10, '#3a3444')
        }
      }
      // sokak lambası ve ağaç: gingko
      for (const lx of [220, 560]) {
        rect(c, lx - 0.8, base - 44, 1.6, 44, '#2a2e34')
        rect(c, lx - 0.8, base - 44, 8, 1.2, '#2a2e34')
        rect(c, lx + 5, base - 43, 4, 2, '#ffe4a0')
      }
      for (const [gx, gr] of [[260, 14], [610, 12]] as const) {
        rect(c, gx - 1, base - gr * 1.6, 2, gr * 1.6, '#4a3a2e')
        oval(c, gx, base - gr * 2, gr * 0.9, gr * 0.7, '#5a8a3a', 0.15, gx)
        oval(c, gx - 2, base - gr * 2.2, gr * 0.5, gr * 0.35, '#8ab04a', 0.15, gx + 1)
      }
      // hot dog arabası: şemsiye
      const hx = 480
      rect(c, hx - 10, base - 12, 20, 10, '#d8d8dc')
      rect(c, hx - 10, base - 12, 20, 1.2, '#f4f4f6')
      for (const d of [-6, 6]) disc(c, hx + d, base - 2, 2, '#2a2a2e')
      rect(c, hx - 0.4, base - 30, 0.8, 18, '#5a5a5e')
      for (let i = 0; i < 4; i += 0.5) rect(c, hx - 12 + i * 1.5, base - 30 - i, 24 - i * 3, 0.5, i % 1 ? '#e84a3a' : '#f2c84a')
    }),
  }
}

function meksikoLayers(s: CityStyle, B: number): Layers {
  // basamaklı piramit: her basamakta ışık yanı, ortada merdiven
  const pyramid = (c: Ctx, x: number, base: number, w: number, tiers: number, th: number, body: string, lit: string, dark: string) => {
    for (let i = 0; i < tiers; i++) {
      const hw = (w / 2) * (1 - i / (tiers + 1))
      const y = base - (i + 1) * th
      rect(c, x - hw, y, hw * 2, th, body)
      rect(c, x - hw, y, hw * 0.5, th, lit)
      rect(c, x - hw, y + th - 0.6, hw * 2, 0.6, dark)
    }
    rect(c, x - w * 0.06, base - tiers * th, w * 0.12, tiers * th, dark)
    for (let y = base - tiers * th; y < base; y += 1.4) rect(c, x - w * 0.06, y, w * 0.12, 0.5, lit)
  }
  // papel picado: iki direk arasında sarkan delikli kâğıt bayraklar
  const picado = (c: Ctx, x0: number, x1: number, y0: number) => {
    const COL = ['#e8467a', '#f4a43a', '#46a8d8', '#8ac43a', '#a85ad0', '#f2d43a']
    const sag = (x: number) => y0 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 6
    wire(c, x0, x1, sag, '#4a3e3e', 1)
    for (let x = x0 + 2; x < x1 - 5; x += 6) {
      const y = sag(x) + 0.5
      const col = COL[Math.floor(x / 6) % COL.length]
      rect(c, x, y, 5, 5, col)
      rect(c, x + 1.5, y + 1.5, 2, 2, 'rgba(255,255,255,0.35)')
      for (let k = 0; k < 5; k += 1.2) rect(c, x + k, y + 5, 0.6, 0.8, col)
    }
  }
  return {
    far: layer((c) => {
      const hz = B - 110
      // volkanlar: Popocatépetl ve Iztaccíhuatl, karlı doruklar, tüten duman
      const ridge = (x: number) => hz - 10 - 52 * Math.exp(-(((x - 150) / 70) ** 2)) - 34 * Math.exp(-(((x - 330) / 110) ** 2)) - 3 * Math.sin(x / 23)
      ridgeFill(c, ridge, hz + 2, '#b4a6c4', '#9a8eb0', '#fcd8c0', 0, LAYER_W, 6, '#a69abc', 6)
      for (let x = 100; x < 200; x += 1) {
        const y = ridge(x)
        if (y < hz - 44) rect(c, x, y, 1, Math.min(10, hz - 44 - y + 3), '#f4f0f6')
      }
      for (let x = 260; x < 400; x += 1) {
        const y = ridge(x)
        if (y < hz - 34) rect(c, x, y, 1, Math.min(6, hz - 34 - y + 2), '#f4f0f6')
      }
      for (let i = 0; i < 6; i++) disc(c, 150 + i * 4, hz - 66 - i * 5, 3 + i * 1.2, `rgba(236,228,236,${0.5 - i * 0.06})`)
      // Güneş Piramidi uzakta, ovada
      pyramid(c, 520, hz + 2, 110, 5, 7, '#b08a74', '#caa48a', '#8a6a5a')
      pyramid(c, 600, hz + 2, 50, 4, 5, '#a8826e', '#c09a82', '#866654')
      rect(c, 0, hz + 1, LAYER_W, B - hz, '#c4a884')
      mist(c, hz - 30, hz + 4, '252,216,190', 0, 0.42)
    }),
    mid: layer((c) => {
      const r = rng(1521)
      const base = B - 58
      // Zócalo: Metropolitan Katedrali'nin çan kuleleri, kubbe; yanında renkli koloni evleri
      const kx = 200
      rect(c, kx - 40, base - 40, 80, 40, '#c8a890')
      rect(c, kx - 40, base - 40, 14, 40, '#dcc0a8')
      for (const dx of [-40, 26]) {
        rect(c, kx + dx, base - 70, 14, 70, '#c8a890')
        rect(c, kx + dx, base - 70, 4, 70, '#dcc0a8')
        for (let dy = 0; dy < 10; dy += 0.5) {
          const hw = 6 * Math.sqrt(Math.max(0, 1 - (dy / 10) ** 2))
          rect(c, kx + dx + 7 - hw, base - 70 - dy, hw * 2, 0.5, '#b8987e')
        }
        rect(c, kx + dx + 4, base - 62, 6, 8, '#5a4a4a')
        disc(c, kx + dx + 7, base - 62, 3, '#5a4a4a', true)
      }
      for (let dy = 0; dy < 16; dy += 0.5) {
        const hw = 13 * Math.sqrt(Math.max(0, 1 - (dy / 16) ** 2))
        rect(c, kx - hw, base - 40 - dy, hw * 2, 0.5, '#9aa8a0')
        rect(c, kx - hw, base - 40 - dy, hw * 0.5, 0.5, '#b8c4bc')
      }
      rect(c, kx - 8, base - 22, 16, 22, '#7a5a4a')
      disc(c, kx, base - 22, 8, '#7a5a4a', true)
      // koloni evleri: pembe, sarı, mavi, kobalt; düz dam, demir balkon
      const COL = [['#e86a8a', '#f48aa6'], ['#f2c24a', '#fad874'], ['#4a8ad0', '#6aa6e4'], ['#e8763a', '#f49a62'], ['#6ab08a', '#8ac8a4']]
      for (let x = -6; x < LAYER_W; ) {
        const w = 18 + Math.floor(r() * 10)
        const h = 22 + Math.floor(r() * 14)
        if (Math.abs(x + w / 2 - kx) > 56) {
          const [body, lit] = COL[Math.floor(r() * COL.length)]
          rect(c, x, base - h, w, h, body)
          rect(c, x, base - h, 3, h, lit)
          rect(c, x - 0.5, base - h - 1.5, w + 1, 1.5, '#f4ece0')
          for (let wx = x + 3; wx < x + w - 3; wx += 6) {
            rect(c, wx, base - h + 5, 3, 6, '#3a3040')
            rect(c, wx - 1, base - h + 11, 5, 0.6, '#2a2a2e')
            for (let k = 0; k < 5; k += 1.2) rect(c, wx - 1 + k, base - h + 9.5, 0.4, 1.6, '#2a2a2e')
            rect(c, wx, base - 9, 3, 9, '#5a3e30')
          }
        }
        x += w
      }
      picado(c, 30, 140, base - 30)
      picado(c, 280, 420, base - 28)
      rect(c, 0, base, LAYER_W, B - base, '#a88a6a')
      rect(c, 0, base, LAYER_W, 1, '#d8bc98')
      // çok büyük bayrak direği
      rect(c, kx + 90, base - 80, 1.2, 80, '#8a8a8e')
      rect(c, kx + 91, base - 80, 18, 4, '#2a8a4a')
      rect(c, kx + 97, base - 80, 6, 4, '#f4f0ea')
      rect(c, kx + 103, base - 80, 6, 4, '#d83a3a')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // tezontle taş kaldırım: kızıl volkan taşı
      rect(c, 0, base, LAYER_W, 6, '#9a4e3e')
      for (let x = 0; x < LAYER_W; x += 3) rect(c, x + ((x * 7) % 2), base + 1 + ((x * 3) % 4), 2, 1.2, 'rgba(60,24,20,0.45)')
      rect(c, 0, base, LAYER_W, 0.8, '#c87a62')
      // trajinera kıyıda: boyalı kemer, çiçek adı
      const tx = 120
      rect(c, tx - 30, base - 6, 60, 6, '#2a8a6a')
      rect(c, tx - 30, base - 6, 60, 1.2, '#f2c24a')
      rect(c, tx - 26, base - 26, 52, 4, '#e8467a')
      for (let k = 0; k < 7; k++) disc(c, tx - 22 + k * 7.4, base - 24, 1.4, ['#f4a43a', '#f4f0ea', '#46a8d8'][k % 3])
      for (const d of [-25, 24]) rect(c, tx + d, base - 22, 1.2, 16, '#f2c24a')
      // nopal (dikenli incir) ve maguey
      for (const nx of [260, 540]) {
        rect(c, nx - 1, base - 10, 2, 10, '#5a7a3a')
        oval(c, nx, base - 14, 4, 6, '#5a9a4a', 0.1, nx)
        oval(c, nx - 6, base - 20, 3.5, 5, '#6aaa5a', 0.1, nx + 1)
        oval(c, nx + 5, base - 22, 3.5, 5, '#5a9a4a', 0.1, nx + 2)
        for (let k = 0; k < 4; k++) disc(c, nx - 6 + k * 4, base - 26 + (k % 2) * 3, 1, '#e8467a')
      }
      for (let i = 0; i < 9; i++) seg(c, 420, base, 420 + (i - 4) * 4, base - 18 + Math.abs(i - 4) * 2.5, '#6a9a8a', 1.4)
      // cempasúchil saksıları ve şeker kafatası sunak
      for (let i = 0; i < 6; i++) {
        const gx = 300 + i * 9
        rect(c, gx, base - 4, 6, 4, '#b8583a')
        for (let k = 0; k < 3; k++) disc(c, gx + 1 + k * 2, base - 6 - (k % 2), 1.6, '#f49a1a')
      }
      const ax = 600
      rect(c, ax - 14, base - 12, 28, 12, '#7a3a8a')
      rect(c, ax - 14, base - 12, 28, 1.2, '#e8467a')
      for (const d of [-8, 0, 8]) {
        disc(c, ax + d, base - 16, 3, '#f4f0ea')
        disc(c, ax + d - 1, base - 16.5, 0.8, '#3a3040')
        disc(c, ax + d + 1, base - 16.5, 0.8, '#3a3040')
      }
      for (const d of [-12, 12]) {
        rect(c, ax + d - 0.6, base - 20, 1.2, 6, '#f4f0ea')
        disc(c, ax + d, base - 21, 1, '#ffd27a')
      }
    }),
  }
}

/** Cusco: arkada And Dağları'nın mor-mavi sıraları, karlı Ausangate ve katman katman renkli Vinicunca (Gökkuşağı Dağı); ortada yeşil yamaçta
 *  İnka setleri (andenes), kiremit damlı badanalı evler, mavi ahşap balkonlar, iki çan kuleli katedral, tepede kollarını açmış Cristo Blanco
 *  ve gökkuşağı renkli şehir bayrağı; önde harçsız çok köşeli İnka duvarı, ipte asılı And dokumaları, sardunya saksıları */
function cuscoLayers(s: CityStyle, B: number): Layers {
  // çok köşeli İnka taşı: gövde, sol üstte ışık, harçsız ince derz
  const incaStone = (c: Ctx, x: number, y: number, w: number, h: number, body: string, lit: string, seam: string) => {
    rect(c, x, y, w, h, body)
    rect(c, x + 0.6, y + 0.6, w * 0.45, 0.8, lit)
    rect(c, x + 0.6, y + 0.6, 0.8, h * 0.5, lit)
    rect(c, x, y + h - 0.5, w, 0.5, seam)
    rect(c, x + w - 0.5, y, 0.5, h, seam)
    // köşeler pahlı: İnka taşının yastık gibi şişkin yüzü
    rect(c, x, y, 0.8, 0.8, seam)
    rect(c, x + w - 0.8, y + h - 0.8, 0.8, 0.8, seam)
  }
  const RAINBOW = ['#e0303a', '#f08a2a', '#f2d23a', '#4aa84a', '#3ab0e0', '#2a5ab0', '#7a4aa8']
  return {
    far: layer((c) => {
      const hz = B - 108
      // en uzak sıra: karlı Ausangate
      const peak = (x: number) => hz - 16 - 60 * Math.exp(-(((x - 470) / 62) ** 2)) - 22 * Math.exp(-(((x - 120) / 90) ** 2)) - 3 * Math.sin(x / 17)
      ridgeFill(c, peak, hz + 2, '#a4a6cc', '#8a8cb6', '#f4ecf4', 0, LAYER_W, 6, '#9698c2', 6)
      for (let x = 380; x < 560; x += 1) {
        const y = peak(x)
        if (y < hz - 44) rect(c, x, y, 1, Math.min(14, hz - 44 - y + 4), x < 470 ? '#fbf8fc' : '#dcdcf0')
      }
      for (let x = 60; x < 190; x += 1) {
        const y = peak(x)
        if (y < hz - 30) rect(c, x, y, 1, Math.min(5, hz - 30 - y + 2), '#f4f2fa')
      }
      // Vinicunca: kırmızı, okra, turkuaz, mor şeritli yamaç
      const rb = (x: number) => hz - 8 - 30 * Math.exp(-(((x - 260) / 70) ** 2)) - 2 * Math.sin(x / 9)
      const BANDS = ['#b85a4e', '#d89a5a', '#e8c47a', '#7ab0a0', '#a8687a', '#c4785a']
      for (let x = 170; x < 350; x++) {
        const y = rb(x)
        if (y >= hz) continue
        for (let k = 0; y + k * 3 < hz + 2; k++) {
          const band = Math.floor(k + Math.sin(x * 0.045) * 1.4 + 6) % BANDS.length
          rect(c, x, y + k * 3, 1, 3, BANDS[band])
        }
        if (rb(x + 4) - rb(x - 4) < 0) rect(c, x, y, 1, 1, 'rgba(255,240,220,0.7)')
      }
      // yakın sıra: mavi-yeşil dağ
      const near = (x: number) => hz + 4 - 18 * Math.sin(x / 70 + 1) - 8 * Math.sin(x / 23)
      ridgeFill(c, near, hz + 30, '#7a9a8a', '#5e7e78', null, 0, LAYER_W, 6, '#6a8a80', 8)
      rect(c, 0, hz + 22, LAYER_W, B - hz, '#6a8a6e')
      mist(c, hz - 30, hz + 8, '248,230,200', 0, 0.36)
    }),
    mid: layer((c) => {
      const r = rng(5151)
      const base = B - 58
      // yeşil yamaç ve İnka setleri: basamak basamak yatay setler, her setin ön yüzü gri taş
      const slope = (x: number) => base - 54 + 20 * Math.sin(x / 90) + 6 * Math.sin(x / 31)
      for (let x = 0; x < LAYER_W; x++) {
        const y = slope(x)
        rect(c, x, y, 1, base - y + 2, '#6e9656')
        rect(c, x, y, 1, 1.2, '#9cc47a')
        for (let sy = y + 6; sy < base - 10; sy += 7) {
          rect(c, x, sy, 1, 1.4, '#8a8a7a')
          rect(c, x, sy - 0.6, 1, 0.6, '#a6c886')
        }
      }
      // Cristo Blanco: tepede kollarını açmış beyaz heykel
      const cx = 92
      const cy = slope(cx)
      rect(c, cx - 1.5, cy - 20, 3, 18, '#f4f0ea')
      rect(c, cx - 1.5, cy - 20, 1, 18, '#ffffff')
      rect(c, cx - 8, cy - 17, 16, 1.6, '#f4f0ea')
      disc(c, cx, cy - 22, 1.6, '#f4f0ea')
      rect(c, cx - 3, cy - 3, 6, 3, '#c8c0b4')
      // badanalı evler, kiremit damlar, mavi balkonlar (yamaca tırmanır)
      const roof = (x: number, y: number, w: number) => {
        for (let k = 0; k < 4; k += 0.5) rect(c, x - 1 + k * 0.25, y - k, w + 2 - k * 0.5, 0.5, k < 1 ? '#b8563a' : '#c8683e')
        for (let tx = x; tx < x + w; tx += 2) rect(c, tx, y - 3.5, 0.5, 3.5, 'rgba(90,30,20,0.35)')
      }
      const kx = 330
      for (let x = -4; x < LAYER_W; ) {
        const w = 16 + Math.floor(r() * 10)
        const h = 14 + Math.floor(r() * 12)
        const far = Math.abs(x + w / 2 - kx) < 64
        if (!far) {
          const y0 = base - h
          rect(c, x, y0, w, h, '#f2ece0')
          rect(c, x, y0, 2.5, h, '#fffaf0')
          rect(c, x + w - 1, y0, 1, h, '#d4cab8')
          // alt kat İnka taşı
          for (let sx = x; sx < x + w; sx += 4) rect(c, sx, base - 5, 3.6, 5, sx % 8 ? '#8a847a' : '#9a948a')
          roof(x, y0, w)
          for (let wx = x + 3; wx < x + w - 4; wx += 7) {
            rect(c, wx, y0 + 4, 4, 5, '#3a3a44')
            // mavi ahşap balkon
            rect(c, wx - 1, y0 + 8, 6, 3, '#3e6e9e')
            rect(c, wx - 1, y0 + 8, 6, 0.8, '#6a9ac8')
            for (let k = 0; k < 6; k += 1.5) rect(c, wx - 0.6 + k, y0 + 8.8, 0.5, 2.2, '#24466e')
            rect(c, wx + 0.5, base - 9, 3, 9, '#3e6e9e')
          }
        }
        x += w
      }
      // katedral: kırmızımsı andezit, iki çan kulesi, ortada kapı
      const fx = kx - 34
      const stone = '#9a7a6a'
      const stoneLit = '#b8968a'
      rect(c, fx, base - 44, 68, 44, stone)
      rect(c, fx, base - 44, 10, 44, stoneLit)
      for (let y = base - 44; y < base; y += 4) rect(c, fx, y, 68, 0.5, 'rgba(60,40,36,0.35)')
      for (const dx of [0, 54]) {
        rect(c, fx + dx, base - 74, 14, 30, stone)
        rect(c, fx + dx, base - 74, 4, 30, stoneLit)
        rect(c, fx + dx + 4, base - 68, 6, 9, '#4a3a3a')
        disc(c, fx + dx + 7, base - 68, 3, '#4a3a3a', true)
        rect(c, fx + dx - 1, base - 75, 16, 1.5, '#c8a898')
        for (let dy = 0; dy < 9; dy += 0.5) {
          const hw = 6 * Math.sqrt(Math.max(0, 1 - (dy / 9) ** 2))
          rect(c, fx + dx + 7 - hw, base - 75 - dy, hw * 2, 0.5, '#8a6a5a')
        }
        rect(c, fx + dx + 6.4, base - 88, 1.2, 5, '#e8d8a8')
        rect(c, fx + dx + 5, base - 86.5, 4, 1, '#e8d8a8')
      }
      rect(c, fx + 26, base - 24, 16, 24, '#5a3a2e')
      disc(c, fx + 34, base - 24, 8, '#5a3a2e', true)
      rect(c, fx + 18, base - 36, 32, 1.4, '#c8a898')
      disc(c, fx + 34, base - 30, 3, '#c8a898')
      // gökkuşağı renkli Cusco bayrağı
      const px = fx + 96
      rect(c, px, base - 70, 1.2, 70, '#8a8a8e')
      const wave = (k: number) => Math.sin(k * 0.5) * 1.2
      for (let i = 0; i < RAINBOW.length; i++) for (let k = 0; k < 22; k++) rect(c, px + 1.2 + k, base - 70 + i * 2 + wave(k), 1, 2, RAINBOW[i])
      rect(c, 0, base, LAYER_W, B - base, '#8a8478')
      rect(c, 0, base, LAYER_W, 1, '#b8b2a4')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // harçsız çok köşeli İnka duvarı (alçak)
      const r = rng(1532)
      for (let x = 0; x < LAYER_W; ) {
        const w = 6 + Math.floor(r() * 7)
        let y = base - 14
        while (y < base) {
          const h = Math.min(base - y, 4 + Math.floor(r() * 4))
          incaStone(c, x, y, w - 0.5, h, r() > 0.5 ? '#8a847c' : '#7a746e', '#b0aa9e', '#4a4642')
          y += h
        }
        x += w
      }
      rect(c, 0, base - 14.6, LAYER_W, 0.8, '#b8b2a6')
      // on iki köşeli taş: duvarın ortasında, köşe köşe büyük taş
      const tx = 210
      const twelve = [0, 2, 3, 0, 7, -1, 11, 0, 14, 3, 15, 7, 13, 11, 9, 13, 4, 13, 1, 11, -1, 7, -1, 3]
      c.fillStyle = '#868076'
      c.beginPath()
      for (let i = 0; i < twelve.length; i += 2) c.lineTo(tx + twelve[i], base - 14 + twelve[i + 1])
      c.closePath()
      c.fill()
      c.strokeStyle = '#3e3a36'
      c.lineWidth = 0.7
      c.stroke()
      rect(c, tx + 2, base - 12, 6, 1, '#b4ae9e')
      // ipte asılı And dokumaları (aguayo): kırmızı zemin, şerit şerit desen
      const line = (x0: number, x1: number, y0: number) => wire(c, x0, x1, (x) => y0 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 4, '#4a3a2e', 1)
      line(330, 470, base - 34)
      for (let i = 0; i < 4; i++) {
        const ax = 342 + i * 32
        const ay = base - 33 + Math.sin(((ax + 8 - 330) / 140) * Math.PI) * 4
        const COL = [['#c8323a', '#f2c232', '#2aa8a0'], ['#2a6ab0', '#f08a2a', '#f4ece0'], ['#7a3a8a', '#e8467a', '#f2c232'], ['#d8582a', '#2a8a5a', '#f4ece0']][i]
        rect(c, ax, ay, 18, 16, COL[0])
        for (let k = 2; k < 16; k += 3) rect(c, ax, ay + k, 18, 1, k % 2 ? COL[1] : COL[2])
        for (let k = 1; k < 18; k += 4) rect(c, ax + k, ay + 7, 2, 2, COL[2])
        for (let k = 0; k < 18; k += 1.5) rect(c, ax + k, ay + 16, 0.6, 2, COL[1])
      }
      // sardunya saksıları ve ichu otu
      for (let i = 0; i < 5; i++) {
        const gx = 40 + i * 11
        rect(c, gx, base - 19, 7, 5, '#b8583a')
        rect(c, gx, base - 19, 7, 1, '#d8784a')
        for (let k = 0; k < 3; k++) disc(c, gx + 1.5 + k * 2, base - 21 - (k % 2), 1.6, k % 2 ? '#e8467a' : '#d8323a')
        disc(c, gx + 3, base - 19.5, 1.4, '#4a8a3a')
      }
      for (const ix of [150, 560, 610]) for (let i = 0; i < 9; i++) seg(c, ix, base, ix + (i - 4) * 2.4, base - 12 + Math.abs(i - 4) * 1.6, i % 2 ? '#c8b06a' : '#a8904a', 1)
    }),
  }
}

function havanaLayers(s: CityStyle, B: number): Layers {
  // eski Amerikan arabası: yuvarlak hatlı gövde, krom tampon, beyaz yanaklı teker
  const car = (c: Ctx, x: number, base: number, body: string, lit: string) => {
    rect(c, x - 14, base - 8, 28, 5, body)
    for (let i = 0; i < 4; i += 0.5) rect(c, x - 8 + i, base - 8 - i, 16 - i * 2, 0.5, body)
    rect(c, x - 6, base - 11, 5, 2.4, '#bcd4e0')
    rect(c, x + 1, base - 11, 5, 2.4, '#bcd4e0')
    rect(c, x - 14, base - 8, 28, 1, lit)
    rect(c, x - 15, base - 4, 30, 1, '#e4e4ea')
    for (const d of [-8, 8]) {
      disc(c, x + d, base - 2, 2.4, '#222226')
      disc(c, x + d, base - 2, 1.2, '#f4f4f0')
    }
  }
  return {
    far: layer((c) => {
      const hz = B - 104
      // Florida Boğazı: berrak turkuaz, köpük çizgileri
      rect(c, 0, hz, LAYER_W, B - hz, '#4ab0c4')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(220,248,250,0.35)' : 'rgba(30,110,130,0.2)')
      for (let i = 0; i < 20; i++) rect(c, (i * 83 + 11) % LAYER_W, hz + 4 + (i % 6) * 3, 6 + (i % 3) * 4, 0.6, 'rgba(255,255,255,0.75)')
      // El Morro: kayalık burnun üstünde kale, deniz feneri
      const mx = 470
      ridgeFill(c, (x) => hz - 4 - 10 * Math.exp(-(((x - mx) / 60) ** 2)), hz + 1, '#b4a68a', '#9a8e74', '#fce4c0', mx - 120, mx + 120, 5, '#a89c80', 4)
      rect(c, mx - 40, hz - 26, 80, 14, '#d8c8a2')
      rect(c, mx - 40, hz - 26, 14, 14, '#ecdcb8')
      for (let i = 0; i < 14; i++) rect(c, mx - 40 + i * 6, hz - 28, 3.6, 2, '#d8c8a2')
      rect(c, mx + 10, hz - 62, 9, 36, '#ece4d0')
      rect(c, mx + 10, hz - 62, 3, 36, '#fffaf0')
      rect(c, mx + 8.5, hz - 64, 12, 2, '#c8bca2')
      rect(c, mx + 11.5, hz - 70, 6, 6, '#f4e8b0')
      rect(c, mx + 12, hz - 72, 5, 2, '#7a5a3a')
      for (let i = 0; i < 4; i++) seg(c, mx + 14.5, hz - 67, mx + 14.5 - 30 + i * 4, hz - 72 + i * 2, 'rgba(255,240,180,0.25)', 1.2)
      mist(c, hz - 26, hz + 4, '255,230,200', 0, 0.38)
    }),
    mid: layer((c) => {
      const r = rng(1519)
      const base = B - 58
      // Habana Vieja: pastel koloni cepheleri, kemerli revak, demir balkonlar, Capitolio kubbesi
      const kx = 300
      rect(c, kx - 50, base - 30, 100, 30, '#e8e0cc')
      rect(c, kx - 50, base - 30, 16, 30, '#f8f2e2')
      for (let i = 0; i < 12; i++) rect(c, kx - 46 + i * 8, base - 26, 2, 26, '#c8bca2')
      rect(c, kx - 16, base - 44, 32, 14, '#e8e0cc')
      for (let dy = 0; dy < 26; dy += 0.5) {
        const k = dy / 26
        const hw = 14 * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.2 * k)
        rect(c, kx - hw, base - 44 - dy, hw * 2, 0.5, '#e4dcc4')
        rect(c, kx - hw, base - 44 - dy, hw * 0.5, 0.5, '#fbf6e8')
        rect(c, kx + hw * 0.6, base - 44 - dy, hw * 0.4, 0.5, '#c8bca2')
      }
      rect(c, kx - 1, base - 76, 2, 6, '#e4dcc4')
      disc(c, kx, base - 77, 1.4, '#e4dcc4')
      const COL = [['#f29ab4', '#f8bccc', '#c46a84'], ['#7ec8d8', '#a4dce8', '#4e98a8'], ['#f6d46a', '#fae496', '#c4a23a'], ['#9ad48a', '#bce4ae', '#6aa45a'], ['#f4a46a', '#f8c496', '#c4743a']]
      for (let x = -6; x < LAYER_W; ) {
        const w = 22 + Math.floor(r() * 12)
        const h = 26 + Math.floor(r() * 16)
        if (Math.abs(x + w / 2 - kx) > 58) {
          const [body, lit, dark] = COL[Math.floor(r() * COL.length)]
          rect(c, x, base - h, w, h, body)
          rect(c, x, base - h, 3, h, lit)
          rect(c, x - 0.5, base - h - 2, w + 1, 2, '#f8f2e2')
          // revak kemerleri
          for (let ax = x + 2; ax < x + w - 6; ax += 7) {
            rect(c, ax, base - 9, 5, 9, dark)
            disc(c, ax + 2.5, base - 9, 2.5, dark, true)
          }
          // uzun kepenkli pencereler ve demir balkon
          for (let wx = x + 3; wx < x + w - 4; wx += 7) {
            rect(c, wx, base - h + 4, 4, 8, r() < 0.5 ? '#3a7a8a' : '#4a3a3a')
            for (let k = 0; k < 8; k += 1.2) rect(c, wx, base - h + 4 + k, 4, 0.4, 'rgba(255,255,255,0.25)')
            rect(c, wx - 1, base - h + 12, 6, 0.6, '#2a2a2e')
            for (let k = 0; k < 6; k += 1.2) rect(c, wx - 1 + k, base - h + 10, 0.4, 2, '#2a2a2e')
          }
          if (r() < 0.3) {
            const ly = base - h + 14
            rect(c, x - 2, ly, w + 4, 0.4, '#8a8478')
            for (let k = 0; k < w / 3; k++) rect(c, x + 0.5 + k * 3, ly + 0.4, 2, 2.2, ['#f4f0e8', '#e85a5a', '#6a9ad8'][k % 3])
          }
        }
        x += w
      }
      rect(c, 0, base, LAYER_W, B - base, '#a8988a')
      rect(c, 0, base, LAYER_W, 1, '#d8c8b4')
      car(c, 120, base, '#e8467a', '#f48aa6')
      car(c, 520, base, '#46a8d8', '#7ac4e8')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // Malecón: dalgakıranın alçak taş duvarı, arkasında dalga köpüğü
      rect(c, 0, base - 10, LAYER_W, 10, '#d8ccb4')
      rect(c, 0, base - 10, LAYER_W, 1.4, '#f2e8d2')
      for (let x = 0; x < LAYER_W; x += 16) rect(c, x, base - 10, 0.6, 10, 'rgba(120,100,80,0.4)')
      for (let i = 0; i < 9; i++) {
        const wx = (i * 73 + 20) % LAYER_W
        for (let k = 0; k < 5; k++) disc(c, wx + k * 3, base - 12 - Math.sin(k) * 4, 2.2 - k * 0.2, 'rgba(255,255,255,0.8)')
      }
      rect(c, 0, base, LAYER_W, 6, '#c4b49a')
      rect(c, 0, base, LAYER_W, 0.8, '#e8dcc4')
      // palmiyeler
      for (const px of [60, 300, 560]) palm(c, px, base - 10, '#3e6a3a')
      // eski araba kıyıda
      car(c, 200, base, '#f2c232', '#fbe08a')
      car(c, 430, base, '#2a8a6a', '#5ab08e')
      // sokak müzisyeninin tamburası (konga) ve sandalye
      const kx = 360
      rect(c, kx - 2.5, base - 12, 5, 12, '#a8643a')
      rect(c, kx - 2.5, base - 12, 1.5, 12, '#c8844e')
      disc(c, kx, base - 12, 2.5, '#f4e8d0')
      rect(c, kx + 6, base - 8, 6, 1, '#6a4a34')
      for (const d of [6, 11]) rect(c, kx + d, base - 8, 0.8, 8, '#6a4a34')
    }),
  }
}

/**
 * Rio de Janeiro: arkada Guanabara Körfezi; körfezin ağzında Şeker Somunu'nun ve Urca'nın yuvarlak granit kubbeleri, aralarında
 * teleferik teli ve kabini; solda Corcovado'nun sivri doruğunda kollarını açmış Kurtarıcı İsa heykeli, ufukta Serra dos Órgãos.
 * Ortada Santa Teresa'nın yamacında rengârenk evler, Atlantik ormanının yeşili, Arcos da Lapa'nın iki katlı ak kemerleri ve
 * üstünde sarı bondinho. Önde Copacabana'nın siyah-beyaz dalgalı kaldırımı (calçadão), kumda renkli şemsiyeler, hindistancevizi
 * tezgâhı, cankurtaran kulesi ve palmiyeler.
 */
function rioLayers(s: CityStyle, B: number): Layers {
  // granit kubbe (pão de açúcar biçimi): yanları dik, tepesi yuvarlak; sol yan ışıkta, sağ yan gölgede, dikey yağmur izleri
  const granite = (c: Ctx, cx: number, base: number, hw: number, h: number, lit: string, shade: string, rim: string) => {
    for (let x = -hw; x <= hw; x += 0.5) {
      const k = Math.abs(x) / hw
      const y = base - h * Math.pow(Math.max(0, 1 - k ** 2.6), 0.55)
      const left = x < hw * 0.12
      rect(c, cx + x, y, 0.5, base - y, left ? lit : shade)
      if (left && x > -hw * 0.9) rect(c, cx + x, y, 0.5, 0.8, rim)
      if (Math.round(x * 2) % 7 === 0 && k < 0.85) rect(c, cx + x, y + 4, 0.5, (base - y) * 0.7, 'rgba(70,70,86,0.16)')
    }
  }
  // Kurtarıcı İsa: kaide, uzun giysi, iki yana açık kollar, baş; ak sabuntaşı, sağ yanı gölgede
  const redeemer = (c: Ctx, x: number, top: number) => {
    rect(c, x - 2, top + 11, 4, 3, '#d8d4cc')
    for (let i = 0; i < 11; i += 0.5) rect(c, x - 1.1 - i * 0.05, top + i, 2.2 + i * 0.1, 0.5, '#f4f2ec')
    rect(c, x + 0.6, top + 1, 0.8, 10, '#c8c4bc')
    rect(c, x - 6.5, top + 1.6, 13, 1.2, '#f4f2ec')
    rect(c, x - 6.5, top + 2.4, 13, 0.4, '#c8c4bc')
    disc(c, x, top - 0.4, 1.1, '#f4f2ec')
  }
  // yamaç evi (Santa Teresa ve tepe mahalleleri): pastel kutu, düz dam, küçük pencere, yer yer su deposu
  const HOUSE = [['#f2c232', '#f8dc7a', '#b88a1a'], ['#e8667a', '#f49aa8', '#a83a4e'], ['#4ab4c8', '#84d0de', '#2a7a8a'], ['#f4ece0', '#fffaf2', '#c4b8a4'], ['#8ac45a', '#b0dc84', '#5a8a34'], ['#f48a4a', '#f8b07e', '#b4582a'], ['#a87ad0', '#c8a4e4', '#7a4e9e']]
  const box = (c: Ctx, x: number, base: number, w: number, h: number, r: () => number) => {
    const [body, lit, dark] = HOUSE[Math.floor(r() * HOUSE.length)]
    rect(c, x, base - h, w, h, body)
    rect(c, x, base - h, Math.max(1, w * 0.2), h, lit)
    rect(c, x + w - 0.8, base - h, 0.8, h, dark)
    rect(c, x - 0.4, base - h - 0.8, w + 0.8, 0.8, dark)
    for (let wy = base - h + 2.5; wy < base - 2; wy += 4.5)
      for (let wx = x + 1.6; wx < x + w - 2; wx += 3.6) rect(c, wx, wy, 1.6, 2, r() < 0.15 ? '#ffe4a0' : '#3a3444')
    if (r() < 0.25) {
      rect(c, x + w * 0.6, base - h - 3.4, 3, 2.6, '#4a7ab4')
      rect(c, x + w * 0.6, base - h - 3.4, 3, 0.6, '#7aa4d4')
    }
  }
  // Atlantik ormanı: yuvarlak yeşil taç öbekleri (ışık sol üstte)
  const canopy = (c: Ctx, x: number, base: number, r: number, seed: number) => {
    const rr = rng(seed)
    oval(c, x, base - r * 0.6, r, r * 0.7, '#2e6a44', 0.2, seed)
    for (let i = 0; i < 3; i++) oval(c, x - r * 0.3 + (rr() - 0.5) * r, base - r * 0.85 + (rr() - 0.5) * r * 0.3, r * 0.45, r * 0.3, '#4a8a52', 0.2, seed + i)
    oval(c, x - r * 0.45, base - r * 1.05, r * 0.22, r * 0.14, '#7ab46a')
  }
  // plaj şemsiyesi: direk, iki renkli dilimli kubbe
  const umbrella = (c: Ctx, x: number, base: number, a: string, b: string) => {
    rect(c, x - 0.4, base - 14, 0.8, 14, '#e8e0d0')
    for (let i = 0; i < 5; i += 0.5) {
      const hw = 9 * Math.sqrt(1 - (i / 5) ** 2)
      for (let k = -4; k < 4; k++) rect(c, x + (k * hw) / 4, base - 14 - i, hw / 4, 0.5, k % 2 ? a : b)
    }
    rect(c, x - 9, base - 14, 18, 0.6, 'rgba(60,40,30,0.25)')
  }
  return {
    far: layer((c) => {
      const hz = B - 100
      // Guanabara Körfezi: turkuaz-lacivert, ışık şeritleri
      rect(c, 0, hz, LAYER_W, B - hz, '#3a98b4')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(220,246,250,0.32)' : 'rgba(20,80,110,0.2)')
      for (let i = 0; i < 22; i++) rect(c, (i * 79 + 17) % LAYER_W, hz + 3 + (i % 7) * 2.4, 4 + (i % 4) * 3, 0.5, 'rgba(255,250,230,0.7)')
      // Serra dos Órgãos: ufukta mor-mavi diş diş sıradağ
      const serra = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 14 - 6 * Math.sin(t * 3 + 1.1) - 4 * Math.abs(Math.sin(t * 11 + 0.3)) - 1.5 * Math.sin(t * 29)
      }
      ridgeFill(c, serra, hz + 0.5, '#a8b4d4', '#96a2c4', '#fce2c8', 0, LAYER_W, 5, '#9eaacc', 5)
      // Tijuca masifi ve Corcovado: ormanlı yamaçlar, sivri granit doruk
      const kx = 150
      const tijuca = (x: number) => {
        const d = x - kx
        const peak = 112 * Math.exp(-((d / (d < 0 ? 26 : 40)) ** 2))
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 6 - Math.max(peak, 34 * Math.exp(-(((x - 60) / 80) ** 2)) + 6 * Math.sin(t * 4 + 0.6))
      }
      ridgeFill(c, tijuca, hz + 0.5, '#6e9a86', '#58806e', '#fce8c8', 0, 330, 4, '#628c78', 10)
      // Corcovado'nun çıplak granit yüzü
      for (let x = kx - 10; x < kx + 14; x += 0.5) {
        const y = tijuca(x)
        rect(c, x, y, 0.5, 10 + Math.max(0, 12 - Math.abs(x - kx - 2)) * 1.2, x < kx ? '#a8a4a0' : '#8a8682')
      }
      redeemer(c, kx, tijuca(kx) - 15)
      // Urca ve Şeker Somunu, aralarında ve kıyıdan Urca'ya teleferik teli
      const ux = 420
      const sx = 506
      granite(c, ux, hz + 1, 26, 40, '#8a9a7e', '#6e7e66', '#f4e0c0')
      for (let i = 0; i < 9; i++) oval(c, ux - 20 + i * 5, hz - 30 + Math.abs(i - 4) * 3.4, 4, 2.4, '#5a7a54', 0.2, i)
      granite(c, sx, hz + 1, 26, 108, '#b8b2ae', '#8e8884', '#fce8d0')
      for (let i = 0; i < 6; i++) oval(c, sx - 24 + i * 9, hz - 6 - (i % 2) * 3, 6, 3.4, '#4e7a52', 0.2, i + 7)
      oval(c, sx - 2, hz - 104, 7, 3, '#5a845a', 0.2, 3)
      wire(c, 330, ux - 2, (x) => hz - 6 - ((x - 330) / (ux - 332)) * 34, '#3a3a44', 1)
      wire(c, ux, sx - 1, (x) => hz - 41 - ((x - ux) / (sx - ux)) * 62 + Math.sin(((x - ux) / (sx - ux)) * Math.PI) * 6, '#3a3a44', 1)
      const cab = (x: number, y: number) => {
        rect(c, x - 0.3, y - 4, 0.6, 4, '#3a3a44')
        rect(c, x - 3, y, 6, 4.4, '#e8eef2')
        rect(c, x - 3, y, 1.4, 4.4, '#ffffff')
        rect(c, x - 2.2, y + 0.8, 4.4, 1.6, '#4a6e8e')
        rect(c, x - 3, y + 3.8, 6, 0.6, '#c84a3a')
      }
      cab(462, hz - 41 - 0.49 * 62 + Math.sin(0.49 * Math.PI) * 6 + 4)
      // körfezde yelkenli ve feribot
      for (const [bx, by] of [[250, hz + 10], [600, hz + 18]] as const) {
        rect(c, bx - 5, by, 10, 1.6, '#f4f0e8')
        for (let i = 0; i < 7; i += 0.5) rect(c, bx - 0.4 + i * 0.1, by - 7 + i, 4 - i * 0.5, 0.5, '#fffaf0')
      }
      rect(c, 320, hz + 26, 16, 3, '#f4f0e8')
      rect(c, 324, hz + 23.5, 8, 2.5, '#e8e0d4')
      rect(c, 326, hz + 22, 1.6, 1.6, '#e8a43a')
      mist(c, hz - 34, hz + 4, '255,232,206', 0, 0.36)
    }),
    mid: layer((c) => {
      const r = rng(1565)
      const base = B - 58
      // Santa Teresa'nın tepesi: ormanlı yamaç, üstünde rengârenk evler kat kat
      const slope = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 44 - 18 * Math.sin(t + 2.2) - 8 * Math.sin(t * 3 + 0.4)
      }
      ridgeFill(c, slope, base + 1, '#4e8a5a', '#3e7650', '#9ac47a', 0, LAYER_W, 6, '#3a6e4a', 8)
      for (let x = 0; x < LAYER_W; x += 7 + Math.floor(r() * 6)) canopy(c, x, slope(x) + 6, 6 + r() * 4, x)
      // evler: yamacın üstünde basamak basamak, Arcos'un üstüne düşmeyenler
      const ax0 = 220
      const ax1 = 430
      for (let x = -4; x < LAYER_W; ) {
        const w = 9 + Math.floor(r() * 8)
        const top = slope(x + w / 2)
        if (x + w < ax0 - 6 || x > ax1 + 6) {
          for (let row = 0; row < 3; row++) {
            const h = 7 + Math.floor(r() * 5)
            const y = top + 10 + row * 9
            if (y < base - 4) box(c, x + (row % 2) * 2, y, w - 1, h, r)
          }
        }
        x += w
      }
      // Arcos da Lapa: iki katlı ak kemer dizisi; üstünde sarı bondinho
      const deck = base - 40
      rect(c, ax0, deck, ax1 - ax0, base - deck, '#f4f0e6')
      rect(c, ax0, deck, ax1 - ax0, 1.4, '#fffaf2')
      rect(c, ax0, deck + 1.4, ax1 - ax0, 1, '#c8bca8')
      for (let tier = 0; tier < 2; tier++) {
        const y0 = tier === 0 ? deck + 4 : deck + 21
        const hgt = tier === 0 ? 14 : 19
        for (let x = ax0 + 3; x < ax1 - 8; x += 10) {
          rect(c, x + 1.5, y0 + 4, 7, hgt - 4, tier === 0 ? '#7aa88a' : '#5e8a6a')
          disc(c, x + 5, y0 + 4, 3.5, tier === 0 ? '#7aa88a' : '#5e8a6a', true)
          rect(c, x + 1.5, y0 + 4, 1, hgt - 4, 'rgba(255,255,255,0.18)')
          rect(c, x + 7.5, y0 + 4, 1, hgt - 4, '#c8bca8')
        }
        rect(c, ax0, y0 - 0.6, ax1 - ax0, 0.8, '#d8ccb8')
      }
      // bondinho: açık yanlı sarı vagon, tente, yolcular, tel
      const tx = 300
      rect(c, ax0, deck - 14, ax1 - ax0, 0.5, '#3a3a44')
      rect(c, tx - 12, deck - 9, 24, 7, '#f2c232')
      rect(c, tx - 12, deck - 9, 24, 1, '#fbe08a')
      rect(c, tx - 13, deck - 11, 26, 2, '#e8dcc4')
      for (let k = -10; k <= 10; k += 5) rect(c, tx + k, deck - 11, 0.6, 3, '#6a5a3a')
      for (let k = -9; k <= 9; k += 4.5) {
        disc(c, tx + k, deck - 7.4, 1, ['#6a4a3a', '#3a2a24', '#a8643a', '#4a3a34'][Math.abs(Math.round(k)) % 4])
        rect(c, tx + k - 1, deck - 6.4, 2, 2, ['#e8467a', '#4ab4c8', '#f4ece0', '#8ac45a'][Math.abs(Math.round(k)) % 4])
      }
      rect(c, tx - 12, deck - 2.6, 24, 1, '#8a6a1a')
      for (const d of [-8, 8]) disc(c, tx + d, deck - 1.2, 1.2, '#2a2a30')
      seg(c, tx + 2, deck - 11, tx - 4, deck - 14, '#3a3a44', 0.5)
      // yamacın eteğinde sokak
      rect(c, 0, base, LAYER_W, B - base, '#8a7a6e')
      rect(c, 0, base, LAYER_W, 1, '#c4b4a4')
      for (const px of [80, 190, 470, 590]) palm(c, px, base, '#2e5a3a')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // kum ve köpüklü dalga çizgisi
      rect(c, 0, base - 14, LAYER_W, 14, '#ecd8a8')
      rect(c, 0, base - 14, LAYER_W, 1.2, '#f8ecc8')
      for (let x = 0; x < LAYER_W; x += 3) rect(c, x, base - 13 + ((x * 7) % 5) * 0.4, 1, 0.5, 'rgba(180,150,100,0.35)')
      for (let i = 0; i < 12; i++) {
        const wx = (i * 59 + 9) % LAYER_W
        for (let k = 0; k < 6; k++) disc(c, wx + k * 3, base - 15 - Math.sin(k * 0.8) * 2.4, 1.8 - k * 0.15, 'rgba(255,255,255,0.75)')
      }
      // calçadão: Copacabana'nın siyah-beyaz dalga deseni
      const top = base
      const h = 7
      rect(c, 0, top, LAYER_W, h, '#f2eee4')
      for (let x = 0; x < LAYER_W; x += 0.5) {
        const off = Math.sin((x / LAYER_W) * Math.PI * 2 * 20) * 2.2
        for (let y = 0; y < h; y += 0.5) if ((Math.floor((y + off + 10) / 1.75) & 1) === 0) rect(c, x, top + y, 0.5, 0.5, '#2a2a30')
      }
      rect(c, 0, top + h, LAYER_W, 0.8, '#b8b0a0')
      // şemsiyeler, cankurtaran kulesi, hindistancevizi tezgâhı, palmiyeler
      const COL = [['#f2c232', '#2a9a5a'], ['#e8467a', '#f4f0e8'], ['#4ab4c8', '#f2c232'], ['#f48a4a', '#f4f0e8'], ['#2a6ab4', '#f4f0e8']]
      for (let i = 0; i < 7; i++) {
        const [a, b] = COL[i % COL.length]
        umbrella(c, 24 + i * 88 + (i % 3) * 7, base - 2, a, b)
      }
      const lx = 360
      for (const d of [-5, 5]) rect(c, lx + d - 0.5, base - 30, 1, 28, '#f4f0e8')
      rect(c, lx - 7, base - 38, 14, 8, '#f4f0e8')
      rect(c, lx - 7, base - 38, 14, 2, '#d8403a')
      rect(c, lx - 5, base - 35, 10, 3, '#4a6e8e')
      rect(c, lx - 8, base - 39.5, 16, 1.5, '#d8403a')
      seg(c, lx + 6, base - 36, lx + 10, base - 50, '#6a5a4a', 0.6)
      rect(c, lx + 10, base - 50, 6, 3, '#f2c232')
      rect(c, lx + 10, base - 48.5, 6, 1.5, '#2a9a5a')
      const kx = 520
      rect(c, kx - 10, base - 12, 20, 10, '#2a9a5a')
      rect(c, kx - 10, base - 12, 20, 1.2, '#5ac47a')
      for (let i = 0; i < 4; i++) {
        disc(c, kx - 6 + i * 4, base - 14, 1.8, '#4a8a3a')
        rect(c, kx - 6.6 + i * 4, base - 15.2, 0.8, 0.8, '#8ac45a')
      }
      for (let i = 0; i < 4; i += 0.5) rect(c, kx - 13 + i * 1.5, base - 26 - i, 26 - i * 3, 0.5, i % 1 ? '#f2c232' : '#2a6ab4')
      rect(c, kx - 0.4, base - 26, 0.8, 14, '#6a5a4a')
      for (const px of [130, 290, 450, 610]) palm(c, px, base - 2, '#2e5a3a')
    }),
  }
}

/**
 * Buenos Aires: arkada Río de la Plata'nın dulce de leche renkli geniş suyu, ufukta Puerto Madero kuleleri, Kavanagh'ın kademeli
 * gövdesi, Kongre Sarayı'nın yeşil kubbesi ve 9 de Julio'nun ortasında beyaz Obelisco; ortada La Boca'nın oluklu teneke
 * conventilloları (kırmızı, sarı, mavi, yeşil), demir balkonlar, çamaşır ipleri, mor jakarandalar ve Puente de la Mujer'in eğik
 * beyaz direği; önde granit adoquín kaldırım, porteño fenerleri, fileteado tabelalı kafe, bandoneoncu ve tango yapan bir çift.
 */
function buenosairesLayers(s: CityStyle, B: number): Layers {
  // jakaranda: ince eğri gövde, mor çiçek öbekleri (ışık sol üstte)
  const jacaranda = (c: Ctx, x: number, base: number, r: number, seed: number) => {
    const rr = rng(seed)
    for (let i = 0; i < r * 1.4; i += 0.5) rect(c, x + Math.sin(i * 0.18 + seed) * 1.2 - 1, base - i, 2, 0.5, '#4a3a34')
    seg(c, x, base - r * 1.1, x - r * 0.6, base - r * 1.6, '#4a3a34', 0.8)
    seg(c, x, base - r * 1.1, x + r * 0.7, base - r * 1.7, '#4a3a34', 0.8)
    for (let k = 0; k < 7; k++) {
      const ox = (rr() - 0.5) * r * 2
      const oy = -r * 1.5 - rr() * r * 0.9
      oval(c, x + ox, base + oy, r * 0.55, r * 0.38, '#7a5aa8', 0.2, seed + k)
      oval(c, x + ox - 1, base + oy - 1, r * 0.34, r * 0.22, '#a888d4', 0.2, seed + k + 3)
    }
    for (let k = 0; k < 6; k++) disc(c, x + (rr() - 0.5) * r * 2.4, base - rr() * 2, 0.7, '#9a7ac8')
  }
  // porteño feneri: dökme demir direk, dört camlı fener
  const farol = (c: Ctx, x: number, base: number) => {
    rect(c, x - 1.6, base - 4, 3.2, 4, '#1e2228')
    rect(c, x - 0.7, base - 34, 1.4, 30, '#1e2228')
    rect(c, x - 0.7, base - 34, 0.5, 30, '#4a5260')
    for (const d of [-1, 1]) seg(c, x, base - 30, x + d * 4, base - 33, '#1e2228', 0.6)
    rect(c, x - 3, base - 41, 6, 6, '#ffe8a8')
    rect(c, x - 3, base - 41, 6, 0.6, '#1e2228')
    rect(c, x - 0.3, base - 41, 0.6, 6, '#1e2228')
    for (let i = 0; i < 3; i += 0.5) rect(c, x - 3.6 + i * 0.6, base - 41.5 - i, 7.2 - i * 1.2, 0.5, '#1e2228')
    rect(c, x - 0.4, base - 45, 0.8, 1.6, '#1e2228')
    disc(c, x, base - 38, 6, 'rgba(255,220,150,0.12)')
  }
  // oluklu teneke cephe: dikey oluk çizgileri
  const chapa = (c: Ctx, x: number, top: number, w: number, h: number, body: string, lit: string, dark: string) => {
    rect(c, x, top, w, h, body)
    for (let k = x + 0.6; k < x + w; k += 1.3) rect(c, k, top, 0.4, h, dark)
    for (let k = x + 1.1; k < x + w; k += 1.3) rect(c, k, top, 0.3, h, lit)
    rect(c, x, top, 2.4, h, lit)
  }
  return {
    far: layer((c) => {
      const r = rng(1536)
      const hz = B - 100
      // Río de la Plata: geniş, ılık kahve-gümüş su
      rect(c, 0, hz, LAYER_W, B - hz, '#b49c84')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(252,226,190,0.32)' : 'rgba(110,84,70,0.18)')
      for (let i = 0; i < 16; i++) rect(c, (i * 97 + 31) % LAYER_W, hz + 5 + (i % 5) * 3, 5 + (i % 3) * 4, 0.6, 'rgba(255,240,214,0.6)')
      // uzak şehir: alçak bloklar ve Puerto Madero'nun ince cam kuleleri
      for (let x = -4; x < LAYER_W; ) {
        const w = 10 + Math.floor(r() * 12)
        const h = 10 + Math.floor(r() * 18)
        rect(c, x, hz - h, w, h, '#a4a8c4')
        rect(c, x, hz - h, 2, h, '#b8bcd4')
        x += w
      }
      for (const [tx, th] of [[40, 70], [64, 58], [92, 80], [600, 66], [624, 52]] as const) {
        rect(c, tx - 5, hz - th, 10, th, '#8c9cbc')
        rect(c, tx - 5, hz - th, 3, th, '#b4c4dc')
        for (let wy = hz - th + 2; wy < hz - 2; wy += 3) rect(c, tx - 4, wy, 8, 0.5, 'rgba(60,70,100,0.3)')
      }
      // Kavanagh: art deco, kademe kademe daralan beton kule
      const kx = 150
      for (const [hw, top] of [[12, 64], [9, 82], [6, 96], [3.5, 104]] as const) {
        rect(c, kx - hw, hz - top, hw * 2, top, '#9aa0bc')
        rect(c, kx - hw, hz - top, hw * 0.5, top, '#b8bcd4')
      }
      for (let wy = hz - 90; wy < hz - 2; wy += 3) rect(c, kx - 8, wy, 16, 0.5, 'rgba(60,60,90,0.25)')
      // Obelisco: 9 de Julio'nun ortasında beyaz iğne, tepede piramit ve küçük pencere
      const ox = 290
      for (let y = 0; y < 112; y += 0.5) {
        const hw = 4.2 - (y / 112) * 1.6
        rect(c, ox - hw, hz - y, hw * 2, 0.5, '#e8e4dc')
        rect(c, ox - hw, hz - y, hw * 0.7, 0.5, '#fbf8f0')
        rect(c, ox + hw * 0.5, hz - y, hw * 0.5, 0.5, '#c4c0c8')
      }
      for (let i = 0; i < 7; i += 0.5) rect(c, ox - 2.6 + i * 0.37, hz - 112 - i, 5.2 - i * 0.74, 0.5, '#e8e4dc')
      rect(c, ox - 0.6, hz - 106, 1.2, 1.6, '#5a5a6a')
      // Kongre Sarayı: neoklasik gövde, yeşil bakır kubbe, fener
      const gx = 440
      rect(c, gx - 34, hz - 26, 68, 26, '#c8c0b4')
      rect(c, gx - 34, hz - 26, 10, 26, '#dcd6ca')
      for (let i = 0; i < 9; i++) rect(c, gx - 30 + i * 7.5, hz - 22, 1.6, 22, '#aaa298')
      rect(c, gx - 12, hz - 38, 24, 12, '#c8c0b4')
      for (let dy = 0; dy < 22; dy += 0.5) {
        const k = dy / 22
        const hw = 12 * Math.sqrt(Math.max(0, 1 - k * k))
        rect(c, gx - hw, hz - 38 - dy, hw * 2, 0.5, '#6aa894')
        rect(c, gx - hw, hz - 38 - dy, hw * 0.45, 0.5, '#9cccb8')
        rect(c, gx + hw * 0.6, hz - 38 - dy, hw * 0.4, 0.5, '#4a8070')
      }
      rect(c, gx - 2, hz - 66, 4, 6, '#c8c0b4')
      disc(c, gx, hz - 67, 1.6, '#6aa894')
      mist(c, hz - 30, hz + 4, '252,222,190', 0, 0.42)
    }),
    mid: layer((c) => {
      const r = rng(1880)
      const base = B - 58
      // Puerto Madero: rıhtım suyu, Puente de la Mujer'in eğik beyaz direği ve gergi telleri
      const px = 500
      rect(c, px - 70, base - 6, 140, 6, '#5a8a8e')
      for (let y = base - 5; y < base; y += 2) rect(c, px - 70, y, 140, 0.5, 'rgba(220,240,236,0.35)')
      rect(c, px - 66, base - 10, 132, 2, '#f2efe8')
      rect(c, px - 66, base - 8, 132, 1, '#a8a49c')
      const tipX = px - 34
      const tipY = base - 76
      for (let i = 0; i <= 1; i += 0.01) {
        const w = 3.2 - i * 2.2
        rect(c, px + (tipX - px) * i - w / 2, base - 10 + (tipY - base + 10) * i, w, 0.8, '#f4f2ec')
      }
      for (let k = 1; k <= 9; k++) {
        const t = k / 10
        seg(c, px + (tipX - px) * t, base - 10 + (tipY - base + 10) * t, px + 8 + k * 6, base - 10, 'rgba(240,238,232,0.7)', 0.4)
      }
      // La Boca: oluklu teneke conventillolar, iki katlı, demir balkon, ahşap kepenk, dış merdiven, çamaşır ipi
      const COL = [
        ['#d8443a', '#f07062', '#9a2a24'],
        ['#f2c232', '#fad86a', '#b88a14'],
        ['#2e78c4', '#5a9ee0', '#1e4e8a'],
        ['#3a9a5a', '#62c07e', '#24683a'],
        ['#f08a2e', '#f8ae62', '#a8561a'],
        ['#8ac4e8', '#b0dcf4', '#5a8aaa'],
      ]
      for (let x = -6; x < LAYER_W; ) {
        const w = 26 + Math.floor(r() * 14)
        const h = 36 + Math.floor(r() * 16)
        if (Math.abs(x + w / 2 - px) > 82) {
          const [body, lit, dark] = COL[Math.floor(r() * COL.length)]
          const [b2, l2, d2] = COL[Math.floor(r() * COL.length)]
          chapa(c, x, base - h, w, h * 0.5, body, lit, dark)
          chapa(c, x, base - h * 0.5, w, h * 0.5, b2, l2, d2)
          // teneke dam: hafif eğik, koyu kenar
          for (let i = 0; i < 4; i += 0.5) rect(c, x - 1 + i * 0.4, base - h - i, w + 2 - i * 0.8, 0.5, i < 0.6 ? '#4a4a52' : '#8a8a94')
          // pencereler: ahşap kepenk, üst katta demir balkon
          for (let wx = x + 4; wx < x + w - 5; wx += 9) {
            const sh = ['#2e6a8a', '#3a7a4a', '#7a3a2a'][Math.floor(r() * 3)]
            rect(c, wx, base - h + 5, 5, 8, '#3a2e2e')
            rect(c, wx - 1.6, base - h + 5, 1.6, 8, sh)
            rect(c, wx + 5, base - h + 5, 1.6, 8, sh)
            rect(c, wx - 2, base - h + 13, 9, 0.7, '#1e1e24')
            for (let k = 0; k < 9; k += 1.5) rect(c, wx - 2 + k, base - h + 10.5, 0.4, 2.5, '#1e1e24')
            rect(c, wx, base - h * 0.5 + 4, 5, 9, '#3a2e2e')
            rect(c, wx + 0.6, base - h * 0.5 + 4.6, 3.8, 3.6, 'rgba(255,226,160,0.55)')
          }
          // dış merdiven
          if (r() < 0.45) for (let i = 0; i < 8; i++) rect(c, x + w - 8 + i * 0.8, base - h * 0.5 + i * 2.2, 3, 0.7, '#2a2a30')
          // çamaşır ipi
          if (r() < 0.35) {
            const ly = base - h * 0.5 - 2
            rect(c, x - 2, ly, w + 4, 0.4, '#5a5450')
            for (let k = 0; k < w / 4; k++) rect(c, x + 1 + k * 4, ly + 0.4, 2.4, 2.6, ['#f4f0e8', '#74acdf', '#e85a5a', '#f2c232'][k % 4])
          }
        }
        x += w
      }
      // sokak: kaldırım ve iki jakaranda
      rect(c, 0, base, LAYER_W, B - base, '#8a8088')
      rect(c, 0, base, LAYER_W, 1, '#b8aeb4')
      jacaranda(c, 150, base, 11, 7)
      jacaranda(c, 360, base, 12, 19)
      // colectivo: fileteado süslü eski şehir otobüsü
      const cx = 250
      rect(c, cx - 20, base - 14, 40, 11, '#c8343a')
      rect(c, cx - 20, base - 14, 40, 1.4, '#f2c232')
      rect(c, cx - 20, base - 7, 40, 2, '#2a6a4a')
      for (let k = 0; k < 6; k++) rect(c, cx - 17 + k * 6, base - 12.5, 4.4, 4, '#a8c4d4')
      for (let k = 0; k < 8; k++) disc(c, cx - 18 + k * 5, base - 6, 0.7, ['#f2c232', '#f4f0e8'][k % 2])
      for (const d of [-12, 12]) {
        disc(c, cx + d, base - 2, 2.6, '#222226')
        disc(c, cx + d, base - 2, 1, '#a8a8b0')
      }
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // granit adoquín kaldırım: sıra sıra yuvarlak kenarlı taşlar
      rect(c, 0, base, LAYER_W, 7, '#8e8890')
      for (let row = 0; row < 3; row++)
        for (let x = (row % 2) * 2.5; x < LAYER_W; x += 5) {
          rect(c, x + 0.5, base + 0.6 + row * 2.2, 4, 1.8, row % 2 ? '#a49ea4' : '#9a949c')
          rect(c, x + 0.5, base + 0.6 + row * 2.2, 4, 0.5, 'rgba(255,246,236,0.3)')
        }
      rect(c, 0, base, LAYER_W, 0.8, '#c8c2c6')
      // kafe cephesi: fileteado tabela (kızıl zemin, altın kıvrımlar, yeşil yaprak)
      const fx = 90
      rect(c, fx, base - 40, 70, 40, '#e8dcc4')
      rect(c, fx, base - 40, 10, 40, '#f6ecd8')
      rect(c, fx + 6, base - 36, 58, 9, '#7a1e24')
      for (let k = 0; k < 5; k++) {
        const sx = fx + 10 + k * 12
        disc(c, sx, base - 31.5, 2.6, '#e8b84a')
        disc(c, sx + 0.6, base - 31.5, 1.6, '#7a1e24')
        rect(c, sx + 3, base - 32, 5, 1, '#3a9a5a')
      }
      rect(c, fx + 6, base - 36, 58, 0.8, '#f2d27a')
      rect(c, fx + 6, base - 27.8, 58, 0.8, '#f2d27a')
      for (const wx of [fx + 8, fx + 40]) {
        rect(c, wx, base - 24, 22, 20, '#3a2a24')
        rect(c, wx + 1, base - 23, 20, 14, 'rgba(255,214,150,0.6)')
        rect(c, wx + 10.6, base - 23, 0.8, 14, '#3a2a24')
      }
      // kafenin önünde masa ve iki sandalye
      rect(c, fx + 30, base - 9, 10, 1.2, '#2a2a30')
      rect(c, fx + 34.5, base - 9, 1, 9, '#2a2a30')
      for (const d of [27, 42]) {
        rect(c, fx + d, base - 6, 3, 0.8, '#2a2a30')
        rect(c, fx + d + (d < 30 ? 0 : 2.2), base - 11, 0.8, 11, '#2a2a30')
      }
      // fenerler ve jakaranda
      for (const lx of [20, 230, 410, 590]) farol(c, lx, base)
      jacaranda(c, 330, base, 14, 31)
      // bandoneoncu: hasır sandalyede, dizinde körüklü bandoneon
      const bx = 480
      rect(c, bx - 4, base - 8, 9, 1.2, '#8a6a3a')
      for (const d of [-4, 4]) rect(c, bx + d, base - 8, 0.9, 8, '#6a4a2a')
      rect(c, bx + 4, base - 18, 0.9, 10, '#6a4a2a')
      rect(c, bx - 2.5, base - 20, 5, 12, '#2e2e38')
      disc(c, bx, base - 23, 2.6, '#c89a7a')
      rect(c, bx - 3, base - 26.5, 6, 1.4, '#1e1e24')
      rect(c, bx - 1.8, base - 28.5, 3.6, 2.2, '#1e1e24')
      rect(c, bx - 3, base - 7.5, 2.4, 7.5, '#2e2e38')
      rect(c, bx + 1, base - 7.5, 2.4, 7.5, '#2e2e38')
      rect(c, bx - 9, base - 15, 4, 6, '#1e1e24')
      for (let k = 0; k < 5; k++) rect(c, bx - 5 + k * 1.2, base - 15 + (k % 2) * 0.6, 1, 5.4, k % 2 ? '#f4f0e8' : '#8a1e24')
      rect(c, bx + 1, base - 15, 4, 6, '#1e1e24')
      // tango yapan çift: fötr şapkalı adam, yırtmaçlı kırmızı elbiseli kadın
      const tx = 545
      rect(c, tx - 2.5, base - 20, 5, 11, '#24242c')
      rect(c, tx - 2.5, base - 9, 2, 9, '#24242c')
      seg(c, tx + 1, base - 9, tx + 3.5, base, '#24242c', 1.6)
      disc(c, tx, base - 23, 2.4, '#c89a7a')
      rect(c, tx - 3.4, base - 25.6, 6.8, 1.2, '#1a1a20')
      rect(c, tx - 2, base - 28, 4, 2.6, '#1a1a20')
      seg(c, tx + 2, base - 18, tx + 6.5, base - 20, '#24242c', 1.4)
      for (let y = 0; y < 13; y += 0.5) {
        const hw = 1.6 + (y / 13) * 2.4
        rect(c, tx + 7.5 - hw, base - 20 + y, hw * 2, 0.5, '#c8243a')
      }
      seg(c, tx + 8.5, base - 7, tx + 11, base, '#c89a7a', 1.1)
      seg(c, tx + 6, base - 7, tx + 6.5, base, '#c89a7a', 1.1)
      disc(c, tx + 7, base - 22.5, 2.2, '#c89a7a')
      disc(c, tx + 8.2, base - 24, 1.8, '#2a1a1a')
      rect(c, tx + 5, base - 21, 2, 3, '#2a1a1a')
    }),
  }
}

/**
 * Seul: arkada Bukhansan'ın ak granit dorukları, Namsan tepesinde N Seoul Kulesi, ufukta incelerek yükselen Lotte World Tower,
 * kat kat apartman blokları ve Han Nehri'nin üstünde Banpo Köprüsü'nden dökülen gökkuşağı çeşmesi; ortada Gyeongbokgung'un
 * kızıl sur duvarı, üç kemerli Gwanghwamun, iki katlı Geunjeongjeon, göl üstünde taş sütunlu Gyeonghoeru ve Bukchon'un hanok
 * damları, güz renkli Bugaksan eteği; önde taş duvar (dol-dam), altın ginkgo ve kızıl akçaağaçlar, mavi-kırmızı ipek fenerler,
 * turuncu brandalı hotteok tezgâhı ve taş bir haechi.
 */
function seulLayers(s: CityStyle, B: number): Layers {
  // giwa damı: ortası düz mahya, iki yana inen kalça, saçak uçları yukarı kıvrık; kiremit sıraları dikey çizgi, saçakta ışık
  const roof = (c: Ctx, cx: number, eave: number, hw: number, h: number, body: string, lit: string, dark: string, lift = 3) => {
    const rh = hw * 0.55
    for (let x = -hw; x <= hw; x += 0.5) {
      const ax = Math.abs(x)
      const top = ax <= rh ? eave - h : eave - h + ((ax - rh) / (hw - rh)) * h * 0.8
      const bot = eave - lift * Math.pow(ax / hw, 4)
      if (bot - top < 0.5) continue
      rect(c, cx + x, top, 0.5, bot - top, Math.round((x + hw) * 2) % 4 === 0 ? dark : body)
      rect(c, cx + x, bot - 0.8, 0.5, 0.8, lit)
    }
    rect(c, cx - rh - 1, eave - h - 1.2, rh * 2 + 2, 1.4, dark)
    for (const d of [-1, 1]) rect(c, cx + d * (rh + 1) - 0.8, eave - h - 2.6, 1.6, 2, dark)
  }
  // saray salonu: granit kaide, kızıl sütunlar, ardında kafesli kapılar, saçak altında dancheong kuşağı, bir ya da iki dam
  const hall = (c: Ctx, cx: number, base: number, w: number, colH: number, rh: number, two: boolean) => {
    rect(c, cx - w / 2 - 5, base - 4, w + 10, 4, '#c4baa8')
    rect(c, cx - w / 2 - 5, base - 4, w + 10, 0.8, '#e8e0cc')
    const ct = base - 4 - colH
    rect(c, cx - w / 2, ct, w, colH, '#5e3e30')
    for (let x = cx - w / 2 + 2; x < cx + w / 2 - 1; x += 2.5) rect(c, x, ct + 2, 0.5, colH - 3, '#c8a46a')
    for (let x = cx - w / 2; x <= cx + w / 2 + 0.1; x += w / 6) rect(c, x - 0.7, ct, 1.4, colH, '#a8362e')
    rect(c, cx - w / 2 - 2, ct - 2.6, w + 4, 2.6, '#3a8a7a')
    rect(c, cx - w / 2 - 2, ct - 1.2, w + 4, 0.6, '#c83a2e')
    for (let x = cx - w / 2; x < cx + w / 2; x += 3) rect(c, x, ct - 2.2, 1, 0.6, '#f2d27a')
    if (two) {
      const ut = ct - 2 - rh * 0.55
      roof(c, cx, ct - 2, w / 2 + 8, rh * 0.55, '#4a4c54', '#8a8c94', '#2e3036', 3)
      rect(c, cx - w / 2 + 4, ut - 7, w - 8, 7, '#5e3e30')
      for (let x = cx - w / 2 + 4; x <= cx + w / 2 - 4 + 0.1; x += (w - 8) / 4) rect(c, x - 0.6, ut - 7, 1.2, 7, '#a8362e')
      rect(c, cx - w / 2 + 2, ut - 9.4, w - 4, 2.4, '#3a8a7a')
      roof(c, cx, ut - 8, w / 2 + 4, rh * 0.75, '#4a4c54', '#8a8c94', '#2e3036', 3)
    } else roof(c, cx, ct - 2, w / 2 + 8, rh, '#4a4c54', '#8a8c94', '#2e3036', 3)
  }
  // hanok: kireç sıvalı duvar, koyu ahşap çatkı, kâğıt kafes pencere, kısa giwa dam
  const hanok = (c: Ctx, x: number, base: number, w: number, h: number) => {
    rect(c, x, base - h, w, h, '#efe6d4')
    rect(c, x, base - 2, w, 2, '#a89c88')
    for (let k = 0; k <= w; k += w / 3) rect(c, x + k - 0.5, base - h, 1, h, '#5a3e2e')
    rect(c, x, base - h, w, 0.8, '#5a3e2e')
    rect(c, x + w / 3 + 1.5, base - h + 2, w / 3 - 3, h - 5, '#f6ecd0')
    for (let k = 0; k < w / 3 - 3; k += 1.5) rect(c, x + w / 3 + 1.5 + k, base - h + 2, 0.4, h - 5, '#b49a74')
    roof(c, x + w / 2, base - h, w / 2 + 4, 6, '#55565e', '#8c8e96', '#34353c', 2)
  }
  // ginkgo: düz koyu gövde, altın yaprak öbekleri (ışık sol üstte); akçaağaç aynı biçimde kızıl
  const tree = (c: Ctx, x: number, base: number, r: number, seed: number, cols: [string, string, string]) => {
    const rr = rng(seed)
    rect(c, x - 0.9, base - r * 1.6, 1.8, r * 1.6, '#4a3a30')
    seg(c, x, base - r * 1.2, x - r * 0.4, base - r * 1.6, '#4a3a30', 0.7)
    seg(c, x, base - r * 1.3, x + r * 0.45, base - r * 1.75, '#4a3a30', 0.7)
    oval(c, x, base - r * 1.75, r * 0.8, r * 1.0, cols[2], 0.25, seed)
    for (let i = 0; i < 6; i++)
      oval(c, x + (rr() - 0.55) * r * 0.9, base - r * 1.8 + (rr() - 0.5) * r * 1.1, r * 0.38, r * 0.3, cols[0], 0.2, seed + i)
    oval(c, x - r * 0.35, base - r * 2.3, r * 0.28, r * 0.2, cols[1])
    for (let i = 0; i < 5; i++) rect(c, x - r + rr() * r * 2, base - 0.6 - rr() * 0.6, 1, 0.6, cols[rr() < 0.5 ? 0 : 1])
  }
  const GINKGO: [string, string, string] = ['#f2c230', '#fbe27a', '#c8901a']
  const MAPLE: [string, string, string] = ['#d8462e', '#f27a4a', '#9a2a22']
  return {
    far: layer((c) => {
      const hz = B - 92
      // Bukhansan: diş diş granit doruklar (Baegundae solda), arkasında puslu sıradağ
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 46 - 8 * Math.sin(t * 2 + 0.7) - 4 * Math.sin(t * 5 + 1.9)
      }
      ridgeFill(c, back, hz + 0.5, '#b4b8d0', '#a2a8c4', '#fde4c8', 0, LAYER_W, 5, '#aab0ca', 4)
      const bk = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        const peak = 58 * Math.exp(-(((x - 120) / 34) ** 2)) + 40 * Math.exp(-(((x - 205) / 26) ** 2)) + 28 * Math.exp(-(((x - 280) / 30) ** 2))
        return hz - 18 - peak - 5 * Math.abs(Math.sin(t * 13 + 0.4)) - 2 * Math.sin(t * 31)
      }
      ridgeFill(c, bk, hz + 0.5, '#9aa4bc', '#828ca8', '#fde8cc', 0, LAYER_W, 3, '#8c96b2', 8)
      // granit yüzler: dorukta açık, dikey yağmur izli kaya
      for (let x = 92; x < 300; x += 0.5) {
        const y = bk(x)
        if (y > hz - 40) continue
        const d = (hz - 40 - y) * 0.55
        rect(c, x, y + 0.5, 0.5, d, (Math.round(x * 2) % 5 === 0 ? '#9e9aa6' : x < 120 || (x > 180 && x < 205) || (x > 255 && x < 280) ? '#d2c8c2' : '#b0aab0'))
      }
      // Namsan ve N Seoul Kulesi
      const nx = 432
      const ns = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 6 - 44 * Math.exp(-(((x - nx) / 62) ** 2)) - 2 * Math.sin(t * 9)
      }
      ridgeFill(c, ns, hz + 0.5, '#7e8e8c', '#6c7a7c', '#fbe0bc', 340, 530, 5, '#748484', 6)
      for (let i = 0; i < 26; i++) {
        const x = nx - 52 + ((i * 37) % 104)
        disc(c, x, ns(x) + 3 + (i % 4) * 2, 1.4, i % 3 ? 'rgba(220,120,60,0.45)' : 'rgba(240,200,80,0.5)')
      }
      const nt = ns(nx)
      rect(c, nx - 2.5, nt - 4, 5, 4, '#d8d4cc')
      rect(c, nx - 1, nt - 30, 2, 26, '#ece8e0')
      rect(c, nx + 0.4, nt - 30, 0.6, 26, '#b8b4ae')
      rect(c, nx - 3.5, nt - 36, 7, 6, '#ece8e0')
      rect(c, nx - 3.5, nt - 34, 7, 1.4, '#5a6a8a')
      rect(c, nx - 4, nt - 36.6, 8, 0.8, '#d8d4cc')
      rect(c, nx - 0.4, nt - 48, 0.8, 12, '#d8d4cc')
      for (let k = 0; k < 3; k++) rect(c, nx - 0.6, nt - 46 + k * 3.4, 1.2, 1.4, '#d8463a')
      // apartman blokları: ufuk boyunca puslu levhalar, pencere sıraları
      const r = rng(9137)
      for (let x = 0; x < LAYER_W; ) {
        const w = 8 + Math.floor(r() * 10)
        const h = 8 + Math.floor(r() * 16)
        const col = ['#b8b6c8', '#c6c0c8', '#aeb2c4', '#cac4bc'][Math.floor(r() * 4)]
        rect(c, x, hz - h, w - 1, h, col)
        rect(c, x, hz - h, 1, h, '#e4dcd4')
        for (let wy = hz - h + 2; wy < hz - 1; wy += 2.5) rect(c, x + 1.5, wy, w - 3.5, 0.5, 'rgba(90,96,126,0.35)')
        x += w + (r() < 0.2 ? 6 : 0)
      }
      // Lotte World Tower: incelerek yükselen gövde, açık ışık yüzü, tepede kafes taç
      const lx = 584
      const LH = 132
      for (let y = 0; y < LH; y += 0.5) {
        const k = y / LH
        const hw = 6.5 * (1 - 0.78 * Math.pow(k, 1.6))
        rect(c, lx - hw, hz - y, hw * 2, 0.5, '#a8b4c8')
        rect(c, lx - hw, hz - y, hw * 0.7, 0.5, '#dce4ee')
        if (Math.round(y * 2) % 6 === 0) rect(c, lx - hw, hz - y, hw * 2, 0.5, 'rgba(70,84,110,0.25)')
      }
      seg(c, lx - 1.3, hz - LH, lx - 0.4, hz - LH - 6, '#c4ccd8', 0.5)
      seg(c, lx + 1.3, hz - LH, lx + 0.4, hz - LH - 6, '#c4ccd8', 0.5)
      mist(c, hz - 44, hz + 2, '255,226,196', 0, 0.34)
      // Han Nehri ve Banpo Köprüsü: güvertenin iki yanından gökkuşağı renkli çeşme yayları
      rect(c, 0, hz, LAYER_W, B - hz, '#6a9ab4')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(230,240,250,0.3)' : 'rgba(30,70,100,0.18)')
      const dk = hz + 9
      const RAIN = ['255,90,90', '255,170,60', '255,230,90', '110,220,120', '90,170,255', '170,120,255']
      for (let x = 2; x < LAYER_W; x += 7) {
        const rc = RAIN[Math.floor(x / 7) % RAIN.length]
        for (let i = 0; i < 14; i += 0.5) rect(c, x + i * 0.45, dk + 2 + i * i * 0.08, 0.6, 0.8, `rgba(${rc},${(0.9 - i * 0.055).toFixed(2)})`)
      }
      rect(c, 0, dk, LAYER_W, 3, '#d8d4cc')
      rect(c, 0, dk, LAYER_W, 0.8, '#f4eee4')
      rect(c, 0, dk + 2.4, LAYER_W, 0.6, '#8a8680')
      for (let x = 12; x < LAYER_W; x += 32) rect(c, x, dk + 3, 2.4, B - dk - 3, '#a8a49e')
      for (let i = 0; i < 14; i++) rect(c, (i * 83 + 29) % LAYER_W, dk - 1.6, 3, 1.6, ['#3aa04a', '#e8e4dc', '#4a7ac8'][i % 3])
    }),
    mid: layer((c) => {
      const base = B - 56
      // Bugaksan'ın eteği: güz ormanı, sarı-kızıl benekler
      const foot = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return base - 34 - 10 * Math.sin(t * 2 + 0.3) - 5 * Math.sin(t * 5 + 2.1)
      }
      ridgeFill(c, foot, base + 1, '#7a8a5a', '#66764e', '#d8c27a', 0, LAYER_W, 6, '#6e7e54', 6)
      const r = rng(4471)
      for (let i = 0; i < 160; i++) {
        const x = r() * LAYER_W
        const y = foot(x) + 2 + r() * 22
        if (y < base - 2) oval(c, x, y, 2.2 + r() * 1.6, 1.6, ['#c8902a', '#b8482e', '#d8b040', '#8a6a3a', '#a03a2a'][i % 5], 0.2, i)
      }
      // avlu zemini: açık granit levhalar
      rect(c, 0, base, LAYER_W, B - base, '#b4a68e')
      paneHaze(c, 0, LAYER_W, base + 6, B, '70,56,44', 0, 0.35)
      rect(c, 0, base, LAYER_W, 1, '#d8ccb4')
      for (let x = 0; x < LAYER_W; x += 9) rect(c, x, base + 1, 0.5, B - base, 'rgba(120,104,84,0.25)')
      for (let y = base + 5; y < B; y += 5) rect(c, 0, y, LAYER_W, 0.5, 'rgba(120,104,84,0.25)')
      // Geunjeongjeon: iki basamaklı taş teras üstünde iki katlı taht salonu (sur duvarının ardında)
      rect(c, 168, base - 16, 88, 16, '#c8bea8')
      rect(c, 176, base - 22, 72, 6, '#d6ccb6')
      rect(c, 168, base - 16, 88, 0.8, '#ece2cc')
      rect(c, 176, base - 22, 72, 0.8, '#ece2cc')
      hall(c, 212, base - 22, 54, 12, 22, true)
      // sur duvarı: granit kaide, kızıl-toprak sıva, giwa kaplı başlık
      const wt = base - 13
      for (const [x0, x1] of [[0, 50], [110, 330]] as const) {
        rect(c, x0, wt, x1 - x0, 13, '#b8604a')
        rect(c, x0, base - 5, x1 - x0, 5, '#b8ae9c')
        for (let x = x0; x < x1; x += 6) rect(c, x, base - 5, 0.5, 5, '#968c7c')
        rect(c, x0 - 1, wt - 2.4, x1 - x0 + 2, 2.4, '#4a4c54')
        rect(c, x0 - 1, wt - 0.6, x1 - x0 + 2, 0.6, '#8a8c94')
      }
      // Gwanghwamun: üç kemerli granit kaide, üstünde iki damlı köşk
      const gx = 80
      rect(c, gx - 30, base - 24, 60, 24, '#cec4b0')
      rect(c, gx - 30, base - 24, 60, 1, '#ece2cc')
      for (let y = base - 20; y < base; y += 4) rect(c, gx - 30, y, 60, 0.5, '#aaa08e')
      for (const [ax, aw] of [[-14, 6], [0, 8], [14, 6]] as const) {
        rect(c, gx + ax - aw / 2, base - 11, aw, 11, '#3a2e2a')
        disc(c, gx + ax, base - 11, aw / 2, '#3a2e2a', true)
      }
      hall(c, gx, base - 24, 40, 7, 18, true)
      // Gyeonghoeru: göl üstünde taş sütunlar, ahşap köşk, geniş kalçalı dam; suda yansıma
      const px = 470
      rect(c, px - 62, base - 3, 124, 3, '#5a8a9a')
      rect(c, px - 62, base - 3, 124, 0.6, '#b8d4d8')
      rect(c, px - 64, base - 4, 128, 1, '#b4aa98')
      for (let x = px - 44; x <= px + 44; x += 8) {
        rect(c, x - 1, base - 17, 2, 14, '#bcb4a6')
        rect(c, x - 1, base - 17, 0.6, 14, '#e0d8ca')
        rect(c, x - 1, base - 2.6, 2, 2.6, 'rgba(188,180,166,0.4)')
      }
      rect(c, px - 48, base - 19, 96, 2, '#6e3e2a')
      hall(c, px, base - 15, 84, 9, 16, false)
      // Bukchon hanokları ve ağaçlar
      hanok(c, 338, base, 22, 9)
      hanok(c, 366, base, 18, 8)
      hanok(c, 548, base, 22, 9)
      hanok(c, 578, base, 20, 8)
      hanok(c, 604, base, 24, 10)
      tree(c, 20, base, 9, 11, GINKGO)
      tree(c, 140, base - 13, 7, 12, MAPLE)
      tree(c, 392, base, 9, 13, GINKGO)
      tree(c, 532, base, 8, 14, MAPLE)
      tree(c, 630, base, 7, 15, GINKGO)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6a5a50')
      // dol-dam: yuvarlak taşlı alçak duvar, giwa başlık
      const r = rng(2287)
      for (const [x0, x1] of [[0, 96], [196, 300], [444, 520]] as const) {
        rect(c, x0, base - 10, x1 - x0, 10, '#8a7e70')
        for (let i = 0; i < (x1 - x0) * 0.9; i++) oval(c, x0 + r() * (x1 - x0), base - 1.5 - r() * 7.5, 1.6 + r(), 1.1, ['#a69a88', '#968a7a', '#b8ac98', '#7a6e62'][i % 4])
        rect(c, x0, base - 6, x1 - x0, 0.6, '#d8d0c0')
        rect(c, x0 - 2, base - 13, x1 - x0 + 4, 3, '#45464e')
        rect(c, x0 - 2, base - 13, x1 - x0 + 4, 0.8, '#7e8088')
        for (let x = x0 - 2; x < x1 + 2; x += 2) rect(c, x, base - 12.2, 0.5, 2.2, '#2e3036')
      }
      // altın ginkgo ve kızıl akçaağaç
      tree(c, 54, base, 15, 21, GINKGO)
      tree(c, 236, base, 13, 22, MAPLE)
      tree(c, 486, base, 16, 23, GINKGO)
      tree(c, 612, base, 12, 24, MAPLE)
      // cheongsachorong: direkte asılı, üstü kırmızı altı mavi ipek fener
      for (const lx of [150, 560]) {
        rect(c, lx - 0.6, base - 30, 1.2, 30, '#3a2e2a')
        rect(c, lx - 0.6, base - 30, 7, 1, '#3a2e2a')
        rect(c, lx + 5.6, base - 29, 0.5, 3, '#c8a46a')
        rect(c, lx + 3.6, base - 26, 4.6, 4, '#c83a2e')
        rect(c, lx + 3.6, base - 22, 4.6, 3.6, '#2e5ab4')
        rect(c, lx + 3.6, base - 26, 1.2, 7.6, 'rgba(255,230,180,0.45)')
        disc(c, lx + 5.9, base - 22, 5, 'rgba(255,210,140,0.12)')
        rect(c, lx + 5.6, base - 18.4, 0.5, 2, '#c8a46a')
      }
      // hotteok tezgâhı (pojangmacha): turuncu branda, ızgara, buhar
      const tx = 360
      rect(c, tx - 16, base - 24, 1, 24, '#6a5a4a')
      rect(c, tx + 15, base - 24, 1, 24, '#6a5a4a')
      for (let i = 0; i < 6; i += 0.5) rect(c, tx - 18 + i * 0.4, base - 30 + i, 36 - i * 0.8, 0.5, i < 2 ? '#f0944a' : '#e8782a')
      rect(c, tx - 18, base - 24, 36, 1, '#b8541a')
      rect(c, tx - 14, base - 11, 28, 11, '#c8c0b0')
      rect(c, tx - 14, base - 11, 28, 1, '#ece4d4')
      rect(c, tx - 11, base - 13, 22, 2, '#3a3436')
      for (let k = 0; k < 4; k++) {
        oval(c, tx - 7.5 + k * 5, base - 13.6, 2.2, 0.9, '#c8823a')
        rect(c, tx - 8.3 + k * 5, base - 14.2, 1.2, 0.5, '#e8b46a')
      }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) disc(c, tx - 6 + k * 6 + Math.sin(i * 0.9 + k) * 1.4, base - 16 - i * 1.6, 1.2, `rgba(255,255,255,${(0.3 - i * 0.045).toFixed(3)})`)
      rect(c, tx - 13, base - 22, 9, 4, '#f4ecd8')
      rect(c, tx - 12, base - 21, 7, 0.6, '#c83a2e')
      rect(c, tx - 12, base - 19.6, 5, 0.6, '#3a3436')
      // taş haechi: kaide üstünde oturan tek boynuzlu bekçi
      const hx = 412
      rect(c, hx - 7, base - 6, 14, 6, '#a69c8c')
      rect(c, hx - 7, base - 6, 14, 0.8, '#ccc2b0')
      oval(c, hx + 0.5, base - 10, 5, 4, '#b4aa9a')
      oval(c, hx - 2.5, base - 15, 3.4, 3.2, '#bcb2a2')
      for (let i = 0; i < 5; i++) disc(c, hx - 0.2 + (i % 2), base - 16 + i * 1.6, 1.3, '#9a907e')
      rect(c, hx - 3, base - 20, 1, 2.4, '#9a907e')
      rect(c, hx - 5.4, base - 15.6, 1, 1, '#4a423a')
      rect(c, hx + 4, base - 8, 2, 2, '#9a907e')
      // yere düşmüş yapraklar
      for (let i = 0; i < 90; i++) rect(c, r() * LAYER_W, base + 0.4 + r() * 3, 1.2, 0.7, ['#f2c230', '#d8462e', '#e8a03a', '#fbe27a'][i % 4])
    }),
  }
}

/**
 * Bangkok: arkada Chao Phraya'nın geniş, ılık yeşil-kahve suyu; karşı yakada Wat Arun'un porselen kaplı merkez prangı ve dört
 * küçük prangı, Büyük Saray'ın kat kat kızıl-yeşil damları, altın chofa boynuzları ve çan biçimli altın çedisi; ufukta pusa
 * gömülü kuleler, MahaNakhon'un piksel piksel oyulmuş gövdesi. Ortada Yaowarat'ın dar dükkân-evleri, dikey neon tabelalar,
 * tel yumakları; BTS havarayının beton rayı ve yeşil şeritli treni, sokakta tuk-tuk. Önde Damnoen Saduak kanalı: hasır şapkalı
 * satıcıların meyve dolu sampanları, sütun üstünde ruh evi (san phra phum), muz ve hindistancevizi ağaçları.
 */
function bangkokLayers(s: CityStyle, B: number): Layers {
  // prang: Khmer biçimli mısır koçanı kule; kat kat daralan gövde, her katta porselen benekler, tepede üç dişli çatal (trishula)
  const prang = (c: Ctx, cx: number, base: number, h: number, hw: number, lit: string, body: string, shade: string, seed: number) => {
    const rr = rng(seed)
    for (let y = 0; y < h; y += 0.5) {
      const k = y / h
      // katlar: her biri altta biraz genişleyip yukarı daralır (mısır koçanı)
      const tier = (k * 7) % 1
      const w = hw * (1 - k * 0.86) * (0.9 + 0.1 * (1 - tier))
      rect(c, cx - w, base - y, w * 2, 0.5, body)
      rect(c, cx - w, base - y, w * 0.5, 0.5, lit)
      rect(c, cx + w * 0.55, base - y, w * 0.45, 0.5, shade)
      if (tier < 0.07) rect(c, cx - w - 0.4, base - y, w * 2 + 0.8, 0.5, '#f8f4ea')
      // porselen kırıkları: mavi, pembe, sarı benekler
      if (rr() < 0.34) rect(c, cx - w + rr() * w * 2, base - y, 0.6, 0.5, ['#6a8ac8', '#e88aa0', '#f2c84a', '#7ab4a4'][Math.floor(rr() * 4)])
    }
    // büyük prangda her katın ortasında koyu niş ve içinde altın figür (Indra'nın üç başlı fili Erawan'ı andırır)
    if (hw > 12)
      for (let t = 1; t < 6; t++) {
        const y = base - (t / 7) * h - 3
        const w = 1.6 - t * 0.12
        rect(c, cx - w, y - 2.6, w * 2, 3, '#5a4a44')
        disc(c, cx, y - 2.8, w, '#5a4a44', true)
        rect(c, cx - w * 0.5, y - 1.8, w, 1.6, '#d8a83a')
      }
    rect(c, cx - 0.3, base - h - 6, 0.6, 6, '#e8c44a')
    for (const d of [-1.4, 1.4]) rect(c, cx + d - 0.2, base - h - 4.5, 0.4, 2.5, '#e8c44a')
  }
  // prang kaidesi: üst üste dik teraslar, ortada göğe tırmanan dik merdiven, ak korkuluklar
  const terrace = (c: Ctx, cx: number, base: number) => {
    for (let t = 0; t < 3; t++) {
      const hw = 46 - t * 9
      const y = base - t * 6
      rect(c, cx - hw, y - 6, hw * 2, 6, t % 2 ? '#e6dccb' : '#ded2be')
      rect(c, cx - hw, y - 6, hw * 2, 0.8, '#fff6e4')
      rect(c, cx - hw, y - 1, hw * 2, 1, '#b8ac98')
      for (let k = cx - hw + 2; k < cx + hw - 1; k += 2.4) rect(c, k, y - 5, 0.5, 1.6, '#c8bca8')
    }
    for (let i = 0; i < 18; i += 0.5) {
      rect(c, cx - 2.2, base - i, 4.4, 0.5, Math.floor(i * 2) % 2 ? '#cfc2ac' : '#f0e6d4')
    }
    for (const d of [-2.8, 2.4]) rect(c, cx + d, base - 18, 0.5, 18, '#fffaf0')
  }
  // Tay tapınak damı: üst üste kademeli, kızıl kiremit ve yeşil kenar; uçlarda altın chofa boynuzu, alınlıkta altın oyma
  const roof = (c: Ctx, cx: number, base: number, hw: number, tiers: number, red: string, green: string) => {
    let y = base
    for (let t = 0; t < tiers; t++) {
      const w = hw * (1 - t * 0.22)
      const th = 7 - t
      for (let i = 0; i < th; i += 0.5) {
        const ww = w - i * (w * 0.06)
        rect(c, cx - ww, y - i, ww * 2, 0.5, i < 1 ? green : red)
        rect(c, cx - ww, y - i, ww * 0.35, 0.5, i < 1 ? '#7ac48a' : '#e86a4a')
      }
      // chofa: kalkık altın kuş başı boynuzlar
      for (const d of [-1, 1]) {
        seg(c, cx + d * (w - 0.5), y - 0.5, cx + d * (w + 1.5), y - 3.5, '#f2c84a', 0.7)
        disc(c, cx + d * (w + 1.8), y - 3.8, 0.6, '#f2c84a')
      }
      y -= th
    }
    // alınlık üçgeni (hang hong ve altın çerçeve)
    for (let i = 0; i < 7; i += 0.5) rect(c, cx - 7 + i, y - i, 14 - i * 2, 0.5, i < 0.6 ? '#f2c84a' : '#c8402e')
    seg(c, cx - 7, y, cx, y - 7, '#f2c84a', 0.6)
    seg(c, cx + 7, y, cx, y - 7, '#f2c84a', 0.6)
    rect(c, cx - 0.3, y - 12, 0.6, 5, '#f2c84a')
  }
  // çan biçimli altın çedi: geniş kaide, çan gövde, halkalı sivri tepe
  const chedi = (c: Ctx, cx: number, base: number, s0: number) => {
    for (let i = 0; i < 3; i++) rect(c, cx - s0 * (1.1 - i * 0.12), base - i * 2 - 2, s0 * 2 * (1.1 - i * 0.12), 2, i % 2 ? '#d8a82e' : '#f2c84a')
    const bt = base - 6
    for (let y = 0; y < s0 * 1.3; y += 0.5) {
      const k = y / (s0 * 1.3)
      const w = s0 * (0.95 - 0.55 * k * k) * Math.sqrt(Math.max(0.05, 1 - k * 0.3))
      rect(c, cx - w, bt - y, w * 2, 0.5, '#e8b83a')
      rect(c, cx - w, bt - y, w * 0.45, 0.5, '#fbe08a')
      rect(c, cx + w * 0.6, bt - y, w * 0.4, 0.5, '#b88a1e')
    }
    const st = bt - s0 * 1.3
    for (let y = 0; y < s0 * 1.6; y += 0.5) {
      const w = Math.max(0.3, s0 * 0.32 * (1 - y / (s0 * 1.6)))
      rect(c, cx - w, st - y, w * 2, 0.5, (Math.floor(y) % 3) === 0 ? '#c8961e' : '#f2c84a')
    }
  }
  // dükkân-ev (Yaowarat): dar, iki üç katlı, kepenkli; pencere sırası, yer yer dikey neon tabela
  const SHOP = [['#e8d8b4', '#f6ead0', '#b8a47e'], ['#d8b0a0', '#ecc8b8', '#a47a6a'], ['#c8d4c4', '#e0e8dc', '#94a48e'], ['#f0e0a0', '#faeec4', '#c0aa64'], ['#b4c4d8', '#d0dcea', '#7e90a8']]
  const shop = (c: Ctx, x: number, base: number, w: number, h: number, r: () => number) => {
    const [body, lit, dark] = SHOP[Math.floor(r() * SHOP.length)]
    rect(c, x, base - h, w, h, body)
    rect(c, x, base - h, 1.4, h, lit)
    rect(c, x + w - 0.8, base - h, 0.8, h, dark)
    rect(c, x - 0.5, base - h - 1, w + 1, 1, dark)
    for (let wy = base - h + 3; wy < base - 9; wy += 6)
      for (let wx = x + 2; wx < x + w - 3; wx += 4.5) {
        rect(c, wx, wy, 2.6, 3.4, r() < 0.3 ? '#ffd88a' : '#3e3a44')
        rect(c, wx - 0.4, wy + 3.4, 3.4, 0.5, dark)
      }
    // zemin kat: metal kepenk ya da açık dükkân
    rect(c, x + 1, base - 7, w - 2, 7, r() < 0.5 ? '#8a8a94' : '#4a3a30')
    for (let k = base - 6.5; k < base; k += 1) rect(c, x + 1, k, w - 2, 0.3, 'rgba(40,40,50,0.35)')
    rect(c, x, base - 8, w, 1, '#c8402e')
  }
  // dikey neon tabela: koyu kasa, kırmızı ya da sarı ışıklı çerçeve, içinde blok blok yazı izleri
  const neon = (c: Ctx, x: number, top: number, h: number, col: string, glow: string) => {
    rect(c, x - 1, top - 1, 7, h + 2, glow)
    rect(c, x, top, 5, h, '#2a1e24')
    rect(c, x, top, 5, 0.6, col)
    rect(c, x, top + h - 0.6, 5, 0.6, col)
    rect(c, x, top, 0.6, h, col)
    rect(c, x + 4.4, top, 0.6, h, col)
    for (let y = top + 2; y < top + h - 3; y += 4.5) {
      rect(c, x + 1.4, y, 2.2, 0.6, col)
      rect(c, x + 2.2, y, 0.6, 2.8, col)
      rect(c, x + 1.4, y + 2.2, 2.2, 0.6, col)
    }
  }
  // sampan: uçları kalkık dar kayık; hasır şapkalı (ngob) satıcı ve meyve yığını
  const sampan = (c: Ctx, x: number, y: number, len: number, seed: number) => {
    const rr = rng(seed)
    // sudaki yansıma
    rect(c, x + 2, y + 0.5, len - 4, 1.4, 'rgba(40,30,20,0.25)')
    for (let i = 0; i < len; i += 0.5) {
      const k = (i / len) * 2 - 1
      const lift = Math.pow(Math.abs(k), 3) * 5
      rect(c, x + i, y - 4.5 - lift, 0.5, 4.5 + lift * 0.5, '#4a2e1e')
      rect(c, x + i, y - 4.5 - lift, 0.5, 0.8, '#9a6a3e')
      rect(c, x + i, y - 1.6, 0.5, 0.5, '#2e1c12')
    }
    // meyve sepetleri: mango, muz, hindistancevizi, ejder meyvesi, rambutan
    for (const bx of [x + len * 0.42, x + len * 0.62]) {
      rect(c, bx - 4, y - 7, 8, 2.6, '#b88a4a')
      rect(c, bx - 4, y - 7, 8, 0.6, '#d8b070')
      for (let k = 0; k < 9; k++) {
        const col = ['#f2c232', '#f4a43a', '#8ac43a', '#e84a7a', '#c83a3a'][Math.floor(rr() * 5)]
        disc(c, bx - 3 + rr() * 6, y - 8 - rr() * 1.6, 1, col)
      }
    }
    // muz salkımı
    for (let k = 0; k < 4; k++) rect(c, x + len * 0.78 + k * 0.9, y - 9 + Math.abs(k - 1.5), 0.8, 3, '#e8d43a')
    // satıcı: renkli gömlek, geniş hasır koni şapka (ngob)
    const sx = x + len * 0.2
    const shirt = ['#2a4a7a', '#7a2a4a', '#2a6a4a'][seed % 3]
    rect(c, sx - 2, y - 11, 4, 6.5, shirt)
    rect(c, sx - 2, y - 11, 1, 6.5, 'rgba(255,255,255,0.2)')
    disc(c, sx, y - 12.6, 1.7, '#b88a64')
    for (let i = 0; i < 3.4; i += 0.5) rect(c, sx - 5.6 + i * 1.6, y - 13.8 - i, 11.2 - i * 3.2, 0.5, i < 0.6 ? '#a8884a' : '#ead6a2')
    // kürek
    seg(c, sx + 1.4, y - 8, sx + 7, y + 1.5, '#6a4a2a', 0.7)
    rect(c, sx + 6, y + 0.5, 2.4, 1.4, '#6a4a2a')
  }
  // ruh evi (san phra phum): sütun üstünde minik tapınak, çelenk ve adak
  const spiritHouse = (c: Ctx, x: number, base: number) => {
    rect(c, x - 1, base - 18, 2, 18, '#e8e0d0')
    rect(c, x - 1, base - 18, 0.6, 18, '#fffaf0')
    rect(c, x - 5, base - 19, 10, 1.2, '#d8c8a8')
    rect(c, x - 4, base - 25, 8, 6, '#f4ecd8')
    rect(c, x - 1.4, base - 24, 2.8, 5, '#c8402e')
    roof(c, x, base - 25, 5.5, 2, '#d84a32', '#3a9a5a')
    for (let k = 0; k < 6; k++) disc(c, x - 4.5 + k * 1.8, base - 18.6, 0.6, ['#f2c232', '#f48a3a', '#f8f0e0'][k % 3])
  }
  // muz ağacı: kalın yeşil gövde, geniş yırtık yapraklar
  const banana = (c: Ctx, x: number, base: number, h: number, seed: number) => {
    const rr = rng(seed)
    rect(c, x - 1, base - h, 2.2, h, '#5a7a3a')
    rect(c, x - 1, base - h, 0.7, h, '#7a9a4e')
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k - 2.5) * 0.5 + (rr() - 0.5) * 0.2
      const L = 8 + rr() * 5
      for (let i = 0; i < L; i += 0.5) {
        const px = x + Math.cos(a) * i
        const py = base - h + Math.sin(a) * i + (i * i) / (L * 2.2)
        rect(c, px - 1.2, py, 2.4, 0.8, k % 2 ? '#3e7a3a' : '#5a9a46')
      }
    }
  }
  return {
    far: layer((c) => {
      const r = rng(2577)
      const hz = B - 100
      // Chao Phraya: geniş, ılık yeşil-kahve su; günbatımı parıltısı
      rect(c, 0, hz, LAYER_W, B - hz, '#8a8a62')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(255,226,170,0.3)' : 'rgba(70,74,44,0.2)')
      for (let i = 0; i < 20; i++) rect(c, (i * 83 + 29) % LAYER_W, hz + 3 + (i % 6) * 2.8, 4 + (i % 4) * 3, 0.5, 'rgba(255,236,190,0.7)')
      // ufuk: pusa gömülü kuleler
      for (let x = -4; x < LAYER_W; ) {
        const w = 8 + Math.floor(r() * 12)
        const h = 14 + Math.floor(r() * 30)
        rect(c, x, hz - h, w, h, '#c8a8b0')
        rect(c, x, hz - h, 1.6, h, '#dcc0c4')
        x += w + Math.floor(r() * 3)
      }
      // MahaNakhon: ince uzun kule, yüzeyi sarmal biçimde piksel piksel oyulmuş
      const mx = 560
      for (let y = 0; y < 120; y += 2) {
        const cut = Math.sin(y * 0.09) * 3
        rect(c, mx - 5, hz - y - 2, 10, 2, '#b8b4c8')
        rect(c, mx - 5, hz - y - 2, 2.4, 2, '#d4d0e0')
        if (cut > 0.5) rect(c, mx + 5 - cut - 1, hz - y - 2, cut + 1, 2, '#9a8aa0')
        if (cut < -0.5) rect(c, mx - 5, hz - y - 2, -cut, 2, '#a898b0')
      }
      // Baiyoke: yüksek kademeli kule ve tepe anteni
      const bx = 610
      rect(c, bx - 7, hz - 96, 14, 96, '#b0a8bc')
      rect(c, bx - 7, hz - 96, 3, 96, '#ccc4d6')
      rect(c, bx - 4, hz - 108, 8, 12, '#b0a8bc')
      rect(c, bx - 0.4, hz - 122, 0.8, 14, '#9a90a8')
      // karşı yaka: palmiyeler ve ağaç şeridi
      ridgeFill(c, (x) => hz - 6 - 2.5 * Math.sin(x * 0.09) - 1.5 * Math.sin(x * 0.31), hz + 0.5, '#6e8a5a', '#5a7650', null, 0, LAYER_W, 4)
      // Wat Arun: merkez prang ve dört küçük prang, kaide terasları
      const wx = 170
      for (const [dx, h, hw] of [[-40, 46, 7], [40, 46, 7]] as const) prang(c, wx + dx, hz - 8, h, hw, '#f4ece0', '#dcd0c0', '#b4a898', 11 + dx)
      terrace(c, wx, hz)
      prang(c, wx, hz - 18, 108, 16, '#fbf4e6', '#e4d8c6', '#b8aa96', 7)
      for (const [dx, h, hw] of [[-25, 56, 8], [25, 56, 8]] as const) prang(c, wx + dx, hz - 12, h, hw, '#f4ece0', '#d8ccbc', '#aea292', 23 + dx)
      // akşam ışığı: prangın batıya bakan yüzünde altın parıltı
      for (let y = 0; y < 90; y += 0.5) rect(c, wx + 16 * (1 - (y / 108) * 0.86) * 0.55, hz - 18 - y, 1, 0.5, 'rgba(255,196,120,0.35)')
      // Büyük Saray: kat kat damlar ve altın çedi
      const gx = 400
      rect(c, gx - 50, hz - 16, 100, 16, '#efe6d4')
      rect(c, gx - 50, hz - 16, 100, 1, '#fffaf0')
      for (let i = 0; i < 9; i++) rect(c, gx - 46 + i * 11, hz - 13, 1.4, 13, '#cfc4b0')
      roof(c, gx - 20, hz - 16, 24, 3, '#c8402e', '#2e8a5a')
      roof(c, gx + 30, hz - 16, 16, 3, '#d8502e', '#2e8a5a')
      chedi(c, gx + 62, hz - 2, 9)
      // nehirde uzun kuyruklu tekne ve ekspres tekne
      for (const [tx, ty] of [[300, hz + 12], [480, hz + 22]] as const) {
        for (let i = 0; i < 18; i += 0.5) rect(c, tx + i, ty - Math.pow(Math.abs(i / 9 - 1), 3) * 2, 0.5, 2, '#5a3a24')
        rect(c, tx + 2, ty - 2.4, 14, 0.6, '#f2c232')
        seg(c, tx + 18, ty, tx + 22, ty + 1.5, '#4a4a4a', 0.5)
      }
      rect(c, 70, hz + 28, 22, 3.4, '#f4f0e8')
      rect(c, 74, hz + 25, 14, 3, '#e8e0d4')
      rect(c, 70, hz + 30.2, 22, 1.2, '#e88a2e')
      mist(c, hz - 40, hz + 4, '255,214,180', 0, 0.38)
    }),
    mid: layer((c) => {
      const r = rng(1782)
      const base = B - 58
      // Yaowarat: dükkân-evler sırası
      for (let x = -4; x < LAYER_W; ) {
        const w = 14 + Math.floor(r() * 10)
        const h = 26 + Math.floor(r() * 20)
        shop(c, x, base, w, h, r)
        x += w
      }
      // tapınak: kat kat dam (Wat Traimit'in ak gövdesi)
      const tx = 120
      rect(c, tx - 22, base - 24, 44, 24, '#f4ecdc')
      rect(c, tx - 22, base - 24, 6, 24, '#fffaf0')
      for (let i = 0; i < 5; i++) rect(c, tx - 18 + i * 9, base - 20, 2, 20, '#e0d4bc')
      rect(c, tx - 4, base - 12, 8, 12, '#c8402e')
      roof(c, tx, base - 24, 26, 3, '#c8402e', '#2e8a5a')
      // dikey neon tabelalar ve sokak telleri
      for (const [nx, nh, k] of [[40, 34, 0], [70, 26, 1], [196, 38, 0], [226, 24, 2], [262, 30, 1], [334, 28, 0], [360, 22, 2]] as const)
        neon(c, nx, base - 48 + (k ? 6 : 0), nh, ['#f84a4a', '#f8d84a', '#4af0d8'][k], ['rgba(248,74,74,0.2)', 'rgba(248,216,74,0.2)', 'rgba(74,240,216,0.18)'][k])
      // sokağın üstüne uzanan yatay tabelalar
      for (const [hx, col] of [[96, '#f84a4a'], [300, '#f8d84a']] as const) {
        rect(c, hx - 1, base - 23, 26, 9, 'rgba(255,200,120,0.16)')
        rect(c, hx, base - 22, 24, 7, '#2a1e24')
        rect(c, hx, base - 22, 24, 0.6, col)
        rect(c, hx, base - 15.6, 24, 0.6, col)
        for (let k = 0; k < 4; k++) rect(c, hx + 2.4 + k * 5.4, base - 20, 3.6, 3, col)
      }
      for (const y0 of [base - 34, base - 30]) wire(c, 0, 380, (x) => y0 + Math.sin((x / 60) * Math.PI) * 3, '#2a2a30', 0.5)
      // BTS havarayı: beton ray, kalın sütunlar, ak-yeşil tren
      const d = base - 40
      const x0 = 380
      rect(c, x0, d, LAYER_W - x0, 6, '#c8c4bc')
      rect(c, x0, d, LAYER_W - x0, 1, '#ece8e0')
      rect(c, x0, d + 5, LAYER_W - x0, 1, '#8a8680')
      for (let px = x0 + 14; px < LAYER_W; px += 46) {
        rect(c, px - 3, d + 6, 6, base - d - 6, '#b8b4ac')
        rect(c, px - 3, d + 6, 1.6, base - d - 6, '#d4d0c8')
        rect(c, px - 5, d + 6, 10, 2, '#a8a49c')
      }
      const trX = 440
      for (let k = 0; k < 3; k++) {
        const cx = trX + k * 40
        rect(c, cx, d - 11, 38, 11, '#f2f2ee')
        rect(c, cx, d - 11, 38, 1, '#ffffff')
        rect(c, cx, d - 4, 38, 1.6, '#2e9a4a')
        rect(c, cx, d - 2.4, 38, 1, '#1e3e7a')
        for (let w = 0; w < 5; w++) rect(c, cx + 3 + w * 7, d - 9, 5, 4, '#4a6a8a')
        rect(c, cx + 3, d - 9, 1.4, 4, 'rgba(255,255,255,0.35)')
      }
      // sokak ve tuk-tuk
      rect(c, 0, base, LAYER_W, B - base, '#7a7470')
      rect(c, 0, base, LAYER_W, 1, '#aaa29c')
      const kx = 290
      rect(c, kx - 10, base - 12, 18, 2, '#1e4a8a')
      rect(c, kx - 10, base - 12, 18, 0.6, '#4a7ac8')
      for (const dd of [-9, 6]) rect(c, kx + dd, base - 10, 0.8, 5, '#2a2a30')
      rect(c, kx - 10, base - 6, 20, 3.4, '#1e4a8a')
      rect(c, kx + 6, base - 9, 4, 4, '#f2c232')
      rect(c, kx - 9, base - 9, 12, 3, '#c8402e')
      for (const dd of [-7, 8]) {
        disc(c, kx + dd, base - 2, 2, '#1e1e24')
        disc(c, kx + dd, base - 2, 0.7, '#a8a8b0')
      }
      palm(c, 20, base, '#3a6a3a')
      palm(c, 360, base, '#3a6a3a')
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      // Damnoen Saduak kanalı: bulanık yeşil su, kıyıda tik ağacı iskele
      rect(c, 0, base - 10, LAYER_W, 10, '#6a7a4a')
      for (let y = base - 9; y < base; y += 2) rect(c, 0, y, LAYER_W, 0.5, 'rgba(230,226,170,0.3)')
      rect(c, 0, base, LAYER_W, 3, '#6a4a2e')
      rect(c, 0, base, LAYER_W, 0.8, '#a87a4a')
      for (let x = 4; x < LAYER_W; x += 16) rect(c, x, base - 10, 1.6, 13, '#4a3220')
      // sampanlar
      for (const [sx, len, sd] of [[24, 44, 3], [150, 38, 8], [292, 46, 15], [462, 40, 21]] as const) sampan(c, sx, base - 3, len, sd)
      // ruh evi, muz ağaçları, hindistancevizi palmiyeleri
      spiritHouse(c, 240, base)
      for (const [bx, bh, sd] of [[110, 14, 5], [420, 16, 9], [600, 13, 13]] as const) banana(c, bx, base, bh, sd)
      for (const px of [200, 540]) palm(c, px, base, '#2e5a34')
      // iskele direklerine asılı fenerler
      for (const lx of [80, 360, 520]) {
        rect(c, lx - 0.3, base - 22, 0.6, 22, '#4a3220')
        disc(c, lx, base - 20, 2, '#e8402e')
        rect(c, lx - 1.6, base - 22.6, 3.2, 0.8, '#f2c232')
      }
    }),
  }
}

/** Semerkant: arkada karlı Zerefşan dağları ve Afrasiyab tepesinde Şah-ı Zinde'nin küçük mavi kubbeleri; ortada Registan'ın üç
 *  medresesi (Uluğ Bey, altın Tilla Kari, kaplanlı Şirdar), Gur-i Emir'in dilimli kavun kubbesi ve Bibi Hanım'ın dev kubbesi;
 *  önde Siyob pazarı: tandır, nan yığınları, kavun ve nar tezgâhı, ipte atlas kumaşlar, kavaklar, çökmüş bir deve */
function semerkantLayers(s: CityStyle, B: number): Layers {
  const TQ = '#2ab0bc' // turkuaz
  const TQL = '#7ee0e0'
  const TQD = '#16808e'
  const CB = '#24509a' // kobalt
  const CBD = '#16305e'
  const BR = '#d8b47c' // pişmiş tuğla
  const BRL = '#f0d4a0'
  const BRD = '#a8804e'
  /** sivri kemerin (tepe cx, üzengi springY) yükseklik h'deki yarı genişliği */
  const archHW = (w: number, a: number, h: number) => {
    const R = (w * w * 0.25 + a * a) / w
    return Math.max(0, Math.sqrt(Math.max(0, R * R - h * h)) - R + w / 2)
  }
  /** sivri kemerli niş: x ortada, üstü sivri, tabanı base */
  const archNiche = (c: Ctx, cx: number, top: number, base: number, w: number, fill: string, frame: string | null = null) => {
    const a = w * 0.72
    const spring = top + a
    if (frame) {
      for (let y = top - 1; y < spring; y += 0.5) {
        const hw = archHW(w + 2, a + 1, spring - y)
        rect(c, cx - hw, y, hw * 2, 0.5, frame)
      }
      rect(c, cx - w / 2 - 1, spring, w + 2, base - spring, frame)
    }
    for (let y = top; y < spring; y += 0.5) {
      const hw = archHW(w, a, spring - y)
      rect(c, cx - hw, y, hw * 2, 0.5, fill)
    }
    rect(c, cx - w / 2, spring, w, base - spring, fill)
  }
  /** dilimli kavun kubbe: kasnağın üstünde hafif şişkin, dilim dilim; ışık sağdan */
  const ribDome = (c: Ctx, cx: number, base: number, rx: number, ry: number, body: string, lit: string, dark: string, ribs = 9, drum = 0) => {
    if (drum > 0) {
      rect(c, cx - rx * 0.86, base, rx * 1.72, drum, BR)
      rect(c, cx + rx * 0.4, base, rx * 0.46, drum, BRL)
      // kasnaktaki kufi yazı kuşağı
      rect(c, cx - rx * 0.86, base + drum * 0.3, rx * 1.72, drum * 0.42, CB)
      for (let k = cx - rx * 0.8; k < cx + rx * 0.8; k += 2.4) rect(c, k, base + drum * 0.36, 1.2, drum * 0.3, k % 4.8 < 2.4 ? '#f4ecd8' : TQ)
    }
    for (let y = 0; y < ry * 1.08; y += 0.5) {
      const t = y / ry
      // kavun: tabanda biraz içe çekik, ortada en geniş, tepeye sivrilir
      const hw = rx * Math.sqrt(Math.max(0, 1 - t * t)) * (t < 0.18 ? 0.9 + t * 0.55 : 1) * (t > 0.85 ? 1 - (t - 0.85) * 1.6 : 1)
      if (hw <= 0) continue
      for (let k = 0; k < ribs; k++) {
        const u0 = -1 + (2 * k) / ribs
        const u1 = -1 + (2 * (k + 1)) / ribs
        const x0 = cx + Math.sin((u0 * Math.PI) / 2) * hw
        const x1 = cx + Math.sin((u1 * Math.PI) / 2) * hw
        const col = u0 > 0.25 ? lit : u1 < -0.45 ? dark : body
        rect(c, x0, base - y, Math.max(0.5, x1 - x0), 0.5, col)
        rect(c, x1 - 0.4, base - y, 0.4, 0.5, dark)
      }
    }
    rect(c, cx - 0.5, base - ry * 1.08 - 6, 1, 6, '#e8c860')
    disc(c, cx, base - ry * 1.08 - 3, 1.2, '#e8c860')
  }
  /** Registan minaresi: hafif daralan gövde, mavi çini şeritler, tepede mukarnaslı balkon */
  const regMinaret = (c: Ctx, x: number, base: number, h: number, w: number) => {
    for (let y = 0; y < h; y += 0.5) {
      const ww = w * (1 - (y / h) * 0.16)
      const x0 = x + (w - ww) / 2
      rect(c, x0, base - y, ww, 0.5, BR)
      rect(c, x0 + ww * 0.62, base - y, ww * 0.38, 0.5, BRL)
      rect(c, x0, base - y, ww * 0.18, 0.5, BRD)
    }
    // çapraz örgü (girih) desen: tuğla üstüne mavi baklava
    for (let y = base - h + 10; y < base - 6; y += 4)
      for (let k = 0.5; k < w - 1; k += 2.2) rect(c, x + k + ((y / 4) % 2) * 1.1, y, 0.9, 0.9, (k + y) % 3 < 1.5 ? CB : TQ)
    for (const f of [0.14, 0.5, 0.8]) {
      rect(c, x - 0.3, base - h * f, w + 0.6, 1.6, TQ)
      rect(c, x - 0.3, base - h * f, w + 0.6, 0.5, TQL)
    }
    const top = base - h
    rect(c, x - 1.6, top + 1, w + 3.2, 2.2, BRD)
    rect(c, x - 1.6, top + 1, w + 3.2, 0.6, BRL)
    for (let k = -1.2; k < w + 1.2; k += 1.6) rect(c, x + k, top + 3.2, 0.8, 1.2, CBD)
    rect(c, x - 1, top - 3, w + 2, 4, BR)
    for (let k = 0; k < w; k += 2) rect(c, x + k, top - 2.4, 1, 2.6, CBD)
    disc(c, x + w / 2, top - 3, w / 2 + 0.4, TQ, true)
    rect(c, x + w / 2 + 0.6, top - 3 - w / 2, w * 0.22, w / 2, TQL)
  }
  /** medrese cephesi: ortada çinili taç kapı (pishtak), iki yanında iki katlı nişli kanatlar, köşelerde minare */
  const madrasa = (c: Ctx, x: number, w: number, base: number, h: number, opt: { domes?: [number, number][]; tiger?: boolean; gold?: boolean }) => {
    for (const [dx, rr] of opt.domes ?? []) ribDome(c, x + dx, base - h - 6, rr, rr * 1.1, TQ, TQL, TQD, 11, 6)
    // kanatlar
    rect(c, x, base - h, w, h, BR)
    rect(c, x + w * 0.62, base - h, w * 0.38, h, BRL)
    rect(c, x, base - h, w, 2, BRD)
    rect(c, x, base - h + 2, w, 1.2, TQ)
    for (let row = 0; row < 2; row++) {
      const top = base - h + 5 + row * (h * 0.44)
      for (let nx = x + 6; nx < x + w - 6; nx += 7.2) {
        if (Math.abs(nx - (x + w / 2)) < w * 0.24) continue
        archNiche(c, nx, top, top + h * 0.36, 4.6, row ? '#4a3a40' : '#3a4a6a', opt.gold ? '#e8c060' : TQ)
        rect(c, nx - 1.2, top + h * 0.18, 2.4, h * 0.18, row ? '#2a2026' : '#22304a')
      }
    }
    // taç kapı
    const pw = w * 0.42
    const ph = h + 22
    const px = x + w / 2 - pw / 2
    rect(c, px, base - ph, pw, ph, CB)
    rect(c, px + pw * 0.66, base - ph, pw * 0.34, ph, '#2e62b0')
    // kenar kuşakları: turkuaz ve beyaz yazı bandı
    for (const [bx, bw] of [[px, 2.4], [px + pw - 2.4, 2.4]] as const) {
      rect(c, bx, base - ph, bw, ph, TQ)
      for (let y = base - ph + 2; y < base; y += 3) rect(c, bx + 0.7, y, 1, 1.4, '#f4ecd8')
    }
    rect(c, px, base - ph, pw, 3, TQ)
    for (let k = px + 2; k < px + pw - 2; k += 2.6) rect(c, k, base - ph + 0.8, 1.4, 1.4, '#f4ecd8')
    // eyvan: sivri kemerli derin oyuk, içinde mukarnas ve kapı
    const iw = pw * 0.58
    const itop = base - ph + 9
    archNiche(c, x + w / 2, itop, base, iw, '#1e3458', opt.gold ? '#f0c858' : TQL)
    for (let y = itop + 4; y < itop + iw * 0.7; y += 2.2)
      for (let k = -iw / 2 + 2; k < iw / 2 - 2; k += 2.4) if (Math.abs(k) < archHW(iw, iw * 0.72, itop + iw * 0.72 - y) - 1) rect(c, x + w / 2 + k, y, 1.2, 0.8, '#2e4a78')
    archNiche(c, x + w / 2, base - h * 0.5, base, iw * 0.42, '#4a3020', '#c8a060')
    rect(c, x + w / 2 - 0.3, base - h * 0.5 + 3, 0.6, h * 0.5 - 3, '#2a1a10')
    // kemer köşeliği (spandrel): Şirdar'da güneşli kaplanlar ve ceylan, ötekilerde yıldız örgü
    for (const sd of [-1, 1]) {
      const sx = x + w / 2 + sd * (iw / 2 + (pw / 2 - iw / 2) / 2) - 0
      const sy = itop + 4
      if (opt.tiger) {
        // turuncu kaplan: çizgili gövde, sırtında yüzlü güneş, önünde beyaz ceylan
        const tx = sx - 5 * sd
        rect(c, tx - 4, sy + 2, 8, 3, '#f0962a')
        for (let k = -3; k < 4; k += 1.6) rect(c, tx + k, sy + 2, 0.5, 3, '#5a2a10')
        disc(c, tx + 4.5 * -sd, sy + 2.6, 1.8, '#f0962a')
        rect(c, tx - 3.6, sy + 5, 0.8, 2, '#f0962a')
        rect(c, tx + 2.8, sy + 5, 0.8, 2, '#f0962a')
        seg(c, tx + 4 * sd, sy + 2.5, tx + 6 * sd, sy + 0.5, '#f0962a', 0.6)
        disc(c, tx + 0.5, sy - 1.2, 2.2, '#f8d24a')
        rect(c, tx - 0.4, sy - 1.6, 0.5, 0.5, '#5a2a10')
        rect(c, tx + 1, sy - 1.6, 0.5, 0.5, '#5a2a10')
        for (let k = 0; k < 8; k++) rect(c, tx + 0.5 + Math.cos(k * 0.785) * 3.2, sy - 1.2 + Math.sin(k * 0.785) * 3.2, 0.6, 0.6, '#f8d24a')
        rect(c, tx - 7.5 * sd - 1.5, sy + 5.5, 3, 1.6, '#f4ecd8')
        rect(c, tx - 7.5 * sd - 1.5 * sd, sy + 4.4, 0.8, 1.4, '#f4ecd8')
      } else {
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4
          seg(c, sx, sy + 3, sx + Math.cos(a) * 3.4, sy + 3 + Math.sin(a) * 3.4, opt.gold ? '#f0c858' : TQL, 0.6)
        }
        disc(c, sx, sy + 3, 1.2, '#f4ecd8')
      }
    }
    // köşe minareleri
    regMinaret(c, x - 6, base, h + 34, 7)
    regMinaret(c, x + w - 1, base, h + 34, 7)
    // önde gölge ve basamak
    rect(c, x - 6, base - 1, w + 13, 1, 'rgba(90,60,30,0.35)')
  }
  /** Lombardiya kavağı: ince uzun, sivri; ışık sağda */
  const poplar = (c: Ctx, x: number, base: number, h: number, dark: string, lit: string, seed: number) => {
    const rr = rng(seed)
    rect(c, x - 0.5, base - h * 0.2, 1, h * 0.2, '#5a4632')
    for (let y = 0; y < h; y += 0.5) {
      const t = y / h
      const hw = 3.6 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (1 - t * 0.35) + 0.4
      rect(c, x - hw, base - h * 0.12 - y, hw * 2, 0.5, dark)
      if (rr() > 0.4) rect(c, x + hw * 0.2, base - h * 0.12 - y, hw * 0.7, 0.5, lit)
    }
  }
  return {
    far: layer((c) => {
      const hz = B - 104
      // Zerefşan sıradağları: soluk mor, tepeleri karlı
      const peak = (x: number) => hz - 12 - 34 * Math.exp(-(((x - 150) / 80) ** 2)) - 44 * Math.exp(-(((x - 430) / 70) ** 2)) - 18 * Math.exp(-(((x - 600) / 50) ** 2)) - 3 * Math.sin(x / 13) - 2 * Math.sin(x / 5.3)
      ridgeFill(c, peak, hz + 4, '#c4b4c4', '#a698ac', '#fbf4f2', 0, LAYER_W, 5, '#b2a4b6', 7)
      for (let x = 0; x < LAYER_W; x++) {
        const y = peak(x)
        if (y < hz - 30) rect(c, x, y, 1, Math.min(10, hz - 30 - y + 3), peak(x + 4) < peak(x - 4) ? '#fbf6f4' : '#dcd6e4')
      }
      mist(c, hz - 40, hz + 6, '246,220,180', 0, 0.5)
      // bozkır ovası ve Afrasiyab tepesi
      const hill = (x: number) => hz + 8 - 16 * Math.exp(-(((x - 250) / 90) ** 2)) - 2 * Math.sin(x / 19)
      ridgeFill(c, hill, B, '#d8bc90', '#c2a47c', '#ecd6a8')
      // tepenin yamacında Şah-ı Zinde: sıra sıra küçük türbeler, mavi kubbeler
      for (let i = 0; i < 9; i++) {
        const tx = 196 + i * 12
        const ty = hill(tx) + 2
        rect(c, tx - 4, ty - 7, 8, 7, '#d0b088')
        rect(c, tx - 1.5, ty - 6, 3, 6, '#3a5a8a')
        disc(c, tx, ty - 7, 3.4, i % 3 ? '#3ab4c4' : '#2a68b0', true)
        rect(c, tx + 1, ty - 10, 1.4, 2.4, 'rgba(255,255,255,0.4)')
      }
      // uzak şehir: düz damlı evler, ince minareler, çinar öbekleri
      const r = rng(7171)
      for (let x = 0; x < LAYER_W; x += 4 + Math.floor(r() * 6)) {
        if (x > 186 && x < 310) continue
        const h = 3 + r() * 6
        rect(c, x, hz + 14 - h, 4 + r() * 5, h + 8, r() > 0.5 ? '#ccb08a' : '#c0a27c')
        if (r() > 0.7) disc(c, x + 2, hz + 12 - h, 3, '#8a9a6a')
      }
      for (const mx of [40, 352, 520]) {
        rect(c, mx, hz - 16, 2, 30, '#c8a882')
        disc(c, mx + 1, hz - 16, 1.4, '#5ab4bc', true)
      }
      disc(c, 540, hz + 4, 10, '#4a9aaa', true)
      rect(c, 530, hz + 4, 20, 10, '#c4a47e')
      mist(c, hz - 4, hz + 26, '246,220,180', 0.1, 0.45)
    }),
    mid: layer((c) => {
      const base = B - 56
      const r = rng(4242)
      // ufukta toz pusu ardında düz damlı kerpiç mahalle
      for (let x = -4; x < LAYER_W; ) {
        const w = 12 + Math.floor(r() * 14)
        const h = 10 + Math.floor(r() * 12)
        rect(c, x, base - h, w, h, r() > 0.5 ? '#c8a478' : '#bc9a6e')
        rect(c, x + w - 3, base - h, 3, h, '#d8b88a')
        rect(c, x, base - h, w, 1, '#e4c89a')
        if (r() > 0.5) rect(c, x + 3, base - h + 4, 2, 3, '#6a5040')
        x += w
      }
      // Gur-i Emir: yüksek kasnakta yivli kavun kubbe, iki yanında kısa minare
      const gx = 64
      rect(c, gx - 16, base - 34, 32, 34, BR)
      rect(c, gx + 6, base - 34, 10, 34, BRL)
      archNiche(c, gx, base - 30, base, 12, '#1e3458', TQ)
      ribDome(c, gx, base - 52, 15, 20, TQ, TQL, TQD, 13, 18)
      regMinaret(c, gx - 22, base, 44, 5)
      regMinaret(c, gx + 18, base, 44, 5)
      // Registan: solda Uluğ Bey, ortada geride altın Tilla Kari, sağda kaplanlı Şirdar
      madrasa(c, 290, 72, base - 4, 34, { domes: [[14, 9], [58, 9]], gold: true })
      madrasa(c, 176, 80, base, 38, {})
      madrasa(c, 398, 80, base, 38, { domes: [[8, 11], [72, 11]], tiger: true })
      // meydan: taş döşeli geniş alan, ufak insan siluetleri
      rect(c, 160, base, 340, 3, '#e0c89c')
      for (let i = 0; i < 14; i++) {
        const px = 180 + r() * 300
        rect(c, px, base - 3, 1, 3, ['#7a3a4a', '#2a4a7a', '#e8e0d0', '#3a6a4a'][i % 4])
        rect(c, px, base - 4, 1, 1, '#a87858')
      }
      // Bibi Hanım: dev kubbe, yıkık taç kapının uçları, kalın minare
      const bx = 572
      ribDome(c, bx, base - 46, 28, 32, '#2a9ab0', '#6ad4dc', '#14707e', 15, 16)
      rect(c, bx - 30, base - 46, 60, 46, BR)
      rect(c, bx + 8, base - 46, 22, 46, BRL)
      for (let y = base - 42; y < base - 4; y += 5) rect(c, bx - 30, y, 60, 1.2, y % 10 < 5 ? TQ : CB)
      archNiche(c, bx, base - 38, base, 18, '#1e3458', TQL)
      regMinaret(c, bx - 40, base, 70, 8)
      regMinaret(c, bx + 32, base, 70, 8)
      // kavaklar ve çınarlar
      for (const [px, h] of [[118, 58], [128, 66], [140, 52], [512, 60], [524, 70], [630, 56]] as const) poplar(c, px, base, h, '#5a7a44', '#8aa860', px)
      for (const cx of [262, 488]) {
        disc(c, cx, base - 14, 9, '#5e8a4a')
        disc(c, cx + 3, base - 17, 5, '#86ae64')
        rect(c, cx - 1, base - 6, 2, 6, '#6a4e36')
      }
      rect(c, 0, base, LAYER_W, B - base, '#a88460')
      rect(c, 0, base, LAYER_W, 1, '#d4b486')
      mist(c, base - 120, base, '246,220,180', 0, 0.12)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1.2, '#8a6a4a')
      const r = rng(9393)
      // alçak kerpiç duvar: saman katkılı sıva, kenarları aşınmış
      for (let x = 0; x < LAYER_W; x += 1) {
        const h = 12 + Math.sin(x / 23) * 1.4 + (r() > 0.92 ? -1 : 0)
        rect(c, x, base - h, 1, h, x % 37 < 2 ? '#9a7450' : '#b48c62')
        rect(c, x, base - h, 1, 1, '#d4ac7e')
      }
      // kavaklar
      for (const [px, h] of [[22, 96], [36, 84], [604, 92]] as const) poplar(c, px, base, h, '#3e5e34', '#6e9450', px + 1)
      // atlas ipek: ipte asılı bulut desenli (abrbandi) kumaşlar
      const line = (x0: number, x1: number, y0: number) => wire(c, x0, x1, (x) => y0 + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 4, '#4a3426', 1)
      line(70, 210, base - 44)
      const ATLAS = [
        ['#d8246a', '#f6c832', '#2a8a5a', '#f4ecd8'],
        ['#2a5aa8', '#f4ecd8', '#e8463a', '#f6c832'],
        ['#7a2a8a', '#2ab0bc', '#f6c832', '#f4ecd8'],
        ['#e8582a', '#2a3a8a', '#f6e0a0', '#2aa86a'],
      ]
      for (let i = 0; i < 4; i++) {
        const ax = 80 + i * 32
        const ay = base - 43 + Math.sin(((ax + 9 - 70) / 140) * Math.PI) * 4
        const P = ATLAS[i]
        for (let y = 0; y < 22; y += 0.5) {
          for (let k = 0; k < 18; k += 1) {
            // ikat: dikey şeritte zikzak bulut lekeleri, kenarları hafif dağınık
            const v = Math.sin(y * 0.55 + Math.abs(k - 9) * 0.7 + i) + 0.4 * Math.sin(k * 1.7 + y * 0.2)
            rect(c, ax + k, ay + y, 1, 0.5, v > 0.7 ? P[1] : v > -0.2 ? P[0] : v > -0.9 ? P[2] : P[3])
          }
        }
        for (let k = 0; k < 18; k += 1.5) rect(c, ax + k, ay + 22, 0.6, 2, P[1])
      }
      // tandır: kil kubbe, ağzında köz, yanında nan yığını
      const tx = 252
      for (let y = 0; y < 16; y += 0.5) {
        const hw = 9 * Math.sqrt(1 - (y / 17) ** 2)
        rect(c, tx - hw - 0.6, base - y, hw * 2 + 1.2, 0.5, '#6a3a22')
        rect(c, tx - hw, base - y, hw * 2, 0.5, y > 12 ? '#c8784a' : '#b0603a')
        rect(c, tx + hw * 0.3, base - y, hw * 0.6, 0.5, '#d89062')
      }
      rect(c, tx - 3.5, base - 17, 7, 2, '#8a5a3a')
      disc(c, tx, base - 16, 3, '#2a1a12', true)
      rect(c, tx - 2, base - 16.4, 4, 0.8, '#f0782a')
      for (let k = 0; k < 4; k++) rect(c, tx - 3 + r() * 6, base - 22 - k * 3, 1, 1, 'rgba(220,210,200,0.5)')
      const nan = (x: number, y: number, rr = 3.6) => {
        disc(c, x, y, rr, '#c8823a')
        disc(c, x, y, rr - 1.1, '#e8b86a')
        disc(c, x, y, rr * 0.45, '#d89a52')
        for (let k = 0; k < 6; k++) rect(c, x + Math.cos(k) * rr * 0.25, y + Math.sin(k) * rr * 0.25, 0.4, 0.4, '#7a4a22')
        rect(c, x - rr * 0.6, y - rr * 0.6, rr * 0.5, 0.5, '#f4d898')
      }
      // tezgâh: tahta masa, çizgili tente
      const stall = (x: number, w: number, stripe: [string, string]) => {
        rect(c, x, base - 15, w, 2, '#7a5434')
        rect(c, x + 1, base - 13, 1.4, 13, '#5a3e26')
        rect(c, x + w - 2.4, base - 13, 1.4, 13, '#5a3e26')
        rect(c, x, base - 38, 1, 23, '#5a3e26')
        rect(c, x + w - 1, base - 38, 1, 23, '#5a3e26')
        for (let k = 0; k < w + 4; k += 1) {
          const sag = Math.sin((k / (w + 4)) * Math.PI) * 1.5
          rect(c, x - 2 + k, base - 40 + sag, 1, 4, Math.floor(k / 4) % 2 ? stripe[0] : stripe[1])
          if (k % 4 === 2) rect(c, x - 2 + k, base - 36 + sag, 1, 1.5, Math.floor(k / 4) % 2 ? stripe[0] : stripe[1])
        }
      }
      stall(272, 40, ['#1e94a8', '#f4ecd8'])
      for (let i = 0; i < 4; i++) nan(278 + i * 8, base - 17.5)
      for (let i = 0; i < 3; i++) nan(282 + i * 8, base - 21)
      nan(290, base - 24.4)
      stall(330, 44, ['#c83a3a', '#f6d8a0'])
      // kavunlar (uzun sarı), karpuzlar, nar ve kuru meyve tepsileri
      for (let i = 0; i < 4; i++) {
        const mx = 336 + i * 9
        for (let y = -3; y <= 3; y += 0.5) {
          const hw = 4.4 * Math.sqrt(1 - (y / 3.4) ** 2)
          rect(c, mx - hw, base - 20 + y, hw * 2, 0.5, '#e8c84a')
        }
        for (let k = -3; k < 4; k += 2) rect(c, mx + k, base - 21.5, 0.5, 3, '#c8a432')
      }
      for (let i = 0; i < 5; i++) disc(c, 338 + i * 7, base - 26, 2.4, i % 2 ? '#c8283a' : '#a81e30')
      for (let i = 0; i < 5; i++) rect(c, 338 + i * 7, base - 29, 0.8, 1, '#e8a43a')
      // baharat dağları: zerdeçal, kırmızı biber, kimyon
      for (const [sx, col] of [[388, '#e8b42a'], [397, '#c83a24'], [406, '#8a6a3a'], [415, '#e86a2a']] as const) {
        for (let y = 0; y < 6; y += 0.5) rect(c, sx - (6 - y) * 0.7, base - 15 - y, (6 - y) * 1.4, 0.5, col)
        rect(c, sx - 4.4, base - 15, 8.8, 1.2, '#7a5434')
      }
      // çayhane sekisi (tapçan): halı serili kerevet, ortasında demlik ve piyale
      const kx = 446
      rect(c, kx, base - 10, 52, 3, '#6a4428')
      for (const lx of [1, 25, 49]) rect(c, kx + lx, base - 7, 2, 7, '#4a2e1a')
      rect(c, kx + 2, base - 12, 48, 2, '#a8243a')
      for (let k = 4; k < 48; k += 4) rect(c, kx + k, base - 12, 2, 2, k % 8 ? '#f2c24a' : '#1e3a7a')
      rect(c, kx, base - 24, 2, 14, '#4a2e1a')
      rect(c, kx + 50, base - 24, 2, 14, '#4a2e1a')
      for (let k = 0; k < 52; k += 3) rect(c, kx + k, base - 24, 1, 12, 'rgba(74,46,26,0.6)')
      disc(c, kx + 24, base - 15, 3, '#f4ecd8')
      for (let k = 0; k < 6; k += 1.5) rect(c, kx + 21.5 + k, base - 15, 0.8, 0.8, CB)
      rect(c, kx + 27, base - 16, 2.4, 0.8, '#f4ecd8')
      rect(c, kx + 32, base - 14, 3, 2, '#f4ecd8')
      rect(c, kx + 32, base - 14, 3, 0.5, CB)
      // çökmüş Baktriya devesi: iki hörgüç, kalın tüy, sırtında kırmızı halı
      const cx = 540
      const CM = '#8a5e34'
      const CML = '#b07c48'
      rect(c, cx - 16, base - 1.5, 40, 1.5, 'rgba(40,24,12,0.35)')
      for (let y = 0; y < 8; y += 0.5) {
        const hw = 13 * Math.sqrt(1 - (y / 8.5) ** 2)
        rect(c, cx - hw, base - 4 - y, hw * 2, 0.5, CM)
      }
      disc(c, cx - 4, base - 12, 4, CM, true)
      disc(c, cx + 5, base - 12, 4, CM, true)
      disc(c, cx - 4, base - 13, 2.4, CML, true)
      disc(c, cx + 5, base - 13, 2.4, CML, true)
      rect(c, cx - 13, base - 4, 26, 4, '#6e4826')
      for (let k = -12; k < 13; k += 2) rect(c, cx + k, base - 5, 1, 1.5, '#a87a48')
      seg(c, cx + 11, base - 8, cx + 17, base - 18, CM, 2.6)
      for (let k = 0; k < 7; k += 1.2) rect(c, cx + 11.6 + k, base - 9 - k * 1.5, 1.2, 1.4, '#6e4826')
      rect(c, cx + 15, base - 21.5, 6, 3.6, CM)
      rect(c, cx + 19, base - 20.5, 3.4, 2.6, CML)
      rect(c, cx + 22, base - 19.5, 0.8, 0.8, '#3a2412')
      rect(c, cx + 17.2, base - 20.6, 0.9, 0.9, '#1a0e08')
      rect(c, cx + 15.4, base - 23, 1.2, 1.8, CM)
      // eğerde kırmızı halı ve püsküller
      rect(c, cx - 2, base - 13, 5, 6, '#a8243a')
      for (let k = 0; k < 5; k += 1.4) rect(c, cx - 2 + k, base - 7, 0.7, 1.6, '#f2c24a')
      // nar ağacı saksısı ve çömlekler
      for (const [px, col] of [[226, '#a8643a'], [236, '#8a4e2e']] as const) {
        for (let y = 0; y < 8; y += 0.5) {
          const hw = 3.6 * Math.sin(((y + 1) / 9.5) * Math.PI)
          rect(c, px - hw, base - y, hw * 2, 0.5, col)
        }
        rect(c, px - 1.6, base - 9, 3.2, 1, col)
        rect(c, px - 3, base - 5, 6, 0.8, TQ)
      }
    }),
  }
}

/**
 * Pekin: arkada Batı Tepeleri'nin mor sırtı ve sırtta yılan gibi kıvrılan Çin Seddi, kale kuleleriyle; Beihai Gölü'nün adasında
 * şişe biçimli Beyaz Dagoba, Jingshan tepesinin köşkü, ufukta modern Pekin: iki eğik kulesi havada birleşen televizyon binası ve
 * belinden incelen gökdelen; gökte kırlangıç ve kırkayak uçurtmalar. Ortada Yasak Şehir'in kızıl duvarı ve sarı sırlı damları,
 * üç katlı mermer teras üstünde Yüce Uyum Salonu, hendeğin köşesinde dokuz kirişli köşe kulesi; Tiananmen'in beş kemerli kızıl
 * kapısı, önünde beyaz mermer köprüler ve oymalı sütunlar; sağda Cennet Tapınağı'nın üç katlı mavi yuvarlak damı.
 * Önde hutong: gri tuğla avlu duvarları, kızıl kapılar, kapı taşları, sarkık söğütler, hurma ağacı, kafeste kuş, bisiklet.
 */
function pekinLayers(s: CityStyle, B: number): Layers {
  // Çin damı: ortada düz mahya, iki yana önce dik sonra yataylaşan içbükey eğim, saçak uçları yukarı kalkık; mahyanın iki
  // ucunda ejder başı (chiwen), saçak kenarında ışık çizgisi, kiremit sıraları dikey koyu çizgi
  const roof = (c: Ctx, cx: number, eave: number, hw: number, h: number, body: string, lit: string, dark: string, lift = 3) => {
    const rh = hw * 0.42
    for (let x = -hw; x <= hw; x += 0.5) {
      const ax = Math.abs(x)
      const u = ax <= rh ? 0 : (ax - rh) / (hw - rh)
      const top = eave - h + h * (2 * u - u * u) - lift * Math.pow(u, 6)
      const bot = eave - lift * Math.pow(ax / hw, 5)
      if (bot - top < 0.5) continue
      rect(c, cx + x, top, 0.5, bot - top, Math.round((x + hw) * 2) % 3 === 0 ? dark : body)
      rect(c, cx + x, bot - 0.8, 0.5, 0.8, lit)
    }
    rect(c, cx - rh - 1, eave - h - 1.4, rh * 2 + 2, 1.6, dark)
    for (const d of [-1, 1]) {
      rect(c, cx + d * (rh + 0.5) - 1, eave - h - 3.4, 2, 2.4, dark)
      rect(c, cx + d * (rh + 0.5) - (d < 0 ? 1.6 : -0.4), eave - h - 4, 1.2, 1, dark)
    }
  }
  const GOLD: [string, string, string] = ['#e0a428', '#f8d468', '#a26a12']
  const GREY: [string, string, string] = ['#5c5e66', '#9a9ca4', '#3a3c42']
  const BLUE: [string, string, string] = ['#2c4c9e', '#6a8ad0', '#1a2e6a']
  // mermer teras: beyaz kat, korkuluk babaları, ışık sırtı
  const terrace = (c: Ctx, cx: number, base: number, w: number, h: number) => {
    rect(c, cx - w / 2, base - h, w, h, '#e6e0d4')
    rect(c, cx - w / 2, base - h, w, 0.8, '#fffaf0')
    rect(c, cx - w / 2, base - 1, w, 1, '#b4aea2')
    for (let x = cx - w / 2 + 1; x < cx + w / 2; x += 2.5) rect(c, x, base - h - 1.6, 0.6, 1.6, '#f4f0e6')
    rect(c, cx - w / 2, base - h - 0.9, w, 0.5, '#f4f0e6')
  }
  // salon: kızıl sütunlar, ardında kafes kapılar, saçak altında yeşil-mavi kiriş kuşağı (hexi caihua), bir ya da iki dam
  const hall = (c: Ctx, cx: number, base: number, w: number, colH: number, rh: number, two: boolean, tile = GOLD) => {
    const ct = base - colH
    rect(c, cx - w / 2, ct, w, colH, '#6a2a22')
    for (let x = cx - w / 2 + 1.5; x < cx + w / 2 - 1; x += 2) rect(c, x, ct + 2, 0.5, colH - 3, '#c88a4a')
    for (let x = cx - w / 2; x <= cx + w / 2 + 0.1; x += w / 8) rect(c, x - 0.7, ct, 1.4, colH, '#b02e24')
    rect(c, cx - w / 2 - 2, ct - 2.8, w + 4, 2.8, '#2e7a72')
    rect(c, cx - w / 2 - 2, ct - 1.4, w + 4, 0.6, '#3a5ea8')
    for (let x = cx - w / 2; x < cx + w / 2; x += 4) rect(c, x, ct - 2.4, 1.2, 0.7, '#f2d27a')
    if (two) {
      roof(c, cx, ct - 2, w / 2 + 9, rh * 0.45, tile[0], tile[1], tile[2], 3)
      const ut = ct - 2 - rh * 0.45
      rect(c, cx - w / 2 + 5, ut - 6, w - 10, 6, '#6a2a22')
      for (let x = cx - w / 2 + 5; x <= cx + w / 2 - 5 + 0.1; x += (w - 10) / 5) rect(c, x - 0.6, ut - 6, 1.2, 6, '#b02e24')
      rect(c, cx - w / 2 + 3, ut - 8.4, w - 6, 2.4, '#2e7a72')
      roof(c, cx, ut - 7, w / 2 + 5, rh * 0.8, tile[0], tile[1], tile[2], 3)
    } else roof(c, cx, ct - 2, w / 2 + 8, rh, tile[0], tile[1], tile[2], 3)
  }
  // kızıl sur: alt kaide gri taş, gövde kızıl sıva, başlıkta sarı sırlı kiremit örtü
  const redWall = (c: Ctx, x0: number, x1: number, base: number, h: number, cap = GOLD) => {
    rect(c, x0, base - h, x1 - x0, h, '#a8382c')
    rect(c, x0, base - h, x1 - x0, 1, '#c8584a')
    for (let x = x0 + 3; x < x1; x += 11) rect(c, x, base - h + 2, 0.5, h - 5, 'rgba(90,20,16,0.25)')
    rect(c, x0, base - 3, x1 - x0, 3, '#a8a49c')
    rect(c, x0, base - 3, x1 - x0, 0.6, '#d0ccc2')
    rect(c, x0 - 1.5, base - h - 2.6, x1 - x0 + 3, 2.6, cap[0])
    rect(c, x0 - 1.5, base - h - 2.6, x1 - x0 + 3, 0.7, cap[1])
    rect(c, x0 - 1.5, base - h - 0.5, x1 - x0 + 3, 0.5, cap[2])
  }
  // söğüt: eğri gövde, ince sarkık dallar, taze yeşil; uçları rüzgârda sağa savrulur
  const willow = (c: Ctx, x: number, base: number, r: number, seed: number) => {
    const rr = rng(seed)
    for (let y = 0; y < r * 1.5; y += 0.5) rect(c, x - 1 + Math.sin(y * 0.08) * 1.2, base - y, 2, 0.5, '#4a3a2e')
    oval(c, x + 1, base - r * 1.75, r * 0.9, r * 0.5, '#7a9a3a', 0.25, seed)
    for (let i = 0; i < 26; i++) {
      const sx = x - r * 0.95 + rr() * r * 1.9
      const len = r * (0.7 + rr() * 0.8)
      const sy = base - r * 1.85 + rr() * r * 0.4
      for (let k = 0; k < len; k += 0.5) rect(c, sx + (k / len) ** 2 * 2.2, sy + k, 0.5, 0.6, i % 3 ? '#9ac24a' : '#c4dc6a')
    }
  }
  // hurma ağacı: çıplak eğri dallar, turuncu hurma topları (kışı da geçmiş, dalda kalmış)
  const persimmon = (c: Ctx, x: number, base: number, r: number, seed: number) => {
    const rr = rng(seed)
    rect(c, x - 1, base - r, 2, r, '#3e3028')
    const tips: [number, number][] = []
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.4
      const ex = x + Math.cos(a) * r * (0.9 + rr() * 0.4)
      const ey = base - r + Math.sin(a) * r * (0.9 + rr() * 0.3)
      seg(c, x, base - r * (0.8 + i * 0.05), ex, ey, '#3e3028', 0.8)
      tips.push([ex, ey])
    }
    for (const [ex, ey] of tips) {
      disc(c, ex + 1, ey + 1.5, 1.4, '#f07a1a')
      rect(c, ex + 0.6, ey + 0.6, 0.8, 0.6, '#ffc070')
    }
  }
  return {
    far: layer((c) => {
      const hz = B - 92
      // gökte uçurtmalar: kırlangıç (shayan) ve kırkayak; ip aşağıya, şehre iner
      const swallow = (x: number, y: number, k: number) => {
        for (let i = 0; i < 6 * k; i += 0.5) {
          rect(c, x - i * 1.4, y + i * 0.5, 1.2, 1.6, '#f4ece0')
          rect(c, x + i * 1.4 - 1, y + i * 0.5, 1.2, 1.6, '#f4ece0')
        }
        rect(c, x - 8 * k, y + 2.4 * k, 4 * k, 0.8, '#c8302a')
        rect(c, x + 4 * k, y + 2.4 * k, 4 * k, 0.8, '#c8302a')
        oval(c, x, y + 2, 1.6 * k, 3.2 * k, '#2a2a34')
        disc(c, x, y - 0.4 * k, 1.2 * k, '#2a2a34')
        rect(c, x - 2 * k, y + 5 * k, 1, 3 * k, '#2a2a34')
        rect(c, x + 1 * k, y + 5 * k, 1, 3 * k, '#2a2a34')
        for (let i = 0; i < 40; i++) rect(c, x + i * 0.9, y + 4 + i * 2.2, 0.5, 0.5, 'rgba(60,60,70,0.4)')
      }
      swallow(118, 46, 1.2)
      swallow(452, 70, 0.9)
      // kırkayak: başı ejder, ardında dalgalanan disk dizisi
      for (let i = 0; i < 16; i++) {
        const x = 300 + i * 4
        const y = 38 + Math.sin(i * 0.7) * 3 + i * 0.8
        disc(c, x, y, 1.6, i % 2 ? '#e8b030' : '#3a7a5a')
        rect(c, x - 0.2, y - 4, 0.5, 8, 'rgba(240,236,224,0.7)')
      }
      disc(c, 296, 36, 2.6, '#c8302a')
      rect(c, 294, 35, 1, 1, '#fff2c0')
      // Batı Tepeleri: puslu mor sıradağ, önünde daha koyu ikinci sırt
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 40 - 9 * Math.sin(t * 2 + 0.4) - 5 * Math.sin(t * 5 + 1.3) - 2 * Math.sin(t * 13)
      }
      ridgeFill(c, back, hz + 0.5, '#b6b4cc', '#a4a4c0', '#fae2c4', 0, LAYER_W, 5, '#acaac6', 4)
      const wall = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 22 - 12 * Math.sin(t * 3 + 2.2) - 4 * Math.abs(Math.sin(t * 9 + 0.6))
      }
      ridgeFill(c, wall, hz + 0.5, '#9c9cb6', '#8a8aa8', '#f6dcbc', 0, LAYER_W, 3, '#9292ae', 6)
      // Seddin sırtta kıvrılan gövdesi: açık taş şerit, mazgal dişleri, aralıklı kale kuleleri
      for (let x = 0; x < LAYER_W; x += 0.5) {
        const y = wall(x)
        rect(c, x, y - 1.6, 0.5, 2, '#d8ccb0')
        if (Math.round(x * 2) % 4 === 0) rect(c, x, y - 2.4, 0.5, 0.8, '#d8ccb0')
        rect(c, x, y + 0.4, 0.5, 0.6, '#8a8296')
      }
      for (let x = 22; x < LAYER_W; x += 58) {
        const y = wall(x)
        rect(c, x - 2.5, y - 6, 5, 6, '#d0c4a8')
        rect(c, x - 2.5, y - 6, 1.2, 6, '#ece2c8')
        rect(c, x - 3, y - 7, 6, 1, '#b8ac90')
        rect(c, x - 0.6, y - 4.6, 1.2, 1.6, '#6e6680')
      }
      // Jingshan: yuvarlak tepe, doruğunda üç katlı Wanchun köşkü; yamaçta selvi benekleri
      const jx = 250
      const jh = (x: number) => hz - 4 - 30 * Math.exp(-(((x - jx) / 34) ** 2))
      ridgeFill(c, jh, hz + 0.5, '#6e8a6a', '#5c7660', '#f0d8a8', 190, 310, 5, '#62806a', 6)
      for (let i = 0; i < 30; i++) {
        const x = jx - 40 + ((i * 29) % 80)
        disc(c, x, jh(x) + 3 + (i % 3) * 2, 1.4, i % 2 ? '#4a6a50' : '#587a58')
      }
      const jt = jh(jx)
      rect(c, jx - 4, jt - 7, 8, 7, '#a8382c')
      roof(c, jx, jt - 6, 7, 3, GOLD[0], GOLD[1], GOLD[2], 1.5)
      rect(c, jx - 3, jt - 12, 6, 3, '#a8382c')
      roof(c, jx, jt - 11, 5.5, 3, GOLD[0], GOLD[1], GOLD[2], 1.5)
      roof(c, jx, jt - 14.5, 3.6, 3, GOLD[0], GOLD[1], GOLD[2], 1)
      disc(c, jx, jt - 18.5, 0.9, '#f8d468')
      // modern Pekin: puslu bloklar, televizyon binasının havada birleşen eğik kuleleri, belli gökdelen
      const r = rng(5521)
      for (let x = 330; x < LAYER_W - 8; ) {
        const w = 7 + Math.floor(r() * 9)
        const h = 10 + Math.floor(r() * 22)
        rect(c, x, hz - h, w - 1, h, ['#b4b8c8', '#c4c2c6', '#aab0c2', '#c8c0b8'][Math.floor(r() * 4)])
        rect(c, x, hz - h, 1, h, '#e2dcd6')
        for (let wy = hz - h + 2; wy < hz - 1; wy += 2.5) rect(c, x + 1.5, wy, w - 3.5, 0.5, 'rgba(84,92,120,0.32)')
        x += w + (r() < 0.25 ? 5 : 0)
      }
      // televizyon binası: tabanda alçak blok, iki eğik kule içe doğru yükselir, tepede dirsek yapıp boşluğa sarkan köprü:
      // ortası boş bir halka; gövdede çapraz çelik ağı
      const tx = 516
      const TH = 70
      for (let y = 0; y < TH; y += 0.5) {
        const lean = y * 0.16
        rect(c, tx + lean, hz - y, 11, 0.5, '#7a8292')
        rect(c, tx + lean, hz - y, 3, 0.5, '#c2cad6')
        rect(c, tx + 36 - lean * 0.6, hz - y, 10, 0.5, '#8a92a2')
        if (Math.round(y * 2) % 10 === 0) {
          rect(c, tx + lean, hz - y, 11, 0.5, 'rgba(36,42,56,0.35)')
          rect(c, tx + 36 - lean * 0.6, hz - y, 10, 0.5, 'rgba(36,42,56,0.35)')
        }
      }
      rect(c, tx - 2, hz - 14, 50, 14, '#848c9c')
      rect(c, tx - 2, hz - 14, 50, 1, '#c8d0dc')
      for (let k = 0; k < 50; k += 4) seg(c, tx - 2 + k, hz - 14, tx + 1 + k, hz - 1, 'rgba(36,42,56,0.3)', 0.5)
      rect(c, tx + 10, hz - TH - 14, 38, 14, '#7a8292')
      rect(c, tx + 10, hz - TH - 14, 38, 1, '#c8d0dc')
      rect(c, tx + 10, hz - TH - 14, 7, 14, '#a8b0be')
      for (let k = 0; k < 38; k += 4) seg(c, tx + 10 + k, hz - TH - 14, tx + 13 + k, hz - TH, 'rgba(36,42,56,0.35)', 0.5)
      // belli gökdelen (Zun): tabanda ve tepede geniş, ortada incelen, ışıklı dikey yivler
      const zx = 610
      const ZH = 150
      for (let y = 0; y < ZH; y += 0.5) {
        const k = y / ZH
        const hw = 7.5 - 2.2 * Math.sin(Math.PI * k) + 0.8 * Math.pow(k, 6)
        rect(c, zx - hw, hz - y, hw * 2, 0.5, '#9eacc0')
        rect(c, zx - hw, hz - y, hw * 0.8, 0.5, '#d8e2ee')
        if (Math.round(y * 2) % 8 === 0) rect(c, zx - hw, hz - y, hw * 2, 0.5, 'rgba(60,74,100,0.22)')
      }
      rect(c, zx - 8, hz - ZH - 1, 16, 1.2, '#7e8ca2')
      mist(c, hz - 46, hz + 2, '250,226,190', 0, 0.38)
      // Beihai: ada tepesinde şişe biçimli Beyaz Dagoba, altın şemsiye; gölde ışık çizgileri ve yansıma
      rect(c, 0, hz, LAYER_W, B - hz, '#7aa8b4')
      for (let y = hz + 1; y < B; y += 2) rect(c, 0, y, LAYER_W, 0.6, (y - hz) % 4 < 2 ? 'rgba(236,244,246,0.32)' : 'rgba(30,70,90,0.16)')
      const bx = 100
      const isl = (x: number) => hz + 6 - 20 * Math.exp(-(((x - bx) / 30) ** 2))
      ridgeFill(c, isl, hz + 7, '#6a8a62', '#587454', null, 50, 150, 5, '#5e7c5a', 6)
      for (let i = 0; i < 20; i++) {
        const x = bx - 30 + ((i * 23) % 60)
        disc(c, x, isl(x) + 2.5, 1.5, i % 2 ? '#4a6a4c' : '#6a8a5a')
      }
      const bt = isl(bx) - 1
      rect(c, bx - 7, bt - 3, 14, 3, '#e8e4dc')
      rect(c, bx - 5, bt - 5, 10, 2, '#f4f0e8')
      oval(c, bx, bt - 10, 6, 5.5, '#f6f2ea')
      oval(c, bx - 2, bt - 11.5, 2.4, 3, '#ffffff')
      rect(c, bx - 1.6, bt - 10, 3.2, 3, '#c8302a')
      rect(c, bx - 1.5, bt - 21, 3, 7, '#ece8e0')
      for (let k = 0; k < 6; k++) rect(c, bx - 1.5, bt - 20 + k * 1.2, 3, 0.4, '#bcb6aa')
      rect(c, bx - 3.5, bt - 22, 7, 1.2, '#d8a838')
      disc(c, bx, bt - 24, 1.2, '#f2c850')
      for (let y = hz + 8; y < hz + 20; y += 1.5) rect(c, bx - 4 + Math.sin(y) * 0.8, y, 8 - (y - hz - 8) * 0.4, 0.6, 'rgba(246,242,234,0.25)')
      // göl köprüsü (Yongan): beyaz mermer, üç kemer
      rect(c, bx + 30, hz + 2, 44, 2, '#e6e0d4')
      for (let k = 0; k < 3; k++) disc(c, bx + 40 + k * 12, hz + 6, 3, '#7aa8b4', true)
    }),
    mid: layer((c) => {
      const base = B - 56
      // Yasak Şehir avlusu: açık gri taş döşeme, ortada imparator yolunun mermer şeridi
      rect(c, 0, base, LAYER_W, B - base, '#aca49c')
      paneHaze(c, 0, LAYER_W, base + 6, B, '70,50,44', 0, 0.36)
      rect(c, 0, base, LAYER_W, 1, '#d6cec4')
      for (let x = 0; x < LAYER_W; x += 8) rect(c, x, base + 1, 0.5, B - base, 'rgba(110,96,86,0.22)')
      for (let y = base + 4; y < B; y += 4) rect(c, 0, y, LAYER_W, 0.5, 'rgba(110,96,86,0.22)')
      // Yüce Uyum Salonu: üç katlı mermer teras, çift saçaklı sarı dam, mahyada ejder başları
      const hx = 168
      terrace(c, hx, base, 120, 6)
      terrace(c, hx, base - 6, 104, 5)
      terrace(c, hx, base - 11, 88, 5)
      for (let i = 0; i < 6; i++) rect(c, hx - 4 + i * 1.6, base - 16 + i * 2.6, 8 - i * 0.3, 0.6, '#c4bcae')
      hall(c, hx, base - 16, 72, 14, 30, true)
      // köşe kulesi (jiaolou): hendeğin köşesinde, sur üstünde; kat kat kesişen damlar
      const kx = 330
      rect(c, kx - 40, base - 3, 80, 3, '#4a8c8c')
      rect(c, kx - 40, base - 3, 80, 0.6, '#cfe6e4')
      for (let x = kx - 36; x < kx + 36; x += 5) rect(c, x, base - 1.8, 2.5, 0.5, 'rgba(230,240,240,0.4)')
      redWall(c, kx - 34, kx + 34, base - 3, 20)
      const kt = base - 25.6
      rect(c, kx - 13, kt - 9, 26, 9, '#7a2a22')
      for (let x = kx - 12; x < kx + 13; x += 3.2) rect(c, x, kt - 9, 1, 9, '#b02e24')
      rect(c, kx - 14, kt - 11, 28, 2.2, '#2e7a72')
      roof(c, kx, kt - 9, 20, 5, GOLD[0], GOLD[1], GOLD[2], 2.5)
      for (const d of [-1, 1]) roof(c, kx + d * 11, kt - 13, 7, 5, GOLD[0], GOLD[1], GOLD[2], 2)
      rect(c, kx - 8, kt - 18, 16, 5, '#7a2a22')
      roof(c, kx, kt - 17, 13, 6, GOLD[0], GOLD[1], GOLD[2], 2.5)
      roof(c, kx, kt - 23, 8, 5, GOLD[0], GOLD[1], GOLD[2], 2)
      disc(c, kx, kt - 29.5, 1.2, '#f8d468')
      // Yasak Şehir'in uzun kızıl suru, ardında sıra sıra sarı damlar
      for (const [x0, x1] of [[0, 92], [244, 296], [364, 408]] as const) redWall(c, x0, x1, base, 16)
      for (const [x, w] of [[30, 36], [74, 22], [270, 22], [386, 20]] as const) roof(c, x, base - 19, w / 2 + 4, 6, GOLD[0], GOLD[1], GOLD[2], 2)
      // Tiananmen: beş kemerli kızıl kapı gövdesi, çift saçaklı köşk; önde beyaz mermer köprüler, oymalı huabiao sütunları
      const gx = 480
      rect(c, gx - 46, base - 26, 92, 26, '#a8382c')
      rect(c, gx - 46, base - 26, 92, 1, '#c8584a')
      rect(c, gx - 46, base - 3, 92, 3, '#a8a49c')
      rect(c, gx - 47, base - 28, 94, 2, GOLD[0])
      rect(c, gx - 47, base - 28, 94, 0.6, GOLD[1])
      for (const [ax, aw] of [[-30, 5], [-15, 6], [0, 8], [15, 6], [30, 5]] as const) {
        rect(c, gx + ax - aw / 2, base - 11, aw, 11, '#3a2622')
        disc(c, gx + ax, base - 11, aw / 2, '#3a2622', true)
      }
      for (const lx of [gx - 22, gx - 10, gx + 10, gx + 22]) {
        rect(c, lx - 0.2, base - 27, 0.5, 2, '#5a2a1e')
        oval(c, lx, base - 23.6, 2.2, 2, '#e0402e')
        rect(c, lx - 2.2, base - 24, 1, 1.4, 'rgba(255,220,170,0.5)')
        rect(c, lx - 0.4, base - 21.6, 0.8, 1.6, '#e8b030')
      }
      hall(c, gx, base - 28, 64, 9, 22, true)
      for (const bx of [gx - 34, gx - 12, gx + 12, gx + 34]) {
        rect(c, bx - 6, base - 1, 12, 1, '#f0ece2')
        disc(c, bx, base + 3, 4, '#f0ece2', true)
        disc(c, bx, base + 4, 3, '#aca49c', true)
      }
      for (const px of [gx - 56, gx + 56]) {
        rect(c, px - 2.5, base - 2, 5, 2, '#d8d2c6')
        rect(c, px - 1, base - 30, 2, 28, '#ece6da')
        rect(c, px - 1, base - 30, 0.6, 28, '#fffaf0')
        for (let k = 0; k < 6; k++) seg(c, px - 1, base - 26 + k * 4, px + 1, base - 24 + k * 4, '#bcb4a6', 0.5)
        rect(c, px - 4.5, base - 26, 9, 1.4, '#ece6da')
        disc(c, px, base - 31.5, 1.8, '#ece6da')
      }
      // Cennet Tapınağı (Qiniandian): üç katlı yuvarlak mermer sekide, üç kat mavi sırlı konik dam, altın tepelik
      const qx = 598
      terrace(c, qx, base, 64, 5)
      terrace(c, qx, base - 5, 52, 5)
      terrace(c, qx, base - 10, 40, 5)
      const drum = (y: number, hw: number, h: number) => {
        rect(c, qx - hw, y - h, hw * 2, h, '#8a2a22')
        for (let x = qx - hw; x <= qx + hw; x += hw / 3) rect(c, x - 0.6, y - h, 1.2, h, '#b8322a')
        rect(c, qx - hw, y - h, hw * 2, 1.6, '#2e7a72')
        for (let x = qx - hw; x < qx + hw; x += 3) rect(c, x, y - h + 0.4, 1, 0.6, '#f2d27a')
      }
      const cone = (eave: number, hw: number, h: number) => {
        for (let x = -hw; x <= hw; x += 0.5) {
          const u = Math.abs(x) / hw
          const top = eave - h * Math.sqrt(Math.max(0, 1 - u * u))
          rect(c, qx + x, top, 0.5, eave - top, x < -hw * 0.3 ? BLUE[1] : Math.round((x + hw) * 2) % 3 === 0 ? BLUE[2] : BLUE[0])
        }
        rect(c, qx - hw, eave - 0.8, hw * 2, 0.8, GOLD[1])
      }
      drum(base - 15, 13, 8)
      cone(base - 23, 21, 6)
      drum(base - 27, 10, 4)
      cone(base - 31, 16, 6)
      drum(base - 35, 7, 4)
      cone(base - 39, 11, 8)
      rect(c, qx - 0.8, base - 50, 1.6, 4, GOLD[2])
      disc(c, qx, base - 51, 2, GOLD[1])
      // servi ve söğütler avlu kenarında
      for (const [x, k] of [[106, 0], [232, 1], [420, 2], [548, 3]] as const) willow(c, x, base, 8, 40 + k)
    }),
    near: layer((c) => {
      const base = B - 24
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#6a6468')
      // hutong avlu duvarları: gri tuğla örgü, kiremit başlık; aralarda kızıl kapılı avlu kapısı (siheyuan)
      const r = rng(7791)
      const bricks = (x0: number, x1: number, h: number) => {
        rect(c, x0, base - h, x1 - x0, h, '#7e8086')
        for (let y = base - h + 1; y < base; y += 2) {
          rect(c, x0, y, x1 - x0, 0.4, '#5e6066')
          const off = ((y - base) / 2) % 2 === 0 ? 0 : 2
          for (let x = x0 + off; x < x1; x += 4) rect(c, x, y - 1.6, 0.4, 1.6, '#64666c')
        }
        for (let i = 0; i < (x1 - x0) / 6; i++) rect(c, x0 + r() * (x1 - x0 - 3), base - h + 1 + r() * (h - 3), 3, 1.2, r() < 0.5 ? '#8e9096' : '#6c6e74')
        rect(c, x0 - 2, base - h - 3, x1 - x0 + 4, 3, '#3e4046')
        rect(c, x0 - 2, base - h - 3, x1 - x0 + 4, 0.8, '#7a7c84')
        for (let x = x0 - 2; x < x1 + 2; x += 1.6) rect(c, x, base - h - 2.2, 0.5, 2.2, '#2c2e34')
      }
      for (const [x0, x1] of [[0, 70], [110, 196], [236, 300], [392, 470], [520, 640]] as const) bricks(x0, x1, 16)
      const gate = (gx: number) => {
        rect(c, gx - 18, base - 24, 36, 24, '#6a6c72')
        roof(c, gx, base - 22, 22, 6, GREY[0], GREY[1], GREY[2], 2.5)
        rect(c, gx - 14, base - 22, 28, 2, '#2e7a72')
        for (let x = gx - 14; x < gx + 14; x += 3) rect(c, x, base - 21.6, 1, 0.6, '#e8b030')
        rect(c, gx - 10, base - 19, 20, 19, '#a82a22')
        rect(c, gx - 10, base - 19, 20, 1, '#c8483a')
        rect(c, gx - 0.3, base - 19, 0.6, 19, '#5a1a14')
        for (const d of [-1, 1]) {
          disc(c, gx + d * 2.6, base - 10, 1.2, '#d8a838')
          rect(c, gx + d * 2.6 - 0.4, base - 9, 0.8, 1.4, '#a87a20')
          rect(c, gx + d * 6 - 2.6, base - 17, 5.2, 7, '#e8402e')
          rect(c, gx + d * 6 - 2.2, base - 16.4, 4.4, 0.5, '#f2c850')
          rect(c, gx + d * 6 - 2.2, base - 11, 4.4, 0.5, '#f2c850')
        }
        // kapı davul taşları (mendun)
        for (const d of [-1, 1]) {
          rect(c, gx + d * 13 - 3, base - 3, 6, 3, '#a8a49c')
          disc(c, gx + d * 13, base - 6, 3, '#bcb8ae')
          disc(c, gx + d * 13 - 0.8, base - 6.8, 1.2, '#dad6cc')
        }
        // kapı üstünde iki kızıl fener
        for (const d of [-1, 1]) {
          rect(c, gx + d * 15 - 0.2, base - 23, 0.5, 2, '#3a2a24')
          oval(c, gx + d * 15, base - 19, 2.6, 2.4, '#e0402e')
          rect(c, gx + d * 15 - 2.6, base - 19.6, 5.2, 0.5, '#a82a22')
          rect(c, gx + d * 15 - 2, base - 20.4, 1, 2.4, 'rgba(255,220,170,0.5)')
          rect(c, gx + d * 15 - 0.4, base - 16.6, 0.8, 2, '#e8b030')
          disc(c, gx + d * 15, base - 19, 6, 'rgba(255,170,110,0.1)')
        }
      }
      gate(90)
      gate(346)
      gate(494)
      // söğütler ve hurma ağaçları
      willow(c, 214, base, 15, 61)
      willow(c, 600, base, 14, 62)
      persimmon(c, 30, base - 19, 12, 63)
      persimmon(c, 430, base - 19, 11, 64)
      // söğüt dalında asılı kuş kafesi: bambu kubbe, mavi örtü yarı açık, içinde ardıç kuşu
      const cx = 212
      const cy = base - 14
      rect(c, cx - 0.2, cy - 10, 0.5, 4, '#3a2a24')
      disc(c, cx, cy - 4, 4.5, '#d8b878', true)
      rect(c, cx - 4.5, cy - 4, 9, 6, 'rgba(216,184,120,0.25)')
      for (let x = cx - 4; x <= cx + 4; x += 1.4) rect(c, x, cy - 4, 0.4, 6, '#c8a464')
      rect(c, cx - 5, cy + 2, 10, 1, '#8a6a3a')
      rect(c, cx - 5, cy - 6, 4, 8, '#2e4a8a')
      oval(c, cx + 1.4, cy - 0.6, 1.6, 1.2, '#6a5a4a')
      rect(c, cx + 2.6, cy - 1, 0.8, 0.5, '#e8b030')
      // bisiklet: duvara dayalı siyah eski bisiklet, arkada sepet
      const bx = 266
      for (const wx of [bx, bx + 14]) {
        disc(c, wx, base - 4.5, 4.5, '#2a2a30')
        disc(c, wx, base - 4.5, 3.6, s.near)
        rect(c, wx - 0.3, base - 4.8, 0.6, 0.6, '#9a9aa4')
      }
      seg(c, bx, base - 4.5, bx + 6, base - 10, '#2a2a30', 0.8)
      seg(c, bx + 6, base - 10, bx + 14, base - 4.5, '#2a2a30', 0.8)
      seg(c, bx + 6, base - 10, bx + 7, base - 4.5, '#2a2a30', 0.8)
      seg(c, bx + 7, base - 4.5, bx, base - 4.5, '#2a2a30', 0.6)
      seg(c, bx + 13, base - 12, bx + 14, base - 4.5, '#2a2a30', 0.8)
      rect(c, bx + 11, base - 12.6, 4, 0.8, '#2a2a30')
      rect(c, bx + 4.5, base - 11, 3, 0.8, '#5a3a2a')
      rect(c, bx - 3, base - 11, 5, 3.4, '#b8945a')
      for (let x = bx - 3; x < bx + 2; x += 1.2) rect(c, x, base - 11, 0.4, 3.4, '#8a6a3a')
      // hutong'un üstünde gerili fener dizisi
      for (const [x0, x1] of [[130, 190], [540, 610]] as const) {
        const sag = (x: number) => base - 30 + 4 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI)
        for (let x = x0; x < x1; x++) rect(c, x, sag(x), 1, 0.5, '#3a2a24')
        for (let x = x0 + 6; x < x1 - 3; x += 10) {
          oval(c, x, sag(x) + 2.6, 1.8, 1.8, '#e0402e')
          rect(c, x - 1.2, sag(x) + 1.8, 0.8, 1.4, 'rgba(255,220,170,0.5)')
          rect(c, x - 0.3, sag(x) + 4.4, 0.6, 1.2, '#e8b030')
        }
      }
      // yerde söğüt pamuğu ve elma çiçeği yaprakları
      for (let i = 0; i < 80; i++) rect(c, r() * LAYER_W, base + 0.4 + r() * 3, 1, 0.7, ['#f4f0e6', '#f6c8d0', '#ffffff', '#e8b0bc'][i % 4])
    }),
  }
}

/**
 * Tokyo: bahar alacakaranlığı. Arkada pembe-mor gökte karlı Fuji'nin kesik konisi ve sıradağlar; ufuk boyunca ışıkları
 * yanmaya başlamış gökdelen denizi, Shinjuku'da Tochō'nun ikiz kulesi ve Cocoon Kulesi'nin ağ gövdesi, uluslararası
 * turuncu-beyaz Tokyo Kulesi, en sağda iki seyir halkasıyla Skytree. Ortada Meiji Jingū'nun selvi ağacından dev torii'si ve
 * ormanı, Sensō-ji'nin beş katlı pagodası, ana salonu ve Kaminarimon'un dev kızıl feneri; Shibuya'nın neon tabelalı binaları,
 * dev ekranları, gümüş 109 silindiri, havarayda yeşil şeritli Yamanote treni, dibinde Shibuya Kavşağı'nın zebra çizgileri.
 * Önde kiraz ağaçları, iplere dizili kızıl kâğıt fenerler, Hachikō'nun tunç heykeli, yuvarlak kırmızı posta kutusu, ışıklı
 * içecek otomatları, taiyaki arabası ve taş fener (tōrō).
 */
function tokyoLayers(s: CityStyle, B: number): Layers {
  const SAKURA: [string, string, string] = ['#f4b4ca', '#fde0ea', '#d8809e']
  // kiraz: kara-mor eğri gövde, yana açılan dallar, öbek öbek pembe taç (ışık sol üstte), dipte dökülmüş yaprak
  const sakura = (c: Ctx, x: number, base: number, r: number, seed: number) => {
    const rr = rng(seed)
    const trunk = '#4a3038'
    for (let i = 0; i < r * 1.2; i += 0.5) rect(c, x - 1.2 + Math.sin(i * 0.25 + seed) * 1.2, base - i, 2.4, 0.6, trunk)
    const tx = x + Math.sin(r * 0.3 + seed) * 1.2
    const ty = base - r * 1.2
    for (const [dx, dy] of [[-1.1, -0.5], [1.2, -0.6], [-0.4, -1], [0.5, -0.9]] as const) seg(c, tx, ty, tx + dx * r * 0.7, ty + dy * r * 0.6, trunk, 0.9)
    oval(c, tx, ty - r * 0.45, r * 1.25, r * 0.75, SAKURA[2], 0.3, seed)
    for (let i = 0; i < 9; i++)
      oval(c, tx + (rr() - 0.5) * r * 1.9, ty - r * 0.5 + (rr() - 0.55) * r * 0.9, r * 0.42, r * 0.3, SAKURA[0], 0.25, seed + i)
    for (let i = 0; i < 4; i++) oval(c, tx - r * 0.5 + rr() * r * 0.6, ty - r * 0.95 + rr() * r * 0.3, r * 0.26, r * 0.17, SAKURA[1])
    for (let i = 0; i < r * 0.6; i++) rect(c, tx + (rr() - 0.5) * r * 2, ty - r * 0.1 + rr() * r * 0.3, 0.6, 0.6, '#5a3a44')
    for (let i = 0; i < r; i++) rect(c, x - r * 1.3 + rr() * r * 2.6, base + rr() * 1.2, 1, 0.6, SAKURA[rr() < 0.5 ? 0 : 1])
  }
  // kâğıt fener (chōchin): yuvarlak kızıl gövde, kara üst-alt halka, içinden ılık ışık
  const chochin = (c: Ctx, x: number, y: number, r: number, body = '#d8302a') => {
    disc(c, x, y, r + 4, 'rgba(255,170,110,0.13)')
    oval(c, x, y, r * 0.85, r, body)
    oval(c, x - r * 0.25, y - r * 0.15, r * 0.3, r * 0.6, 'rgba(255,214,150,0.55)')
    for (let k = -r + 1; k < r; k += 1.5) rect(c, x - r * 0.85 * Math.sqrt(1 - (k / r) ** 2), y + k, r * 1.7 * Math.sqrt(1 - (k / r) ** 2), 0.3, 'rgba(90,20,20,0.35)')
    rect(c, x - r * 0.5, y - r - 0.6, r, 1, '#2a2226')
    rect(c, x - r * 0.5, y + r - 0.4, r, 1, '#2a2226')
  }
  // giwa'dan farklı Japon damı: geniş, hafif kıvrık saçak, kara-gri kiremit, mahya uçlarında küçük kıvrım (shibi)
  const jroof = (c: Ctx, cx: number, eave: number, hw: number, h: number, lift = 2.4) => {
    for (let x = -hw; x <= hw; x += 0.5) {
      const ax = Math.abs(x) / hw
      const top = eave - h * Math.min(1, (1 - ax) * 1.7)
      const bot = eave - lift * Math.pow(ax, 3)
      if (bot - top < 0.5) continue
      rect(c, cx + x, top, 0.5, bot - top, Math.round((x + hw) * 2) % 3 === 0 ? '#2c3038' : '#40464f')
      rect(c, cx + x, bot - 0.8, 0.5, 0.8, '#8a929c')
    }
    const rw = hw * 0.41
    rect(c, cx - rw, eave - h - 1, rw * 2, 1.2, '#24282e')
    for (const d of [-1, 1]) rect(c, cx + d * rw - 0.7, eave - h - 2.4, 1.4, 1.6, '#24282e')
  }
  // yumuşak hale: iç içe saydam daireler (tek düz daire kenarıyla göze batıyordu)
  const glow = (c: Ctx, x: number, y: number, r: number, rgb: string, a: number) => {
    for (let k = 1; k <= 4; k++) disc(c, x, y, (r * k) / 4, `rgba(${rgb},${(a / 4).toFixed(3)})`)
  }
  return {
    far: layer((c) => {
      const hz = B - 92
      // sıradağlar (Tanzawa): pembe pusa gömülü
      const back = (x: number) => {
        const t = (x / LAYER_W) * Math.PI * 2
        return hz - 16 - 7 * Math.sin(t * 3 + 0.4) - 4 * Math.sin(t * 7 + 1.3)
      }
      ridgeFill(c, back, hz + 0.5, '#a088b4', '#9480aa', '#f6c8c8', 0, LAYER_W, 5, '#9884ae', 4)
      // Fuji: içbükey yamaçlı kesik koni, tepede kar; kar yamaçta oluk oluk aşağı iner
      const fx = 150
      const fuji = (x: number) => {
        const d = Math.abs(x - fx)
        if (d > 150) return hz + 4
        const k = Math.max(0, d - 4) / 146
        return hz - 6 - 76 * Math.pow(1 - k, 1.75) + 0.8 * Math.sin(x * 1.3)
      }
      ridgeFill(c, fuji, hz + 0.5, '#8c78a8', '#6e6090', '#fbd2c8', 0, 320, 6, '#7a6a9a', 10)
      for (let x = fx - 46; x <= fx + 46; x += 0.5) {
        const y = fuji(x)
        const d = Math.abs(x - fx) / 46
        const snow = 26 * (1 - d * 0.75) * (0.65 + 0.35 * Math.abs(Math.sin(x * 0.55))) + 4 * Math.abs(Math.sin(x * 2.1))
        if (snow < 1) continue
        const lit = x > fx + 2
        rect(c, x, y, 0.5, snow, lit ? '#fde8ee' : '#d8c8e0')
        if (Math.round(x * 2) % 7 === 0) rect(c, x, y + snow * 0.4, 0.5, snow * 0.6, lit ? '#f4d4e2' : '#c4b2d4')
      }
      rect(c, fx - 4, fuji(fx) - 0.6, 8, 0.8, '#fff4f6')
      // ince bir bulut kuşağı Fuji'nin belinde
      for (let i = 0; i < 6; i++) oval(c, fx - 70 + i * 26, hz - 26 + (i % 2) * 3, 16, 2.2, 'rgba(255,226,226,0.55)')
      mist(c, hz - 34, hz + 1, '255,206,196', 0, 0.42)
      // gökdelen denizi: arka sıra puslu, ön sıra koyu, pencerelerde ılık ışık
      const r = rng(7741)
      for (const [row, top, hmin, hspan, cols] of [
        [0, 0, 10, 26, ['#a894b8', '#b4a0c0', '#9c8cb4']],
        [1, 0, 6, 20, ['#6e5e8a', '#7a6894', '#625480', '#84709a']],
      ] as const) {
        for (let x = row * 5 - 4; x < LAYER_W; ) {
          const w = 6 + Math.floor(r() * 9)
          let h = hmin + Math.floor(r() * hspan)
          if (row === 0 && x > fx - 40 && x < fx + 40) h = Math.min(h, 8)
          const col = cols[Math.floor(r() * cols.length)]
          rect(c, x, hz - h - top, w - 1, h, col)
          rect(c, x, hz - h - top, 1, h, row ? '#8e7cac' : '#c8b6d2')
          if (row === 1) {
            for (let wy = hz - h + 2; wy < hz - 1; wy += 2)
              for (let wx = x + 1.5; wx < x + w - 2; wx += 1.5) if (r() < 0.32) rect(c, wx, wy, 0.8, 0.8, r() < 0.8 ? '#ffd890' : '#bfe4ff')
            if (h > 18 && r() < 0.5) rect(c, x + w / 2 - 1, hz - h - 1, 1, 1, '#ff4a3a')
          } else for (let wy = hz - h + 2; wy < hz - 1; wy += 2.5) rect(c, x + 1.5, wy, w - 3.5, 0.5, 'rgba(90,70,120,0.3)')
          x += w + (r() < 0.15 ? 4 : 0)
        }
      }
      // Shinjuku: Tochō'nun ikiz kulesi, Cocoon Kulesi
      const sx = 452
      rect(c, sx - 14, hz - 46, 28, 46, '#5e5276')
      rect(c, sx - 14, hz - 46, 28, 1, '#a898c0')
      for (const d of [-1, 1]) {
        const tx = sx + d * 7.5
        rect(c, tx - 5, hz - 64, 10, 18, '#685a80')
        rect(c, tx - 5, hz - 64, d < 0 ? 3 : 10, 18, d < 0 ? '#9a8ab4' : '#685a80')
        rect(c, tx - 3, hz - 68, 6, 4, '#5e5276')
        rect(c, tx - 0.5, hz - 71, 1, 3, '#5e5276')
        rect(c, tx - 0.5, hz - 72, 1, 1, '#ff4a3a')
      }
      for (let y = hz - 62; y < hz - 2; y += 3) for (let x = sx - 12; x < sx + 12; x += 2) if ((x + y) % 5) rect(c, x, y, 1, 1, 'rgba(255,220,150,0.7)')
      const cx = 498
      for (let y = 0; y < 72; y += 0.5) {
        const hw = 6 * Math.sin(Math.PI * (0.12 + 0.88 * (y / 72))) + 1.5
        rect(c, cx - hw, hz - y, hw * 2, 0.5, '#7a8aa8')
        rect(c, cx - hw, hz - y, hw * 0.6, 0.5, '#b4c4d8')
      }
      for (let i = -6; i < 6; i++) {
        seg(c, cx + i * 1.2, hz, cx + i * 1.2 + 4, hz - 70, 'rgba(230,240,255,0.35)', 0.4)
        seg(c, cx + i * 1.2, hz, cx + i * 1.2 - 4, hz - 70, 'rgba(230,240,255,0.35)', 0.4)
      }
      // Tokyo Kulesi: dört ayaklı kafes, turuncu-beyaz kuşaklar, iki gözetleme katı, anten; alacakaranlıkta ılık hale
      const tt = 336
      glow(c, tt, hz - 50, 30, '255,150,80', 0.16)
      const TH = 98
      const hwAt = (y: number) => (y < 46 ? 15 * Math.pow(1 - y / 46, 1.5) + 4 : 4 - (2.6 * (y - 46)) / 34)
      for (let y = 0; y < 80; y += 0.5) {
        const hw = hwAt(y)
        const band = Math.floor(y / 7) % 2 === 0
        const col = band ? '#f05a2a' : '#f4ece4'
        if (y < 30) {
          rect(c, tt - hw, hz - y, 1.6, 0.5, col)
          rect(c, tt + hw - 1.6, hz - y, 1.6, 0.5, col)
          rect(c, tt - 0.6, hz - y, 1.2, 0.5, y > 10 ? col : 'rgba(0,0,0,0)')
        } else rect(c, tt - hw, hz - y, hw * 2, 0.5, col)
      }
      for (let y = 4; y < 30; y += 5) {
        seg(c, tt - hwAt(y), hz - y, tt + hwAt(y + 5), hz - y - 5, '#e0603a', 0.5)
        seg(c, tt + hwAt(y), hz - y, tt - hwAt(y + 5), hz - y - 5, '#e0603a', 0.5)
      }
      rect(c, tt - 7, hz - 48, 14, 4, '#f4ece4')
      rect(c, tt - 7, hz - 47, 14, 1.2, '#ffd890')
      rect(c, tt - 3.5, hz - 72, 7, 2.5, '#f4ece4')
      rect(c, tt - 3.5, hz - 71.4, 7, 0.8, '#ffd890')
      rect(c, tt - 0.6, hz - TH, 1.2, TH - 80, '#f05a2a')
      rect(c, tt - 0.3, hz - TH - 1, 0.6, 1, '#ff3a2a')
      // Tokyo Skytree: üç ayaklı kaide, incelen kafes gövde, Tembo ve Galleria halkaları, anten
      const kx = 596
      const KH = 170
      glow(c, kx, hz - 112, 30, '190,180,255', 0.14)
      const kw = (y: number) => (y < 110 ? 10 * Math.pow(1 - y / 110, 1.25) + 2.6 : 2.6 - (y - 110) * 0.012)
      for (let y = 0; y < 146; y += 0.5) {
        const hw = kw(y)
        rect(c, kx - hw, hz - y, hw * 2, 0.5, '#c4cce0')
        rect(c, kx - hw, hz - y, hw * 0.55, 0.5, '#eef2fa')
        if (Math.round(y * 2) % 10 === 0) rect(c, kx - hw, hz - y, hw * 2, 0.5, 'rgba(110,120,160,0.4)')
      }
      for (let y = 2; y < 100; y += 6) {
        seg(c, kx - kw(y), hz - y, kx + kw(y + 6), hz - y - 6, 'rgba(120,130,170,0.5)', 0.4)
        seg(c, kx + kw(y), hz - y, kx - kw(y + 6), hz - y - 6, 'rgba(120,130,170,0.5)', 0.4)
      }
      // Tembo güvertesi (350 m) ve Galleria (450 m): ışıklı cam halkalar
      rect(c, kx - 6.5, hz - 112, 13, 6, '#d8dcea')
      rect(c, kx - 6.5, hz - 110.5, 13, 2.4, '#7ac8f0')
      rect(c, kx - 6.5, hz - 110.5, 4, 2.4, '#c4ecff')
      rect(c, kx - 4.5, hz - 138, 9, 3.5, '#d8dcea')
      rect(c, kx - 4.5, hz - 137, 9, 1.4, '#9a8ae8')
      rect(c, kx - 1, hz - KH, 2, KH - 146, '#e4e8f2')
      rect(c, kx - 1, hz - KH, 0.6, KH - 146, '#ffffff')
      rect(c, kx - 0.5, hz - KH - 1.5, 1, 1.5, '#ff3a2a')
      for (let y = 20; y < 140; y += 30) rect(c, kx - 0.5, hz - y, 1, 1, 'rgba(255,80,60,0.9)')
      // ufkun altında akşamın ışık denizi
      rect(c, 0, hz, LAYER_W, B - hz, '#4a3e62')
      for (let i = 0; i < 700; i++) rect(c, r() * LAYER_W, hz + 1 + r() * (B - hz), 0.8, 0.8, ['#ffd890', '#ffe8b8', '#bfe4ff', '#ff9a7a'][i % 4])
      mist(c, hz - 6, hz + 6, '255,190,190', 0.25, 0)
    }),
    mid: layer((c) => {
      const base = B - 56
      const r = rng(5113)
      // Meiji Jingū'nun ormanı (sol) ve şehrin orta sıra binaları
      const forest = (x: number) => base - 30 - 7 * Math.sin(x * 0.09 + 1) - 4 * Math.sin(x * 0.23)
      for (let x = 0; x < 120; x++) {
        const y = forest(x)
        rect(c, x, y, 1, base - y, x < 112 ? '#3e5a4a' : 'rgba(0,0,0,0)')
      }
      for (let i = 0; i < 40; i++) oval(c, r() * 112, forest(0) + r() * 26 - 2, 5 + r() * 4, 3.2, ['#4a6a54', '#36503e', '#5a7a5e'][i % 3], 0.3, i)
      // orta sıra binalar: neon tabelalar, dev ekranlar
      const NEON = ['#ff4a8a', '#3ae0ff', '#ffe24a', '#ff6a3a', '#a07aff', '#5aff9a']
      for (let x = 340; x < LAYER_W; ) {
        const w = 14 + Math.floor(r() * 14)
        const h = 26 + Math.floor(r() * 30)
        const col = ['#4a3e5e', '#54466a', '#3e3452', '#5c4e70'][Math.floor(r() * 4)]
        rect(c, x, base - h, w - 1, h, col)
        rect(c, x, base - h, 1.2, h, '#7a6a96')
        rect(c, x - 0.5, base - h - 1, w, 1, '#2e263e')
        for (let wy = base - h + 3; wy < base - 4; wy += 3) for (let wx = x + 2; wx < x + w - 3; wx += 2.5) if (r() < 0.45) rect(c, wx, wy, 1.2, 1.2, r() < 0.85 ? '#ffe0a0' : '#c8ecff')
        // dikey neon tabela
        if (r() < 0.8) {
          const n = NEON[Math.floor(r() * NEON.length)]
          const sx = r() < 0.5 ? x + 1 : x + w - 5
          const sh = 12 + r() * 14
          const sy = base - h + 4 + r() * 6
          glow(c, sx + 2, sy + sh / 2, 7, `${parseInt(n.slice(1, 3), 16)},${parseInt(n.slice(3, 5), 16)},${parseInt(n.slice(5, 7), 16)}`, 0.22)
          rect(c, sx, sy, 4, sh, '#1e1828')
          rect(c, sx, sy, 4, 0.6, n)
          rect(c, sx, sy + sh - 0.6, 4, 0.6, n)
          for (let k = sy + 2; k < sy + sh - 2; k += 3) {
            rect(c, sx + 1, k, 2, 0.6, n)
            rect(c, sx + 1.4 + (r() < 0.5 ? 0 : 0.8), k + 0.6, 0.6, 1.2, n)
          }
        }
        x += w + (r() < 0.2 ? 3 : 0)
      }
      // Shibuya 109: gümüş silindir, kırmızı-beyaz dikey tabela
      const ox = 402
      for (let y = 0; y < 60; y += 0.5) {
        rect(c, ox - 7, base - y, 14, 0.5, '#9aa2b4')
        rect(c, ox - 7, base - y, 4, 0.5, '#d8dee8')
        rect(c, ox + 4, base - y, 3, 0.5, '#6e768a')
      }
      for (let y = base - 58; y < base - 4; y += 3) rect(c, ox - 7, y, 14, 0.5, 'rgba(60,64,80,0.35)')
      rect(c, ox - 2, base - 56, 4, 30, '#f4f0f0')
      for (let k = 0; k < 3; k++) rect(c, ox - 1.2, base - 54 + k * 9, 2.4, 6, '#e0283a')
      rect(c, ox - 8, base - 61, 16, 2, '#4a5064')
      // QFRONT'un dev ekranı: renkli dalga, kenarı ışıklı
      const qx = 470
      rect(c, qx - 18, base - 66, 36, 66, '#3a3048')
      rect(c, qx - 15, base - 60, 30, 18, '#18142a')
      for (let i = 0; i < 30; i++) for (let j = 0; j < 18; j++) {
        const v = Math.sin(i * 0.35 + j * 0.2) + Math.sin(j * 0.5 - i * 0.12)
        rect(c, qx - 15 + i, base - 60 + j, 1, 1, v > 0.9 ? '#ff7ab4' : v > 0.2 ? '#7a8aff' : v > -0.6 ? '#5ad8ff' : '#2a2a6a')
      }
      glow(c, qx, base - 51, 24, '140,170,255', 0.14)
      for (let wy = base - 38; wy < base - 3; wy += 3) rect(c, qx - 16, wy, 32, 1.2, 'rgba(255,224,160,0.6)')
      // havaray: beton güverte, ayaklar; yeşil şeritli Yamanote treni
      const ry = base - 18
      for (let x = 330; x < LAYER_W; x += 34) {
        rect(c, x, ry + 3, 4, base - ry - 3, '#8a8494')
        rect(c, x, ry + 3, 1.2, base - ry - 3, '#b4aebc')
      }
      rect(c, 326, ry, LAYER_W - 326, 3.5, '#a49eae')
      rect(c, 326, ry, LAYER_W - 326, 0.8, '#d4cedc')
      for (let i = 0; i < 4; i++) {
        const x0 = 498 + i * 26
        rect(c, x0, ry - 9, 25, 9, '#d8dce2')
        rect(c, x0, ry - 9, 25, 1, '#f4f6f8')
        rect(c, x0, ry - 3.4, 25, 1.4, '#7ac83a')
        for (let w = 0; w < 5; w++) rect(c, x0 + 2 + w * 4.6, ry - 7.4, 3, 2.6, '#ffe8b0')
        rect(c, x0 + 24, ry - 9, 1, 9, '#7a7e88')
      }
      // Meiji Jingū'nun selvi torii'si: iki kalın gövde, uçları kalkık kasagi, altında nuki
      const gx = 64
      const gh = 40
      for (const d of [-1, 1]) {
        rect(c, gx + d * 14 - 2, base - gh, 4, gh, '#7a6650')
        rect(c, gx + d * 14 - 2, base - gh, 1.4, gh, '#a48c70')
        rect(c, gx + d * 14 - 2.6, base - 2, 5.2, 2, '#5a4a3a')
      }
      for (let x = -24; x <= 24; x += 0.5) {
        const lift = Math.pow(Math.abs(x) / 24, 3) * 3
        rect(c, gx + x, base - gh - 4.5 - lift, 0.5, 3.4, '#6a5644')
        rect(c, gx + x, base - gh - 4.5 - lift, 0.5, 0.8, '#a48c70')
      }
      rect(c, gx - 20, base - gh + 4, 40, 2.6, '#7a6650')
      rect(c, gx - 20, base - gh + 4, 40, 0.7, '#a48c70')
      rect(c, gx - 1.5, base - gh - 1.2, 3, 5.2, '#7a6650')
      // Sensō-ji: beş katlı pagoda (kızıl gövde, kara-gri saçaklar, altın sōrin)
      const px = 150
      rect(c, px - 12, base - 4, 24, 4, '#c8bcb0')
      rect(c, px - 12, base - 4, 24, 0.8, '#ece2d6')
      let py = base - 4
      for (let k = 0; k < 5; k++) {
        const bw = 12 - k * 1.3
        const bh = 8 - k * 0.4
        rect(c, px - bw / 2, py - bh, bw, bh, '#c8302a')
        rect(c, px - bw / 2, py - bh, 1.2, bh, '#e85a3e')
        rect(c, px - bw / 6, py - bh + 2, bw / 3, bh - 3, '#f2e2c8')
        rect(c, px - bw / 2, py - 1.4, bw, 0.8, '#f2c862')
        jroof(c, px, py - bh, bw / 2 + 8.5 - k * 0.5, 3.8, 2.8)
        py -= bh + 3.8
      }
      rect(c, px - 0.8, py - 16, 1.6, 16, '#c8a040')
      for (let k = 0; k < 9; k++) rect(c, px - 1.8, py - 3 - k * 1.5, 3.6, 0.7, '#e8c262')
      disc(c, px, py - 17.5, 1.4, '#f2d27a')
      // ana salon (Hondō): yüksek taş kaide, kızıl sütunlar, devasa dik dam
      const hx = 222
      rect(c, hx - 30, base - 6, 60, 6, '#c8bcb0')
      rect(c, hx - 30, base - 6, 60, 0.8, '#ece2d6')
      rect(c, hx - 24, base - 20, 48, 14, '#7a2a24')
      for (let x = hx - 24; x <= hx + 24.1; x += 8) rect(c, x - 0.8, base - 20, 1.6, 14, '#d8382e')
      for (let k = -1; k <= 1; k++) {
        rect(c, hx + k * 8 - 3, base - 18, 6, 10, '#2a1a1a')
        chochin(c, hx + k * 8, base - 15, 2.4)
      }
      jroof(c, hx, base - 20, 38, 20, 4)
      rect(c, hx - 9, base - 36, 18, 3, '#40464f')
      // Kaminarimon: kızıl kapı, ortada dev kızıl fener (kara kuşak, kara yazı)
      const kx = 296
      for (const d of [-1, 1]) rect(c, kx + d * 11 - 1.5, base - 24, 3, 24, '#c8302a')
      rect(c, kx - 14, base - 26, 28, 3, '#7a2a24')
      jroof(c, kx, base - 26, 21, 9, 3)
      oval(c, kx, base - 13, 6, 8, '#c8282a')
      oval(c, kx - 2, base - 15, 1.8, 4.5, 'rgba(255,200,150,0.4)')
      rect(c, kx - 5, base - 21.4, 10, 1.4, '#1e1a1c')
      rect(c, kx - 5, base - 6, 10, 1.4, '#1e1a1c')
      rect(c, kx - 2, base - 18, 1, 8, '#1e1a1c')
      rect(c, kx - 0.2, base - 17, 2.4, 0.8, '#1e1a1c')
      rect(c, kx + 0.6, base - 15, 1, 5, '#1e1a1c')
      rect(c, kx - 0.5, base - 12.4, 3, 0.8, '#1e1a1c')
      // orta plan kiraz ağaçları
      for (const [x, rr, sd] of [[10, 9, 31], [108, 8, 32], [186, 7, 33], [262, 8, 34], [330, 9, 35], [440, 7, 36], [560, 8, 37]] as const) sakura(c, x, base, rr, sd)
      // Shibuya Kavşağı: koyu asfalt, zebra çizgileri çapraz
      rect(c, 0, base, LAYER_W, B - base, '#3a3246')
      rect(c, 0, base, LAYER_W, 1, '#6a5e7a')
      for (let x = 0; x < LAYER_W; x += 5) {
        rect(c, x, base + 3, 2.6, 5, 'rgba(236,232,240,0.5)')
        rect(c, x + (x % 3), base + 13, 2.6, 4, 'rgba(236,232,240,0.32)')
      }
      paneHaze(c, 0, LAYER_W, base + 2, B, '30,20,40', 0, 0.4)
    }),
    near: layer((c) => {
      const base = B - 24
      const r = rng(9091)
      rect(c, 0, base, LAYER_W, 40, s.near)
      rect(c, 0, base, LAYER_W, 1, '#5a4c66')
      for (let x = 0; x < LAYER_W; x += 12) rect(c, x, base + 1, 0.5, 3, 'rgba(120,100,140,0.4)')
      // ipe dizili kızıl kâğıt fenerler (iki direk arasında sarkan ip)
      for (const [x0, x1] of [[74, 190], [404, 520]] as const) {
        for (const x of [x0, x1]) {
          rect(c, x - 1, base - 38, 2, 38, '#3a2a30')
          rect(c, x - 1, base - 38, 0.6, 38, '#6a5058')
        }
        const sag = (x: number) => base - 36 + 6 * Math.sin((Math.PI * (x - x0)) / (x1 - x0))
        for (let x = x0; x < x1; x += 0.5) rect(c, x, sag(x), 0.5, 0.5, '#2a2026')
        for (let x = x0 + 9; x < x1 - 4; x += 13) {
          rect(c, x - 0.2, sag(x), 0.4, 2, '#2a2026')
          chochin(c, x, sag(x) + 5, 3, (x / 13) % 3 < 1 ? '#f2e8d8' : '#d8302a')
        }
      }
      // kiraz ağaçları
      sakura(c, 32, base, 17, 41)
      sakura(c, 250, base, 15, 42)
      sakura(c, 470, base, 18, 43)
      sakura(c, 618, base, 14, 44)
      // Hachikō: taş kaide üstünde oturan tunç Akita, kıvrık kuyruk, dik kulaklar
      const hx = 148
      rect(c, hx - 8, base - 9, 16, 9, '#8a8490')
      rect(c, hx - 8, base - 9, 16, 1, '#b4aebc')
      rect(c, hx - 6, base - 6, 9, 2.4, '#6e6876')
      oval(c, hx + 1, base - 13, 4.6, 4, '#5a4a3a')
      oval(c, hx - 2.4, base - 17, 2.4, 3.6, '#5a4a3a')
      oval(c, hx - 3, base - 21, 2.8, 2.4, '#5a4a3a')
      rect(c, hx - 6.4, base - 20.6, 2.4, 1.6, '#5a4a3a')
      rect(c, hx - 4.4, base - 24.6, 1.2, 2, '#4a3c30')
      rect(c, hx - 2, base - 24.6, 1.2, 2, '#4a3c30')
      rect(c, hx - 3.6, base - 22, 1.6, 0.6, '#8a7458')
      rect(c, hx - 4, base - 17, 1.4, 6, '#6a5844')
      disc(c, hx + 5, base - 15, 1.6, '#4a3c30')
      rect(c, hx - 1, base - 19, 1, 6, 'rgba(200,170,120,0.35)')
      // yuvarlak kırmızı posta kutusu
      const mx = 208
      rect(c, mx - 3, base - 14, 6, 14, '#d8282a')
      disc(c, mx, base - 14, 3, '#d8282a', true)
      rect(c, mx - 3, base - 14, 1.2, 14, '#f05a4a')
      rect(c, mx - 2, base - 11, 4, 0.8, '#3a1a1a')
      rect(c, mx - 1.5, base - 7, 3, 2, '#f4ece4')
      // içecek otomatları: ışıklı vitrin, sıra sıra kutular, düğmeler
      for (const [vx, body] of [[296, '#e8eef4'], [311, '#d8282a'], [326, '#2a68c8']] as const) {
        glow(c, vx + 6.5, base - 12, 12, '220,240,255', 0.14)
        rect(c, vx, base - 22, 13, 22, body)
        rect(c, vx + 1.5, base - 20, 10, 9, '#f8fcff')
        for (let row = 0; row < 3; row++)
          for (let k = 0; k < 5; k++) rect(c, vx + 2.2 + k * 1.9, base - 19.4 + row * 3, 1.2, 2, ['#e8402e', '#2a8ae0', '#f2c232', '#3ab86a', '#8a5a3a'][(k + row * 2) % 5])
        rect(c, vx + 1.5, base - 10.4, 10, 0.6, '#3a3a44')
        for (let k = 0; k < 5; k++) rect(c, vx + 2.2 + k * 1.9, base - 9.6, 1, 0.6, '#5aff7a')
        rect(c, vx + 3, base - 5, 7, 2.4, '#2a2a34')
      }
      // taiyaki arabası (yatai): ahşap gövde, lacivert noren üstünde ak balık, demir kalıp, kızaran balık kekleri, buhar
      const tx = 376
      rect(c, tx - 18, base - 12, 36, 12, '#8a5a34')
      rect(c, tx - 18, base - 12, 36, 1, '#b4824e')
      for (let x = tx - 18; x < tx + 18; x += 4) rect(c, x, base - 11, 0.5, 11, '#6a4226')
      disc(c, tx - 12, base - 1, 2.4, '#3a2a20')
      disc(c, tx + 12, base - 1, 2.4, '#3a2a20')
      rect(c, tx - 14, base - 14, 22, 2, '#2e2c30')
      for (let k = 0; k < 4; k++) {
        const fx = tx - 11 + k * 5.5
        oval(c, fx, base - 15, 2.2, 1, '#c8822e')
        rect(c, fx + 1.8, base - 15.6, 1, 1.2, '#c8822e')
        rect(c, fx - 1.2, base - 15.6, 1.4, 0.5, '#f0b860')
      }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) disc(c, tx - 8 + k * 6 + Math.sin(i * 0.8 + k) * 1.5, base - 18 - i * 1.8, 1.2, `rgba(255,255,255,${(0.3 - i * 0.045).toFixed(3)})`)
      rect(c, tx - 17, base - 38, 1.4, 26, '#5a3a24')
      rect(c, tx + 15.6, base - 38, 1.4, 26, '#5a3a24')
      rect(c, tx - 20, base - 40, 40, 3, '#4a3020')
      rect(c, tx - 20, base - 40, 40, 0.8, '#7a5a3a')
      for (let k = 0; k < 5; k++) {
        const nx = tx - 18 + k * 7.4
        rect(c, nx, base - 37, 6.8, 9, '#24346a')
        rect(c, nx, base - 37, 0.8, 9, '#34488a')
      }
      oval(c, tx, base - 33, 5, 2, '#f4f0e8')
      rect(c, tx + 4.4, base - 34.4, 2, 2.8, '#f4f0e8')
      disc(c, tx - 2.6, base - 33.4, 0.5, '#24346a')
      chochin(c, tx + 22, base - 30, 3)
      // taş fener (tōrō): kaide, sap, ışık odası, kıvrık şapka, tepede inci
      const lx = 548
      rect(c, lx - 6, base - 3, 12, 3, '#8a8690')
      rect(c, lx - 2, base - 12, 4, 9, '#9a96a0')
      rect(c, lx - 5, base - 14, 10, 2, '#a8a4ae')
      rect(c, lx - 4, base - 20, 8, 6, '#9a96a0')
      rect(c, lx - 2, base - 19, 4, 4, '#ffd890')
      glow(c, lx, base - 17, 7, '255,210,140', 0.3)
      for (let i = 0; i < 4; i++) rect(c, lx - 7 + i * 0.6, base - 22 - i, 14 - i * 1.2, 1, '#8a8690')
      rect(c, lx - 8, base - 21, 16, 0.8, '#b4b0ba')
      disc(c, lx, base - 27, 1.4, '#8a8690')
      // dökülmüş kiraz yaprakları
      for (let i = 0; i < 120; i++) rect(c, r() * LAYER_W, base + 0.4 + r() * 3, 1, 0.6, SAKURA[i % 2])
    }),
  }
}
