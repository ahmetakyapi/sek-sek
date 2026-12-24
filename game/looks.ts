/**
 * Görünüm özelleştirmesi (Mağaza): iki yolcunun (Uktun, Memo) her biri için saç stili ve rengi, ten, kıyafet rengi ve deseni,
 * göz rengi, yüz ifadesi, bekleme duruşu, koşu tarzı ve dans. Hepsi yolcu başına kayıtlıdır (`save.looks[yolcu]`, `LookPrefs`);
 * kayıtta yoksa (ya da 'ozgun' / 'duz' ise) yolcunun kendi görünümü çizilir: eski kayıt bozulmaz.
 * Burası saf veridir (çizim yok): seçenekler, fiyatlar, sahiplik ve renk türetme. Çizimi heroDraw.ts (oyun, duruş,
 * portre); saç parçaları hairDraw.ts.
 * Sahiplik `owned['uktun:hs:topuz']` (ücretli seçenek); ücretsiz seçenekler herkesin. Fiyatlar parçayla ödenir (accessories.ts walletOf).
 */
import type { Hero } from './accessories'
import { CHARACTERS } from './characters'
import type { DanceId } from './dances'

/** yolcunun dolap havuzu (accessories.ts `poolOf` ile aynı; döngüsel içe aktarma olmasın diye burada da) */
const poolOf = (hero: Hero) => CHARACTERS[hero].pool

/** kayıttaki seçimler: ekseni anlatan kısa anahtar → seçenek kimliği. Boş anahtar = yolcunun kendi görünümü */
export interface LookPrefs {
  /** saç stili */
  hs?: string
  /** saç rengi */
  hc?: string
  /** ten tonu */
  sk?: string
  /** kıyafet (üst parça) rengi; `#rrggbb` özel renk de olabilir (`isCustomColor`) */
  oc?: string
  /** alt parça (pantolon, etek, şalvar) rengi; `#rrggbb` özel renk de olabilir */
  bc?: string
  /** kıyafet deseni */
  op?: string
  /** göz rengi */
  ey?: string
  /** yüz ifadesi */
  ex?: string
  /** bekleme duruşu */
  st?: string
  /** koşu tarzı */
  rs?: string
  /** dans (dances.ts) */
  dn?: string
}
export type Axis = keyof LookPrefs
export const AXES: readonly Axis[] = ['hs', 'hc', 'sk', 'oc', 'op', 'ey', 'ex', 'st', 'rs', 'bc', 'dn']

export interface LookOption {
  id: string
  name: string
  nameEn: string
  /** parça; 0 ücretsiz */
  price: number
  /** yalnız bu havuzun yolcularının dolabında (Uktun ve Lina, Memo ve Teo) */
  for?: 'uktun' | 'memo'
  /** seçici kutucuktaki renk (varsa) */
  swatch?: string
  /**
   * Günün Vitrini havuzuna giriş günü (yyyy-aa-gg). Vitrin geçmiş günleri yeniden hesaplar (`dealRefund`): sonradan eklenen
   * seçenek eski günlerin havuzunu kaydırmasın diye o günden önce sayılmaz (`inVitrin`).
   */
  since?: string
  /** eskiden yalnız bu yolcuya özgüydü (`for`); `since` gününden önce vitrinde yalnız onun havuzunda sayılır */
  wasFor?: 'uktun' | 'memo'
}

export interface AxisDef {
  id: Axis
  name: string
  nameEn: string
  /** kayıtta boş bırakılan (yolcunun kendi) seçenek */
  base: string
  options: LookOption[]
}

/** ── saç ───────────────────────────────────────────────────────────────────────────── */
/** ön saç biçimleri: fringe (Uktun'un taranmış perçemi), quiff (Memo'nun kabarığı), short, curly, buzz, messy (dağınık kısa), side (yan tarama), wave (kısa dalgalı) */
export type Front = 'fringe' | 'quiff' | 'short' | 'curly' | 'buzz' | 'messy' | 'side' | 'wave'
/**
 * arka saç: omuza dökülen (long), at kuyruğu (tail), tepe topuzu (bun), örgü (braid), kısa kare (bob), iki yandan örgü (pigtails),
 * omuzdan öne düşen yan örgü (sidebraid), iki tepe topuzu (buns), dalgalı uzun (wavy); 5 Aralık 2026: bele inen uzun düz (straight),
 * başı saran yuvarlak afro (afro), tepeden çıkan yüksek at kuyruğu (hightail), başın üstünü kulaktan kulağa saran taç örgü (crown)
 */
export type Back = 'none' | 'long' | 'tail' | 'bun' | 'braid' | 'bob' | 'pigtails' | 'sidebraid' | 'buns' | 'wavy' | 'straight' | 'afro' | 'hightail' | 'crown'
export interface HairStyle {
  /** boşsa yolcunun kendi ön saçı */
  front?: Front
  back: Back
}
export const HAIR_STYLES: Record<string, HairStyle> = {
  ozgun: { back: 'none' },
  kisa: { front: 'short', back: 'none' },
  kazima: { front: 'buzz', back: 'none' },
  kivirci: { front: 'curly', back: 'none' },
  at: { back: 'tail' },
  topuz: { back: 'bun' },
  orgu: { back: 'braid' },
  bob: { back: 'bob' },
  uzun: { back: 'long' },
  ikiorgu: { back: 'pigtails' },
  daginik: { front: 'messy', back: 'none' },
  yantarama: { front: 'side', back: 'none' },
  yanorgu: { back: 'sidebraid' },
  ciftopuz: { back: 'buns' },
  dalgali: { back: 'wavy' },
  dalgakisa: { front: 'wave', back: 'none' },
  // 5 Aralık 2026: her stil iki yolcuya da
  afro: { front: 'curly', back: 'afro' },
  uzunduz: { back: 'straight' },
  yuksekat: { back: 'hightail' },
  orgutac: { back: 'crown' },
  kazitopuz: { front: 'buzz', back: 'bun' },
  kivirciat: { front: 'curly', back: 'tail' },
  daginikuzun: { front: 'messy', back: 'long' },
}
/**
 * yolcunun kendi saçı: Uktun'da omuza dökülen perçemli saç, Memo'da kabarık kısa saç, Lina'da yan taranmış topuz, Teo'da kıvırcık,
 * Defne'de bandananın altından at kuyruğu, Ayaz'da dalgalı kısa saç, Lale'de yan ayrımlı küt kesim
 */
export const OWN_HAIR: Record<Hero, { front: Front; back: Back }> = {
  uktun: { front: 'fringe', back: 'long' },
  memo: { front: 'quiff', back: 'none' },
  lina: { front: 'side', back: 'bun' },
  teo: { front: 'curly', back: 'none' },
  defne: { front: 'side', back: 'tail' },
  ayaz: { front: 'wave', back: 'none' },
  lale: { front: 'side', back: 'bob' },
}

/** saç rengi: tabanın gölgesi ve ışığı türetilir (`shade` / `light`) */
export const HAIR_COLORS: Record<string, string> = {
  siyah: '#2a2226',
  kestane: '#6a3a24',
  kumral: '#a07040',
  sari: '#dcb45c',
  kizil: '#c0501e',
  gumus: '#cfd0d8',
  pembe: '#e47aa8',
  mavi: '#4a78d8',
  nane: '#4fbf9a',
  bal: '#c8883a',
  bordo: '#7a2436',
  lila: '#a68ad8',
  platin: '#ece4cc',
  gece: '#2e3a5c',
  cikolata: '#4a2c22',
  seftali: '#f2a88e',
  kul: '#b8ad94',
  erik: '#5c2a4e',
  ates: '#e2442a',
  karamel: '#b06a34',
  okyanus: '#2a8a98',
  gul: '#c98a94',
}

export interface Tone {
  skin: string
  skinS: string
  blush: string
}
export const SKIN_TONES: Record<string, Tone> = {
  porselen: { skin: '#fde3cf', skinS: '#eab9a0', blush: 'rgba(240,120,120,0.4)' },
  acik: { skin: '#f6c9a4', skinS: '#dc9f7e', blush: 'rgba(235,115,105,0.42)' },
  bugday: { skin: '#e2ad84', skinS: '#c08460', blush: 'rgba(200,110,90,0.32)' },
  bal: { skin: '#c68a5e', skinS: '#a46a44', blush: 'rgba(190,90,70,0.32)' },
  esmer: { skin: '#9c6440', skinS: '#7c4a2c', blush: 'rgba(170,70,60,0.32)' },
  abanoz: { skin: '#6a4230', skinS: '#4a2c1e', blush: 'rgba(160,70,70,0.34)' },
}

export const OUTFIT_COLORS: Record<string, string> = {
  kirmizi: '#d8453c',
  turuncu: '#ec8a3a',
  hardal: '#e8b832',
  yesil: '#4fa862',
  turkuaz: '#2fb3c0',
  mavi: '#4a6ed0',
  mor: '#8a58c4',
  pembe: '#e87aa6',
  antrasit: '#4a4c5e',
  krem: '#e8dcc0',
  bordo: '#8e2c3e',
  lacivert: '#2e3c74',
  zeytin: '#7a8a3e',
  lila: '#b49ad8',
  mercan: '#ee7a62',
  gokmavi: '#78b8e6',
  adacayi: '#93ad86',
  deve: '#c49a64',
  kiremit: '#b85a3a',
  nar: '#b8243c',
  safran: '#f0a020',
  cam: '#2e6a4a',
  gece: '#3a2e5c',
}

/** alt parça renkleri (pantolon, etek, şalvar): gölge ve ışık `tonesOf` ile türetilir */
export const BOTTOM_COLORS: Record<string, string> = {
  siyah: '#26262e',
  antrasit: '#3e4050',
  kot: '#43618e',
  lacivert: '#2a3560',
  gri: '#7c8088',
  krem: '#e0d4b8',
  bej: '#cbb28a',
  haki: '#8a8450',
  zeytin: '#5e6a34',
  kahve: '#5a3e2e',
  bordo: '#6e2434',
  beyaz: '#f0ece4',
  gece: '#2e2848',
  kiremit: '#a8523a',
  kirmizi: '#c43c3a',
  hardal: '#d4a62c',
  turkuaz: '#2a8c98',
  mor: '#6a4a9c',
  pembe: '#e08aaa',
  gokmavi: '#88b4dc',
}
const BOTTOM_NAMES: Record<string, [string, string]> = {
  siyah: ['Siyah', 'Black'],
  antrasit: ['Antrasit', 'Charcoal'],
  kot: ['Kot Mavisi', 'Denim'],
  lacivert: ['Lacivert', 'Navy'],
  gri: ['Gri', 'Gray'],
  krem: ['Krem', 'Cream'],
  bej: ['Bej', 'Beige'],
  haki: ['Haki', 'Khaki'],
  zeytin: ['Zeytin', 'Olive'],
  kahve: ['Kahve', 'Brown'],
  bordo: ['Bordo', 'Burgundy'],
  beyaz: ['Kırık Beyaz', 'Off-White'],
  gece: ['Gece Moru', 'Night Violet'],
  kiremit: ['Kiremit', 'Terracotta'],
  kirmizi: ['Kırmızı', 'Red'],
  hardal: ['Hardal', 'Mustard'],
  turkuaz: ['Turkuaz', 'Teal'],
  mor: ['Mor', 'Purple'],
  pembe: ['Pembe', 'Pink'],
  gokmavi: ['Gök Mavisi', 'Sky Blue'],
}
/** alt parça renklerinden ilk 14'ü ücretsiz, kalanı 1 parça */
const BOTTOM_FREE = 14

/** `#rrggbb` (küçük harf) serbest renk mi */
export const isCustomColor = (id: string) => /^#[0-9a-f]{6}$/.test(id)
/** serbest renk kilidi: eksen başına bir kez, parça */
export const CUSTOM_COLOR_PRICE = 3
export const CUSTOM_COLOR_AXES = ['oc', 'bc'] as const
export type CustomColorAxis = (typeof CUSTOM_COLOR_AXES)[number]
/** sahiplik anahtarında serbest rengin kilidi (`lookKey(yolcu, eksen, 'ozel')`) */
export const CUSTOM_KEY = 'ozel'

export const EYE_COLORS: Record<string, string> = {
  kahve: '#6a3a1e',
  ela: '#a8742c',
  yesil: '#4f9a5a',
  mavi: '#4a82c8',
  gri: '#7a8898',
  mor: '#8a5ac0',
  altin: '#d8a830',
  bal: '#b8782a',
  turkuaz: '#2aa8b4',
  kehribar: '#d4862a',
  buz: '#86c4e4',
  zumrut: '#1f8a5c',
}

/** ifade: göz açıklığı (lid), bakış, ağız ve kaşın ruh hâli */
export type Expr = 'ozgun' | 'neseli' | 'uykulu' | 'saskin' | 'kurnaz' | 'sevecen' | 'kahkaha' | 'utangac' | 'kararli' | 'gozkirp'
export const EXPRESSIONS: readonly Expr[] = ['ozgun', 'neseli', 'uykulu', 'saskin', 'kurnaz', 'sevecen', 'kahkaha', 'utangac', 'kararli', 'gozkirp']

export type Pattern = 'duz' | 'cizgili' | 'ekose' | 'yildiz' | 'puantiyeli' | 'zigzag' | 'cini' | 'kareli' | 'dalga' | 'cicekli' | 'kalpli' | 'kilim' | 'baklava' | 'gokkusagi'

/** bekleme duruşu: taban poz ve ara sıra yapılan küçük hareketler (yalnız dururken; sıra `idleMove`te) */
export type IdleMove = 'bak' | 'tik' | 'esne' | 'sal' | 'sek' | 'sallan'
export interface StanceDef {
  base: 'rahat' | 'bel' | 'bagli' | 'cep' | 'cene' | 'arka'
  /** hareketsiz kalınca sırayla yapılanlar */
  moves: readonly IdleMove[]
}
export const STANCES: Record<string, StanceDef> = {
  rahat: { base: 'rahat', moves: ['bak', 'tik', 'sal', 'esne'] },
  bel: { base: 'bel', moves: ['bak', 'tik'] },
  bagli: { base: 'bagli', moves: ['tik', 'bak'] },
  cep: { base: 'cep', moves: ['tik', 'esne'] },
  bakinir: { base: 'rahat', moves: ['bak', 'bak', 'tik'] },
  esner: { base: 'rahat', moves: ['esne', 'esne', 'tik'] },
  dusunur: { base: 'cene', moves: ['bak', 'tik'] },
  sekip: { base: 'rahat', moves: ['sek', 'sal', 'sek', 'bak'] },
  arkada: { base: 'arka', moves: ['sallan', 'bak', 'sallan', 'tik'] },
}

/** koşu tarzı: adım, diz, kol ve gövde ayarları (heroDraw `gaitInto`) */
export const RUN_STYLES = ['normal', 'sportif', 'tirisa', 'omuz', 'ninja'] as const
export type RunStyle = (typeof RUN_STYLES)[number]

const opt = (id: string, name: string, nameEn: string, price = 0, extra: Partial<LookOption> = {}): LookOption => ({ id, name, nameEn, price, ...extra })
/** 5 Aralık 2026 genişlemesi: yeni seçenekler o günden vitrine girer; eskiden tek yolcuya özgü saç stilleri artık ikisine de açık */
export const LOOKS_GROWTH_DAY = '2026-12-05'
const NEW: Partial<LookOption> = { since: LOOKS_GROWTH_DAY }
/** 19 Aralık 2026: alt rengi ve renk kombinleri */
export const COLOR_DAY = '2026-12-19'
const NEW_FOR_ALL = (was: 'uktun' | 'memo'): Partial<LookOption> => ({ since: LOOKS_GROWTH_DAY, wasFor: was })

/** 23 Aralık 2026: danslar (dances.ts); biri herkesin, öbürleri parçayla */
export const DANCE_DAY = '2026-12-23'
const DANCE_DAY_2 = '2026-12-25'
const dance = (id: DanceId, name: string, nameEn: string, price: number, since = DANCE_DAY) => opt(id, name, nameEn, price, { since })

/** eksenler ve seçenekler (sıra: seçicide görünen sıra) */
export const LOOK_AXES: AxisDef[] = [
  {
    id: 'hs',
    name: 'Saç Stili',
    nameEn: 'Hairstyle',
    base: 'ozgun',
    options: [
      opt('ozgun', 'Kendi Saçı', 'Signature'),
      opt('kisa', 'Kısa Kesim', 'Short Crop'),
      opt('at', 'At Kuyruğu', 'Ponytail', 3),
      opt('bob', 'Küt Kesim', 'Bob', 3, NEW_FOR_ALL('uktun')),
      opt('kivirci', 'Kıvırcık', 'Curly', 4),
      opt('topuz', 'Topuz', 'Bun', 4),
      opt('orgu', 'Örgü', 'Braid', 5, { for: 'uktun' }),
      opt('kazima', 'Kazıma', 'Buzz Cut', 2, NEW_FOR_ALL('memo')),
      opt('uzun', 'Omuz Saçı', 'Shoulder-Length', 5, { for: 'memo' }),
      opt('daginik', 'Dağınık Kısa', 'Messy Crop', 3),
      opt('ikiorgu', 'İki Yandan Örgü', 'Twin Braids', 5, { for: 'uktun' }),
      opt('yantarama', 'Yan Tarama', 'Side Part', 4, NEW_FOR_ALL('memo')),
      opt('yanorgu', 'Yan Örgü', 'Side Braid', 5, { for: 'uktun' }),
      opt('ciftopuz', 'Çift Topuz', 'Space Buns', 5, NEW_FOR_ALL('uktun')),
      opt('dalgali', 'Dalgalı Uzun', 'Long Waves', 5, NEW_FOR_ALL('uktun')),
      opt('dalgakisa', 'Kısa Dalgalı', 'Short Waves', 4, NEW_FOR_ALL('memo')),
      opt('afro', 'Afro', 'Afro', 5, NEW),
      opt('uzunduz', 'Uzun Düz', 'Long Straight', 4, NEW),
      opt('yuksekat', 'Yüksek At Kuyruğu', 'High Ponytail', 4, NEW),
      opt('orgutac', 'Taç Örgü', 'Crown Braid', 5, NEW),
      opt('kazitopuz', 'Kazıma Topuz', 'Undercut Bun', 4, NEW),
      opt('kivirciat', 'Kıvırcık At Kuyruğu', 'Curly Ponytail', 4, NEW),
      opt('daginikuzun', 'Dağınık Uzun', 'Shaggy Long', 4, NEW),
    ],
  },
  {
    id: 'hc',
    name: 'Saç Rengi',
    nameEn: 'Hair Colour',
    base: 'ozgun',
    options: [
      opt('ozgun', 'Kendi Rengi', 'Natural'),
      opt('siyah', 'Siyah', 'Black'),
      opt('kestane', 'Kestane', 'Chestnut'),
      opt('kumral', 'Kumral', 'Light Brown'),
      opt('sari', 'Sarı', 'Blonde'),
      opt('kizil', 'Kızıl', 'Copper'),
      opt('gumus', 'Gümüş', 'Silver', 2),
      opt('pembe', 'Pembe', 'Pink', 3),
      opt('mavi', 'Mavi', 'Blue', 3),
      opt('nane', 'Nane', 'Mint', 3),
      opt('bal', 'Bal', 'Honey'),
      opt('bordo', 'Bordo', 'Burgundy', 2),
      opt('lila', 'Lila', 'Lilac', 3),
      opt('platin', 'Platin', 'Platinum', 3),
      opt('gece', 'Gece Mavisi', 'Midnight Blue', 3),
      opt('cikolata', 'Çikolata', 'Dark Chocolate'),
      opt('seftali', 'Şeftali', 'Peach', 3),
      opt('kul', 'Kül Sarısı', 'Ash Blonde', 2, NEW),
      opt('erik', 'Erik', 'Plum', 2, NEW),
      opt('ates', 'Ateş Kızılı', 'Fire Red', 3, NEW),
      opt('karamel', 'Karamel', 'Caramel', 2, NEW),
      opt('okyanus', 'Okyanus', 'Ocean', 3, NEW),
      opt('gul', 'Gül Kurusu', 'Dusty Rose', 3, NEW),
    ].map((o) => (HAIR_COLORS[o.id] ? { ...o, swatch: HAIR_COLORS[o.id] } : o)),
  },
  {
    id: 'sk',
    name: 'Ten Tonu',
    nameEn: 'Skin Tone',
    base: 'ozgun',
    options: [opt('ozgun', 'Kendi Teni', 'Natural'), ...Object.keys(SKIN_TONES).map((k, i) => opt(k, ['Porselen', 'Açık', 'Buğday', 'Bal', 'Esmer', 'Abanoz'][i], ['Porcelain', 'Light', 'Wheat', 'Honey', 'Tan', 'Ebony'][i], 0, { swatch: SKIN_TONES[k].skin }))],
  },
  {
    id: 'oc',
    name: 'Üst Rengi',
    nameEn: 'Top Colour',
    base: 'ozgun',
    options: [
      opt('ozgun', 'Kendi Rengi', 'Original'),
      ...Object.keys(OUTFIT_COLORS)
        .slice(0, 17)
        .map((k, i) =>
          opt(k, ['Kırmızı', 'Turuncu', 'Hardal', 'Yeşil', 'Turkuaz', 'Mavi', 'Mor', 'Pembe', 'Antrasit', 'Krem', 'Bordo', 'Lacivert', 'Zeytin', 'Lila', 'Mercan', 'Gök Mavisi', 'Adaçayı'][i], ['Red', 'Orange', 'Mustard', 'Green', 'Teal', 'Blue', 'Purple', 'Pink', 'Charcoal', 'Cream', 'Burgundy', 'Navy', 'Olive', 'Lilac', 'Coral', 'Sky Blue', 'Sage'][i], 0, { swatch: OUTFIT_COLORS[k] }),
        ),
      // 5 Aralık 2026: ücretli yeni renkler
      ...(
        [
          ['deve', 'Deve Tüyü', 'Camel'],
          ['kiremit', 'Kiremit', 'Terracotta'],
          ['nar', 'Nar Çiçeği', 'Pomegranate'],
          ['safran', 'Safran', 'Saffron'],
          ['cam', 'Çam Yeşili', 'Pine Green'],
          ['gece', 'Gece Moru', 'Night Violet'],
        ] as const
      ).map(([k, n, e]) => opt(k, n, e, 1, { ...NEW, swatch: OUTFIT_COLORS[k] })),
    ],
  },
  {
    id: 'op',
    name: 'Kıyafet Deseni',
    nameEn: 'Outfit Pattern',
    base: 'duz',
    options: [opt('duz', 'Düz', 'Plain'), opt('cizgili', 'Çizgili', 'Striped'), opt('puantiyeli', 'Puantiyeli', 'Polka Dot', 2), opt('ekose', 'Ekose', 'Plaid', 3), opt('yildiz', 'Yıldızlı', 'Starry', 4), opt('zigzag', 'Zigzag', 'Zigzag', 4), opt('kareli', 'Kareli', 'Checkered', 3), opt('dalga', 'Dalga', 'Waves', 3), opt('cini', 'Çini', 'Tile Motif', 5), opt('cicekli', 'Çiçekli', 'Floral', 4), opt('kalpli', 'Kalpli', 'Hearts', 4), opt('kilim', 'Kilim', 'Kilim', 3, NEW), opt('baklava', 'Baklava Dilimi', 'Argyle', 3, NEW), opt('gokkusagi', 'Gökkuşağı', 'Rainbow Stripes', 3, NEW)],
  },
  {
    id: 'ey',
    name: 'Göz Rengi',
    nameEn: 'Eye Colour',
    base: 'ozgun',
    options: [
      opt('ozgun', 'Kendi Gözü', 'Natural'),
      ...Object.keys(EYE_COLORS).map((k, i) => opt(k, ['Kahve', 'Ela', 'Yeşil', 'Mavi', 'Gri', 'Mor', 'Altın', 'Bal', 'Turkuaz', 'Kehribar', 'Buz Mavisi', 'Zümrüt'][i], ['Brown', 'Hazel', 'Green', 'Blue', 'Gray', 'Violet', 'Gold', 'Honey', 'Turquoise', 'Amber', 'Ice Blue', 'Emerald'][i], k === 'mor' || k === 'altin' || k === 'turkuaz' || k === 'kehribar' || k === 'buz' || k === 'zumrut' ? 2 : 0, { swatch: EYE_COLORS[k] })),
    ],
  },
  {
    id: 'ex',
    name: 'Yüz İfadesi',
    nameEn: 'Expression',
    base: 'ozgun',
    options: [opt('ozgun', 'Her Zamanki', 'Usual'), opt('neseli', 'Neşeli', 'Cheerful'), opt('uykulu', 'Uykulu', 'Sleepy'), opt('saskin', 'Şaşkın', 'Surprised', 2), opt('kurnaz', 'Kurnaz', 'Sly', 2), opt('sevecen', 'Sevecen', 'Gentle', 2), opt('kahkaha', 'Kahkaha', 'Laughing', 2), opt('utangac', 'Utangaç', 'Shy', 2), opt('kararli', 'Kararlı', 'Determined', 2), opt('gozkirp', 'Göz Kırpan', 'Winking', 3)],
  },
  {
    id: 'st',
    name: 'Bekleme Duruşu',
    nameEn: 'Idle Stance',
    base: 'rahat',
    options: [opt('rahat', 'Rahat', 'Relaxed'), opt('bel', 'Eller Belde', 'Hands on Hips'), opt('bagli', 'Kollar Bağlı', 'Arms Crossed', 3), opt('cep', 'Eller Cepte', 'Hands in Pockets', 3), opt('bakinir', 'Etrafa Bakınır', 'Looks Around', 3), opt('esner', 'Esneyip Durur', 'Stretches', 4), opt('dusunur', 'Düşünceli', 'Thinker', 3), opt('sekip', 'Sek Sek', 'Hopscotch', 4), opt('arkada', 'Eller Arkada', 'Hands Behind', 3)],
  },
  {
    id: 'rs',
    name: 'Koşu Tarzı',
    nameEn: 'Run Style',
    base: 'normal',
    options: [opt('normal', 'Normal', 'Normal'), opt('sportif', 'Sportif', 'Sporty', 3), opt('tirisa', 'Tırıs', 'Trot', 3), opt('omuz', 'Tek Omuz', 'One Shoulder', 4), opt('ninja', 'Ninja Koşusu', 'Ninja Run', 4)],
  },
  {
    id: 'bc',
    name: 'Alt Rengi',
    nameEn: 'Bottom Colour',
    base: 'ozgun',
    options: [
      opt('ozgun', 'Kendi Rengi', 'Original'),
      ...Object.keys(BOTTOM_COLORS).map((k, i) => opt(k, BOTTOM_NAMES[k][0], BOTTOM_NAMES[k][1], i < BOTTOM_FREE ? 0 : 1, { since: COLOR_DAY, swatch: BOTTOM_COLORS[k] })),
    ],
  },
  {
    id: 'dn',
    name: 'Dans',
    nameEn: 'Dance',
    base: 'ters',
    options: [dance('ters', 'Ters Köşe', 'Side Swing', 0), dance('dalga', 'Kol Dalgası', 'Arm Wave', 3), dance('disko', 'Disko Parmağı', 'Disco Point', 3), dance('omuz', 'Omuz Silkme', 'Shoulder Pop', 3), dance('zipzip', 'Zıp Zıp', 'Jumping Jack', 2), dance('kasik', 'Kaşık Havası', 'Spoon Dance', 3), dance('tavuk', 'Tavuk Kanadı', 'Chicken Wings', 3), dance('robot', 'Robot', 'Robot', 4), dance('kayan', 'Kayan Adım', 'Glide Step', 3), dance('zeybek', 'Zeybek', 'Zeybek', 4), dance('halay', 'Halay', 'Halay', 3), dance('kosan', 'Koşan Adım', 'Running Step', 3), dance('degirmen', 'Kol Değirmeni', 'Arm Mill', 3), dance('kement', 'Kement', 'Lasso', 3, DANCE_DAY_2), dance('kavak', 'Kavak Yeli', 'Poplar Sway', 3, DANCE_DAY_2), dance('seksek', 'Sek Sek', 'Hopscotch', 3, DANCE_DAY_2)],
  },
]

export const axisDef = (id: Axis) => LOOK_AXES.find((a) => a.id === id)!

/** yolcunun görebildiği seçenekler (yolcuya özgü olanlar yalnız onun listesinde) */
export const optionsFor = (hero: Hero, axis: Axis) => axisDef(axis).options.filter((o) => !o.for || o.for === poolOf(hero))

/**
 * Günün Vitrini havuzunda mı (o gün, o yolcu): `since`ten önce eklenmemiş sayılır, eskiden başka yolcuya özgü olan o güne dek
 * yalnız onun havuzundadır. Böylece geçmiş günlerin vitrini (ve `dealRefund`) yeni seçeneklerle kaymaz.
 */
export const inVitrin = (x: { since?: string; wasFor?: 'uktun' | 'memo' }, hero: Hero, day: string) => !x.since || day >= x.since || x.wasFor === poolOf(hero)

/** sahiplik anahtarı: ücretli seçenek yolcuya özgü alınır ("uktun:hs:topuz") */
export const lookKey = (hero: Hero, axis: Axis, id: string) => `${hero}:${axis}:${id}`
/** serbest renk kilidi alınmış mı (`oc` ve `bc` için ayrı) */
export const hasCustomColor = (owned: Record<string, boolean> | undefined, hero: Hero, axis: Axis) => !!owned?.[lookKey(hero, axis, CUSTOM_KEY)]
export const hasLook = (owned: Record<string, boolean> | undefined, hero: Hero, axis: Axis, o: LookOption) =>
  isCustomColor(o.id) ? hasCustomColor(owned, hero, axis) : o.price === 0 || !!owned?.[lookKey(hero, axis, o.id)]
/** serbest rengi seçici kutucuğa çeviren seçenek (kayıtta yalnız `#rrggbb` durur) */
export const customOption = (id: string): LookOption => ({ id, name: id, nameEn: id, price: CUSTOM_COLOR_PRICE, swatch: id, since: COLOR_DAY })

/** yolcunun dolabındaki ücretli seçeneklerin toplamı (cüzdan hesabı ve fiyat dengesi) */
export const lookPrice = (hero: Hero, owned?: Record<string, boolean>) => {
  let sum = 0
  for (const a of LOOK_AXES) for (const o of optionsFor(hero, a.id)) if (o.price > 0 && (!owned || owned[lookKey(hero, a.id, o.id)])) sum += o.price
  for (const a of CUSTOM_COLOR_AXES) if (!owned || owned[lookKey(hero, a, CUSTOM_KEY)]) sum += CUSTOM_COLOR_PRICE
  return sum
}

/** kayıttan gelen seçimleri doğrular: bilinmeyen ya da yolcuya uymayan seçim düşer (yolcunun kendi değeri açıkça yazılabilir: bulut birleşmesinde eski seçimi ezer) */
export function normalizeLook(hero: Hero, raw: unknown): LookPrefs | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const out: LookPrefs = {}
  for (const a of AXES) {
    const v = (raw as Record<string, unknown>)[a]
    if (typeof v !== 'string') continue
    if (optionsFor(hero, a).some((o) => o.id === v)) out[a] = v
    else if ((CUSTOM_COLOR_AXES as readonly string[]).includes(a)) {
      // serbest renk: yalnız `#rrggbb`; büyük harf küçüğe çevrilir (aynı renk aynı nesne)
      const lc = v.toLowerCase()
      if (isCustomColor(lc)) out[a] = lc
    }
  }
  if (!Object.keys(out).length) return undefined
  // aynı içerik aynı nesne: çizim önbelleği kimlikle eşleşir
  const key = hero + '|' + AXES.map((a) => out[a] ?? '').join('.')
  let got = pool.get(key)
  if (!got) pool.set(key, (got = Object.freeze(out)))
  return got
}
const pool = new Map<string, LookPrefs>()

/** üst ya da alt rengi: tablodaki kimlik ya da serbest `#rrggbb`; yoksa undefined */
export const colorOf = (table: Record<string, string>, id: string | undefined) => (id ? (table[id] ?? (isCustomColor(id) ? id : undefined)) : undefined)

/** seçimin kısa imzası (eşitlik anahtarı): yolcunun kendi değeri ile boş seçim aynı sayılır; hiçbiri yoksa '' */
export const lookKeyOf = (p?: LookPrefs) => {
  if (!p) return ''
  const k = AXES.map((a) => (p[a] && p[a] !== axisDef(a).base ? p[a] : '')).join('.')
  return /^\.*$/.test(k) ? '' : k
}

/** ── renk türetme ──────────────────────────────────────────────────────────────────── */
const hex = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
/** koyulaştır: k 0..1 (1 = aynı) */
export const shade = (c: string, k = 0.68) => {
  const [r, g, b] = hex(c)
  return toHex(r * k * 0.98, g * k * 0.94, b * k * 1.04)
}
/** açıklaştır: k 0..1 (beyaza doğru) */
export const light = (c: string, k = 0.3) => {
  const [r, g, b] = hex(c)
  return toHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k * 0.9)
}
/** algısal parlaklık 0..1 */
export const lum = (c: string) => {
  const [r, g, b] = hex(c)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

/**
 * Renk adayına göre gölge ve ışık tonu: koyu renkte gölge az iner, ışık güçlü gelir (siyaha yakın değer düz kalmasın);
 * çok açık renkte gölge biraz derinleşir (beyaz üstüne beyaz ışık okunmaz). Serbest renklerin her değerde okunması için.
 */
export const tonesOf = (c: string): { shade: string; light: string; ink: string } => {
  const l = lum(c)
  const k = l < 0.25 ? 0.72 + (0.25 - l) * 0.9 : l > 0.82 ? 0.66 : 0.72
  const la = l < 0.25 ? 0.32 + (0.25 - l) * 1.2 : l > 0.82 ? 0.1 : 0.32
  return { shade: shade(c, Math.min(k, 0.95)), light: light(c, la), ink: shade(c, l < 0.2 ? 0.45 : 0.5) }
}

/** Hazır renk kombini: üst + alt (+ desen). Ayrı satın alınmaz, içindeki seçenekler olağan fiyatla alınır */
export interface ColorPreset {
  id: string
  name: string
  en: string
  oc: string
  bc: string
  op?: string
  for?: 'uktun' | 'memo'
  season?: 'yilbasi'
}
export const COLOR_PRESETS: ColorPreset[] = [
  { id: 'lacivert-bej', name: 'Lacivert & Bej', en: 'Navy & Beige', oc: 'lacivert', bc: 'bej' },
  { id: 'zeytin-krem', name: 'Zeytin & Krem', en: 'Olive & Cream', oc: 'zeytin', bc: 'krem' },
  { id: 'bordo-antrasit', name: 'Bordo & Antrasit', en: 'Burgundy & Charcoal', oc: 'bordo', bc: 'antrasit' },
  { id: 'deniz-kum', name: 'Deniz & Kum', en: 'Sea & Sand', oc: 'gokmavi', bc: 'bej' },
  { id: 'kirmizi-kot', name: 'Kırmızı & Kot', en: 'Red & Denim', oc: 'kirmizi', bc: 'kot' },
  { id: 'hardal-siyah', name: 'Hardal & Siyah', en: 'Mustard & Black', oc: 'hardal', bc: 'siyah' },
  { id: 'adacayi-krem', name: 'Adaçayı & Krem', en: 'Sage & Cream', oc: 'adacayi', bc: 'krem' },
  { id: 'krem-kahve', name: 'Krem & Kahve', en: 'Cream & Brown', oc: 'krem', bc: 'kahve' },
  { id: 'mercan-lacivert', name: 'Mercan & Lacivert', en: 'Coral & Navy', oc: 'mercan', bc: 'lacivert' },
  { id: 'turkuaz-gri', name: 'Turkuaz & Gri', en: 'Teal & Grey', oc: 'turkuaz', bc: 'gri' },
  { id: 'lila-antrasit', name: 'Lila & Antrasit', en: 'Lilac & Charcoal', oc: 'lila', bc: 'antrasit' },
  { id: 'pembe-kot', name: 'Pembe & Kot', en: 'Pink & Denim', oc: 'pembe', bc: 'kot' },
  { id: 'antrasit-haki', name: 'Antrasit & Haki', en: 'Charcoal & Khaki', oc: 'antrasit', bc: 'haki' },
  { id: 'yesil-bej', name: 'Yeşil & Bej', en: 'Green & Beige', oc: 'yesil', bc: 'bej' },
  { id: 'kar-baba', name: 'Kar Baba', en: 'Old Saint Nick', oc: 'kirmizi', bc: 'beyaz', season: 'yilbasi' },
  { id: 'ladin-bordo', name: 'Ladin & Bordo', en: 'Spruce & Burgundy', oc: 'cam', bc: 'bordo', season: 'yilbasi' },
  { id: 'buz-kar', name: 'Buz & Kar', en: 'Ice & Snow', oc: 'gokmavi', bc: 'beyaz', season: 'yilbasi' },
  { id: 'kis-gecesi', name: 'Kış Gecesi', en: 'Winter Night', oc: 'gece', bc: 'hardal', season: 'yilbasi' },
]
