/**
 * Mağaza: her karaktere (Uktun ya da Memo) ayrı ayrı üç yuvada birer parça takılır: baş, yüz ve sırt (kombin).
 * Parçalar ya karaktere özgüdür (`for`) ya ortaktır; alınan parça yalnız o karaktere açılır. Para birimi "parça"dır
 * (`walletOf`): yolda bulunan her hatıra, gizli pul ve nazar boncuğu 1, yenilen her boss 2, her Usta Mührü 3 parça;
 * kazanç iki karakter için de tamdır, harcama karakterin kendi dolabından düşer. Fiyatlar, bütün oyunun parçasıyla
 * her karakterin dolabının tamamı alınacak biçimde ayarlıdır.
 * Çizimi heroDraw.ts (oyun) ve portraitDraw.ts (portre); föyü `node scripts/art/accessories.cjs`.
 *
 * Yer: başa takılanlar kılığın kendi şapkasının (kasket, kalfa, kalpak) yerine geçer; yazma örtüdür, kalır ve
 * başlık onun üstüne oturur. Gözlükler yüzde, sırttakiler gövdenin arkasında durur.
 */
import { CHARACTERS, CHARACTER_IDS, type CharacterId } from './characters'
import { lookPrice, normalizeLook, lookKeyOf, type LookPrefs } from './looks'

export type AccessoryId =
  | 'yok'
  // ortak
  | 'bere'
  | 'hasir'
  | 'kulaklik'
  | 'fes'
  | 'defne'
  | 'gozluk'
  | 'gunes'
  | 'kayak'
  | 'heybe'
  | 'saz'
  | 'pelerin'
  | 'takke'
  | 'cil'
  | 'nazar'
  | 'simit'
  | 'ucurtma'
  | 'ressam'
  | 'kep'
  | 'burun'
  | 'yarabandi'
  | 'gitar'
  | 'kaykay'
  | 'yuzucu'
  | 'kova'
  | 'sarik'
  | 'dalis'
  | 'can'
  // 19 Aralık 2026: yılbaşı koleksiyonu ve defter temalı yeni parçalar (ortak)
  | 'karbere'
  | 'yilkulah'
  | 'boynuz'
  | 'manson'
  | 'kartac'
  | 'yilgoz'
  | 'geyikburun'
  | 'camsirt'
  | 'hediye'
  | 'kizak'
  | 'isik'
  | 'gondolcu'
  | 'bambu'
  | 'sombrero'
  | 'venedik'
  | 'pekin'
  | 'yarimcerceve'
  | 'sorf'
  | 'bavul'
  | 'trompet'
  // Uktun'a özgü
  | 'papatya'
  | 'lale'
  | 'kelebek'
  | 'fiyonk'
  | 'tac'
  | 'kedi'
  | 'kalpli'
  | 'pul'
  | 'ayi'
  | 'sal'
  | 'sepet'
  | 'kedikulak'
  | 'tavsan'
  | 'yildizgoz'
  | 'kanat'
  | 'oya'
  | 'kiraz'
  | 'kalpboya'
  | 'balon'
  | 'pullu'
  | 'cicekboya'
  | 'semsiye'
  | 'camtaci'
  | 'karyanak'
  | 'narcanta'
  // Memo'ya özgü
  | 'bandana'
  | 'kovboy'
  | 'asci'
  | 'pilot'
  | 'tek'
  | 'bant'
  | 'sirtcanta'
  | 'okluk'
  | 'kalkan'
  | 'melon'
  | 'kask'
  | 'vizor'
  | 'jet'
  | 'kasket'
  | 'biyik'
  | 'kaptan'
  | 'kalin'
  | 'kamp'
  | 'kece'
  | 'pece'
  | 'fener'
  | 'piyango'
  | 'termos'

/** kombini ayrı ayrı kurulan yolcular (game/characters.ts) */
export type Hero = CharacterId
export const HEROES: readonly Hero[] = CHARACTER_IDS
/** yolcunun dolap havuzu: yolcuya özgü parçalarda (`for`) Lina Uktun'un, Teo Memo'nun parçalarını görür */
export const poolOf = (hero: Hero): 'uktun' | 'memo' => CHARACTERS[hero].pool

export type Slot = 'head' | 'face' | 'back'

export const SLOTS: { id: Slot; name: string; nameEn: string }[] = [
  { id: 'head', name: 'Baş', nameEn: 'Head' },
  { id: 'face', name: 'Yüz', nameEn: 'Face' },
  { id: 'back', name: 'Sırt', nameEn: 'Back' },
]

export interface Accessory {
  id: AccessoryId
  slot: Slot
  name: string
  nameEn: string
  price: number
  /** yalnız bu havuzun yolcularında görünür (`poolOf`: Uktun ve Lina, Memo ve Teo), yolcu başına alınır; yoksa ortak */
  for?: 'uktun' | 'memo'
  /** parayla alınmaz, bu kadar Usta Mührü kazanılınca kendiliğinden açılır */
  seals?: number
  /** Günün Vitrini havuzuna giriş günü (looks.ts `inVitrin`): sonradan eklenen parça geçmiş günlerin vitrinini kaydırmaz */
  since?: string
  /** koleksiyon işareti: 'yilbasi' parçalar Mağaza'da "Yılbaşı" koleksiyonu olarak gösterilir */
  season?: 'yilbasi'
}

/** 5 Aralık 2026 genişlemesi (Mağaza setleri): yeni parçalar bu günden vitrine girer */
const NEW = '2026-12-05'
/** 19 Aralık 2026 genişlemesi (yılbaşı koleksiyonu ve defter temalı parçalar) */
const NEW2 = '2026-12-19'
const YB = 'yilbasi' as const

/**
 * Yuvaya göre ve her yuvada ucuzdan pahalıya; "Yok" her yuvanın ilk seçeneğidir (dükkânda yuva başına gösterilir).
 * Fiyatlar yolcu başınadır: her yolcunun dolabı (ortak + kendine özgü parçalar) bütün oyunun parçasıyla alınabilir.
 */
export const ACCESSORIES: Accessory[] = [
  // baş
  { id: 'kiraz', slot: 'head', name: 'Kiraz Tokası', nameEn: 'Cherry Hair Clip', price: 5, for: 'uktun' },
  { id: 'papatya', slot: 'head', name: 'Papatya Tacı', nameEn: 'Daisy Crown', price: 5, for: 'uktun' },
  { id: 'lale', slot: 'head', name: 'Lale Tokası', nameEn: 'Tulip Clip', price: 5, for: 'uktun' },
  { id: 'kelebek', slot: 'head', name: 'Kelebek Tokası', nameEn: 'Butterfly Clip', price: 6, for: 'uktun' },
  { id: 'fiyonk', slot: 'head', name: 'Puantiyeli Fiyonk', nameEn: 'Polka-Dot Bow', price: 6, for: 'uktun' },
  { id: 'oya', slot: 'head', name: 'Oyalı Saç Bandı', nameEn: 'Needle-Lace Headband', price: 6, for: 'uktun' },
  { id: 'kedikulak', slot: 'head', name: 'Kedi Kulağı Bandı', nameEn: 'Cat-Ear Headband', price: 7, for: 'uktun' },
  { id: 'tavsan', slot: 'head', name: 'Tavşan Kulağı Bandı', nameEn: 'Bunny-Ear Headband', price: 7, for: 'uktun' },
  { id: 'tac', slot: 'head', name: 'Altın Taç', nameEn: 'Golden Tiara', price: 10, for: 'uktun' },
  { id: 'kaptan', slot: 'head', name: 'Kaptan Şapkası', nameEn: "Captain's Cap", price: 8, for: 'memo' },
  { id: 'bandana', slot: 'head', name: 'Kırmızı Bandana', nameEn: 'Red Bandana', price: 6, for: 'memo' },
  { id: 'kasket', slot: 'head', name: 'Tüvit Kasket', nameEn: 'Tweed Flat Cap', price: 6, for: 'memo' },
  { id: 'kask', slot: 'head', name: 'Mühendis Kaskı', nameEn: 'Hard Hat', price: 7, for: 'memo' },
  { id: 'asci', slot: 'head', name: 'Aşçı Başlığı', nameEn: 'Chef Hat', price: 8, for: 'memo' },
  { id: 'melon', slot: 'head', name: 'Melon Şapka', nameEn: 'Bowler Hat', price: 9, for: 'memo' },
  { id: 'kovboy', slot: 'head', name: 'Kovboy Şapkası', nameEn: 'Cowboy Hat', price: 11, for: 'memo' },
  { id: 'takke', slot: 'head', name: 'Nakışlı Takke', nameEn: 'Embroidered Skullcap', price: 6 },
  { id: 'kep', slot: 'head', name: 'Spor Şapka', nameEn: 'Baseball Cap', price: 6 },
  { id: 'ressam', slot: 'head', name: 'Ressam Beresi', nameEn: "Painter's Beret", price: 6 },
  { id: 'bere', slot: 'head', name: 'Ponponlu Bere', nameEn: 'Bobble Hat', price: 7 },
  { id: 'kulaklik', slot: 'head', name: 'Kulaklık', nameEn: 'Headphones', price: 7 },
  { id: 'hasir', slot: 'head', name: 'Hasır Şapka', nameEn: 'Straw Hat', price: 8 },
  { id: 'fes', slot: 'head', name: 'Fes', nameEn: 'Fez', price: 13 },
  { id: 'defne', slot: 'head', name: 'Altın Defne Tacı', nameEn: 'Golden Laurel', price: 0, seals: 10 },
  { id: 'pullu', slot: 'head', name: 'Pullu Alın Bandı', nameEn: 'Coin Headband', price: 7, for: 'uktun', since: NEW },
  { id: 'kece', slot: 'head', name: 'Keçe Külah', nameEn: 'Felt Cap', price: 7, for: 'memo', since: NEW },
  { id: 'yuzucu', slot: 'head', name: 'Yüzücü Bonesi', nameEn: 'Swim Cap', price: 6, since: NEW },
  { id: 'kova', slot: 'head', name: 'Balıkçı Şapkası', nameEn: 'Bucket Hat', price: 6, since: NEW },
  { id: 'sarik', slot: 'head', name: 'Kervancı Sarığı', nameEn: 'Caravan Turban', price: 8, since: NEW },
  { id: 'karbere', slot: 'head', name: 'Kar Taneli Bere', nameEn: 'Snowflake Beanie', price: 5, season: YB, since: NEW2 },
  { id: 'yilkulah', slot: 'head', name: 'Yılbaşı Külahı', nameEn: 'New Year Hat', price: 4, season: YB, since: NEW2 },
  { id: 'boynuz', slot: 'head', name: 'Geyik Boynuzu Bandı', nameEn: 'Antler Headband', price: 5, season: YB, since: NEW2 },
  { id: 'manson', slot: 'head', name: 'Kar Manşonu Kulaklık', nameEn: 'Snow Earmuffs', price: 5, season: YB, since: NEW2 },
  { id: 'camtaci', slot: 'head', name: 'Çam Dalı Tacı', nameEn: 'Pine Wreath Crown', price: 6, for: 'uktun', season: YB, since: NEW2 },
  { id: 'piyango', slot: 'head', name: 'Şanslı Piyango Şapkası', nameEn: 'Lucky Lottery Hat', price: 5, for: 'memo', season: YB, since: NEW2 },
  { id: 'kartac', slot: 'head', name: 'Altın Kar Tacı', nameEn: 'Golden Snow Crown', price: 0, seals: 12, season: YB, since: NEW2 },
  { id: 'gondolcu', slot: 'head', name: 'Gondolcu Şapkası', nameEn: 'Gondolier Boater', price: 5, since: NEW2 },
  { id: 'bambu', slot: 'head', name: 'Bambu Şapka', nameEn: 'Bamboo Hat', price: 5, since: NEW2 },
  { id: 'sombrero', slot: 'head', name: 'Sombrero', nameEn: 'Sombrero', price: 6, since: NEW2 },
  // yüz
  { id: 'kalpboya', slot: 'face', name: 'Kalp Yanak Boyası', nameEn: 'Heart Face Paint', price: 4, for: 'uktun' },
  { id: 'pul', slot: 'face', name: 'Yıldız Yüz Pulu', nameEn: 'Star Face Sticker', price: 4, for: 'uktun' },
  { id: 'kedi', slot: 'face', name: 'Kedi Gözlüğü', nameEn: 'Cat-Eye Glasses', price: 6, for: 'uktun' },
  { id: 'kalpli', slot: 'face', name: 'Kalpli Gözlük', nameEn: 'Heart Sunglasses', price: 7, for: 'uktun' },
  { id: 'yildizgoz', slot: 'face', name: 'Yıldız Gözlük', nameEn: 'Star Glasses', price: 8, for: 'uktun' },
  { id: 'kalin', slot: 'face', name: 'Kalın Çerçeve Gözlük', nameEn: 'Thick-Rimmed Glasses', price: 6, for: 'memo' },
  { id: 'biyik', slot: 'face', name: 'Burma Bıyık', nameEn: 'Curled Mustache', price: 6, for: 'memo' },
  { id: 'bant', slot: 'face', name: 'Korsan Göz Bandı', nameEn: 'Eye Patch', price: 6, for: 'memo' },
  { id: 'tek', slot: 'face', name: 'Tek Gözlük', nameEn: 'Monocle', price: 7, for: 'memo' },
  { id: 'pilot', slot: 'face', name: 'Pilot Gözlüğü', nameEn: 'Aviator Shades', price: 8, for: 'memo' },
  { id: 'vizor', slot: 'face', name: 'Siber Vizör', nameEn: 'Cyber Visor', price: 9, for: 'memo' },
  { id: 'yarabandi', slot: 'face', name: 'Yara Bandı', nameEn: 'Bandage', price: 2 },
  { id: 'burun', slot: 'face', name: 'Palyaço Burnu', nameEn: 'Clown Nose', price: 3 },
  { id: 'cil', slot: 'face', name: 'Çil Çil', nameEn: 'Freckles', price: 3 },
  { id: 'nazar', slot: 'face', name: 'Nazar Boncuğu Pulu', nameEn: 'Evil-Eye Sticker', price: 5 },
  { id: 'gozluk', slot: 'face', name: 'Yuvarlak Gözlük', nameEn: 'Round Glasses', price: 6 },
  { id: 'gunes', slot: 'face', name: 'Güneş Gözlüğü', nameEn: 'Sunglasses', price: 6 },
  { id: 'kayak', slot: 'face', name: 'Kayak Gözlüğü', nameEn: 'Ski Goggles', price: 7 },
  { id: 'cicekboya', slot: 'face', name: 'Çiçek Yanak Boyası', nameEn: 'Flower Face Paint', price: 3, for: 'uktun', since: NEW },
  { id: 'pece', slot: 'face', name: 'Kervan Peçesi', nameEn: 'Caravan Face Scarf', price: 5, for: 'memo', since: NEW },
  { id: 'dalis', slot: 'face', name: 'Dalış Maskesi', nameEn: 'Snorkel Mask', price: 6, since: NEW },
  { id: 'yilgoz', slot: 'face', name: 'Yeni Yıl Gözlüğü', nameEn: 'New Year Glasses', price: 4, season: YB, since: NEW2 },
  { id: 'geyikburun', slot: 'face', name: 'Parlayan Geyik Burnu', nameEn: 'Glowing Reindeer Nose', price: 3, season: YB, since: NEW2 },
  { id: 'karyanak', slot: 'face', name: 'Kar Tanesi Yanak Boyası', nameEn: 'Snowflake Face Paint', price: 3, for: 'uktun', season: YB, since: NEW2 },
  { id: 'venedik', slot: 'face', name: 'Karnaval Maskesi', nameEn: 'Carnival Mask', price: 5, since: NEW2 },
  { id: 'pekin', slot: 'face', name: 'Pekin Operası Boyası', nameEn: 'Opera Face Paint', price: 3, since: NEW2 },
  { id: 'yarimcerceve', slot: 'face', name: 'Yarım Çerçeve Gözlük', nameEn: 'Half-Moon Glasses', price: 4, since: NEW2 },
  // sırt
  { id: 'balon', slot: 'back', name: 'Kalp Balon', nameEn: 'Heart Balloon', price: 8, for: 'uktun' },
  { id: 'sepet', slot: 'back', name: 'Çiçek Sepeti', nameEn: 'Flower Basket', price: 9, for: 'uktun' },
  { id: 'sal', slot: 'back', name: 'Kilim Şal', nameEn: 'Kilim Shawl', price: 9, for: 'uktun' },
  { id: 'ayi', slot: 'back', name: 'Ayıcık Çanta', nameEn: 'Teddy Backpack', price: 10, for: 'uktun' },
  { id: 'kanat', slot: 'back', name: 'Melek Kanadı', nameEn: 'Angel Wings', price: 12, for: 'uktun' },
  { id: 'kamp', slot: 'back', name: 'Kamp Çantası', nameEn: 'Camping Pack', price: 10, for: 'memo' },
  { id: 'okluk', slot: 'back', name: 'Okluk', nameEn: 'Quiver', price: 8, for: 'memo' },
  { id: 'kalkan', slot: 'back', name: 'Yuvarlak Kalkan', nameEn: 'Round Shield', price: 10, for: 'memo' },
  { id: 'sirtcanta', slot: 'back', name: 'Sırt Çantası', nameEn: 'Backpack', price: 11, for: 'memo' },
  { id: 'jet', slot: 'back', name: 'Jet Sırt Çantası', nameEn: 'Jetpack', price: 12, for: 'memo' },
  { id: 'kaykay', slot: 'back', name: 'Kaykay', nameEn: 'Skateboard', price: 8 },
  { id: 'gitar', slot: 'back', name: 'Gitar', nameEn: 'Guitar', price: 10 },
  { id: 'simit', slot: 'back', name: 'Simit Sırığı', nameEn: 'Simit Pole', price: 9 },
  { id: 'ucurtma', slot: 'back', name: 'Uçurtma', nameEn: 'Kite', price: 9 },
  { id: 'heybe', slot: 'back', name: 'Kilim Heybe', nameEn: 'Kilim Saddlebag', price: 10 },
  { id: 'saz', slot: 'back', name: 'Sırtta Bağlama', nameEn: 'Bağlama on the Back', price: 10 },
  { id: 'pelerin', slot: 'back', name: 'Pelerin', nameEn: 'Cape', price: 12 },
  { id: 'semsiye', slot: 'back', name: 'Güneş Şemsiyesi', nameEn: 'Parasol', price: 8, for: 'uktun', since: NEW },
  { id: 'fener', slot: 'back', name: 'Kervan Feneri', nameEn: 'Caravan Lantern', price: 8, for: 'memo', since: NEW },
  { id: 'can', slot: 'back', name: 'Can Simidi', nameEn: 'Swim Ring', price: 7, since: NEW },
  { id: 'camsirt', slot: 'back', name: 'Yılbaşı Çamı', nameEn: 'Mini Pine Tree', price: 7, season: YB, since: NEW2 },
  { id: 'hediye', slot: 'back', name: 'Hediye Paketi', nameEn: 'Gift Box', price: 5, season: YB, since: NEW2 },
  { id: 'kizak', slot: 'back', name: 'Ahşap Kızak', nameEn: 'Wooden Sled', price: 6, season: YB, since: NEW2 },
  { id: 'isik', slot: 'back', name: 'Işık Zinciri', nameEn: 'String Lights', price: 6, season: YB, since: NEW2 },
  { id: 'narcanta', slot: 'back', name: 'Nar Çantası', nameEn: 'Pomegranate Bag', price: 6, for: 'uktun', season: YB, since: NEW2 },
  { id: 'termos', slot: 'back', name: 'Sıcak Çikolata Termosu', nameEn: 'Hot Chocolate Flask', price: 5, for: 'memo', season: YB, since: NEW2 },
  { id: 'sorf', slot: 'back', name: 'Sörf Tahtası', nameEn: 'Surfboard', price: 7, since: NEW2 },
  { id: 'bavul', slot: 'back', name: 'Seyyah Bavulu', nameEn: 'Vintage Suitcase', price: 7, since: NEW2 },
  { id: 'trompet', slot: 'back', name: 'Caz Trompeti', nameEn: 'Jazz Trumpet', price: 7, since: NEW2 },
]

/** yolcunun dükkânında görünen parçalar: ortaklar ve kendine özgüler */
export const forHero = (hero: Hero) => ACCESSORIES.filter((a) => !a.for || a.for === poolOf(hero))

/** bir yolcunun oyundaki görünümü: atkı (null: kendi atkısı) ve kombin */
export interface HeroLook {
  scarf: { color: string; shade: string } | null
  kit: Kit
}

/** üç yuvanın her birinde takılı parça ('yok': boş) */
export interface Kit {
  head: AccessoryId
  face: AccessoryId
  back: AccessoryId
  /** Mağaza görünümü (saç, ten, kıyafet, göz, ifade, duruş, koşu tarzı): kombinle birlikte her çizime gider; yoksa yolcunun kendi görünümü */
  look?: LookPrefs
}

export const NO_KIT: Kit = { head: 'yok', face: 'yok', back: 'yok' }

/** başı örten başlıklar: altında saç kısa kesim gibi görünür (uzun ve kıvırcık saç kendi hâlinde kalır) */
export const COVERS_HEAD: ReadonlySet<AccessoryId> = new Set(['fes', 'bere', 'hasir', 'bandana', 'kovboy', 'asci', 'melon', 'kask', 'takke', 'kasket', 'ressam', 'kep', 'kaptan', 'yuzucu', 'kova', 'sarik', 'kece', 'karbere', 'yilkulah', 'piyango', 'gondolcu', 'bambu', 'sombrero'])

/** başa takılan her şey (taç, toka, kulaklık dahil): kılığın şapkasının yerine geçer */
export const ON_HEAD: ReadonlySet<AccessoryId> = new Set(ACCESSORIES.filter((a) => a.slot === 'head').map((a) => a.id))

const inSlot = (hero: Hero, slot: Slot, id: unknown): AccessoryId => (forHero(hero).some((a) => a.slot === slot && a.id === id) ? (id as AccessoryId) : 'yok')

/**
 * Yolcunun kayıttaki kombini: yeni kayıtta `kits[hero]`, eskisinde ortak `kit` ya da tek `accessory` (o, kendi yuvasına
 * yerleşir). Bilinmeyen, yanlış yuvadaki ya da başka yolcuya özgü kimlik boş sayılır.
 */
export function kitFor(hero: Hero, kit: Partial<Record<Slot, string>> | undefined, legacy?: string, look?: unknown): Kit {
  const lk = normalizeLook(hero, look)
  const base: Kit = kit
    ? { head: inSlot(hero, 'head', kit.head), face: inSlot(hero, 'face', kit.face), back: inSlot(hero, 'back', kit.back) }
    : (() => {
        const old = forHero(hero).find((a) => a.id === legacy)
        return old ? { ...NO_KIT, [old.slot]: old.id } : NO_KIT
      })()
  return lk ? { ...base, look: lk } : base
}

/** kombinin portre ve önbellek anahtarı */
export const kitKey = (k: Kit) => `${k.head}.${k.face}.${k.back}` + (lookKeyOf(k.look) ? `|${lookKeyOf(k.look)}` : '')

/** Kazanılan parça: hatıra + pul + nazar (1), yenilen boss (2), Usta Mührü (3) */
export const earned = (found: number, bosses: number, seals: number) => found + bosses * 2 + seals * 3

/** `owned` anahtarı: parça yolcuya özgü alınır ("uktun:fiyonk"); öncesinde alınanlar düz kimlikle durur ve iki yolcuya da açıktır */
export const ownedKey = (hero: Hero, id: AccessoryId) => `${hero}:${id}`
export const hasAccessory = (owned: Record<string, boolean> | undefined, hero: Hero, id: AccessoryId) => !!owned?.[ownedKey(hero, id)] || !!owned?.[id]

/**
 * yolcunun cüzdanı: kazanılan parça eksi o yolcunun dolabında alınanların fiyatı (aksesuar ve görünüm seçenekleri;
 * hiç eksiye düşmez); kazanç iki yolcuya da tamdır
 */
export const walletOf = (earnedTotal: number, owned: Record<string, boolean> | undefined, hero: Hero) =>
  Math.max(0, earnedTotal - forHero(hero).reduce((a, x) => a + (hasAccessory(owned, hero, x.id) ? x.price : 0), 0) - lookPrice(hero, owned ?? {}))

/** yolcunun dolabının (ücretli aksesuar + ücretli görünüm seçenekleri) toplam fiyatı: denge testi bunu bütün oyunun parçasıyla karşılaştırır */
export const closetPrice = (hero: Hero) => forHero(hero).filter((a) => a.seals === undefined).reduce((a, x) => a + x.price, 0) + lookPrice(hero)
