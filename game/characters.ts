/**
 * Oynanabilir karakterlerin kimliği. Oyun içi çizim game/heroDraw.ts'te (vektör çizim); çarpışma kutusu 12×14 kalır,
 * ayaklar kutunun tabanına oturur. İngilizce rol ve biyografi game/content.en.ts `CHARACTERS_EN`.
 *
 * Adlar TEK YERDEN değişir: aşağıdaki `name` / `short` alanları (menüler, Mağaza, Co-op, Hikâye, portre etiketi hepsi buradan okur).
 *
 * Avrupa Defteri'nin yolcuları (Lina, Teo; 11 Aralık 2026) ve misafir yolcular (Defne, Ayaz, Lale; 12 Aralık 2026) sonradan açılır
 * (`unlock`, `heroOpen`): kilitliyken seçicide kilit ve açılma koşulu görünür. Her defter kendi misafirini açar: Amerika Defteri Defne'yi,
 * Asya Defteri Ayaz'ı, Türkiye yolu Lale'yi. Dolapları kardeş yolcunun havuzunu paylaşır (`pool`: Lina, Defne ve Lale Uktun'un,
 * Teo ve Ayaz Memo'nun yolcuya özgü parçalarını görür), sahiplik ve cüzdan yine yolcu başınadır (`ownedKey('lina', …)`).
 */
import { AMERICA, ASIA, EUROPE, LEVELS } from './levels'

export type CharacterId = 'uktun' | 'memo' | 'lina' | 'teo' | 'defne' | 'ayaz' | 'lale'

/** bütün yolcular, seçicide görünen sırayla */
export const CHARACTER_IDS: readonly CharacterId[] = ['uktun', 'memo', 'lina', 'teo', 'defne', 'ayaz', 'lale']

/** şehir sayılan bölge: üç yurt dışı defteri ve Türkiye yolu */
export type Region = 'avrupa' | 'amerika' | 'asya' | 'turkiye'

/** açılma koşulu: bir şehri bitirmek ya da bir bölgede n şehir bitirmek */
export type Unlock = { city: string; need: string; needEn: string } | { region: Region; n: number }

export interface CharacterDef {
  id: CharacterId
  name: string
  /** hikâye ve diyaloglarda kısa ad */
  short: string
  role: string
  bio: string
  /** dolap havuzu: yolcuya özgü aksesuar ve görünüm seçenekleri bu yolcununkiler (`for`) */
  pool: 'uktun' | 'memo'
  /** yoksa baştan açık */
  unlock?: Unlock
}

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  uktun: {
    id: 'uktun',
    name: 'Uktun',
    short: 'Uktun',
    role: 'Haritacı',
    bio: 'İstanbullu, 26 yaşında. Kadıköy vapurlarında büyüdü, haritaları ezbere bilir ama hiçbir yolu sahafta bulduğu o defter kadar merak etmedi. Uzun saçlarını rüzgâra bırakır, yolu hep kendisi bulur.',
    pool: 'uktun',
  },
  memo: {
    id: 'memo',
    name: 'Memo',
    short: 'Memo',
    role: 'Telefoncu',
    bio: 'Diyarbakırlı, 28 yaşında. Surların dibinde küçük bir telefon dükkânı var; kırık ekranı bir bakışta tanır. Cebinde Gezgin’in defteri ve her şehri kaydettiği eski bir telefon.',
    pool: 'memo',
  },
  lina: {
    id: 'lina',
    name: 'Lina',
    short: 'Lina',
    role: 'Kemancı',
    bio: 'Viyanalı, 24 yaşında. Akşamları Graben’de keman çalar, şapkasına düşen bozukluklarla tren bileti alır. Gezgin’in defterinin Avrupa sayfalarını bir sahafta buldu; her şehirde bir vals cümlesi bırakıyor.',
    pool: 'uktun',
    unlock: { city: 'atina', need: 'Atina’yı Bitir', needEn: 'Finish Athens' },
  },
  teo: {
    id: 'teo',
    name: 'Teo',
    short: 'Teo',
    role: 'Kurye',
    bio: 'Lizbonlu, 27 yaşında. Gündüz Alfama’nın yokuşlarında paket taşır, akşamları dedesinin eski fotoğraf makinesiyle sokak çeker. Defterin Avrupa sayfalarındaki her yeri kendi gözüyle görmek için yola çıktı.',
    pool: 'memo',
    unlock: { region: 'avrupa', n: 3 },
  },
  // misafir yolcular (12 Aralık 2026): her defter birini açar
  defne: {
    id: 'defne',
    name: 'Defne',
    short: 'Defne',
    role: 'Aşçı Çırağı',
    bio: 'Antakyalı, 22 yaşında. Uzun Çarşı’daki künefecide çıraklık yapar; tavayı bir elinde, defteri öbüründe taşır. Gezgin’in sayfalarındaki her şehrin bir tadı olduğuna inanır ve hepsini tek tek denemek için yola çıktı.',
    pool: 'uktun',
    unlock: { region: 'amerika', n: 3 },
  },
  ayaz: {
    id: 'ayaz',
    name: 'Ayaz',
    short: 'Ayaz',
    role: 'Kemençeci',
    bio: 'Trabzonlu, 23 yaşında. Kemençeyi dedesinden öğrendi, yaylada horonu durdurmadan çalar. Defterin uzak sayfalarındaki şehirlerde de bir horon halkası kurulabilir mi diye merak edip sırtına kemençesini aldı.',
    pool: 'memo',
    unlock: { region: 'asya', n: 3 },
  },
  lale: {
    id: 'lale',
    name: 'Lale',
    short: 'Lale',
    role: 'Sokak Ressamı',
    bio: 'İstanbullu, 25 yaşında. Balat’ın renkli evlerinin önünde tuvalini kurar, yoldan geçenlerin portresini yapar. Gezgin’in defterini o şehirlerin resimleriyle doldurmak istiyor; fırçası nereye değse bir renk bırakır.',
    pool: 'uktun',
    unlock: { region: 'turkiye', n: 15 },
  },
}

/** bölgelerin şehirleri (bitirilen sayısı yolcu açar) */
const REGION_IDS: Record<Region, ReadonlySet<string>> = {
  avrupa: new Set(EUROPE.map((l) => l.id)),
  amerika: new Set(AMERICA.map((l) => l.id)),
  asya: new Set(ASIA.map((l) => l.id)),
  turkiye: new Set(LEVELS.map((l) => l.id)),
}

/** bölgede bitirilmiş şehir sayısı (`save.best` anahtarları) */
export const regionDone = (region: Region, best: Record<string, unknown> | undefined) => {
  if (!best) return 0
  const ids = REGION_IDS[region]
  return Object.keys(best).filter((id) => ids.has(id) && best[id]).length
}

/** Avrupa Defteri'nde bitirilmiş şehir sayısı (`save.best` anahtarları) */
export const europeDone = (best: Record<string, unknown> | undefined) => regionDone('avrupa', best)

/** kilitli yolcunun koşulunda bölge: "Avrupa’da 3 Şehir", "3 European Cities" (tam metin başına "Bitir"/"Finish" alır) */
const REGION_NEED: Record<Region, (n: number, en: boolean) => string> = {
  avrupa: (n, en) => (en ? `${n} European Cities` : `Avrupa’da ${n} Şehir`),
  amerika: (n, en) => (en ? `${n} American Cities` : `Amerika’da ${n} Şehir`),
  asya: (n, en) => (en ? `${n} Asian Cities` : `Asya’da ${n} Şehir`),
  turkiye: (n, en) => (en ? `${n} Cities in Türkiye` : `Türkiye’de ${n} Şehir`),
}

/**
 * Yolcu açık mı: koşulsuzlar hep, Lina Atina bitince, Teo Avrupa'da, Defne Amerika'da, Ayaz Asya'da 3 şehir, Lale Türkiye'de
 * 15 şehir bitince (`save.best`'e göre; kayıtta ayrı alan yok)
 */
export function heroOpen(id: CharacterId, best: Record<string, unknown> | undefined): boolean {
  const u = CHARACTERS[id].unlock
  if (!u) return true
  if ('city' in u) return !!best?.[u.city]
  return regionDone(u.region, best) >= u.n
}

/**
 * kilitli yolcunun koşulu (TR + EN): `text` tam ("Avrupa’da 3 Şehir Bitir"; etiket ve ipucu), `short` dar kart için ("Avrupa’da
 * 3 Şehir"; tek şehirde tam metin), ilerleme ("1/3"; tek şehirde boş)
 */
export function unlockNeed(id: CharacterId, best: Record<string, unknown> | undefined, en: boolean): { text: string; short: string; progress: string } | null {
  const u = CHARACTERS[id].unlock
  if (!u || heroOpen(id, best)) return null
  if ('city' in u) {
    const text = en ? u.needEn : u.need
    return { text, short: text, progress: '' }
  }
  const short = REGION_NEED[u.region](u.n, en)
  return { text: en ? `Finish ${short}` : `${short} Bitir`, short, progress: `${regionDone(u.region, best)}/${u.n}` }
}

/** kayıttaki seçim oynanabilir değilse (kilitli ya da bilinmeyen) Uktun: kilitli yolcuyla oyuna girilmez */
export function playableHero(id: unknown, best: Record<string, unknown> | undefined): CharacterId {
  return typeof id === 'string' && id in CHARACTERS && heroOpen(id as CharacterId, best) ? (id as CharacterId) : 'uktun'
}

/** bilinen yolcu kimliği mi (sunucu ve kayıt doğrulaması) */
export const isCharacterId = (h: unknown): h is CharacterId => typeof h === 'string' && (CHARACTER_IDS as readonly string[]).includes(h)

/** bitirilmiş şehir kümesinden `heroOpen`un beklediği biçim (Düello ve Co-op kurulumu yalnız kümeyi bilir) */
export const finishedBest = (done: ReadonlySet<string>): Record<string, true> => Object.fromEntries([...done].map((id) => [id, true]))
