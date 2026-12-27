import { HEROES, kitFor, type Hero } from '@/game/accessories'
import { isCharacterId, type CharacterId } from '@/game/characters'
import type { BookId, LevelDef, Vakit } from '@/game/types'
import { AXES, axisDef, normalizeLook, type LookPrefs } from '@/game/looks'
import { cleanOutfits, mergeOutfits, type Outfits } from '@/game/sets'
import { isTipId } from '@/game/tips'
import { ALL_LEVELS, LEVELS, WORLD_BOOKS, bookOpen } from '@/game/levels'
import { emptyStats, istanbulDay, liveStreak, shiftDay, mergeDaily, mergeStats, mergeTournament, mergeTrio, cleanTrio, type DailyMark, type TitleFacts, type TournamentMark, type TrioMark, type TravelStats } from './extras'
import { cityVersion, legacyVersion } from './mapVersion'
import { cleanStory, mergeStory, type StoryLog } from './storyRules'
import { cleanCark, mergeCark, type CarkMark } from './cark'
import { cleanQuiz, mergeQuiz, type QuizMark } from './quiz'
import { betterTower, cleanTower, type TowerMark } from './tower'
import { cleanChains, mergeChains, type ChainMarks } from './chain'
import { cleanKupa, mergeKupa, type KupaMarks } from './kupa'
import { cleanKum, mergeKum, type KumMark } from './kumsaati'
import { cleanBossLog, mergeBossLog, type BossLog } from './bossMemory'
import { cleanEvent, cleanProgress, cleanRewards, mergeEvent, mergeProgress, mergeRewards, type EventMark, type Rewards, type TaskProgress } from './gorevler'

/**
 * Şehir sırası değişince (araya yeni şehir girince) artar; eski sıra ORDERS'a yazılır ki açılan şehir kimliğiyle
 * taşınsın. Haritanın kendisi değişince artırılmaz: o iş şehir başına sürümün (lib/mapVersion.ts), yalnız değişen
 * şehrin rekoru yenilenir.
 */
export const MAP_VERSION = 24
/** bu sürümden önceki süreler geçersiz: bölümlere final eklendi */
const TIMES_SINCE = 4

/** Çanakkale, Diyarbakır ve Sinop eklenmeden önceki on altı şehir */
const SIXTEEN = ['istanbul', 'kocaeli', 'izmir', 'ankara', 'konya', 'nevsehir', 'adana', 'gaziantep', 'mardin', 'malatya', 'corum', 'ordu', 'trabzon', 'sivas', 'ardahan', 'bayburt']

/** Edirne, Bursa, Antalya, Şanlıurfa, Van ve Erzurum eklenmeden önceki on dokuz şehir */
/** Kayseri, Hatay ve Eskişehir’den önceki 25 şehir (harita sürümü 6 ve 7) */
const TWENTY_FIVE = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'adana', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'bayburt']
/** Amasya ve Muğla’dan önceki 28 şehir (harita sürümü 8) */
const TWENTY_EIGHT = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'bayburt']
/** İkinci defterden (Rize, Artvin, Kars, Bitlis, Ağrı) önceki 30 şehir (harita sürümü 9) */
const THIRTY = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'amasya', 'mugla', 'bayburt']
/** Giresun, Tokat ve Denizli’den önceki 35 şehir (harita sürümü 10) */
const THIRTY_FIVE = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'amasya', 'mugla', 'bayburt', 'rize', 'artvin', 'kars', 'bitlis', 'agri']
/** Zonguldak’tan önceki 38 şehir (harita sürümü 11) */
const THIRTY_EIGHT = [...THIRTY_FIVE, 'giresun', 'tokat', 'denizli']
/** Mersin’den önceki 39 şehir (harita sürümü 12) */
const THIRTY_NINE = [...THIRTY_EIGHT, 'zonguldak']
/** Karabük ve Aydın’dan önceki 40 şehir (harita sürümü 13) */
const FORTY = [...THIRTY_NINE, 'mersin']
/** Balıkesir ve Elazığ’dan önceki 42 şehir (harita sürümü 14) */
const FORTY_TWO = [...FORTY, 'karabuk', 'aydin']
/** Afyon’dan önceki 44 şehir (harita sürümü 15) */
const FORTY_FOUR = [...FORTY_TWO, 'balikesir', 'elazig']
/** Bingöl’den önceki 45 şehir (harita sürümü 16) */
const FORTY_FIVE = [...FORTY_FOUR, 'afyon']
/** Adıyaman ve Kastamonu’dan önceki 46 şehir (harita sürümü 17) */
const FORTY_SIX = [...FORTY_FIVE, 'bingol']
const NINETEEN = ['istanbul', 'kocaeli', 'canakkale', 'izmir', 'ankara', 'konya', 'nevsehir', 'adana', 'gaziantep', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'ardahan', 'bayburt']

/** Kütahya eklenmeden önceki 48 şehir (harita sürümü 18) */
const FORTY_EIGHT = [...FORTY_SIX, 'adiyaman', 'kastamonu']

/** Isparta eklenmeden önceki 50 şehir (harita sürümü 19) */
const FIFTY = [...FORTY_EIGHT, 'kutahya', 'samsun']

/** Manisa eklenmeden önceki 52 şehir (harita sürümü 20) */
const FIFTY_TWO = [...FIFTY, 'isparta', 'kahramanmaras']

/** Tekirdağ eklenmeden önceki 55 şehir (harita sürümü 21) */
const FIFTY_FIVE = [...FIFTY_TWO, 'manisa', 'bolu', 'erzincan']

/** Burdur eklenmeden önceki 58 şehir (harita sürümü 22) */
const FIFTY_EIGHT = [...FIFTY_FIVE, 'tekirdag', 'gumushane', 'tunceli']

/** Sakarya eklenmeden önceki 61 şehir (harita sürümü 23) */
const SIXTY_ONE = [...FIFTY_EIGHT, 'burdur', 'aksaray', 'hakkari']

/** Eski sürümlerin şehir sırası: açılan şehir dizinini kimliğiyle yeni sıraya taşımak için (scripts/new-city.ts de okur ve yazar) */
export const ORDERS: Record<number, string[]> = {
  1: ['istanbul', 'kocaeli', 'izmir', 'ankara', 'adana', 'mardin', 'malatya', 'corum', 'ordu', 'sivas', 'ardahan', 'bayburt'],
  2: ['istanbul', 'kocaeli', 'izmir', 'ankara', 'konya', 'nevsehir', 'adana', 'gaziantep', 'mardin', 'malatya', 'corum', 'ordu', 'sivas', 'ardahan', 'bayburt'],
  3: SIXTEEN,
  4: SIXTEEN,
  5: NINETEEN,
  6: TWENTY_FIVE,
  7: TWENTY_FIVE,
  8: TWENTY_EIGHT,
  9: THIRTY,
  10: THIRTY_FIVE,
  11: THIRTY_EIGHT,
  12: THIRTY_NINE,
  13: FORTY,
  14: FORTY_TWO,
  15: FORTY_FOUR,
  16: FORTY_FIVE,
  17: FORTY_SIX,
  18: FORTY_EIGHT,
  19: FIFTY,
  20: FIFTY_TWO,
  21: FIFTY_FIVE,
  22: FIFTY_EIGHT,
  23: SIXTY_ONE,
}

export interface Best {
  timeMs: number
  deaths: number
  items: boolean[]
  /** süre çok eski (finalsiz, kısa) haritadan kaldı: gösterilmez, ilk yeni koşu yerine geçer (hatıralar kalır) */
  stale?: boolean
  /** rekorun koşulduğu şehir haritası (lib/mapVersion.ts cityVersion) */
  v?: string
  /** Rahat Mod'da koşuldu: skor tablosuna aktarılmaz */
  relaxed?: boolean
  /** şehrin haritası bu rekordan sonra yenilendi: rekor durur, "Yolda Neler Değişti" notunda ve listede anılır */
  renew?: boolean
  /** oyuncunun notu gördüğü harita sürümü: aynı sürüm için not bir daha çıkmaz (cihazlar ve bulut arasında da) */
  ack?: string
}

export interface Player {
  id: string
  name: string
  token: string
}

export interface Save {
  /** Yalnız bu cihazın çizim tercihi. */
  graphics?: import('@/game/graphics').Graphics
  unlocked: number
  best: Record<string, Best>
  name: string
  sfx: boolean
  music: boolean
  touch: 'auto' | 'on' | 'off'
  /** seçili yolcu; kilitli yolcular (Lina, Teo, Defne, Ayaz, Lale) seçilse bile oyuna Uktun girer (`playableHero`) */
  character: CharacterId | null
  /** açılışı kutlanmış yolcular ("Yeni Yolcu" kutusu bir kez çıkar; buluta gider, birleşimi bileşim) */
  heroSeen?: Partial<Record<CharacterId, true>>
  /** görülmüş ilk karşılaşma kartları (`game/tips.ts`: mekanik ve boss hamlesi; her biri bir kez çıkar, buluta gider, birleşimi bileşim) */
  tips?: string[]
  /** hikâye kendiliğinden açılmasın: okundu, geçildi ya da yeni oyuncu doğrudan oyuna girdi */
  seenStory: boolean
  /**
   * oyun içi adım adım rehber (yalnız ilk oynayış): ilk bölüm bitince ya da adımlar tamamlanınca kapanır. Cihaz tercihi:
   * buluta gitmez, Ayarlar'dan yeniden açılan rehberi eski bulut kaydı kapatmaz
   */
  tutorial: boolean
  controlSize: 'normal' | 'buyuk'
  keyHints: boolean
  /** şehir başına seçilen vakit (gündüz / gün batımı / gece): yalnız görünüş, şehir kartından */
  vakit?: Record<string, Vakit>
  /** Rahat Mod: dünya yavaş akar (relaxedSpeed, varsayılan %80); skorlar tabloya yazılmaz */
  relaxed: boolean
  /** Rahat Mod hızı: 0.6 / 0.7 / 0.8 / 0.9 */
  relaxedSpeed?: number
  /** ses düzeyleri (0-1); açık/kapalı sfx ve music alanlarında kalır */
  sfxVol?: number
  musicVol?: number
  /** ekran sarsıntısı: tanımsızsa işletim sisteminin "hareketi azalt" tercihine uyar */
  shake?: boolean
  /** Kolaylıklar (cihaz ayarı, buluta gitmez; fizik değişmez, yalnız yardım ve çizim): hayalet koşunun görünürlüğü (0.25 / 0.46 / 0.8) */
  ghostAlpha?: number
  /** karakterin üstünde dash hakkını gösteren halka */
  dashMeter?: boolean
  /** renk körü paleti (cihaz ayarı, buluta gitmez; yalnız çizim): tanımsız = yok */
  colorBlind?: 'yok' | 'kirmizi-yesil' | 'mavi-sari'
  /** kamera yakınlığı çarpanı (0.85 / 1 / 1.15) */
  camZoom?: number
  /** ekran sarsıntısı şiddeti (0.5 / 1); sarsıntı kapalıysa etkisizdir */
  shakePower?: number
  /** titreşim yoğunluğu (0 = kapalı, 0.5, 1) */
  hapticPower?: number
  /** zıplama tuşu basılı tutulunca yere her inişte yeniden zıplanır */
  holdJump?: boolean
  /** menülerde ve arayüzde daha büyük yazı */
  bigText?: boolean
  /** moladan dönerken 3-2-1 geri sayım; tanımsız: açık */
  countdown?: boolean
  /** bayraklarda rekor koşuya göre ara süre (+/-) */
  splits?: boolean
  /** rekor koşunun bayrak süreleri (ms): şehir → harita sürümü + süreler */
  splitTimes?: Record<string, { v: string; t: number[] }>
  /** yeniden atanmış klavye tuşları (game/input.ts KeyBindings) */
  keys?: Partial<Record<'left' | 'right' | 'down' | 'jump' | 'dash', string[]>>
  /** iki kişilik tuşlar (Co-op, Yan Yana Yarış): oyuncu başına atama; yoksa DEFAULT_DUO */
  duoKeys?: Partial<Record<'left' | 'right' | 'down' | 'jump' | 'dash', string[]>>[]
  /** en iyi koşunun hayaleti görünsün mü */
  ghost: boolean
  /** hayalet varsayılanı sürümü: 1'den küçükse (24 Kasım 2026 öncesi kayıt) hayalet bir kez kapatılır, oyuncu Ayarlar'dan açar */
  ghostV?: number
  player: Player | null
  skippedName: boolean
  stamps: Record<string, boolean>
  /** bulunan nazar boncukları (şehir kimliği → bulundu) */
  charms: Record<string, boolean>
  /** yenilen boss’lar (şehir kimliği → yenildi) */
  bosses: Record<string, boolean>
  /** boss hafızası: şehir kimliği → dövüş, düşüş, yenme, son ve en iyi süre (lib/bossMemory.ts; laflar buna göre) */
  bossLog?: BossLog
  /** atkı rengi (lib/extras.ts SCARVES): karakter başına `scarfs` öncesi ortak renk; `scarfIdOf` ikisini de okur */
  scarf: string
  /** karakter başına atkı rengi (Uktun ve Memo ayrı); yoksa ortak `scarf` */
  scarfs?: Partial<Record<Hero, string>>
  /** Günün Şehri: son tamamlanan gün ve toplam */
  daily: { last: string; count: number }
  /** Haftanın Görevi: son tamamlanan hafta ve toplam */
  weekly: { last: string; count: number }
  /** Günlük Meydan Okuma: son oynanan gün, o günün en iyi skoru, üst üste oynanan gün sayısı */
  meydan?: DailyMark | null
  /** Günün Üçlüsü: bugünün mücadele ve boss süreleri, tamamlanan Üçlü sayısı (lib/extras.ts TrioMark) */
  trio?: TrioMark | null
  /** Günlük Meydan Okuma'ya başlanan son gün: günde tek hak (başlayınca yazılır, yarıda bırakmak da hakkı bitirir) */
  dailyTry?: string
  /** yolculuğun sayaçları: zıplama, dash, düşüş, oyunda geçen süre */
  stats?: TravelStats
  /** Boss Rush’ın en iyi süresi (ms) ve o koşudaki boss sayısı */
  rush: { timeMs: number; bosses: number } | null
  /** bir anda kazanılan başarımlar (lib/achievements.ts Feat) */
  feats?: Record<string, boolean>
  /** bildirimi gösterilmiş başarımlar */
  ach?: Record<string, boolean>
  /** profilde vitrine sabitlenen başarımlar (en çok üç, kimlik) */
  pins?: string[]
  /** Kurallı Koşu rekorları: ruleKey(şehir, harita sürümü, kural) → en iyi skor (ms) */
  rules?: Record<string, number>
  /** arkadaşlar: yolcu adları (skor tablosunda ☆ ile eklenir) */
  friends?: string[]
  /** bu haftanın turnuva rekorları */
  turnuva?: TournamentMark | null
  /** Ayna Yolu (Yeni Oyun+) rekorları (ms), şehir kimliğiyle */
  ayna?: Record<string, number>
  /** Gezgin Turu: tohum + kesit sayısı → bütün kesitlerin en iyi sürelerinin toplamı (ms) */
  gezgin?: Record<string, number>
  /** Hikâye Gezisi: şehir insanının adı → bit alanı (lib/storyRules.ts: sorulan sorular, defter sayfası, tanışıldı) */
  story?: StoryLog
  /** Çarkıfelek: bugünkü ödüllü çevirmeler, seri, açık koşu, gün gün kazanılan parça (lib/cark.ts) */
  cark?: CarkMark | null
  /** Defter Bilmecesi: en iyi skor, oynama, ilk tam puan (lib/quiz.ts) */
  quiz?: QuizMark | null
  /** Boss Kulesi: en iyi tırmanış (çok kat, eşitse kısa süre; lib/tower.ts) */
  kule?: TowerMark | null
  /** Parkur Zinciri: kademe başına en iyi biten zincir (uzun zincir, eşitse kısa süre, sonra çok can; lib/chain.ts) */
  chains?: ChainMarks
  /** Bölge Kupası: bölge başına en iyi kupa (çok ayak, sonra madalya, sonra kısa süre; lib/kupa.ts) */
  kupa?: KupaMarks
  /** Günlük ve Haftalık Görevler: bugünün ve bu haftanın sayaçları (lib/gorevler.ts TaskProgress) */
  gorev?: TaskProgress | null
  /** görev, sandık, etkinlik ve vitrin ödülleri: dönem anahtarı → bit maskesi (lib/gorevler.ts); para ve sezon puanı bundan hesaplanır */
  odul?: Rewards
  /** Haftanın Etkinliği: bu haftanın şehir başına en iyi skoru */
  etkinlik?: EventMark | null
  /** Kum Saati: bu haftanın en iyi koşusu (çok kesit, eşitse kısa süre; lib/kumsaati.ts) */
  kumsaati?: KumMark | null
  /** eski haritadaki ilerlemesi bir kez silinen şehirler (WIPED_CITIES) */
  wiped?: string[]
  /** mağazada alınan aksesuarlar: "uktun:fiyonk" (yolcuya özgü); düz kimlik ("fes") karakter ayrımından önce alınmış, iki yolcuya da açık */
  owned?: Record<string, boolean>
  /** eski kayıtta takılı tek aksesuar (yeni kayıtta `kit`; kitFor ikisini de okur) */
  accessory?: string
  /** karakter ayrımından önceki ortak kombin (yeni kayıtta `kits`; kitOf okur) */
  kit?: { head?: string; face?: string; back?: string }
  /** karakter başına takılı kombin: yuva başına bir aksesuar (baş, yüz, sırt) */
  kits?: Partial<Record<Hero, { head?: string; face?: string; back?: string }>>
  /** karakter başına Mağaza görünümü: saç stili ve rengi, ten, kıyafet rengi ve deseni, göz, ifade, duruş, koşu tarzı (game/looks.ts); boş = karakterin kendi görünümü */
  looks?: Partial<Record<Hero, LookPrefs>>
  /** karakter başına üç kayıtlı kombin (Mağaza → Dolabım; game/sets.ts): aksesuarlar + görünüm, tek dokunuşla giyilir */
  outfits?: Outfits
  /** final sahnesi görüldü mü */
  sawEnding?: boolean
  /** yurt dışı defterlerinin sonu görüldü mü (defter başına; `components/BookEnding.tsx`, `lib/bookEnding.ts`) */
  bookEndings?: Partial<Record<BookId, true>>
  /** mücadele haritalarının en iyi süreleri (ms), mücadele kimliğiyle */
  challenges?: Record<string, number>
  /** şehir ustalarının mühürleri (lib/ustalar.ts): şehir kimliği → görev yapıldı */
  ustalar?: Record<string, boolean>
  /** Speedrun %100: üç hatıra, pul ve nazar aynı koşuda alınarak bitirilen şehrin en iyi süresi (ms) */
  full?: Record<string, number>
  /** Speedrun tam turları: ilk defterin bütün şehirleri arka arkaya (düz ve aynalı) */
  tur?: { timeMs: number; deaths: number } | null
  aynaTur?: { timeMs: number; deaths: number } | null
  /** Co-op rekorları (ms): coopKey (kip, şehir ya da boss'lar, zorluk) → ikilinin en iyi süresi. Şehir rekoruna karışmaz. */
  coop?: Record<string, number>
  /** Boss Rush'ın zor çeşitleri (Kâbus, Çifte): en iyi süre ve boss sayısı */
  rushPlus?: Record<string, { timeMs: number; bosses: number }>
  /** kaldırılan Maraton modunun (rastgele üç şehir, 5 Aralık 2026'ya dek) rekoru: kayıt kaybolmasın, "Maratoncu" başarımı saysın diye durur */
  maraton?: { timeMs: number } | null
  /** eski haritalardan kalan süreler işaretlendi mi (bir kez) */
  timesReset?: boolean
  /** kaydın ait olduğu harita sürümü (şehir sırası) */
  mapVersion: number
  /** oyuncunun bildiği şehirler: sonradan eklenenler "yeni şehir" notunda görünür */
  seen?: string[]
  /** arayüz dili */
  lang: 'tr' | 'en'
  /** eski sıradan yeni sıraya taşındı mı (aynı sürümde iki kez taşınmasın) */
  migrated?: boolean
  /** hesap sürümü: 2 = kullanıcı adı + şifre; eski şifresiz kimlikler geçersiz */
  accountVersion?: number
  /**
   * Bu tarayıcıdaki ilerlemenin sahibi: hesabın kimliği, ya da null (misafir ilerlemesi). Asıl kayıt veritabanıdır;
   * başka bir hesaba ait ilerleme yeni girişe karışmaz, misafir ilerlemesi ilk girişte hesaba aktarılır.
   */
  owner?: string | null
}

/** iki Boss Rush koşusundan iyisi: çok boss önce, eşitse kısa süre */
export function betterRush<R extends { timeMs: number; bosses: number }>(a: R | null | undefined, b: R | null | undefined): R | undefined {
  if (!a || !b) return a ?? b ?? undefined
  return a.bosses > b.bosses || (a.bosses === b.bosses && a.timeMs <= b.timeMs) ? a : b
}

const KEY = 'seksek:v1'
/** 8 Kasım'a dek anahtar `memleket:v1`di; ilk açılışta yeni anahtara taşınır, ilerleme kaybolmaz. */
const LEGACY_KEY = 'memleket:v1'
/** okunamayan kaydın ham metni (destek ve kurtarma için) */
const BROKEN_KEY = `${KEY}:bozuk`

export const defaultSave = (): Save => ({ unlocked: 0, best: {}, name: '', sfx: true, music: true, touch: 'auto', character: null, seenStory: false, tutorial: true, controlSize: 'normal', keyHints: true, relaxed: false, ghost: false, ghostV: 1, player: null, skippedName: false, stamps: {}, charms: {}, bosses: {}, scarf: 'al', daily: { last: '', count: 0 }, weekly: { last: '', count: 0 }, rush: null, mapVersion: MAP_VERSION, lang: 'tr', accountVersion: 2, seen: ALL_LEVELS.map((l) => l.id) })

/** İlk açılışın dili: cihazın dillerinde Türkçe yoksa İngilizce */
export const deviceLang = (langs: readonly string[] = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [])): Save['lang'] => (langs.length && !langs.some((l) => /^tr\b/i.test(l)) ? 'en' : 'tr')

export function loadSave(): Save {
  try {
    let raw = localStorage.getItem(KEY)
    if (!raw) {
      raw = localStorage.getItem(LEGACY_KEY)
      if (raw) {
        localStorage.setItem(KEY, raw)
        localStorage.removeItem(LEGACY_KEY)
      }
    }
    if (!raw) return { ...defaultSave(), lang: deviceLang() }
    try {
      return normalizeSave(JSON.parse(raw) as Partial<Save>)
    } catch {
      // okunamayan kayıt atılmaz: yeni oyun üstüne yazmadan önce yanına kaldırılır
      localStorage.setItem(BROKEN_KEY, raw)
      return defaultSave()
    }
  } catch {
    return defaultSave()
  }
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/** İsteğe bağlı alanlar arasında nesne ve dizi bekleyenler (`defaultSave` örneği olmayanlar) */
const OBJECT_KEYS = ['heroSeen', 'vakit', 'splitTimes', 'keys', 'bossLog', 'scarfs', 'meydan', 'trio', 'stats', 'feats', 'ach', 'rules', 'turnuva', 'ayna', 'gezgin', 'story', 'cark', 'quiz', 'kule', 'chains', 'kupa', 'gorev', 'odul', 'etkinlik', 'kumsaati', 'owned', 'kit', 'kits', 'looks', 'outfits', 'bookEndings', 'challenges', 'ustalar', 'full', 'tur', 'aynaTur', 'coop', 'rushPlus', 'maraton'] as const satisfies readonly (keyof Save)[]
const ARRAY_KEYS = ['tips', 'duoKeys', 'pins', 'friends', 'wiped', 'seen'] as const satisfies readonly (keyof Save)[]

/** Bozuk tipli tek bir alan bütün oyunu düşürmesin: o alan varsayılana döner, kalan ilerleme durur. Süresi olmayan rekor sayılmaz */
function soundTypes(raw: Partial<Save>): Partial<Save> {
  if (!isObj(raw)) return {}
  const s: Record<string, unknown> = { ...raw }
  for (const [k, d] of Object.entries(defaultSave())) {
    if (k in s && d !== null && (typeof s[k] !== typeof d || s[k] === null || Array.isArray(s[k]) !== Array.isArray(d))) delete s[k]
  }
  for (const k of OBJECT_KEYS) if (k in s && s[k] !== null && !isObj(s[k])) delete s[k]
  for (const k of ARRAY_KEYS) if (k in s && !Array.isArray(s[k])) delete s[k]
  if (s.best) {
    s.best = Object.fromEntries(Object.entries(s.best).flatMap(([id, b]) => {
      if (!isObj(b) || typeof b.timeMs !== 'number' || !Number.isFinite(b.timeMs)) return []
      const items = Array.isArray(b.items) ? b.items : []
      return [[id, { ...b, deaths: typeof b.deaths === 'number' ? b.deaths : 0, items: [0, 1, 2].map((i) => !!items[i]) }]]
    }))
  }
  return s as Partial<Save>
}

/** Ham kaydı (yerel depodan ya da buluttan) bugünkü biçime getirir: eski sürümlerin alanları ve şehir sırası taşınır. */
export function normalizeSave(raw: Partial<Save>): Save {
  const parsed = soundTypes(raw)
  const s = { ...defaultSave(), ...parsed }
  if (s.graphics !== 'rich' && s.graphics !== 'smooth' && s.graphics !== 'auto') delete s.graphics
  if (parsed.mapVersion === undefined) s.mapVersion = 1
  // rehber alanından önceki kayıt: yalnız henüz hiç oynamamış oyuncu rehberi görür
  if (parsed.tutorial === undefined) s.tutorial = !parsed.seenStory && !parsed.unlocked && !Object.keys(parsed.best ?? {}).length
  // haritalar uzadı: eski süreler yeni yolla yarışamaz (hatıralar kalır), eski hayalet koşular silinir
  if (s.mapVersion < TIMES_SINCE && !parsed.timesReset) {
    for (const b of Object.values(s.best)) b.stale = true
    clearGhosts()
    s.timesReset = true
  }
  // eski sıradaki açılan şehri kimliğiyle yeni sıraya taşı (bir kez)
  const order = ORDERS[s.mapVersion]
  if (order && !parsed.migrated) {
    const id = order[Math.min(s.unlocked, order.length - 1)]
    const idx = LEVELS.findIndex((l) => l.id === id)
    s.unlocked = idx >= 0 ? idx : 0
  }
  // bitirilmiş en ileri şehrin ardındaki açıktır: yol uzayınca (ikinci defter) son şehri bitirmiş oyuncu yeni şehre geçebilir
  const done = LEVELS.reduce((m, l, i) => (s.best[l.id] ? i : m), -1)
  s.unlocked = Math.max(s.unlocked, Math.min(done + 1, LEVELS.length - 1))
  // bilinen şehirler: alan yoksa kaydın sürümündeki sıra (sonradan eklenenler "yeni" görünür)
  if (!parsed.seen) s.seen = order && (s.unlocked > 0 || Object.keys(s.best).length) ? [...order] : ALL_LEVELS.map((l) => l.id)
  // şehir başına sürüm: sürümsüz eski rekor, kaydın sürümündeki haritaya bağlanır. Haritası değişen şehirde rekor,
  // hatıralar ve sıralama olduğu gibi kalır; oyuncuya yalnız hangi şehirlerin yenilendiği söylenir.
  const best: Record<string, Best> = {}
  for (const [id, b0] of Object.entries(s.best)) {
    const b = { ...b0 }
    // 14 Kasım'da kısa süre yayında kalan sürüm, haritası yenilenen şehrin rekorunu eskitiyordu: geri alınır
    if (b.stale && b.renew) b.stale = false
    if (b.v === undefined && !b.stale) {
      const v = legacyVersion(id, s.mapVersion)
      if (v) b.v = v
    }
    // haritası yenilenen şehir: rekor ve hatıralar olduğu gibi kalır, yalnız "yenilendi" diye işaretlenir
    if (!b.stale && b.v !== cityVersion(id)) b.renew = true
    else if (b.renew && b.v === cityVersion(id)) delete b.renew
    best[id] = b
  }
  s.best = best
  if (s.mapVersion !== MAP_VERSION) {
    s.mapVersion = MAP_VERSION
    s.migrated = false
  }
  // şifresiz eski yolcu kimlikleri silindi: oyuncu bir kez üye olur ya da giriş yapar
  if ((parsed.accountVersion ?? 1) < 2) {
    s.player = null
    s.skippedName = false
    s.accountVersion = 2
  }
  // hayalet koşu başta kapalı (24 Kasım 2026): eski kayıtta bir kez kapatılır, sonra oyuncunun seçimi kalır
  if ((parsed.ghostV ?? 0) < 1) {
    s.ghost = false
    s.ghostV = 1
  }
  // eski sürümdeki "ayla" seçimi Uktun'a taşınır
  if ((s.character as string) === 'ayla') s.character = 'uktun'
  if ((s.character as string) === 'kerem') s.character = 'memo'
  // karakter başına kılık: ortak kombin ve atkı, ilk geçişte iki karaktere de kopyalanır (hiçbir şey kaybolmaz; geçersiz parça boş kalır)
  if (!s.kits && (s.kit || s.accessory)) s.kits = Object.fromEntries(HEROES.map((h) => [h, kitFor(h, s.kit, s.accessory)])) as Save['kits']
  if (!s.scarfs && s.scarf && s.scarf !== 'al') s.scarfs = { uktun: s.scarf, memo: s.scarf }
  return wipeOldCities(s)
}

/**
 * Haritası baştan kurulan şehirler: eski haritada yapılan ilerleme (rekor, hatıra, pul, nazar, boss, kurallı ve %100
 * koşular) bir kez silinir, şehir hiç oynanmamış gibi açılır (16 Aralık 2026, kullanıcı: "Chicago ve Hong Kong'u
 * oynayanların bölümleri silinsin, herkes oynamamış gibi olsun"). "Harita sürümü" kuralının tek istisnası; yeni haritada
 * koşulan rekor kalır. Sunucudaki satırları göç 0013 siler.
 */
export const WIPED_CITIES = ['chicago', 'hongkong']

export function wipeOldCities(s: Save): Save {
  const todo = WIPED_CITIES.filter((id) => !s.wiped?.includes(id))
  if (!todo.length) return s
  const gone = todo.filter((id) => s.best[id]?.v !== cityVersion(id) || !s.best[id])
  const keep = <T,>(r: Record<string, T> | undefined, own: (k: string) => boolean) => (r ? Object.fromEntries(Object.entries(r).filter(([k]) => !own(k))) : r)
  const city = (k: string) => gone.includes(k)
  const prefix = (k: string) => gone.some((id) => k.startsWith(`${id}:`))
  return {
    ...s,
    best: keep(s.best, city) ?? {},
    stamps: keep(s.stamps, city) ?? {},
    charms: keep(s.charms, city) ?? {},
    bosses: keep(s.bosses, city) ?? {},
    bossLog: keep(s.bossLog, city),
    full: keep(s.full, city),
    rules: keep(s.rules, prefix),
    wiped: [...(s.wiped ?? []), ...todo],
  }
}

/** karakterin takılı kombini */
export const kitOf = (s: Pick<Save, 'kits' | 'kit' | 'accessory'> & { looks?: Save['looks'] }, hero: Hero) => kitFor(hero, s.kits?.[hero] ?? s.kit, s.accessory, s.looks?.[hero])

/** karakterin atkı rengi kimliği ('al': kendi atkısı) */
export const scarfIdOf = (s: Pick<Save, 'scarf' | 'scarfs'>, hero: Hero) => s.scarfs?.[hero] ?? s.scarf

/** karakter başına görünüm birleşmesi: bu cihazın seçimi eksen eksen önce gelir, yoksa bulutunki (biri öbürünü ezmez) */
const mergeLooks = (local: Save['looks'], cloud: Save['looks']): Save['looks'] => {
  if (!local && !cloud) return undefined
  const out: NonNullable<Save['looks']> = {}
  for (const h of HEROES) {
    const m = normalizeLook(h, { ...cloud?.[h], ...local?.[h] })
    if (m) out[h] = m
  }
  return Object.keys(out).length ? out : undefined
}

/**
 * Mağaza'da giyilen görünümün kaydı: seçilmeyen eksen yolcunun kendi değeriyle açıkça yazılır. Boş bırakılan eksen bulut
 * birleşmesinde "bu cihaz seçmemiş" sayılır ve çıkarılan eski görünüm geri gelirdi.
 */
export const wornLook = (hero: Hero, look: LookPrefs | undefined): LookPrefs | undefined =>
  normalizeLook(hero, { ...Object.fromEntries(AXES.map((a) => [a, axisDef(a).base])), ...look })

/** Buluta giden kısım: ilerleme ve kimlik seçimleri. Cihaza ait ayarlar (ses, tuşlar, dil, oturum) yerelde kalır. */
const CLOUD_KEYS = ['unlocked', 'best', 'stamps', 'charms', 'bosses', 'bossLog', 'scarf', 'daily', 'weekly', 'dailyTry', 'rush', 'character', 'seenStory', 'mapVersion', 'migrated', 'timesReset', 'accountVersion', 'seen', 'meydan', 'stats', 'maraton', 'rules', 'challenges', 'feats', 'ach', 'pins', 'friends', 'turnuva', 'ayna', 'gezgin', 'owned', 'accessory', 'kit', 'kits', 'looks', 'outfits', 'scarfs', 'heroSeen', 'tips', 'sawEnding', 'bookEndings', 'full', 'tur', 'aynaTur', 'ustalar', 'coop', 'rushPlus', 'trio', 'story', 'cark', 'quiz', 'kule', 'chains', 'kupa', 'gorev', 'odul', 'etkinlik', 'kumsaati', 'wiped'] as const
export const cloudPart = (s: Save) => Object.fromEntries(CLOUD_KEYS.map((k) => [k, s[k]])) as Partial<Save>

/** Koşu şehrin rekorunu geçer mi: Rahat Mod (yavaş dünya) koşusu normal rekorun yerine geçmez, normal koşu rahat rekoru hep geçer */
export const beatsBest = (run: { timeMs: number; relaxed?: boolean }, old: Best | undefined) =>
  !old || !!old.stale || (!!run.relaxed !== !!old.relaxed ? !run.relaxed : run.timeMs < old.timeMs)

/**
 * Yerel kayıt ile bulut kaydını birleştirir; hiçbir ilerleme kaybolmaz: açılan şehir en ilerisi, şehir başına en iyi
 * süre ve bütün hatıralar, pul / nazar / boss birleşimi, görev sayaçlarının büyüğü, Boss Rush'ın iyisi.
 */
export function mergeSaves(local: Save, cloud: Save): Save {
  // eski haritanın ilerlemesi bulut ya da başka cihaz yoluyla geri gelmez
  local = wipeOldCities(local)
  cloud = wipeOldCities(cloud)
  const best: Record<string, Best> = { ...cloud.best }
  for (const [id, b] of Object.entries(local.best)) {
    const c = best[id]
    if (!c) {
      best[id] = b
      continue
    }
    const fresh = (x: Best) => !x.stale
    const win = fresh(b) !== fresh(c) ? (fresh(b) ? b : c) : beatsBest(c, { ...b, stale: undefined }) ? c : b
    const merged: Best = { ...win, items: win.items.map((v, i) => v || !!b.items[i] || !!c.items[i]) }
    // "yenilendi" izi ve oyuncunun onayı iki taraftan da taşınır: bir cihazda görülen not ötekinde çıkmaz
    {
      const now = cityVersion(id)
      if (merged.v !== now && (b.renew || c.renew)) merged.renew = true
      const ack = b.ack === now || c.ack === now ? now : (b.ack ?? c.ack)
      if (ack) merged.ack = ack
    }
    best[id] = merged
  }
  const more = (a: { last: string; count: number }, b: { last: string; count: number }) => (b.count > a.count ? b : a)
  const rush = betterRush(local.rush, cloud.rush) ?? null
  const played = (s: Save) => s.unlocked > 0 || Object.keys(s.best).length > 0
  return {
    ...local,
    unlocked: Math.max(local.unlocked, cloud.unlocked),
    best,
    stamps: { ...cloud.stamps, ...local.stamps },
    charms: { ...cloud.charms, ...local.charms },
    bosses: { ...cloud.bosses, ...local.bosses },
    bossLog: mergeBossLog(local.bossLog, cloud.bossLog),
    daily: more(local.daily, cloud.daily),
    weekly: more(local.weekly, cloud.weekly),
    rush,
    meydan: mergeDaily(local.meydan, cloud.meydan),
    trio: mergeTrio(local.trio, cloud.trio),
    story: mergeStory(local.story, cloud.story),
    cark: mergeCark(local.cark, cloud.cark),
    quiz: mergeQuiz(local.quiz, cloud.quiz),
    kule: betterTower(local.kule, cloud.kule),
    chains: mergeChains(local.chains, cloud.chains),
    kupa: mergeKupa(local.kupa, cloud.kupa),
    gorev: mergeProgress(local.gorev, cloud.gorev),
    odul: mergeRewards(local.odul, cloud.odul),
    etkinlik: mergeEvent(local.etkinlik, cloud.etkinlik),
    kumsaati: mergeKum(local.kumsaati, cloud.kumsaati),
    // günlük hak cihazlar arasında da tek: en son başlanan gün kalır
    dailyTry: (local.dailyTry ?? '') > (cloud.dailyTry ?? '') ? local.dailyTry : cloud.dailyTry,
    wiped: [...new Set([...(local.wiped ?? []), ...(cloud.wiped ?? [])])],
    stats: mergeStats(local.stats, cloud.stats),
    feats: { ...cloud.feats, ...local.feats },
    ach: { ...cloud.ach, ...local.ach },
    rules: Object.fromEntries([...Object.entries(cloud.rules ?? {}), ...Object.entries(local.rules ?? {})].map(([k, v]) => [k, Math.min(v, cloud.rules?.[k] ?? v, local.rules?.[k] ?? v)])),
    challenges: Object.fromEntries([...Object.entries(cloud.challenges ?? {}), ...Object.entries(local.challenges ?? {})].map(([k, v]) => [k, Math.min(v, cloud.challenges?.[k] ?? v, local.challenges?.[k] ?? v)])),
    gezgin: Object.fromEntries([...Object.entries(cloud.gezgin ?? {}), ...Object.entries(local.gezgin ?? {})].map(([k, v]) => [k, Math.min(v, cloud.gezgin?.[k] ?? v, local.gezgin?.[k] ?? v)])),
    ayna: Object.fromEntries([...Object.entries(cloud.ayna ?? {}), ...Object.entries(local.ayna ?? {})].map(([k, v]) => [k, Math.min(v, cloud.ayna?.[k] ?? v, local.ayna?.[k] ?? v)])),
    turnuva: mergeTournament(local.turnuva, cloud.turnuva),
    // arkadaş listesinden çıkarılan biri buluttan geri gelmesin: bu cihazın listesi önce gelir
    friends: local.friends ?? cloud.friends,
    pins: local.pins ?? cloud.pins,
    owned: { ...cloud.owned, ...local.owned },
    accessory: local.accessory ?? cloud.accessory,
    kit: local.kit ?? cloud.kit,
    // karakter başına: bu cihazın seçimi önce, yoksa bulutunki
    kits: local.kits || cloud.kits ? { ...cloud.kits, ...local.kits } : undefined,
    scarfs: local.scarfs || cloud.scarfs ? { ...cloud.scarfs, ...local.scarfs } : undefined,
    looks: mergeLooks(local.looks, cloud.looks),
    outfits: mergeOutfits(local.outfits, cloud.outfits),
    sawEnding: local.sawEnding || cloud.sawEnding,
    bookEndings: local.bookEndings || cloud.bookEndings ? { ...cloud.bookEndings, ...local.bookEndings } : undefined,
    ustalar: { ...cloud.ustalar, ...local.ustalar },
    coop: Object.fromEntries([...Object.entries(cloud.coop ?? {}), ...Object.entries(local.coop ?? {})].map(([k, v]) => [k, Math.min(v, cloud.coop?.[k] ?? v, local.coop?.[k] ?? v)])),
    rushPlus: Object.fromEntries([...new Set([...Object.keys(cloud.rushPlus ?? {}), ...Object.keys(local.rushPlus ?? {})])].map((k) => [k, betterRush(local.rushPlus?.[k], cloud.rushPlus?.[k])!])),
    full: Object.fromEntries([...Object.entries(cloud.full ?? {}), ...Object.entries(local.full ?? {})].map(([k, v]) => [k, Math.min(v, cloud.full?.[k] ?? v, local.full?.[k] ?? v)])),
    tur: !local.tur ? cloud.tur : !cloud.tur ? local.tur : local.tur.timeMs <= cloud.tur.timeMs ? local.tur : cloud.tur,
    aynaTur: !local.aynaTur ? cloud.aynaTur : !cloud.aynaTur ? local.aynaTur : local.aynaTur.timeMs <= cloud.aynaTur.timeMs ? local.aynaTur : cloud.aynaTur,
    maraton: !local.maraton ? cloud.maraton : !cloud.maraton ? local.maraton : local.maraton.timeMs <= cloud.maraton.timeMs ? local.maraton : cloud.maraton,
    character: local.character ?? cloud.character,
    heroSeen: local.heroSeen || cloud.heroSeen ? { ...cloud.heroSeen, ...local.heroSeen } : undefined,
    tips: local.tips || cloud.tips ? [...new Set([...(cloud.tips ?? []), ...(local.tips ?? [])])] : undefined,
    scarf: local.scarf !== 'al' ? local.scarf : cloud.scarf,
    seenStory: local.seenStory || cloud.seenStory,
    // cihaz tercihi; yalnız eski yolcunun yeni cihazdaki ilk girişinde ilk oynayış rehberi açılmaz
    tutorial: local.tutorial && (played(local) || !played(cloud)),
    // hiç oynanmamış cihazın listesi 'hepsi bilinir' der: girişte buluttaki liste kalır, yoksa yeni şehir duyurusu kaybolur
    seen: cloud.seen && !played(local) ? cloud.seen : [...new Set([...(local.seen ?? []), ...(cloud.seen ?? [])])],
  }
}

/** Yol yenilendiyse eldeki ara süreler başka yolundur: eski rekor geçilmese de yeni yolun ilk koşusu yazılır; aynı yolda yalnız rekor koşu yazar */
export const freshSplits = (old: { v: string; t: number[] } | undefined, id: string) => !!old && old.v !== cityVersion(id)

/** Şehrin haritası, oyuncunun rekorundan sonra yenilendi mi (rekor durur; listede "Yenilendi" rozeti çıkar) */
export const isRenewed = (b: Best | undefined, id: string) => !!b && !b.stale && b.v !== cityVersion(id)

/**
 * Defterlere bu sürümde eklenen şehirler (22 Aralık 2026'ya dek defter şehirlerinin notu hiç görünmüyordu: liste yalnız Türkiye'ye
 * bakıyordu). Eski kayıtların `seen`inde defter şehri yoktur; bütün defterler değil, yalnız bu liste duyurulur. Yeni dalgada yenilenir.
 */
export const WORLD_NEWS = ['stokholm', 'bruksel', 'zurih', 'kito', 'toronto', 'lapaz', 'osaka', 'ulanbator', 'manila', 'siemreap', 'pisa', 'nurnberg', 'cenevre', 'houston', 'uyuni', 'nazca', 'baku', 'sian', 'kanazawa', 'dunhuang', 'napoli', 'dublin', 'valensiya', 'losangeles', 'panama', 'montreal', 'chongqing', 'yogyakarta', 'tiflis', 'kualalumpur', 'oslo', 'valletta', 'bern', 'karlovyvary', 'guanajuato', 'ushuaia', 'sanjose', 'agra', 'harbin', 'chiangmai']

/**
 * Güncelleme notu: haritası yenilenen şehirler (rekor ve sıralama durur) ve sonradan eklenen şehirler. Yalnız
 * ilerlemesi olan oyuncuya gösterilir; hiçbir şey toplu sıfırlanmaz, oyuncu istediği şehre tıklayıp oynar.
 */
export function mapNews(s: Save): { renewed: string[]; added: string[]; world: string[] } {
  if (s.unlocked === 0 && !Object.keys(s.best).length) return { renewed: [], added: [], world: [] }
  const seen = new Set(s.seen ?? ALL_LEVELS.map((l) => l.id))
  const renewed = ALL_LEVELS.filter((l) => {
    const b = s.best[l.id]
    return isRenewed(b, l.id) && b!.ack !== cityVersion(l.id)
  }).map((l) => l.id)
  return { renewed, added: LEVELS.filter((l) => !seen.has(l.id)).map((l) => l.id), world: WORLD_NEWS.filter((id) => !seen.has(id)) }
}

/** Not okundu: listeler boşalır, rekorlar ve hatıralar olduğu gibi kalır */
export const ackMapNews = (s: Save): Save => ({
  ...s,
  best: Object.fromEntries(Object.entries(s.best).map(([id, b]) => [id, isRenewed(b, id) ? { ...b, ack: cityVersion(id) } : b])),
  seen: ALL_LEVELS.map((l) => l.id),
})

/**
 * Açık ama hiç bitirilmemiş ilk şehir: `from`dan sonra aranır, yoksa baştan. Araya yeni şehir girince (Kayseri, Hatay,
 * Eskişehir) sona varmış oyuncu oynamadığı şehre yönlendirilir. Hepsi bitmişse null.
 */
export function nextUnplayed(s: Save, from: number): number | null {
  const last = Math.min(s.unlocked, LEVELS.length - 1)
  const order = [...Array(last + 1).keys()]
  for (const i of [...order.filter((i) => i > from), ...order.filter((i) => i <= from)]) if (!s.best[LEVELS[i].id]) return i
  return null
}

/** Yurt dışı defterlerinde açık ama oynanmamış ilk şehir (`ALL_LEVELS` sırası, defterler menü sırasıyla); yoksa null */
export function nextAbroad(s: Save): number | null {
  for (const l of ALL_LEVELS.slice(LEVELS.length)) if (!s.best[l.id] && bookOpen(l.id, s.best)) return ALL_LEVELS.indexOf(l)
  return null
}

/** Her şey bitince Serbest Gezi'nin şehri: bütün defterlerden güne göre rastgele (gün boyu aynı, ertesi gün başka) */
export function roamCity(day: string): number {
  let h = 2166136261
  for (const ch of `gezi:${day}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return (h >>> 0) % ALL_LEVELS.length
}

/**
 * "Devam Et"in şehri (`ALL_LEVELS` sırası). 14 Aralık 2026, kullanıcı: "serbest gezide sadece Türkiye illeri gelmesin, hangi
 * bölümde kaldıysa oynamamış o gelsin, hepsini oynadıysa rastgele": önce Türkiye'de kaldığı ya da oynamadığı il, sonra
 * defterlerde açık ama oynanmamış ilk şehir, hepsi bittiyse güne göre rastgele şehir.
 */
export function resumeFor(s: Save, day = ''): number {
  const at = Math.min(s.unlocked, LEVELS.length - 1)
  if (!s.best[LEVELS[at].id]) return at
  return nextUnplayed(s, at) ?? nextAbroad(s) ?? roamCity(day)
}

/**
 * Cihazın tercihleri: ilerleme silinince yalnız bunlar kalır. Buraya yazılmayan her alan (yeni eklenenler dahil) sıfırlanır,
 * çünkü cihazı kullanan bir sonraki hesaba karışır.
 */
export const DEVICE_KEYS = ['graphics', 'sfx', 'music', 'sfxVol', 'musicVol', 'touch', 'controlSize', 'keyHints', 'tutorial', 'vakit', 'relaxed', 'relaxedSpeed', 'shake', 'shakePower', 'hapticPower', 'ghost', 'ghostV', 'ghostAlpha', 'dashMeter', 'colorBlind', 'camZoom', 'holdJump', 'bigText', 'countdown', 'splits', 'keys', 'duoKeys', 'lang', 'timesReset', 'wiped'] as const satisfies readonly (keyof Save)[]

/**
 * Bu tarayıcıdaki ilerlemeyi siler (cihaz tercihleri ve oturum kalır): çıkışta ve başka bir hesaba ait ilerleme yerine.
 * Hayalet koşular ayrı anahtarlardadır, onları `clearGhosts` siler.
 */
export const clearProgress = (s: Save): Save => ({
  ...defaultSave(),
  ...(Object.fromEntries(DEVICE_KEYS.filter((k) => s[k] !== undefined).map((k) => [k, s[k]])) as Partial<Save>),
  player: s.player,
  skippedName: s.skippedName,
  migrated: true,
  owner: null,
})

const GHOST_KEY = /^((seksek|memleket):ghost:|seksek:yarim$)/

/** Cihazdaki bütün hayalet koşuları ve yarım koşuları siler (hesaptan çıkınca sonraki yolcuya kalmasın) */
export function clearGhosts() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && GHOST_KEY.test(k)) localStorage.removeItem(k)
    }
  } catch {
    /* depo yoksa silinecek hayalet de yok */
  }
}

/** Giriş yapan hesaba katılabilecek yerel ilerleme: misafirinki ya da zaten o hesabınki; başka hesabınki boşaltılır */
export function adoptable(local: Save, playerId: string): Save {
  // sahip bilgisinden önceki kayıt: girişliyse o hesabın, değilse misafirin sayılır
  const owner = local.owner === undefined ? (local.player?.id ?? null) : local.owner
  return owner === null || owner === playerId ? local : clearProgress(local)
}

/**
 * Kaydı cihaza yazar; kayıt her şeyden önce gelir. Depo doluysa (hayalet koşular yer kaplar) önce eski haritaların ve
 * en büyük hayaletler silinip yeniden denenir: ilerleme hayalet yüzünden asla yazılmadan kalmaz. Başarıyı döner.
 */
export function writeSave(s: Save): boolean {
  const text = JSON.stringify(s)
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      localStorage.setItem(KEY, text)
      return true
    } catch {
      if (!freeGhostSpace()) break
    }
  }
  // yazılamadı (depo kapalı ya da dolu): oyuncu ilerlemesinin kalmayacağını bilsin
  window.dispatchEvent(new Event(SAVE_FAILED))
  return false
}
/** `writeSave` yazamayınca pencerede duyurulan olay */
export const SAVE_FAILED = 'seksek:kayit-yazilamadi'

/** Depoda yer açar: en büyük hayalet koşuyu (eski önek dahil) siler. Silecek bir şey yoksa false. */
export function freeGhostSpace(): boolean {
  try {
    let big: [string, number] | null = null
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !GHOST_KEY.test(k)) continue
      const n = localStorage.getItem(k)?.length ?? 0
      if (!big || n > big[1]) big = [k, n]
    }
    if (!big) return false
    localStorage.removeItem(big[0])
    return true
  } catch {
    return false
  }
}

/** Başka sekmenin yazdığı kayıt (storage olayı): okunabilirse normalleştirilmiş hâli */
export function parseSaveText(text: string | null): Save | null {
  if (!text) return null
  try {
    return normalizeSave(JSON.parse(text) as Partial<Save>)
  } catch {
    return null
  }
}
export const SAVE_KEY = KEY

/**
 * Madalya ve hedef süreleri (saniye) dakika:saniye olarak: 115 → "1:55", 23.5 → "0:23.5" (1 Aralık 2026, kullanıcı: "115 sn"
 * okunmuyordu). Tam sayı saniyede ondalık yazılmaz.
 */
export function formatSec(sec: number) {
  const neg = sec < 0
  const v = Math.abs(sec)
  const m = Math.floor(v / 60)
  const rest = v - m * 60
  const whole = Math.abs(rest - Math.round(rest)) < 1e-6
  const s = whole ? String(Math.round(rest)).padStart(2, '0') : rest.toFixed(1).padStart(4, '0')
  return `${neg ? '−' : ''}${m}:${s}`
}

/** iki süre arasındaki fark: bir dakikanın altında "12,3 sn", üstünde "1:05" (TR'de virgül) */
export function formatGap(sec: number, lang: string) {
  // süre ekranda kesilerek yazılır (formatTime): fark da öyle, yoksa 4:07.0 ile 3:25 arası 42,1 görünüyordu
  const tenth = Math.floor(sec * 10 + 1e-6) / 10
  if (sec >= 60) return formatSec(tenth)
  const v = tenth.toFixed(1)
  return `${lang === 'en' ? v : v.replace('.', ',')} ${lang === 'en' ? 's' : 'sn'}`
}

export function formatTime(ms: number) {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  const d = Math.floor((ms % 1000) / 100)
  return `${m}:${String(s).padStart(2, '0')}.${d}`
}

/** Uzun toplam: bir saati geçince saat ve dakika yazılır ("134:44.4" okunmuyor) */
export function formatTotal(ms: number, lng: 'tr' | 'en') {
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  return h ? (lng === 'en' ? `${h} h ${m} min` : `${h} sa ${m} dk`) : formatTime(ms)
}

/** Yüzde: Türkçede işaret önde, İngilizcede arkada */
export const yuzde = (n: number, lng: 'tr' | 'en') => (lng === 'en' ? `${Math.round(n)}%` : `%${Math.round(n)}`)

/** Unvanın dayandığı sayılar: bitirilen şehir, altın madalya, hatıra, nazar, boss, günlük seri */
export function titleFacts(s: Save, today: string): TitleFacts {
  const count = (list: readonly LevelDef[]) => ({
    cities: list.filter((l) => s.best[l.id]).length,
    // Rahat Mod altını sayılmaz (`lib/achievements.ts` ile aynı)
    golds: list.filter((l) => s.best[l.id] && !s.best[l.id].stale && !s.best[l.id].relaxed && s.best[l.id].timeMs <= l.medals[0] * 1000).length,
    keeps: list.reduce((a, l) => a + (s.best[l.id]?.items.filter(Boolean).length ?? 0), 0),
    charms: list.filter((l) => s.charms[l.id]).length,
  })
  return {
    ...count(ALL_LEVELS),
    tr: count(LEVELS),
    totalCities: LEVELS.length,
    bosses: ALL_LEVELS.filter((l) => s.bosses[l.id]).length,
    streak: liveStreak(s.meydan, today),
    stats: s.stats ?? emptyStats(),
  }
}

const flags = (x: unknown) => (isObj(x) ? Object.fromEntries(Object.entries(x).filter(([, v]) => v === true)) : {}) as Record<string, boolean>

/**
 * Dışarıdan gelen kaydın (bulut PUT gövdesi) ilerleme alanlarını beklenen biçime zorlar: bozuk tipli bir kayıt
 * veritabanına yazılıp bütün oyuncuların okuduğu sorguları (koleksiyon sıralaması) düşüremesin.
 */
/** bulut gövdesindeki görünüm: yalnız bilinen eksenler ve seçenekler, kısa dizgiler; bozuk tip düşer */
function cleanLooks(x: unknown): Save['looks'] {
  if (!isObj(x)) return undefined
  const out: NonNullable<Save['looks']> = {}
  for (const h of HEROES) {
    const v = normalizeLook(h, x[h])
    if (v) out[h] = v
  }
  return Object.keys(out).length ? out : undefined
}

/** bulut gövdesindeki açılış kutlamaları: yalnız bilinen yolcular */
function cleanHeroSeen(x: unknown): Save['heroSeen'] {
  if (!isObj(x)) return undefined
  const out = Object.fromEntries(Object.entries(x).filter(([k, v]) => v === true && isCharacterId(k))) as Save['heroSeen']
  return Object.keys(out ?? {}).length ? out : undefined
}

/** bulut gövdesindeki ilk karşılaşma kartları: yalnız bilinen kartlar */
function cleanTips(x: unknown): Save['tips'] {
  if (!Array.isArray(x)) return undefined
  const out = [...new Set(x.filter(isTipId))]
  return out.length ? out : undefined
}

/** bulut gövdesindeki defter sonları: yalnız bilinen defterler */
function cleanBookEndings(x: unknown): Save['bookEndings'] {
  if (!isObj(x)) return undefined
  const out = Object.fromEntries(Object.entries(x).filter(([k, v]) => v === true && WORLD_BOOKS.some((b) => b.id === k))) as Save['bookEndings']
  return Object.keys(out ?? {}).length ? out : undefined
}

/** bulut gövdesindeki günlük hak: `gün` ya da `gün~n` (dailyTryKey), en geç yarın; ileri tarihli değer birleşmede hep kazanırdı */
function cleanDailyTry(x: unknown): string | undefined {
  if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}(~\d{1,3})?$/.test(x)) return undefined
  return x.slice(0, 10) <= shiftDay(istanbulDay(new Date()), 1) ? x : undefined
}

export function cleanIncoming(raw: Record<string, unknown>): Partial<Save> {
  const best: Record<string, Best> = {}
  if (isObj(raw.best))
    for (const [id, b] of Object.entries(raw.best)) {
      if (!isObj(b) || !Number.isFinite(b.timeMs) || !Number.isFinite(b.deaths) || !Array.isArray(b.items)) continue
      const items = b.items as unknown[]
      best[id] = { ...(b as unknown as Best), items: [0, 1, 2].map((i) => items[i] === true) }
    }
  return { ...(raw as Partial<Save>), ...(raw.character == null || isCharacterId(raw.character) || raw.character === 'ayla' || raw.character === 'kerem' ? {} : { character: null }), dailyTry: cleanDailyTry(raw.dailyTry), heroSeen: cleanHeroSeen(raw.heroSeen), tips: cleanTips(raw.tips), bookEndings: cleanBookEndings(raw.bookEndings), looks: cleanLooks(raw.looks), outfits: cleanOutfits(raw.outfits), trio: cleanTrio(raw.trio), story: cleanStory(raw.story), cark: cleanCark(raw.cark), quiz: cleanQuiz(raw.quiz), kule: cleanTower(raw.kule), chains: cleanChains(raw.chains), kupa: cleanKupa(raw.kupa), gorev: cleanProgress(raw.gorev), odul: cleanRewards(raw.odul), etkinlik: cleanEvent(raw.etkinlik), kumsaati: cleanKum(raw.kumsaati), wiped: Array.isArray(raw.wiped) ? raw.wiped.filter((x): x is string => typeof x === 'string').slice(0, 20) : undefined, best, stamps: flags(raw.stamps), charms: flags(raw.charms), bosses: flags(raw.bosses), bossLog: cleanBossLog(raw.bossLog), unlocked: Number.isInteger(raw.unlocked) ? Math.max(0, Math.min(LEVELS.length - 1, raw.unlocked as number)) : 0 }
}
