/**
 * Oynanabilir karakterlerin kimliği. Oyun içi çizim game/heroDraw.ts'te (vektör çizim); çarpışma kutusu 12×14 kalır,
 * ayaklar kutunun tabanına oturur. İngilizce rol ve biyografi game/content.en.ts `CHARACTERS_EN`.
 *
 * Adlar TEK YERDEN değişir: aşağıdaki `name` / `short` alanları (menüler, Mağaza, Co-op, Hikâye, portre etiketi hepsi buradan okur).
 *
 * Avrupa Defteri'nin yolcuları (Lina, Teo; 11 Aralık 2026) sonradan açılır (`unlock`, `heroOpen`): kilitliyken seçicide silüet
 * olarak görünür. Dolapları kardeş yolcunun havuzunu paylaşır (`pool`: Lina Uktun'un, Teo Memo'nun yolcuya özgü parçalarını
 * görür), sahiplik ve cüzdan yine yolcu başınadır (`ownedKey('lina', …)`).
 */
import { EUROPE } from './levels'

export type CharacterId = 'uktun' | 'memo' | 'lina' | 'teo'

/** bütün yolcular, seçicide görünen sırayla */
export const CHARACTER_IDS: readonly CharacterId[] = ['uktun', 'memo', 'lina', 'teo']

/** açılma koşulu: bir şehri bitirmek ya da Avrupa Defteri'nde n şehir bitirmek */
export type Unlock = { city: string; need: string; needEn: string } | { europe: number }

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
    unlock: { europe: 3 },
  },
}

/** Avrupa Defteri'nin şehirleri (bitirilen sayısı Teo'yu açar) */
const EUROPE_IDS: ReadonlySet<string> = new Set(EUROPE.map((l) => l.id))

/** Avrupa Defteri'nde bitirilmiş şehir sayısı (`save.best` anahtarları) */
export const europeDone = (best: Record<string, unknown> | undefined) => (best ? Object.keys(best).filter((id) => EUROPE_IDS.has(id) && best[id]).length : 0)

/** Yolcu açık mı: koşulsuzlar hep, Lina Atina bitince, Teo Avrupa'da 3 şehir bitince (`save.best`'e göre; kayıtta ayrı alan yok) */
export function heroOpen(id: CharacterId, best: Record<string, unknown> | undefined): boolean {
  const u = CHARACTERS[id].unlock
  if (!u) return true
  if ('city' in u) return !!best?.[u.city]
  return europeDone(best) >= u.europe
}

/** kilitli yolcunun kartındaki koşul (TR + EN) ve ilerleme ("1/3"; tek şehirde boş) */
export function unlockNeed(id: CharacterId, best: Record<string, unknown> | undefined, en: boolean): { text: string; progress: string } | null {
  const u = CHARACTERS[id].unlock
  if (!u || heroOpen(id, best)) return null
  if ('city' in u) return { text: en ? u.needEn : u.need, progress: '' }
  return { text: en ? `Finish ${u.europe} European Cities` : `Avrupa’da ${u.europe} Şehir Bitir`, progress: `${europeDone(best)}/${u.europe}` }
}

/** kayıttaki seçim oynanabilir değilse (kilitli ya da bilinmeyen) Uktun: kilitli yolcuyla oyuna girilmez */
export function playableHero(id: unknown, best: Record<string, unknown> | undefined): CharacterId {
  return typeof id === 'string' && id in CHARACTERS && heroOpen(id as CharacterId, best) ? (id as CharacterId) : 'uktun'
}

/** bilinen yolcu kimliği mi (sunucu ve kayıt doğrulaması) */
export const isCharacterId = (h: unknown): h is CharacterId => typeof h === 'string' && (CHARACTER_IDS as readonly string[]).includes(h)

/** bitirilmiş şehir kümesinden `heroOpen`un beklediği biçim (Düello ve Co-op kurulumu yalnız kümeyi bilir) */
export const finishedBest = (done: ReadonlySet<string>): Record<string, true> => Object.fromEntries([...done].map((id) => [id, true]))
