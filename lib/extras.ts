import { ALL_LEVELS, LEVELS } from '@/game/levels'
import { CHALLENGES } from '@/game/challenges'
import type { LevelDef } from '@/game/types'
import { draftCity } from './draft'
import { poolOrder, poolRows } from './poolOrder'
import { SOLVER_TIME } from '@/game/medals'

/**
 * Yolculuğun yan işleri: atkı renkleri, Günün Şehri ve Haftanın Görevi.
 * Hepsi saf işlevdir (tarih ve kayıt dışarıdan gelir); testleri tests/extras.test.ts.
 */

export interface Scarf {
  id: string
  name: string
  nameEn: string
  color: string
  shade: string
  /** açılması için gereken nazar boncuğu sayısı */
  need: number
  /** koleksiyon işareti: 'yilbasi' atkılar Mağaza'da "Yılbaşı" koleksiyonunda da görünür */
  season?: 'yilbasi'
}

/** Atkı renkleri: ilki herkese açık, ötekiler bulunan nazar boncuklarıyla açılır. */
export const SCARVES: Scarf[] = [
  // ilk atkı karakterin kendi atkısıdır; renk örneği kılıktan gelir (ownScarf)
  { id: 'al', name: 'Kendi Atkısı', nameEn: 'Own Scarf', color: '#d83c36', shade: '#9e2430', need: 0 },
  { id: 'kizil', name: 'Al', nameEn: 'Crimson', color: '#d83c36', shade: '#9e2430', need: 0 },
  { id: 'safran', name: 'Safran', nameEn: 'Saffron', color: '#f2b632', shade: '#c08a24', need: 1 },
  { id: 'cini', name: 'Çini Mavisi', nameEn: 'Tile Blue', color: '#2e8fd0', shade: '#1e68a0', need: 3 },
  { id: 'zeytin', name: 'Zeytin Yeşili', nameEn: 'Olive Green', color: '#6a9a3e', shade: '#4a7228', need: 6 },
  { id: 'erguvan', name: 'Erguvan', nameEn: 'Judas Purple', color: '#b04a9a', shade: '#7e2e70', need: 10 },
  { id: 'firuze', name: 'Firuze', nameEn: 'Turquoise', color: '#2ab8a8', shade: '#1a8a7e', need: 15 },
  { id: 'gece', name: 'Gece Laciverti', nameEn: 'Midnight Blue', color: '#33407e', shade: '#222c5a', need: 20 },
  { id: 'nazar', name: 'Nazar', nameEn: 'Evil Eye', color: '#f4f8ff', shade: '#4ab0e8', need: LEVELS.length },
]

/**
 * Ödül atkıları: nazar boncuğuyla değil görevlerle açılır (`need` kullanılmaz). `sezon-01`…`sezon-12` ayın Sezon Yolu'nun
 * 15. basamağı (her yıl aynı ay aynı atkı), `hafta-*` Haftalık Sandık'ın dönen ödülü, `takvim-yolcu` Yolcu Takvimi'nin yedinci günü. Sahiplik kayıttan hesaplanır
 * (lib/gorevler.ts `rewardScarves`); renk yalnız atkıya boyanır, yeni çizim yok.
 */
export const REWARD_SCARVES: Scarf[] = [
  { id: 'sezon-01', name: 'Kar Beyazı', nameEn: 'Snow White', color: '#eef3fa', shade: '#9fb2cc', need: 0 },
  { id: 'sezon-02', name: 'Lodos Mavisi', nameEn: 'Southwind Blue', color: '#4a8fb0', shade: '#2f6582', need: 0 },
  { id: 'sezon-03', name: 'Cemre Turuncusu', nameEn: 'Thaw Orange', color: '#ef9a3c', shade: '#b86c1e', need: 0 },
  { id: 'sezon-04', name: 'Lale Kırmızısı', nameEn: 'Tulip Red', color: '#e2384e', shade: '#a01f34', need: 0 },
  { id: 'sezon-05', name: 'Hıdrellez Yeşili', nameEn: 'Spring Feast Green', color: '#7cc05a', shade: '#4f8a36', need: 0 },
  { id: 'sezon-06', name: 'Kiraz Bordosu', nameEn: 'Cherry Maroon', color: '#a3203e', shade: '#6e1228', need: 0 },
  { id: 'sezon-07', name: 'Deniz Mavisi', nameEn: 'Sea Blue', color: '#2a7ad0', shade: '#1a5496', need: 0 },
  { id: 'sezon-08', name: 'Yayla Yeşili', nameEn: 'Highland Green', color: '#4f9a52', shade: '#336c36', need: 0 },
  { id: 'sezon-09', name: 'Bağbozumu Moru', nameEn: 'Vintage Purple', color: '#7a2e6a', shade: '#521c47', need: 0 },
  { id: 'sezon-10', name: 'Nar Çiçeği', nameEn: 'Pomegranate Blossom', color: '#d2412c', shade: '#982a1a', need: 0 },
  { id: 'sezon-11', name: 'Hazan Sarısı', nameEn: 'Autumn Gold', color: '#d28a2a', shade: '#985e14', need: 0 },
  { id: 'sezon-12', name: 'Ayaz Mavisi', nameEn: 'Frost Blue', color: '#8ab8e8', shade: '#5a86b8', need: 0 },
  { id: 'hafta-lavanta', name: 'Lavanta', nameEn: 'Lavender', color: '#9a86d0', shade: '#6c5aa0', need: 0 },
  { id: 'hafta-fistik', name: 'Fıstık Yeşili', nameEn: 'Pistachio', color: '#9cc25a', shade: '#6e8e36', need: 0 },
  { id: 'hafta-mercan', name: 'Mercan', nameEn: 'Coral', color: '#f2735a', shade: '#bc4c38', need: 0 },
  { id: 'hafta-bakir', name: 'Bakır', nameEn: 'Copper', color: '#b8673a', shade: '#844420', need: 0 },
  { id: 'hafta-gul', name: 'Gül Kurusu', nameEn: 'Dusty Rose', color: '#c27a86', shade: '#8e525c', need: 0 },
  { id: 'hafta-hardal', name: 'Hardal', nameEn: 'Mustard', color: '#c9a227', shade: '#927414', need: 0 },
  // Yolcu Takvimi'nin ilk yedi günü (lib/gorevler.ts TAKVIM_SCARF)
  { id: 'takvim-yolcu', name: 'Yolcu Laciverdi', nameEn: 'Wayfarer Indigo', color: '#4a5cb8', shade: '#2e3a80', need: 0 },
  // 5 Aralık 2026: Sezon Yolu'nun son basamağı (PEAK_SCARF) ve dört hafta Haftanın Şehri (WEEK_CITY_SCARF)
  { id: 'sezon-zirve', name: 'Zirve Altını', nameEn: 'Summit Gold', color: '#f0c548', shade: '#b48a1c', need: 0 },
  { id: 'pusula', name: 'Pusula Kırmızısı', nameEn: 'Compass Red', color: '#c8463c', shade: '#8c2a24', need: 0 },
  // 19 Aralık 2026: yılbaşı atkıları, her Aralık sezonunda açılır (lib/gorevler.ts YILBASI_SCARVES)
  { id: 'yilbasi-ladin', name: 'Yılbaşı Ladini', nameEn: 'New Year Spruce', color: '#2e6a4a', shade: '#1c4a32', need: 0, season: 'yilbasi' },
  { id: 'yilbasi-kirmizi', name: 'Yılbaşı Kırmızısı', nameEn: 'New Year Red', color: '#d0222e', shade: '#8a121e', need: 0, season: 'yilbasi' },
]
/** bütün atkılar: çizim, profil ve paylaşım kartı kimlikten renge buradan bakar */
export const ALL_SCARVES: Scarf[] = [...SCARVES, ...REWARD_SCARVES]

export const scarfFor = (id: string | undefined) => ALL_SCARVES.find((s) => s.id === id) ?? SCARVES[0]

export type ChallengeKind = 'noFall' | 'fewFalls' | 'noDash' | 'silver' | 'gold' | 'collector'

/** Görev metni (TR); İngilizcesi lib/ui.en.ts'te aynı anahtarla durur. */
export const CHALLENGE_TEXT: Record<ChallengeKind, string> = {
  noFall: 'Hiç Düşmeden Bitir',
  fewFalls: 'En Çok Üç Düşüşle Bitir',
  noDash: 'Hiç Dash Atmadan Bitir',
  silver: 'Gümüş Sürede Bitir',
  gold: 'Altın Sürede Bitir',
  collector: 'Üç Hatırayı da Topla',
}

export interface Challenge {
  /** gün (2026-11-10) ya da hafta (2026-H46) anahtarı */
  key: string
  levelId: string
  kinds: ChallengeKind[]
}

export interface RunStats {
  timeMs: number
  deaths: number
  dashes: number
  items: boolean[]
  relaxed: boolean
}

const pad = (n: number) => String(n).padStart(2, '0')

export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Pazartesi başlayan hafta: yıl + haftanın sırası */
export function weekKey(d: Date) {
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7) + 3)
  const first = new Date(day.getFullYear(), 0, 4)
  const week = 1 + Math.round(((day.getTime() - first.getTime()) / 86400000 - 3 + ((first.getDay() + 6) % 7)) / 7)
  return `${day.getFullYear()}-H${pad(week)}`
}

export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const hard = (l: LevelDef) => l.difficulty === 'Zor' || l.difficulty === 'Çok Zor'
const falls = (l: LevelDef): ChallengeKind => (hard(l) ? 'fewFalls' : 'noFall')

/** Günün Şehri: açılmış şehirlerden biri ve tek bir görev. Aynı gün herkes için aynıdır (açılan şehir sayısı eşitse). */
export function dailyChallenge(d: Date, levels: LevelDef[], unlocked: number): Challenge {
  const key = dayKey(d)
  const h = hash(key)
  const l = levels[h % Math.min(levels.length, unlocked + 1)]
  const pool: ChallengeKind[] = [falls(l), 'silver', 'collector', ...(NO_DASH_OK.includes(l.id) ? (['noDash'] as const) : [])]
  return { key, levelId: l.id, kinds: [pool[(h >>> 8) % pool.length]] }
}

/** Haftanın Görevi: günlükten bir kademe zor, iki koşul birden. */
export function weeklyChallenge(d: Date, levels: LevelDef[], unlocked: number): Challenge {
  const key = weekKey(d)
  const h = hash(key)
  const l = levels[h % Math.min(levels.length, unlocked + 1)]
  return { key, levelId: l.id, kinds: [falls(l), (h >>> 8) % 2 ? 'gold' : 'collector'] }
}

/** medals: [altın, gümüş, bronz] saniye */
export function meets(kind: ChallengeKind, level: LevelDef, run: RunStats): boolean {
  switch (kind) {
    case 'noFall':
      return run.deaths === 0
    case 'fewFalls':
      return run.deaths <= 3
    case 'noDash':
      return run.dashes === 0
    case 'silver':
      return run.timeMs <= level.medals[1] * 1000
    case 'gold':
      return run.timeMs <= level.medals[0] * 1000
    case 'collector':
      return run.items.length > 0 && run.items.every(Boolean)
  }
}

/** Rahat Mod'daki koşu görev saymaz. */
export const completes = (ch: Challenge, level: LevelDef, run: RunStats) => !run.relaxed && level.id === ch.levelId && ch.kinds.every((k) => meets(k, level, run))

/* ── Günlük Meydan Okuma ─────────────────────────────────────────────────────
 * Herkes için aynı gün, aynı şehir, aynı kural; kilitli şehir de olabilir (yolun ilerisinden bir tadımlık).
 * Gün İstanbul saatine göre döner ki skor tablosu herkes için aynı anda yenilensin.
 * Skor = süre + düşüş cezası + eksik hatıra cezası; düşük skor önde. Şehrin rekoruna ve ilerlemeye dokunmaz.
 */
export type DailyRule = 'ceza' | 'hiz' | 'hatira' | 'tekcan' | 'bayraksiz' | 'zaman' | 'dashsiz' | PowerRule | RageRule | FreshRule
/** Yetenek kuralları (5 Aralık 2026): oyuncuya güç verir (Kanatlı, Hızlı Koşu, Süzülüş); Günlük, Kurallı Koşu ve Haftanın Etkinliği'nde */
export type PowerRule = 'kanatli' | 'hizlikosu' | 'suzulus'
/**
 * Saat ve can kuralları (23 Aralık 2026, kullanıcı: "bayraksız ve tek can aynı mantık, daha fazla içerik ekle"). Fiziğe ve haritaya
 * dokunmazlar, bu yüzden dünya şehirleri dahil her şehirde açılırlar: oyuncunun neyi harcadığını değiştirirler.
 */
export type FreshRule = 'uccan' | 'artan' | 'gizliav' | 'pahalidash' | 'durma' | 'inceip' | 'dortnala'
/** Sinir bozucu (zor) modlar: Kurallı Koşu altyapısında, günlüğe çıkmaz */
export type RageRule = 'cehennem' | 'kaygan' | 'ters' | 'coken' | 'kabus' | 'sonnefes' | 'karanlik' | 'basasagi' | 'aynaekran' | 'turbo' | 'geceyarisi' | 'kaos' | 'ay' | 'firtina' | 'gorunmez' | 'hayalet' | 'dar' | 'korkabus' | 'kovala' | 'agir' | 'kisadash' | 'afyok' | 'deprem'

export interface DailyRuleDef {
  name: string
  text: string
  /** dünyanın akış hızı */
  speed: number
  /** düşüş başına eklenen saniye */
  perDeath: number
  /** eksik hatıra başına eklenen saniye */
  perMissing: number
  /** can sayısı: her `lives`inci düşüşte şehrin başına dönülür (canlar dolar), aradaki düşüşler bayraktan sürer; süre akar */
  lives?: number
  /** artan ceza: n'inci düşüş n × bu kadar saniye (en çok `STEP_CAP` katı) */
  deathStep?: number
  /** gizli pul ve nazar boncuğunun her eksiği için eklenen saniye */
  perSecret?: number
  /** her dash'te saate yazılan saniye */
  dashCost?: number
  /** yerde durunca saat iki kat akar (`IDLE_GRACE` payından sonra) */
  idleClock?: boolean
  /** düşünce koşu baştan başlar, süre sıfırlanır (skor: düşmeden bitirilen koşunun süresi) */
  oneLife?: boolean
  /** bayraklar çalışmaz: düşünce şehrin başına dönülür, süre akmaya devam eder */
  noFlags?: boolean
  /** Günlük Meydan Okuma'da (tek hak, süre sürer) gösterilen metin; yoksa `text` */
  rankedText?: string
  /** dash kapalı (yalnız NO_DASH_OK şehirlerinde: orada dash'siz yol kanıtlı) */
  noDash?: boolean
  /** süre sınırı: bronz sürenin katı; dolunca koşu baştan başlar */
  limit?: number
  /** Kaygan Dünya: bütün zeminler buz (LevelDef.slippery) */
  slippery?: boolean
  /** Çöken Dünya: basılan yüzey çöker (LevelDef.crumbleAll) */
  crumbleAll?: boolean
  /** Ters Tuşlar: sağ ve sol belli aralıklarla yer değiştirir (swapPhase), değişmeden önce uyarılır */
  swapKeys?: boolean
  /** Ay Yerçekimi: oyuncu süzülür (LevelDef.lowGravity) */
  lowGravity?: boolean
  /** Fırtına: güçlü rüzgâr yön değiştirir (LevelDef.storm + wind) */
  storm?: boolean
  /** Ağır Yerçekimi: yerçekimi katıdır (LevelDef.heavy; HEAVY_OK şehirlerinde) */
  heavy?: boolean
  /** Kısa Dash: dash kısalır (LevelDef.shortDash; SHORT_DASH_OK şehirlerinde) */
  shortDash?: boolean
  /** Kanatlı: her havada bir kez havada zıplama (LevelDef.wingAlways; WING_ALWAYS_OK şehirlerinde) */
  wingAlways?: boolean
  /** Hızlı Koşu: oyuncunun koşu hızı artar (LevelDef.fastRun; FAST_RUN_OK şehirlerinde) */
  fastRun?: boolean
  /** Süzülüş: havada zıplama basılıyken süzülür (LevelDef.glide; GLIDE_OK şehirlerinde) */
  glide?: boolean
  /** Af Yok: kenardan sonra zıplama payı ve tampon yok (LevelDef.noMercy; NO_MERCY_OK şehirlerinde) */
  noMercy?: boolean
  /** Kovalamaca: oyuncunun izini süren bir Kangal (LevelDef.chaser; CHASE_NO şehirlerinde kapalı) */
  chase?: boolean
  /** yalnız görüntüyü değiştirir (fizik aynı, her şehirde bitirilebilir): karanlık, baş aşağı, ayna */
  view?: { dark?: boolean; flipX?: boolean; flipY?: boolean; hiddenSpikes?: boolean; ghostGround?: boolean; zoom?: number; quake?: boolean }
}

/**
 * Kovalamaca'nın açılmadığı şehirler. Köpek hareketli şeylerin ve plakaların başında beklediği için (sim.ts chaseCalm) bütün
 * şehirlerde çözücünün yolu, köpek %15 hızlıyken ısırılmadan biter (`npx tsx scripts/verify-chase.ts --hepsi`; CI her şehirde
 * koşar). Sivas'ta Kangal dost hayvan: dost ile düşman aynı tür olmaz.
 */
export const CHASE_NO: string[] = ['sivas']
export const chaseFits = (id: string) => !CHASE_NO.includes(id)

/** Kural metni (TR); İngilizcesi lib/ui.en.ts'te aynı anahtarla durur. */
export const DAILY_RULES: Record<DailyRule, DailyRuleDef> = {
  ceza: { name: 'Ceza Saati', text: 'Her düşüş skoruna 8 saniye ekler. Acele et ama düşme.', speed: 1, perDeath: 8, perMissing: 0 },
  hiz: { name: 'Hızlı Dünya', text: 'Dünya %20 hızlı akar. Her düşüş 3 saniye ekler.', speed: 1.2, perDeath: 3, perMissing: 0 },
  hatira: { name: 'Hatıra Avı', text: 'Eksik her hatıra skoruna 20 saniye ekler. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 20 },
  tekcan: { name: 'Tek Can', text: 'Düşersen koşu baştan başlar. Skor, hiç düşmeden bitirdiğin koşunun süresi.', speed: 1, perDeath: 0, perMissing: 0, oneLife: true, rankedText: 'Düşersen şehrin başına dönersin: bayraklar seni kurtarmaz. Süre ve düşüş sürer, tek hakkın var.' },
  bayraksiz: { name: 'Bayraksız', text: 'Bayraklar çalışmaz: düşersen şehrin başına dönersin, süre akmaya devam eder.', speed: 1, perDeath: 0, perMissing: 0, noFlags: true },
  zaman: { name: 'Zamana Karşı', text: 'Bronz süre dolmadan çıkışa var. Süre dolarsa koşu baştan başlar.', speed: 1, perDeath: 0, perMissing: 0, limit: 1 },
  dashsiz: { name: 'Dash’siz', text: 'Dash kapalı: yalnız yürü ve zıpla. Her düşüş 3 saniye ekler.', speed: 1, perDeath: 3, perMissing: 0, noDash: true },
  cehennem: { name: 'Cehennem Yolu', text: 'Tek can, dünya %15 hızlı. Düşersen şehrin en başından, süre sıfırdan.', speed: 1.15, perDeath: 0, perMissing: 0, oneLife: true },
  kaygan: { name: 'Kaygan Dünya', text: 'Her yer buz: dur demek kolay değil. Her düşüş 5 saniye ekler.', speed: 1, perDeath: 5, perMissing: 0, slippery: true },
  ters: { name: 'Ters Tuşlar', text: 'Sağ ile sol ara ara yer değiştirir; değişmeden önce ekranda uyarı çıkar. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, swapKeys: true },
  coken: { name: 'Çöken Dünya', text: 'Bastığın her taş çöker ve sonra geri gelir: durma, koş. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, crumbleAll: true },
  kabus: { name: 'Kâbus', text: 'Kaygan zemin, ters tuşlar ve bayrak yok: düşersen şehrin başına dönersin.', speed: 1, perDeath: 0, perMissing: 0, slippery: true, swapKeys: true, noFlags: true },
  sonnefes: { name: 'Son Nefes', text: 'Çöken dünyada tek can: bir düşüş, baştan.', speed: 1, perDeath: 0, perMissing: 0, crumbleAll: true, oneLife: true },
  karanlik: { name: 'Karanlık Yol', text: 'Etrafını yalnız küçük bir ışık aydınlatır; ötesi zifiri karanlık. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { dark: true } },
  basasagi: { name: 'Baş Aşağı', text: 'Ekran ters döner: gök aşağıda, yol yukarıda. Tuşlar aynı. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { flipY: true } },
  aynaekran: { name: 'Ayna Ekran', text: 'Görüntü aynada: sağa basınca ekranda sola gidersin. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { flipX: true } },
  turbo: { name: 'Turbo', text: 'Dünya %40 hızlı akar: düşmanlar, platformlar, sen. Her düşüş 3 saniye.', speed: 1.4, perDeath: 3, perMissing: 0 },
  geceyarisi: { name: 'Gece Yarısı', text: 'Karanlıkta tek can: düşersen şehrin en başından.', speed: 1, perDeath: 0, perMissing: 0, oneLife: true, view: { dark: true } },
  ay: { name: 'Ay Yerçekimi', text: 'Yerçekimi yarı yarıya: yüksek zıplar, yavaş düşersin, inişi tutturmak zor. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, lowGravity: true },
  firtina: { name: 'Fırtına', text: 'Sert rüzgâr birkaç saniyede bir yön değiştirir: bir arkandan iter, bir karşıdan tutar. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, storm: true },
  gorunmez: { name: 'Görünmez Dikenler', text: 'Dikenler görünmez: nerede olduklarını ilk düşüşte öğrenirsin. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { hiddenSpikes: true } },
  hayalet: { name: 'Hayalet Zemin', text: 'Zemin yalnız yakınındayken görünür; uzaktaki taşlar sise karışır. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { ghostGround: true } },
  dar: { name: 'Dar Kadraj', text: 'Kamera iyice yaklaşır: önünü az görürsün, atlayışı tahminle yaparsın. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { zoom: 1.7 } },
  korkabus: { name: 'Kör Kâbus', text: 'Görünmez dikenler, karanlık ve tek can. Dayanabilen yok gibi.', speed: 1, perDeath: 0, perMissing: 0, oneLife: true, view: { hiddenSpikes: true, dark: true } },
  kovala: { name: 'Kovalamaca', text: 'Bir Kangal izini sürüyor: koştukça aranı açarsın, durursan yetişir. Yakalanırsan bayraktan. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, chase: true },
  agir: { name: 'Ağır Yerçekimi', text: 'Yerçekimi güçlendi: atlayışlar kısalır, yere daha çabuk inersin. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, heavy: true },
  kisadash: { name: 'Kısa Dash', text: 'Dash yarı yarıya kısaldı: her dash’i yerini hesaplayarak at. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, shortDash: true },
  afyok: { name: 'Af Yok', text: 'Yere basarken zıpla. Erken ya da geç basarsan zıplayamazsın. Her düşüş 3 saniye ekler.', speed: 1, perDeath: 3, perMissing: 0, noMercy: true },
  deprem: { name: 'Deprem', text: 'Yer hiç durmadan sarsılır: kadraj titrer, atlayışlar aynı kalır. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, view: { quake: true } },
  kanatli: { name: 'Kanatlı', text: 'Her havada bir kez daha zıplarsın: yere, halata ya da duvara değince kanat yenilenir. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, wingAlways: true },
  hizlikosu: { name: 'Hızlı Koşu', text: 'Koşun %30 hızlı, dünya aynı hızda: atlayışlar uzar, frenlemeyi erken yap. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, fastRun: true },
  suzulus: { name: 'Süzülüş', text: 'Havada zıplamayı basılı tut: biraz yükselir, sonra yavaşça süzülürsün. Güç yere değince dolar. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, glide: true },
  uccan: { name: 'Üç Can', text: 'Üç canın var. İlk iki düşüş bayraktan sürer, üçüncüde şehrin başına dönersin ve canların dolar.', speed: 1, perDeath: 0, perMissing: 0, lives: 3 },
  artan: { name: 'Artan Ceza', text: 'İlk düşüş 2 saniye ekler, ikincisi 4, üçüncüsü 6: her düşüş bir öncekinden pahalı.', speed: 1, perDeath: 0, perMissing: 0, deathStep: 2 },
  gizliav: { name: 'Gizli Av', text: 'Gizli pul ya da nazar boncuğu eksikse her biri 25 saniye ekler. Köşelere bak. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, perSecret: 25 },
  pahalidash: { name: 'Pahalı Dash', text: 'Her dash saate 1 saniye yazar: gerekince at. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, dashCost: 1 },
  durma: { name: 'Durmak Yok', text: 'Yerde durunca saat iki kat akar. Önünü okurken bile kımılda. Her düşüş 3 saniye.', speed: 1, perDeath: 3, perMissing: 0, idleClock: true },
  inceip: { name: 'İnce İp', text: 'Üç can ve artan ceza bir arada: üçüncü düşüşte şehrin başına dönersin, her düşüş bir öncekinden pahalı.', speed: 1, perDeath: 0, perMissing: 0, lives: 3, deathStep: 2 },
  dortnala: { name: 'Dörtnala', text: 'Dünya %15 hızlı ve yerde durunca saat iki kat akar. Her düşüş 3 saniye.', speed: 1.15, perDeath: 3, perMissing: 0, idleClock: true },
  kaos: { name: 'Kaos', text: 'Baş aşağı ekran, ters tuşlar ve kaygan zemin bir arada. Her düşüş 5 saniye.', speed: 1, perDeath: 5, perMissing: 0, slippery: true, swapKeys: true, view: { flipY: true } },
}

/** Sinir bozucu modların sırası (Modlar → Sinir Bozucu). Günlük Meydan Okuma bunları seçmez (RULES'ta yoklar). */
export const RAGE_RULES: RageRule[] = ['cehennem', 'kaygan', 'ters', 'coken', 'kabus', 'sonnefes', 'karanlik', 'basasagi', 'aynaekran', 'turbo', 'geceyarisi', 'kaos', 'ay', 'firtina', 'gorunmez', 'hayalet', 'dar', 'korkabus', 'kovala', 'agir', 'kisadash', 'afyok', 'deprem']

/** Ters Tuşlar: her 9 sn'lik turun son 4 sn'si ters; dönmeden 1,5 sn önce uyarılır. Saat dünyanın süresidir (her Hz'de aynı). */
export const SWAP = { cycle: 9, flipped: 4, warn: 1.5 }
export function swapPhase(time: number): { flipped: boolean; warn: boolean } {
  const u = ((time % SWAP.cycle) + SWAP.cycle) % SWAP.cycle
  const start = SWAP.cycle - SWAP.flipped
  return { flipped: u >= start, warn: (u >= start - SWAP.warn && u < start) || u >= SWAP.cycle - SWAP.warn }
}

/** Zor modun bölüme yazdığı fizik değişiklikleri (harita aynı; zemin kayar ya da çöker) */
export function ruleLevel(rule: DailyRule, level: LevelDef): LevelDef {
  const r = DAILY_RULES[rule]
  if (!r.slippery && !r.crumbleAll && !r.lowGravity && !r.storm && !r.chase && !r.heavy && !r.shortDash && !r.noMercy && !r.wingAlways && !r.fastRun && !r.glide) return level
  return { ...level, chaser: r.chase || undefined, slippery: r.slippery || undefined, crumbleAll: r.crumbleAll || undefined, lowGravity: r.lowGravity || undefined, heavy: r.heavy || undefined, shortDash: r.shortDash || undefined, noMercy: r.noMercy || undefined, wingAlways: r.wingAlways || undefined, fastRun: r.fastRun || undefined, glide: r.glide || undefined, storm: r.storm || undefined, wind: r.storm ? STORM_WIND : level.wind }
}

/**
 * Dash atmadan (yalnız yürüyüp zıplayarak) çıkışına varılabildiği çözücüyle kanıtlanmış şehirler
 * (`npx tsx scripts/verify-rules.ts`). "Kolay" etiketi yetmez: İstanbul Kolay ama dash'siz bitmiyor.
 * Bu şehirlerden birinin haritası değişirse betiği yeniden koş; listeye şehir eklemeden önce de.
 */
export const NO_DASH_OK = ['edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'kirklareli', 'bilecik', 'yalova', 'duzce', 'bartin']

/**
 * Kaygan Dünya ve Çöken Dünya fiziğiyle çıkışına varılabildiği çözücüyle kanıtlanmış şehirler
 * (`npx tsx scripts/verify-rage.ts <kaygan|coken> --hepsi`). Kâbus kaygan, Son Nefes çöken listesine bağlıdır.
 * Bu şehirlerden birinin haritası değişirse betiği yeniden koş.
 */
/** kaygan, çöken, ay ve fırtına fiziğiyle kanıtlanmış şehirler (16 Kasım 2026); yeni şehri betikle kanıtlayıp buraya yaz */
export const RAGE_PROVEN = [
  'istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'amasya', 'mugla', 'bayburt', 'rize', 'artvin', 'kars', 'bitlis', 'agri',
  'giresun', 'tokat', 'denizli', 'zonguldak', 'mersin', 'kutahya', 'samsun', 'nigde', 'siirt', 'kirsehir', 'osmaniye', 'igdir', 'kilis', 'mus', 'sirnak', 'duzce', 'kirikkale',
  'karaman', 'cankiri', 'kirklareli', 'yozgat', 'bilecik', 'batman', 'yalova', 'sakarya', 'usak', 'bartin',
]
/** Fırtına'nın rüzgâr ivmesi (px/s²): Bayburt'un karşı rüzgârından güçlü, yön değiştirir */
export const STORM_WIND = 230
export const SLIPPERY_OK: string[] = RAGE_PROVEN
export const CRUMBLE_OK: string[] = RAGE_PROVEN
/** Ay Yerçekimi ve Fırtına'yla çıkışa varılabildiği kanıtlanmış şehirler (`verify-rage.ts <ay|firtina> --hepsi`) */
/** Ordu'da Ay Yerçekimi'yle çıkışa varılamıyor (çözücü, 16 Kasım 2026): orada açılmaz */
export const MOON_OK: string[] = RAGE_PROVEN.filter((id) => id !== 'ordu')
export const STORM_OK: string[] = RAGE_PROVEN
/** Ağır Yerçekimi, Kısa Dash ve Af Yok fiziğiyle çıkışa varılabildiği çözücüyle kanıtlanmış şehirler (`verify-rage.ts <agir|kisadash|afyok> --hepsi`) */
export const HEAVY_OK: string[] = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'konya', 'nevsehir', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'malatya', 'trabzon', 'sivas', 'ardahan', 'bayburt', 'rize', 'artvin', 'kars', 'bitlis', 'giresun', 'denizli', 'zonguldak', 'kutahya', 'samsun', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'cankiri', 'bilecik', 'kirsehir', 'osmaniye', 'batman', 'igdir', 'kilis', 'mus', 'sirnak', 'yalova', 'duzce', 'bartin', 'kirikkale']
export const SHORT_DASH_OK: string[] = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'amasya', 'mugla', 'bayburt', 'rize', 'artvin', 'kars', 'bitlis', 'agri', 'giresun', 'tokat', 'denizli', 'zonguldak', 'mersin', 'kutahya', 'samsun', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'cankiri', 'bilecik', 'kirsehir', 'osmaniye', 'batman', 'igdir', 'kilis', 'mus', 'sirnak', 'yalova', 'duzce', 'bartin', 'kirikkale']
export const NO_MERCY_OK: string[] = ['istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'ordu', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'amasya', 'mugla', 'bayburt', 'rize', 'artvin', 'kars', 'bitlis', 'agri', 'giresun', 'tokat', 'denizli', 'zonguldak', 'mersin', 'kutahya', 'samsun', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'cankiri', 'bilecik', 'kirsehir', 'osmaniye', 'batman', 'igdir', 'kilis', 'mus', 'sirnak', 'yalova', 'duzce', 'bartin', 'kirikkale']

/**
 * Kanatlı, Hızlı Koşu ve Süzülüş fiziğiyle çıkışına varılabildiği çözücüyle kanıtlanmış şehirler
 * (`npx tsx scripts/verify-rage.ts <kanatli|hizlikosu|suzulus> <şehir…>`, 4 Aralık 2026: üçü de 60/61). Yetenek verir ama yolu
 * değiştirir (Süzülüş'te basılı zıplama süzülür, Hızlı Koşu'da atlayış uzar). Ordu'da üçüyle de çözücü çıkışa varamadı
 * (x≈111'de takılır, Ay Yerçekimi gibi): orada açılmaz. Listede olmayan şehri `--hepsi` ile dene (yoksa betik onu atlar);
 * haritası değişen şehirde yeniden koş.
 */
export const POWER_PROVEN: string[] = [
  'istanbul', 'edirne', 'kocaeli', 'bursa', 'eskisehir', 'canakkale', 'izmir', 'antalya', 'ankara', 'konya', 'nevsehir', 'kayseri', 'adana', 'hatay', 'gaziantep', 'sanliurfa', 'diyarbakir', 'mardin', 'malatya', 'corum', 'sinop', 'trabzon', 'sivas', 'van', 'erzurum', 'ardahan', 'amasya', 'mugla', 'bayburt',
  'rize', 'artvin', 'kars', 'bitlis', 'agri', 'giresun', 'tokat', 'denizli', 'zonguldak', 'mersin', 'karabuk', 'aydin', 'balikesir', 'elazig', 'afyon', 'bingol', 'adiyaman', 'kastamonu', 'kutahya', 'samsun', 'isparta', 'kahramanmaras', 'manisa', 'bolu', 'erzincan', 'tekirdag', 'gumushane', 'tunceli', 'burdur', 'aksaray', 'hakkari', 'sakarya', 'usak', 'nigde', 'siirt', 'kirklareli', 'yozgat', 'karaman', 'cankiri', 'bilecik', 'kirsehir', 'osmaniye', 'batman', 'igdir', 'kilis', 'mus', 'sirnak', 'yalova', 'duzce', 'bartin', 'kirikkale',
]
export const WING_ALWAYS_OK: string[] = POWER_PROVEN
export const FAST_RUN_OK: string[] = POWER_PROVEN
export const GLIDE_OK: string[] = POWER_PROVEN

/** Kural bu şehirde oynanabilir mi: Dash’siz, kaygan ve çöken fizik yalnız kanıtlanmış şehirlerde */
export const ruleFits = (rule: DailyRule, level: LevelDef) => {
  const r = DAILY_RULES[rule]
  if (r.noDash && !NO_DASH_OK.includes(level.id)) return false
  if (r.slippery && !SLIPPERY_OK.includes(level.id)) return false
  if (r.crumbleAll && !CRUMBLE_OK.includes(level.id)) return false
  if (r.lowGravity && !MOON_OK.includes(level.id)) return false
  if (r.storm && !STORM_OK.includes(level.id)) return false
  if (r.heavy && !HEAVY_OK.includes(level.id)) return false
  if (r.shortDash && !SHORT_DASH_OK.includes(level.id)) return false
  if (r.noMercy && !NO_MERCY_OK.includes(level.id)) return false
  if (r.wingAlways && !WING_ALWAYS_OK.includes(level.id)) return false
  if (r.fastRun && !FAST_RUN_OK.includes(level.id)) return false
  if (r.glide && !GLIDE_OK.includes(level.id)) return false
  if (r.chase && !chaseFits(level.id)) return false
  return true
}

/** Kuralın bu şehirdeki süre sınırı (sn); sınır yoksa null */
export const ruleLimit = (rule: DailyRule, level: LevelDef) => (DAILY_RULES[rule].limit ? Math.round(level.medals[2] * DAILY_RULES[rule].limit!) : null)

/** Serbest kurallı koşuda rekorun anahtarı: şehir + kural (harita yenilense de rekor durur) */
export const ruleKey = (levelId: string, rule: DailyRule) => `${levelId}:${rule}`

/** İstanbul saatiyle bugünün anahtarı (2026-11-14) */
/** biçimleyici bir kez kurulur: Intl.DateTimeFormat kurmak pahalı, istanbulDay her çizimde çağrılıyor */
let dayFmt: Intl.DateTimeFormat | null = null
export const istanbulDay = (d: Date) => (dayFmt ??= new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' })).format(d)

/** anahtarı gün kadar kaydırır: shiftDay('2026-11-14', -1) → '2026-11-13' */
export function shiftDay(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + n))
  return t.toISOString().slice(0, 10)
}

/** gün anahtarının 1970'ten bu yana gün sırası (saat dilimi yok: anahtar zaten İstanbul günü) */
export const dayNum = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return Math.round(Date.UTC(y, m - 1, d) / 86400000)
}
/** günün haftası: o haftanın pazartesisi (1 Ocak 1970 perşembeydi) */
export const mondayOf = (day: string) => shiftDay(day, -((dayNum(day) + 3) % 7))
/** ISO hafta anahtarından ("2026-H49") pazartesi; bozuk anahtarda null */
export function weekMonday(week: string): string | null {
  const m = /^(\d{4})-H(\d{2})$/.exec(week)
  if (!m) return null
  const w = Number(m[2])
  if (w < 1 || w > 53) return null
  const monday = shiftDay(mondayOf(`${m[1]}-01-04`), (w - 1) * 7)
  return tournamentWeek(monday) === week ? monday : null
}

const MONTHS = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
}
/** Günlük sıralamada geriye bakılabilen gün sayısı (bugün dahil) */
export const DAY_BACK = 30

/**
 * gün anahtarının okunur hâli (saf): `date` "1 Aralık" (yıl bugünkünden başkaysa "28 Aralık 2025"; EN "December 1"),
 * `rel` bugün için 'Bugün', dün için 'Dün', yoksa null (arayüz t() ile çevirir). Saat dilimi yok: anahtar zaten İstanbul günü.
 */
export function dayLabel(day: string, today: string, lang: 'tr' | 'en' = 'tr'): { date: string; rel: 'Bugün' | 'Dün' | null } {
  const [y, m, d] = day.split('-').map(Number)
  const month = MONTHS[lang][m - 1]
  const year = y !== Number(today.slice(0, 4)) ? ` ${y}` : ''
  const date = lang === 'en' ? `${month} ${d}${year ? `,${year}` : ''}` : `${d} ${month}${year}`
  return { date, rel: day === today ? 'Bugün' : day === shiftDay(today, -1) ? 'Dün' : null }
}

export interface DailyRun {
  day: string
  levelId: string
  rule: DailyRule
}

export const RULES: DailyRule[] = ['ceza', 'hiz', 'hatira', 'tekcan', 'bayraksiz', 'zaman', 'dashsiz']
/** Yetenek kuralları: Kurallı Koşu listesinde RULES'un ardından, günlüğe POWER_RULES_FROM'dan sonra katılır */
export const POWER_RULES: PowerRule[] = ['kanatli', 'hizlikosu', 'suzulus']
/** Saat ve can kuralları: yeni kural yalnız sona eklenir */
export const FRESH_RULES: FreshRule[] = ['uccan', 'artan', 'gizliav', 'pahalidash', 'durma', 'inceip', 'dortnala']
/** serbest Kurallı Koşu'nun listesi */
export const FREE_RULES: DailyRule[] = [...RULES, ...POWER_RULES, ...FRESH_RULES]
/**
 * Yetenek kurallarının günlüğe katıldığı gün. Skor anahtarı `gunluk:<gün>` ve sunucu `dailyRun(gün)` ile şehri ve kuralı
 * yeniden hesaplar: bu günden önceki günler eski havuzdan (RULES) seçer, geçmiş günlerin kuralı değişmez (testle sabit).
 */
export const POWER_RULES_FROM = '2026-12-05'
/**
 * Saat ve can kurallarının günlüğe katıldığı gün. Aynı gün Tek Can günlükten çıkar: tek haklı günlükte süre sürdüğü için
 * Bayraksız'la birebir aynı oynanıyordu (serbest Kurallı Koşu'da kalır; orada düşünce süre sıfırlanır). Önceki günler kaymaz.
 */
export const FRESH_RULES_FROM = '2026-12-25'
const POWER_POOL: DailyRule[] = [...RULES, ...POWER_RULES]
const FRESH_POOL: DailyRule[] = [...POWER_POOL.filter((r) => r !== 'tekcan'), ...FRESH_RULES]
/** o günün kural havuzu (şehre uyma süzgecinden önce) */
export const dailyRules = (day: string): DailyRule[] => (day >= FRESH_RULES_FROM ? FRESH_POOL : day >= POWER_RULES_FROM ? POWER_POOL : RULES)

/**
 * Günlük Meydan Okuma'nın şehir havuzu (12 Aralık 2026): seçim sırasının (`poolOrder`) başı (Türkiye, sonra yurt dışı defterleri).
 * Satır `[gün, o günden önceki günlerin havuz boyu]`; son satırın boyu üst sınırdır. Geçmiş günlerin şehri kaymaz
 * (skor anahtarı `gunluk:<gün>`, sunucu şehri `dailyRun` ile yeniden bulur). Yurt dışı şehirleri 21 Aralık 2026'dan girer
 * (o günkü 136 şehrin tamamı); sonradan eklenen şehirler `lib/poolOrder.ts` tablosundaki pazartesiden;
 * yalnız kuralı fizik değiştirmeyen şehirler havuzdadır: yetenek ve Sinir Bozucu kuralları `_OK` listeleriyle şehre bağlıdır.
 */
const DAILY_POOL: [string, number][] = [['2026-12-21', 81], ...poolRows('9999-12-31')]
export const WORLD_DAILY_FROM = DAILY_POOL[0][0]
/** o günün havuz boyu (`levels` uzunluğuyla sınırlı: yalnız Türkiye verilirse eski davranış) */
export const dailyPoolSize = (day: string, n: number) => Math.min(n, (DAILY_POOL.find(([d]) => day < d) ?? DAILY_POOL[DAILY_POOL.length - 1])[1])

/**
 * 18 Aralık 2026, kullanıcı: "günlük ve haftalık mücadeleler artık hep Çok Zor gelsin". Bu günden başlayarak Günlük Meydan Okuma'nın
 * şehri yalnız havuzdaki Çok Zor şehirlerden seçilir (havuz `DAILY_POOL`: 19-20 Aralık'ta Türkiye'nin Çok Zor şehirleri, 21 Aralık'tan
 * defter şehirleri de). Öncesi aynen kalır: skor anahtarı `gunluk:<gün>`, geçmiş günün şehri kaymaz.
 */
export const DAILY_HARD_FROM = '2026-12-19'

/** hard-city candidates of a daily pool, by level list and pool size */
const candCache = new WeakMap<LevelDef[], Map<number, number[]>>()

/** Günün meydan okuması: art arda iki gün aynı şehir gelmez. `levels`: `ALL_LEVELS` (havuz güne göre `DAILY_POOL`) */
export function dailyRun(day: string, all: LevelDef[]): DailyRun {
  const levels = poolOrder(all)
  const size = (k: string) => dailyPoolSize(k, levels.length)
  // Çok Zor günlerde adaylar havuzun Çok Zor şehirleri; yoksa (yalnız eski, kısa listeyle çağrılar) tüm havuz
  const cands = (k: string) => {
    const n = size(k)
    // draftCity serialises each city's texts: cache per level list and pool size (dailyBoss walks many days)
    let byLen = candCache.get(levels)
    if (!byLen) candCache.set(levels, (byLen = new Map()))
    const hit = byLen.get(n)
    if (hit) return hit
    const every = Array.from({ length: n }, (_, i) => i)
    const hard = every.filter((i) => levels[i].difficulty === 'Çok Zor' && !draftCity(levels[i]))
    const out = hard.length ? hard : every
    byLen.set(n, out)
    return out
  }
  const pick = (k: string) => (k >= DAILY_HARD_FROM ? cands(k)[hash(`gunluk:${k}`) % cands(k).length] : hash(`gunluk:${k}`) % size(k))
  // dünün gerçek seçimi de aynı kuralla bulunur (birkaç gün geriye bakmak yeter)
  const at = (k: string, depth: number): number => {
    const raw = pick(k)
    if (!(depth > 0 && raw === at(shiftDay(k, -1), depth - 1))) return raw
    if (k < DAILY_HARD_FROM) return (raw + 1) % size(k)
    const c = cands(k)
    return c[(c.indexOf(raw) + 1) % c.length]
  }
  // deeper look-back from the world pool on (2026-12-21, still in the future when added): a 6-day chain repeated on 2027-07-26
  const i = at(day, day >= WORLD_DAILY_FROM ? 12 : 6)
  // günün kuralı şehre uyanlardan seçilir (Dash’siz yalnız Kolay şehirde çıkar)
  const pool = dailyRules(day).filter((r) => ruleFits(r, levels[i]))
  return { day, levelId: levels[i].id, rule: pool[(hash(`kural:${day}`) >>> 4) % pool.length] }
}

/**
 * Hatıra her günlükte sayılır (23 Kasım 2026): bu günden başlayarak kuralın kendi cezası yoksa eksik her hatıra
 * DAILY_MISSING saniye ekler (Hatıra Avı kendi 20 saniyesiyle kalır). Ceza süreye eklenir, düşmez: skor haritanın
 * fiziksel alt sınırının altına inmez (hile önleme). Önceki günlerin skoru eski kuralla kalır.
 */
export const DAILY_ITEMS_FROM = '2026-11-24'
export const DAILY_MISSING = 5
/** kuralın metnine eklenen hatıra notu (kural kendi cezasını yazmıyorsa); yoksa 0 */
export const extraMissing = (rule: DailyRule, day: string) => (DAILY_RULES[rule].perMissing ? 0 : missingFor(rule, day))
/** günün kuralında eksik hatıra başına saniye (net süre günlerinde yalnız kuralın kendi cezası: Hatıra Avı) */
export const missingFor = (rule: DailyRule, day: string) => Math.max(DAILY_RULES[rule].perMissing, day >= DAILY_ITEMS_FROM && !dailyNet(day) ? DAILY_MISSING : 0)

/** kuralın metni: Günlük Meydan Okuma'da (sıralamalı) varsa kendi metni */
export const ruleText = (rule: DailyRule, ranked: boolean) => (ranked && DAILY_RULES[rule].rankedText) || DAILY_RULES[rule].text

/**
 * Günlük hakkın geri verildiği günler (gün → kaçıncı hak). O gün başlamış oyuncunun eski denemesi sayılmaz, yeniden oynar.
 * 24 Kasım 2026: Tek Can'da şehrin başına dönüş anlaşılmıyordu (bayraklar bozuk sanıldı); başa dönüş artık açıkça yazar.
 * 21 Aralık 2026: günün şehri İsfahan'da yan yana duran bayraklar seyreltildi (harita değişti); yarıda kalan koşular yeniden oynanır.
 */
export const DAILY_GRANTS: Record<string, number> = { '2026-11-24': 1, '2026-12-21': 1 }
/** `save.dailyTry`a yazılan değer: hak geri verilen günde `gün~n` (dizgi olarak eski değerden büyük, bulut birleşmesi bozulmaz) */
export const dailyTryKey = (day: string) => (DAILY_GRANTS[day] ? `${day}~${DAILY_GRANTS[day]}` : day)
/** bugünün hakkı kullanıldı mı: başlandıysa (yarıda bırakılsa da) ya da bitirildiyse (hak geri verilen günde yalnız yeni deneme sayılır) */
export const dailyTaken = (day: string, tryMark: string | undefined, doneDay: string | undefined) => tryMark === dailyTryKey(day) || (!DAILY_GRANTS[day] && doneDay === day)

/* ── Net süre: toplananlar süreyi düşürür ─────────────────────────────────────
 * 16 Aralık 2026, kullanıcı: "toplanan şeyler süreyi düşürsün, hatıra toplamayan ile toplayan ayrışsın". Sıralamalı koşuda
 * (Günlük Meydan Okuma NET_DAILY_FROM'dan, Haftalık Turnuva TOURNAMENT2_FROM haftasından) her hatıra 5 sn, gizli pul 10 sn,
 * nazar boncuğu 10 sn düşer: üç hatıra + pul + nazar 35 sn eder. Değerler bir şehrin toplanan bir şeye sapmasının (gizli köşe,
 * meydan yolundaki nazar) aşağı yukarı bedeli: sapan, sapmayandan öne geçebilir ama hızsız koşu yalnız toplayarak kazanamaz
 * (bir şehrin altın süresi dakikalar sürer). Hile önleme ham süreye bakar (sunucu `minScoreMs`), sıralama net süreye.
 */
export const PICKUP_SECONDS = { item: 5, stamp: 10, charm: 10 } as const
/** bir koşuda gerçekten alınanlar: hatıra sayısı (0-3), pul ve nazar */
export interface Pickups {
  items: number
  stamp: boolean
  charm: boolean
}
/** toplananların düşürdüğü süre (ms) */
export const pickupBonusMs = (p: Pickups) => (Math.max(0, Math.min(3, Math.floor(p.items) || 0)) * PICKUP_SECONDS.item + (p.stamp ? PICKUP_SECONDS.stamp : 0) + (p.charm ? PICKUP_SECONDS.charm : 0)) * 1000
/** net süre: ham süre (cezalar dahil) eksi toplananlar; sıfırın altına inmez */
export const netTime = (rawMs: number, p: Pickups) => Math.max(0, rawMs - pickupBonusMs(p))
/**
 * Skor satırının `items` sütunu şema değişmeden toplananların üçünü birden taşır: hatıra + 4 × pul + 8 × nazar (0-15). Yalnız
 * net süreli tablolarda (yeni günlük ve yeni turnuva satırları) böyle yazılır; eski satırlar 0-3 olduğu için aynı çözücü okur.
 */
export const packPickups = (p: Pickups) => Math.max(0, Math.min(3, Math.floor(p.items) || 0)) + (p.stamp ? 4 : 0) + (p.charm ? 8 : 0)
export const unpackPickups = (v: number): Pickups => ({ items: v & 3, stamp: !!(v & 4), charm: !!(v & 8) })

/** Günlük Meydan Okuma'nın net süreye geçtiği gün: bu günden önceki günlerin skoru ve sıralaması eski kuralla kalır */
export const NET_DAILY_FROM = '2026-12-17'
/** o günün meydan okuması net süreli mi (serbest Kurallı Koşu gün taşımaz: eski kural) */
export const dailyNet = (day: string) => !!day && day >= NET_DAILY_FROM

/** Artan Ceza'nın tavanı: beşinci düşüşten sonra her düşüş aynı (5 × adım); zorlanan oyuncunun skoru sonsuza kaçmaz */
export const STEP_CAP = 5
/** kuralın düşüşlere yazdığı toplam ceza (sn) */
export function deathPenalty(rule: DailyRule, deaths: number) {
  const r = DAILY_RULES[rule]
  const k = Math.min(deaths, STEP_CAP)
  return deaths * r.perDeath + (r.deathStep ?? 0) * ((k * (k + 1)) / 2 + (deaths - k) * STEP_CAP)
}
/** eksik gizlilerin (pul, nazar) cezası (sn) */
export const secretPenalty = (rule: DailyRule, p: { stamp?: boolean; charm?: boolean }) => (DAILY_RULES[rule].perSecret ?? 0) * (Number(!p.stamp) + Number(!p.charm))
/** can sayılan kuralda kalan can; kural can saymıyorsa null */
export const livesLeft = (rule: DailyRule, deaths: number) => (DAILY_RULES[rule].lives ? DAILY_RULES[rule].lives! - (deaths % DAILY_RULES[rule].lives!) : null)
/** Durmak Yok: durduktan bu kadar saniye sonra saat iki kat akar (iniş, dönüş ve nişan payı) */
export const IDLE_GRACE = 0.5

/** Günlük skorun süreye eklenen kısmı (ms): cezalar, net süre günlerinde eksi toplananlar (eksi olabilir) */
export function dailyAdjust(rule: DailyRule, deaths: number, found: number, day: string, extra: { stamp?: boolean; charm?: boolean } = {}) {
  const pen = (deathPenalty(rule, deaths) + secretPenalty(rule, extra) + Math.max(0, 3 - found) * missingFor(rule, day)) * 1000
  return dailyNet(day) ? pen - pickupBonusMs({ items: found, stamp: !!extra.stamp, charm: !!extra.charm }) : pen
}
/** Günlük skor (ms): süre + cezalar (net süre günlerinde eksi toplananlar; sıfırın altına inmez) */
export function dailyScore(rule: DailyRule, timeMs: number, deaths: number, found: number, day: string, extra: { stamp?: boolean; charm?: boolean } = {}) {
  return Math.max(0, timeMs + dailyAdjust(rule, deaths, found, day, extra))
}


/** Günlük Meydan Okuma'nın cihazdaki izi: bugünkü en iyi skor ve kaç gün üst üste oynandığı */
export interface DailyMark {
  day: string
  bestMs: number
  streak: number
}

/** Bir bitirişten sonra iz: aynı gün en iyi skor kalır; dün de oynandıysa seri bir artar, yoksa 1'den başlar */
export function markDaily(prev: DailyMark | null | undefined, day: string, scoreMs: number): DailyMark {
  if (prev && prev.day === day) return { ...prev, bestMs: Math.min(prev.bestMs, scoreMs) }
  return { day, bestMs: scoreMs, streak: prev && prev.day === shiftDay(day, -1) ? prev.streak + 1 : 1 }
}

/** İki cihazın izi birleşir: yeni gün kazanır, aynı günde iyi skor ve uzun seri */
export function mergeDaily(a: DailyMark | null | undefined, b: DailyMark | null | undefined): DailyMark | null {
  if (!a || !b) return a ?? b ?? null
  if (a.day !== b.day) {
    const [neu, old] = a.day > b.day ? [a, b] : [b, a]
    // yeni iz eskisinin ertesi günüyse seri eskisinden sürer (buluttan çekmeden oynanan gün seriyi sıfırlamasın)
    return neu.day === shiftDay(old.day, 1) ? { ...neu, streak: Math.max(neu.streak, old.streak + 1) } : neu
  }
  return { day: a.day, bestMs: Math.min(a.bestMs, b.bestMs), streak: Math.max(a.streak, b.streak) }
}

/** Seri bugün ya da dün oynandıysa sürer; daha eskiyse kopmuştur (0) */
export const liveStreak = (m: DailyMark | null | undefined, today: string) => (m && (m.day === today || m.day === shiftDay(today, -1)) ? m.streak : 0)

/* ── Günün Üçlüsü: Meydan Okuma + Günün Mücadelesi + Günün Boss'u ───────────── */
/**
 * Her gün üç ayrı iş: günlük meydan okuma (tek hak), günün mücadele kesiti ve günün boss'u (ikisi serbest tekrar, skor
 * yalnız en iyisi). Üçü de bitince gün "Üçlü" sayılır (`TrioMark.days`, başarım). Skorlar `gunluk-m:<gün>` ve `gunluk-b:<gün>`
 * anahtarlarıyla skor tablosunda durur; genel sıralamaya girmez. Seçim yalnız tarihe bağlıdır: herkes için aynı.
 */
export const dailyMiniKey = (day: string) => `gunluk-m:${day}`
export const dailyBossKey = (day: string) => `gunluk-b:${day}`

/** Günlük seçimin zinciri: ilk günden bugüne her gün bir öncekinden farklı olsun diye (derinliksiz, tutarlı) ilerler */
const TRIO_ANCHOR = '2026-11-01'
const chainCache = new Map<string, number>()
export function chainPick(kind: string, day: string, size: number, avoid: (d: string) => number): number {
  const key = `${kind}:${size}:${day}`
  const hit = chainCache.get(key)
  if (hit !== undefined) return hit
  let prev = -1
  let out = hash(`${kind}:${day}`) % size
  // başlangıç gününden öncesi için de çalışır: zincir o günden başlar
  const start = day < TRIO_ANCHOR ? day : TRIO_ANCHOR
  for (let d = start; ; d = shiftDay(d, 1)) {
    const ck = `${kind}:${size}:${d}`
    const cached = chainCache.get(ck)
    if (cached !== undefined) out = cached
    else {
      out = hash(`${kind}:${d}`) % size
      const bad = avoid(d)
      for (let k = 0; k < size && (out === prev || out === bad); k++) out = (out + 1) % size
      chainCache.set(ck, out)
    }
    prev = out
    if (d === day) return out
  }
}

/** Günün mücadelesi (CHALLENGES kimliği): art arda iki gün aynı kesit gelmez */
export function dailyMini(day: string): string {
  const pool = CHALLENGES.map((c) => c.id)
  return pool[chainPick('gunluk-m', day, pool.length, () => -1)]
}

/** Günün boss'u (`levels` dizini, Türkiye): ne dünkü boss ne de günün meydan okuma şehri olur. `dailyLevels`: günlüğün havuzu (`ALL_LEVELS`) */
export function dailyBoss(day: string, levels: LevelDef[], dailyLevels: LevelDef[] = levels): number {
  return chainPick('gunluk-b', day, levels.length, (d) => levels.findIndex((l) => l.id === dailyRun(d, dailyLevels).levelId))
}

/** Cihazdaki iz: bugünün iki serbest işi (en iyi süre, ms), tamamlanan Üçlü sayısı ve sonuncusunun günü */
export interface TrioMark {
  day: string
  mini?: number
  boss?: number
  /** Günün Çeşitleri (lib/dailyPlus.ts, 21 Aralık 2026'dan): bugünün en iyi skoru (ms), çeşit başına */
  ayna?: number
  boss3?: number
  cesni?: number
  hasat?: number
  sabah?: number
  ogle?: number
  gece?: number
  /** tamamlanan günlük-çeşit sayısı (gün + çeşit başına bir; hiçbir zaman azalmaz) */
  plus?: number
  days: number
  last: string
}

/** Günün Çeşitleri'nin kimlikleri (iz alanı adlarıyla aynı) */
export const PLUS_PARTS = ['ayna', 'boss3', 'cesni', 'hasat', 'sabah', 'ogle', 'gece'] as const
export type PlusPart = (typeof PLUS_PARTS)[number]

export const emptyTrio = (): TrioMark => ({ day: '', days: 0, last: '' })

/** Bir parça bitti: aynı gün en iyi süre kalır, yeni günde parçalar sıfırlanır; sayaç sürer */
export function markTrio(m: TrioMark | null | undefined, day: string, part: 'mini' | 'boss' | PlusPart, timeMs: number): { mark: TrioMark; best: boolean } {
  const cur = m ?? emptyTrio()
  // gece yarısını aşan koşu yeni günün izini silmez; daha ileri bir gün ileri alınmış saatten kalmadır, bugünün koşusu onun yerine geçer
  if (cur.day === shiftDay(day, 1)) return { mark: cur, best: false }
  const base: TrioMark = cur.day === day ? cur : { day, days: cur.days, last: cur.last, ...(cur.plus ? { plus: cur.plus } : {}) }
  const old = base[part]
  const best = old === undefined || timeMs < old
  if (!best) return { mark: base, best }
  // first finish of a Günün Çeşitleri part on a day counts once towards the lifetime counter
  const plus = (PLUS_PARTS as readonly string[]).includes(part) && old === undefined ? { plus: (base.plus ?? 0) + 1 } : {}
  return { mark: { ...base, [part]: timeMs, ...plus }, best }
}

/** Buluttan ya da dışarıdan gelen iz biçime zorlanır (bozuk tip, sayı dışı değer, uydurma ya da yarından ileri gün düşer) */
export function cleanTrio(x: unknown, today = istanbulDay(new Date())): TrioMark | null {
  if (!x || typeof x !== 'object') return null
  const r = x as Record<string, unknown>
  const limit = shiftDay(today, 1)
  const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && v <= limit ? v : '')
  const ms = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 3 * 3_600_000 ? v : undefined)
  const days = typeof r.days === 'number' && Number.isInteger(r.days) ? Math.max(0, Math.min(5000, r.days)) : 0
  const plus = typeof r.plus === 'number' && Number.isInteger(r.plus) ? Math.max(0, Math.min(5000, r.plus)) : 0
  return { day: day(r.day), mini: ms(r.mini), boss: ms(r.boss), ayna: ms(r.ayna), boss3: ms(r.boss3), cesni: ms(r.cesni), hasat: ms(r.hasat), sabah: ms(r.sabah), ogle: ms(r.ogle), gece: ms(r.gece), ...(plus ? { plus } : {}), days, last: day(r.last) }
}

/** Üçü de bugün bitti mi (meydan okuma için bugünkü iz) */
export const trioParts = (m: TrioMark | null | undefined, day: string, meydan: DailyMark | null | undefined) => ({
  meydan: meydan?.day === day,
  mini: m?.day === day && m.mini !== undefined,
  boss: m?.day === day && m.boss !== undefined,
})
export const trioCount = (p: ReturnType<typeof trioParts>) => Number(p.meydan) + Number(p.mini) + Number(p.boss)

/** Üçü de bittiyse bugün bir kez sayılır (aynı gün ikinci kez artmaz) */
export function settleTrio(m: TrioMark | null | undefined, day: string, meydan: DailyMark | null | undefined): TrioMark | null | undefined {
  if (!m || trioCount(trioParts(m, day, meydan)) < 3 || m.last === day) return m
  return { ...m, days: m.days + 1, last: day }
}

/** İki cihazın izi: yeni gün kazanır, aynı günde her parçanın en iyisi; sayaç büyük olanı, son gün yeni olanı */
export function mergeTrio(a: TrioMark | null | undefined, b: TrioMark | null | undefined): TrioMark | null {
  if (!a || !b) return a ?? b ?? null
  const neu = a.day >= b.day ? a : b
  const min = (x?: number, y?: number) => (x === undefined ? y : y === undefined ? x : Math.min(x, y))
  const same = a.day === b.day
  return {
    day: neu.day,
    ...(same
      ? { mini: min(a.mini, b.mini), boss: min(a.boss, b.boss), ayna: min(a.ayna, b.ayna), boss3: min(a.boss3, b.boss3), cesni: min(a.cesni, b.cesni), hasat: min(a.hasat, b.hasat), sabah: min(a.sabah, b.sabah), ogle: min(a.ogle, b.ogle), gece: min(a.gece, b.gece) }
      : { mini: neu.mini, boss: neu.boss, ayna: neu.ayna, boss3: neu.boss3, cesni: neu.cesni, hasat: neu.hasat, sabah: neu.sabah, ogle: neu.ogle, gece: neu.gece }),
    ...(Math.max(a.plus ?? 0, b.plus ?? 0) ? { plus: Math.max(a.plus ?? 0, b.plus ?? 0) } : {}),
    days: Math.max(a.days, b.days),
    last: a.last > b.last ? a.last : b.last,
  }
}

/* ── Düello: iki kişi aynı cihazda, aynı şehirde sırayla koşar ─────────────── */
export interface DuelRun {
  timeMs: number
  deaths: number
  score: number
  /** toplanan hatıra (Hatıra Avı şartında skordan düşer) */
  items?: number
  /** bayrakların birikimli süreleri (ms); yan yana yarışta tutulur */
  splits?: number[]
}

/**
 * Düello şartları: düşüş cezası, hatıra ödülü (her hatıra skordan düşer) ve avantaj (oyuncuya baştan düşülen saniye;
 * aileyle, farklı yaşlarla oynarken dengeyi kurar). Eski kurulumlar şartsız gelir: sırayla 5 sn ceza, yan yana cezasız.
 */
export interface DuelTerms {
  penalty: 0 | 5 | 10
  itemBonus: 0 | 5
  handicap: [number, number]
  /** Tek Can (yalnız Yan Yana Yarış): ilk düşüşte o oyuncunun turu biter, bitiremedi sayılır */
  oneLife?: boolean
}
export const DUEL_PENALTIES = [0, 5, 10] as const
export const DUEL_HANDICAPS = [0, 3, 5, 10] as const

/** Düello'da bir koşunun skoru (ms): süre + düşüş cezası − hatıra ödülü − avantaj; bitiremeyen DNF'de kalır */
export function duelScoreWith(t: DuelTerms, k: 0 | 1, timeMs: number, deaths: number, items: number, dnf = Infinity): number {
  if (!Number.isFinite(timeMs) || timeMs >= dnf) return dnf
  return Math.max(0, timeMs + deaths * t.penalty * 1000 - items * t.itemBonus * 1000 - t.handicap[k] * 1000)
}

/** her tur [birinci oyuncu, ikinci oyuncu]; henüz koşulmamış null */
export type DuelRounds = [DuelRun | null, DuelRun | null][]

/** Turu kim aldı: 0, 1, berabere -1, henüz bitmediyse null */
export function roundWinner(r: [DuelRun | null, DuelRun | null]): 0 | 1 | -1 | null {
  if (!r[0] || !r[1]) return null
  return r[0].score === r[1].score ? -1 : r[0].score < r[1].score ? 0 : 1
}

export function duelWins(rounds: DuelRounds): [number, number] {
  const w: [number, number] = [0, 0]
  for (const r of rounds) {
    const k = roundWinner(r)
    if (k === 0 || k === 1) w[k]++
  }
  return w
}

/**
 * Düello bitti mi, kim kazandı. Tek turda tek koşu yeter; üç turluda iki tur alan kazanır. Beraberlikler fazladan tur
 * açar ama en çok iki tane: sonunda hâlâ eşitse toplam skoru düşük olan kazanır, o da eşitse berabere (-1).
 */
export function duelResult(rounds: DuelRounds, bestOf: 1 | 3 | 5): { over: boolean; winner: 0 | 1 | -1 | null } {
  const done = rounds.filter((r) => roundWinner(r) !== null)
  const w = duelWins(rounds)
  const need = Math.ceil(bestOf / 2)
  if (w[0] >= need) return { over: true, winner: 0 }
  if (w[1] >= need) return { over: true, winner: 1 }
  if (done.length < bestOf + 2) return { over: false, winner: null }
  const sum = (k: 0 | 1) => done.reduce((a, r) => a + r[k]!.score, 0)
  return { over: true, winner: w[0] !== w[1] ? (w[0] > w[1] ? 0 : 1) : sum(0) === sum(1) ? -1 : sum(0) < sum(1) ? 0 : 1 }
}

/**
 * Bayrak bayrak karşılaştırma: iki koşunun birikimli bayrak sürelerinden her aralığı kimin daha kısa geçtiği.
 * Her aralık için { a, b } (ms) ve kazanan (0, 1, eşitse -1); bayrak sayıları farklıysa ortak olanlar.
 */
export function legDuel(a: number[], b: number[]): { a: number; b: number; winner: 0 | 1 | -1 }[] {
  const n = Math.min(a.length, b.length)
  const out: { a: number; b: number; winner: 0 | 1 | -1 }[] = []
  for (let i = 0; i < n; i++) {
    const la = a[i] - (i ? a[i - 1] : 0)
    const lb = b[i] - (i ? b[i - 1] : 0)
    out.push({ a: la, b: lb, winner: la === lb ? -1 : la < lb ? 0 : 1 })
  }
  return out
}

/** turu kim açar: sırayla (ilk turu birinci oyuncu) */
export const duelFirst = (round: number): 0 | 1 => (round % 2 === 0 ? 0 : 1)

/* ── Yol istatistikleri ve unvan ────────────────────────────────────────────── */
export interface TravelStats {
  /** bitirilen koşu (şehir, günlük, düello, Boss Rush boss'u) */
  runs: number
  deaths: number
  jumps: number
  dashes: number
  /** üstüne basılan düşman */
  stomps: number
  /** oyunda geçen süre (ms) */
  playMs: number
}

export const emptyStats = (): TravelStats => ({ runs: 0, deaths: 0, jumps: 0, dashes: 0, stomps: 0, playMs: 0 })

export const addStats = (a: TravelStats, b: Partial<TravelStats>): TravelStats => ({
  runs: a.runs + (b.runs ?? 0),
  deaths: a.deaths + (b.deaths ?? 0),
  jumps: a.jumps + (b.jumps ?? 0),
  dashes: a.dashes + (b.dashes ?? 0),
  stomps: a.stomps + (b.stomps ?? 0),
  playMs: a.playMs + (b.playMs ?? 0),
})

/** İki cihazın sayaçları: her birinin büyüğü (aynı oyun iki kez sayılmasın) */
export const mergeStats = (a: TravelStats | undefined, b: TravelStats | undefined): TravelStats => {
  const x = a ?? emptyStats()
  const y = b ?? emptyStats()
  return { runs: Math.max(x.runs, y.runs), deaths: Math.max(x.deaths, y.deaths), jumps: Math.max(x.jumps, y.jumps), dashes: Math.max(x.dashes, y.dashes), stomps: Math.max(x.stomps, y.stomps), playMs: Math.max(x.playMs, y.playMs) }
}

/** Unvanın dayandığı sayılar (kayıttan çıkarılır) */
export interface TitleFacts {
  cities: number
  totalCities: number
  golds: number
  keeps: number
  charms: number
  bosses: number
  streak: number
  stats: TravelStats
  /** yalnız Türkiye Defteri: defteri tamamlamanın unvanları buna bakar (öbürleri bütün defterleri sayar) */
  tr: { cities: number; golds: number; keeps: number; charms: number }
}

/**
 * Yolcunun unvanı: yolculuğun en parlak yanı. İlk tutan kazanır (yukarıdan aşağı, zordan kolaya).
 * Metinler TR; İngilizcesi lib/ui.en.ts'te aynı anahtarla.
 */
export function travellerTitle(f: TitleFacts): string {
  const all = f.totalCities
  if (f.tr.cities >= all && f.tr.keeps >= all * 3 && f.tr.charms >= all) return 'Defterin Ustası'
  if (f.tr.golds >= all) return 'Altın Ayak'
  if (f.tr.cities >= all) return 'Gezgin'
  if (f.streak >= 7) return 'Her Gün Yolda'
  if (f.golds >= 10) return 'Rüzgâr Gibi'
  if (f.charms >= 15) return 'Nazar Değmez'
  if (f.bosses >= 15) return 'Meydan Kahramanı'
  if (f.keeps >= 40) return 'Hatıra Avcısı'
  if (f.stats.deaths >= 300) return 'Düşe Kalka'
  if (f.cities >= 14) return 'Yarı Yolun Yolcusu'
  if (f.cities >= 5) return 'Yola Alışan'
  if (f.cities >= 1) return 'Çiçeği Burnunda Yolcu'
  return 'Yeni Yolcu'
}

/**
 * Haftalık Turnuva: her hafta (pazartesi-pazar, İstanbul saatiyle) herkes için aynı üç mücadele haritası. Sıralama üçünü de
 * bitirenlerin toplam süresiyle; skor satırları `turnuva:<hafta>:<mücadele>` anahtarıyla skor tablosunda durur.
 */
export const TOURNAMENT_SIZE = 3
export const tournamentWeek = (day: string) => weekKey(new Date(`${day}T12:00:00`))
export function tournamentFor(week: string): Challenge3 {
  const pool = CHALLENGES.map((c) => c.id)
  const out: string[] = []
  for (let i = 0; out.length < TOURNAMENT_SIZE; i++) {
    const id = pool[hash(`turnuva:${week}:${i}`) % pool.length]
    // aynı şehirden iki kesit aynı haftaya düşmesin
    if (!out.some((o) => CHALLENGES.find((c) => c.id === o)!.level === CHALLENGES.find((c) => c.id === id)!.level)) out.push(id)
  }
  return out as Challenge3
}
type Challenge3 = [string, string, string]

/**
 * Gezgin Turu: tohumdan (yazılı bir söz) her seferinde aynı kesit dizisi çıkar; bir arkadaşa tohumu söylemek yeter.
 * Kesitler Mücadeleler'den gelir ve aynı şehirden ikisi aynı tura düşmez. Toplam, kesitlerin en iyi sürelerinin toplamıdır.
 */
export const GEZGIN_SIZES = [3, 4, 5] as const
/** tohum: boşluksuz, büyük harf (Türkçe harfler İngilizceye çevrilir), en çok 12 karakter */
export const gezginSeed = (raw: string) =>
  raw
    .toLocaleUpperCase('tr')
    .replace(/[^A-Z0-9ÇĞİÖŞÜ]/g, '')
    .slice(0, 12)
export function gezginFor(seed: string, size: number): string[] {
  const s = gezginSeed(seed) || 'YOL'
  const n = Math.min(size, new Set(CHALLENGES.map((c) => c.level)).size)
  const out: string[] = []
  for (let i = 0; out.length < n && i < 500; i++) {
    const c = CHALLENGES[hash(`gezgin:${s}:${i}`) % CHALLENGES.length]
    if (!out.some((o) => CHALLENGES.find((x) => x.id === o)!.level === c.level)) out.push(c.id)
  }
  return out
}
/** cihazdaki rekorun anahtarı: tohum ve kesit sayısı */
export const gezginKey = (seed: string, size: number) => `${gezginSeed(seed) || 'YOL'}:${size}`
/** bütün kesitler bitmişse toplam süre (ms), yoksa null */
export const gezginTotal = (ids: string[], best: Record<string, number> | undefined) => (ids.length && ids.every((id) => best?.[id] !== undefined) ? ids.reduce((a, id) => a + best![id], 0) : null)
/** turnuva skorunun tablo anahtarı: eski haftalarda mücadele kimliği, Turnuva 2.0 haftalarında şehir kimliği */
export const tournamentKey = (week: string, id: string) => `turnuva:${week}:${id}`

/* ── Haftalık Turnuva 2.0 (21 Aralık 2026 haftasından) ────────────────────────
 * 16 Aralık 2026, kullanıcı: "haftalık çok kötü; çok daha güzel, mantıklı turnuva mekanikleri". Haftada üç TAM şehir (hatıra, pul,
 * nazar, meydan yolu ve boss dahil), zorluk artan sırada: Orta → Zor → Zor ya da Çok Zor. Hafta boyu sınırsız deneme, her
 * aşamada en iyi NET süre (`netTime`) sayılır; toplam üçünün toplamı. Önceki haftalar eski `tournamentFor` (mücadele kesitleri)
 * ile aynen kalır: skor anahtarı aynı biçimde (`turnuva:<hafta>:<şehir>`), sunucu hangi haftanın hangi düzende olduğunu buradan bulur.
 */
export const TOURNAMENT2_FROM = '2026-12-21'
/**
 * Seçim havuzu `poolOrder(ALL_LEVELS)` sırasının başı: satır `[pazartesi, o haftadan önceki havuz boyu]`, son satırın boyu üst
 * sınırdır. Yeni şehir `lib/poolOrder.ts` tablosundaki pazartesiden girer: geçmiş ve bu haftanın seçimi kaymaz.
 * Zorluk etiketi o anki `LevelDef.difficulty`dir: seçilmiş bir şehrin etiketi değişirse o haftanın seçimi değişebilir.
 */
const TOURNAMENT2_POOL = poolRows('9999-12-27')
const t2Size = (monday: string) => (TOURNAMENT2_POOL.find(([d]) => monday < d) ?? TOURNAMENT2_POOL[TOURNAMENT2_POOL.length - 1])[1]
/** hafta Turnuva 2.0 düzeninde mi */
export const tournamentV2 = (week: string) => {
  const m = weekMonday(week)
  return !!m && m >= TOURNAMENT2_FROM
}
const t2Cache = new Map<string, [string, string, string]>()
/**
 * Turnuva 2.0'ın üç şehri (pazartesiye göre): hep Çok Zor, zincirli, art arda iki hafta ortak şehir yok (zincir ilk haftadan başlar), TASLAK
 * metinli şehir yok. Aşamalar çözücü süresine göre kısadan uzuna. Sunucu ve istemci aynı sonucu bulur.
 */
export function tournamentCities(monday: string): [string, string, string] {
  const hit = t2Cache.get(monday)
  if (hit) return hit
  const prev: string[] = monday > TOURNAMENT2_FROM ? tournamentCities(shiftDay(monday, -7)) : []
  const pool = poolOrder(ALL_LEVELS).slice(0, t2Size(monday)).filter((l) => !draftCity(l) && !prev.includes(l.id))
  const order = (ls: LevelDef[]) => [...ls].sort((a, b) => hash(`turnuva2:${monday}:${a.id}`) - hash(`turnuva2:${monday}:${b.id}`) || (a.id < b.id ? -1 : 1))
  // 18 Aralık 2026, kullanıcı: haftalık mücadele hep Çok Zor. Üç şehir de Çok Zor havuzundan (yoksa Zor); aşamalar çözücü süresine
  // göre kısadan uzuna sıralanır, hafta yine kolaydan zora gider. İlk Turnuva 2.0 haftası 21 Aralık: geçmiş hafta kaymaz.
  const hard = order(pool.filter((l) => l.difficulty === 'Çok Zor'))
  const picks = [...hard, ...order(pool.filter((l) => l.difficulty === 'Zor'))].slice(0, 3)
  picks.sort((x, y) => (SOLVER_TIME[x.id] ?? 0) - (SOLVER_TIME[y.id] ?? 0) || (x.id < y.id ? -1 : 1))
  const out = picks.map((l) => l.id) as [string, string, string]
  t2Cache.set(monday, out)
  return out
}
/** haftanın üç aşaması: Turnuva 2.0'da şehir kimlikleri, eski haftalarda mücadele kimlikleri */
export const tournamentIds = (week: string): string[] => {
  const m = weekMonday(week)
  return m && m >= TOURNAMENT2_FROM ? tournamentCities(m) : tournamentFor(week)
}

/**
 * Lig (Turnuva 2.0): üç aşamayı bitirenler arasındaki yüzdelik sıra. Elmas ilk %5, Altın %20, Gümüş %50, gerisi Bronz;
 * eşikler yukarı yuvarlanır, lider her zaman Elmas'tır. Bitirmeyen ("Yolda") ligsizdir.
 */
export type League = 'elmas' | 'altin' | 'gumus' | 'bronz'
export const LEAGUES: { id: League; name: string; top: number; color: string }[] = [
  { id: 'elmas', name: 'Elmas', top: 0.05, color: '#8fd8f0' },
  { id: 'altin', name: 'Altın', top: 0.2, color: '#f0c548' },
  { id: 'gumus', name: 'Gümüş', top: 0.5, color: '#c9d2dc' },
  { id: 'bronz', name: 'Bronz', top: 1, color: '#c98a5a' },
]
export const leagueOf = (rank: number, total: number): League | null =>
  Number.isInteger(rank) && Number.isInteger(total) && rank >= 1 && rank <= total ? LEAGUES.find((l) => rank <= Math.ceil(l.top * total))!.id : null

/** bir aşamanın en iyi koşusunun dökümü (Turnuva 2.0): ham süre, düşüş ve toplananlar */
export interface TournamentRun extends Pickups {
  raw: number
  deaths: number
}
/** cihazdaki turnuva kaydı: yalnız bu haftanınki tutulur; `best` aşama başına en iyi (Turnuva 2.0'da net) süre */
export interface TournamentMark {
  week: string
  best: Record<string, number>
  /** Turnuva 2.0: en iyi koşunun dökümü (aşama başına) */
  detail?: Record<string, TournamentRun>
  /** Turnuva Serisi: üç aşamayı da bitirdiğin art arda hafta sayısı (`done` haftasına kadar), son bitirilen hafta ve en uzun seri */
  run?: number
  done?: string
  top?: number
}
export function markTournament(m: TournamentMark | null | undefined, week: string, id: string, timeMs: number, run?: TournamentRun): { mark: TournamentMark; best: boolean } {
  const same = m?.week === week
  const cur = same ? m.best : {}
  const best = cur[id] === undefined || timeMs < cur[id]
  // the weekly streak fields travel with the mark across weeks (a new week must not erase the streak)
  const streak = m ? { ...(m.run ? { run: m.run } : {}), ...(m.done ? { done: m.done } : {}), ...(m.top ? { top: m.top } : {}) } : {}
  if (!best) return { mark: same ? m : { week, best: cur, ...streak }, best }
  const detail = run ? { ...(same ? m.detail : undefined), [id]: run } : same ? m.detail : undefined
  return { mark: { week, best: { ...cur, [id]: timeMs }, ...(detail ? { detail } : {}), ...streak }, best }
}

/** the week before `week` ("2026-H52" → "2026-H51"); null for a malformed key */
export const prevWeek = (week: string): string | null => {
  const m = weekMonday(week)
  return m ? tournamentWeek(shiftDay(m, -7)) : null
}
/**
 * Turnuva Serisi (Weekly Streak): all three stages of a week finished. Counted once per week: if the previous week was also
 * finished the run grows, otherwise it restarts at 1. `top` keeps the longest run (achievements read it, so a broken streak
 * never takes the badge back).
 */
export function settleTournamentRun(m: TournamentMark | null | undefined, week: string): TournamentMark | null | undefined {
  if (!m || m.week !== week || tournamentTotal(m, week) === null || m.done === week) return m
  const run = m.done && m.done === prevWeek(week) ? (m.run ?? 0) + 1 : 1
  return { ...m, run, done: week, top: Math.max(m.top ?? 0, run) }
}
/** the streak as the player sees it today: alive if this week or last week was finished, otherwise broken (0) */
export const liveTournamentRun = (m: TournamentMark | null | undefined, week: string) => (m?.done && (m.done === week || m.done === prevWeek(week)) ? m.run ?? 0 : 0)
/** üçü de bitince toplam süre */
export const tournamentTotal = (m: TournamentMark | null | undefined, week: string) => {
  if (m?.week !== week) return null
  const ids = tournamentIds(week)
  return ids.every((id) => m.best[id] !== undefined) ? ids.reduce((a, id) => a + m.best[id], 0) : null
}
/** iki cihazın turnuva kaydı: daha yeni hafta kazanır, aynı haftada her aşamanın en iyisi (dökümü onunla gelir) */
export function mergeTournament(a: TournamentMark | null | undefined, b: TournamentMark | null | undefined): TournamentMark | null {
  if (!a || !b) return a ?? b ?? null
  // the streak fields come from whichever side finished a week more recently (never lost, longest run is kept)
  const lead = (a.done ?? '') >= (b.done ?? '') ? a : b
  const streak = { ...(lead.run ? { run: lead.run } : {}), ...(lead.done ? { done: lead.done } : {}), ...(Math.max(a.top ?? 0, b.top ?? 0) ? { top: Math.max(a.top ?? 0, b.top ?? 0) } : {}) }
  if (a.week !== b.week) return { ...(a.week > b.week ? a : b), ...streak }
  const best = { ...b.best }
  const detail = { ...(b.detail ?? {}) }
  for (const [k, v] of Object.entries(a.best)) {
    if (best[k] !== undefined && best[k] <= v) continue
    best[k] = v
    if (a.detail?.[k]) detail[k] = a.detail[k]
    else delete detail[k]
  }
  return { week: a.week, best, ...(Object.keys(detail).length ? { detail } : {}), ...streak }
}

/* ── Boss Rush çeşitleri ───────────────────────────────────────────────────── */
/** Boss Rush’ın açılması için yenilmesi gereken boss sayısı */
export const RUSH_NEEDS = 3

/**
 * Boss Rush'ın sırası: düz ve Kâbus'ta yenilen boss'lar şehir sırasıyla; Çifte'de ikişer ikişer (birincinin arenası,
 * ikincisi yanında). Tek sayıda boss varsa sonuncusu tek çıkar (pairs'te -1).
 */
export function rushPlan(beaten: number[], variant?: 'kabus' | 'cifte'): { order: number[]; pairs?: number[] } {
  if (variant !== 'cifte') return { order: [...beaten] }
  const order: number[] = []
  const pairs: number[] = []
  for (let i = 0; i < beaten.length; i += 2) {
    order.push(beaten[i])
    pairs.push(beaten[i + 1] ?? -1)
  }
  return { order, pairs }
}
