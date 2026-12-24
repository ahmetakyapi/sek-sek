/**
 * Modlar ekranının saf mantığı (DOM'suz, testli): mod kataloğu, ızgaranın on kutucuğu ve içlerindeki çeşitler, arama,
 * "Sana Önerilen", sayı tuşları, oklarla gezinti. Metinler Türkçe anahtardır; arayüz `t()` ile çevirir.
 *
 * 5 Aralık 2026 sadeleşmesi: birbirinin çeşidi olan modlar tek kutucukta toplandı (`TILES`); kutucuk ya doğrudan modu açar
 * (tek çeşit) ya da ekranın içinde çeşit sayfasını (`variants`). Maraton kaldırıldı (rastgele üç şehir, sıralamasız:
 * Gezgin Turu'nun tohumlu, paylaşılır kesit dizisi ve Speedrun Tam Tur aynı işi görüyor; `save.maraton` rekoru ve başarımı korunur).
 */

/** Açılabilen her mod ve çeşit (Bugün kartları dahil) */
export type ModeId =
  | 'daily'
  | 'trio'
  | 'plus'
  | 'tournament'
  | 'event'
  | 'rules'
  | 'cark'
  | 'rage'
  | 'chase'
  | 'rageCourses'
  | 'powers'
  | 'challenges'
  | 'rooms'
  | 'chain'
  | 'kumsaati'
  | 'rush'
  | 'rushKabus'
  | 'rushCifte'
  | 'tower'
  | 'kupa'
  | 'tour'
  | 'aynaTour'
  | 'mirror'
  | 'duel'
  | 'coop'
  | 'story'
  | 'calm'
  | 'gezgin'
  | 'quiz'
  | 'editor'
  | 'community'

export interface ModeMeta {
  id: ModeId
  /** 1 Kolay, 2 Orta, 3 Zor */
  heat: 1 | 2 | 3
  /** kaç kişi oynar */
  players: 1 | 2
  /** sunucuda sıralaması var */
  ranked: boolean
  /** son sürümde eklendi (Yeni rozeti) */
  isNew: boolean
  /** aramada ek sözcükler (Türkçe ve İngilizce): kutucukta yazmayan ama oyuncunun aradığı sözler */
  tags: string
  /** ilk girişte gösterilen nasıl oynanır adımları; boşsa kart yok (sayfa açanlar, aynı modun ikinci yolları) */
  howto: string[]
}

/** Modun görünen adı (Türkçe anahtar; arayüz t() ile çevirir) */
export const NAME: Record<ModeId, string> = {
  daily: 'Günlük Meydan Okuma',
  trio: 'Günün Üçlüsü',
  plus: 'Günün Çeşitleri',
  tournament: 'Haftalık Turnuva',
  event: 'Haftanın Etkinliği',
  rules: 'Kurallı Koşu',
  cark: 'Çarkıfelek',
  rage: 'Sinir Bozucu',
  chase: 'Kovalamaca',
  rageCourses: 'Öfke Parkurları',
  powers: 'Yetenek Parkurları',
  challenges: 'Mücadeleler',
  rooms: 'Kaçış Odaları',
  chain: 'Parkur Zinciri',
  kumsaati: 'Kum Saati',
  rush: 'Boss Rush',
  rushKabus: 'Kâbus Rush',
  rushCifte: 'Çifte Rush',
  tower: 'Boss Kulesi',
  kupa: 'Bölge Kupası',
  tour: 'Tam Tur',
  aynaTour: 'Ayna Tam Tur',
  mirror: 'Ayna Yolu',
  duel: 'Düello',
  coop: 'Co-op',
  story: 'Hikâye Gezisi',
  calm: 'Sakin Gezi',
  gezgin: 'Gezgin Turu',
  quiz: 'Defter Bilmecesi',
  editor: 'Bölüm Düzenleyici',
  community: 'Topluluk Haritaları',
}

const m = (id: ModeId, heat: 1 | 2 | 3, ranked: boolean, tags: string, howto: string[] = [], o: { players?: 1 | 2; isNew?: boolean } = {}): ModeMeta => ({ id, heat, players: o.players ?? 1, ranked, isNew: o.isNew ?? false, tags, howto })

export const MODES: Record<ModeId, ModeMeta> = {
  daily: m('daily', 2, true, 'günlük bugün meydan okuma daily'),
  trio: m('trio', 2, true, 'üçlü günün trio günlük'),
  plus: m('plus', 2, true, 'günün çeşitleri günlük ayna boss üçlüsü çeşni hasat toplayıcı ek kural çarpan daily variants mirror gauntlet modifier harvest parkur sabah öğle gece yeni harita otomatik course map', ['Bugün üretilen üç parkurdan birini ya da bir çeşidi seç: Ayna, Boss Üçlüsü, Çeşni, Hasat.', 'Hepsi serbest tekrar; her günün en iyi skoru sıralanır.', 'Günlük Meydan Okuma’nın tek hakkına dokunmaz.'], { isNew: true }),
  tournament: m('tournament', 3, true, 'haftalık turnuva weekly'),
  event: m('event', 3, true, 'haftanın etkinliği haftalık etkinlik sinir bozucu kural üç şehir sezon event weekly', ['Her hafta bir Sinir Bozucu kuralı ve üç şehir gelir.', 'Kilitli şehir de koşulur; her şehrin en iyisi sayılır.', 'Üçünü bitirince toplam skorunla haftalık sıralamaya girersin.']),
  rules: m('rules', 2, true, 'kural tek can dash’siz zamana karşı güç kanatlı hızlı koşu süzülüş uçma üç can artan ceza gizli av pahalı durmak yok ince ip dörtnala rules power lives', ['Bitirdiğin bir şehri seç.', 'Bir kural seç: Üç Can, Durmak Yok, Zamana Karşı ya da Kanatlı gibi bir güç…', 'Bitir; rekorun şehir ve kural başına yazılır.']),
  cark: m('cark', 2, false, 'çark felek şans rastgele kural para parça ödül wheel fortune spin random', ['Çarkı çevir: bitirdiğin bir şehir ve o şehre uyan bir kural çıkar.', 'Koşuyu bitir; günün ilk üç çevirmesi kuralın zorluğuna göre Mağaza parçası verir.', 'Bitirmeden yeniden çevirirsen serin sıfırlanır.']),
  rage: m('rage', 3, true, 'sinir bozucu öfke kaygan karanlık ters tuş rage cehennem', ['Her kural dünyayı bir yerinden bozar: kaygan, karanlık, ters tuşlar…', 'Kolaydan zora sıralıdır; sevdiğini seç.', 'Bitirdiğin her şehirde her kuralın kendi rekoru var.']),
  chase: m('chase', 2, true, 'kovalamaca kangal köpek chase dog', ['Bir Kangal izini sürer ve gittikçe hızlanır.', 'Durma; bulmaca ve beklemede köpek de oturur.', 'Yakalanmadan şehri bitir.']),
  rageCourses: m('rageCourses', 3, false, 'öfke parkurları parkur elle çizilmiş uzun zor rage courses'),
  powers: m('powers', 2, true, 'yetenek parkurları hava adımı çift dash adım dünya power dash ability', [
    'Hava Adımı ile havada tekrar zıpla ve dash hakkını yenile.',
    'Çift Dash ile yere inmeden bir kez daha dash at.',
    'Yere inince yeteneğin yenilenir.',
  ], { isNew: true }),
  challenges: m('challenges', 3, false, 'parkur kesit kısa madalya challenge usta efsane kabus kâbus evren gölge dünya bant kanat ışınlanma uçuş realm nightmare', ['Zor şehirlerden kesilmiş kısa parkurlar.', 'Süreni madalya sürelerinin altına indir.', 'Her parkurun en iyisi cihazında kalır.']),
  rooms: m('rooms', 3, true, 'kaçış odaları oda bulmaca anahtar sandık hazine ışınlanma kapı portal uçuş tüy kafa escape room puzzle key chest teleport flight', ['Her oda kapalı bir bulmaca: anahtarı bul, sandığı aç, gizli köprü belirsin.', 'Işınlanma kapıları eşine çıkar; hangisinin nereye gittiğini çöz. Tüy kısa bir uçuş verir.', 'Önce düşün, sonra koş: çıkışa en hızlı varan sıralamada öne geçer.']),
  chain: m('chain', 3, false, 'parkur zinciri usta efsane kabus kâbus can arka arkaya mücadele chain gauntlet master legend nightmare lives', ['Bir kademe seç: Usta, Efsane ya da Kâbus; o kademenin açık parkurları sırayla gelir.', 'Zincir boyunca beş canın var: her düşüş bir can götürür, son bayraktan devam edersin.', 'Hepsini bitir; toplam süren ve kalan canın kademenin rekoru olur.']),
  kumsaati: m('kumsaati', 3, true, 'kum saati zaman banka süre kesit haftalık sıralama hourglass sand time bank weekly sections', ['Haftanın kesitleri arka arkaya gelir; kum saati oynarken akar.', 'Her biten kesit süre ekler; kesitler başa dönünce eklenen süre azalır.', 'Kum bitince koşu biter: en çok kesiti bitiren haftanın sıralamasında öne geçer.']),
  rush: m('rush', 3, true, 'boss rush dövüş arena', ['Yendiğin boss’larla arka arkaya dövüşürsün.', 'Her boss’ta işareti bekle, yorulunca üstüne bas.', 'Kâbus, Çifte ve Kule daha sert çeşitlerdir.']),
  rushKabus: m('rushKabus', 3, true, 'kâbus kabus nightmare hızlı en yüksek kademe'),
  rushCifte: m('rushCifte', 3, true, 'çifte iki boss double'),
  tower: m('tower', 3, false, 'boss kule kat tırmanış hak can sonsuz tower climb floor lives endless', ['Yendiğin boss’larla kat kat tırmanırsın; o hafta herkes aynı kuleyi çıkar.', 'Her kat bir öncekinden hızlı, üç katta bir daha sert.', 'Üç hakkın var: düştükçe biri gider. Rekor çıktığın kat.']),
  kupa: m(
    'kupa',
    3,
    false,
    'bölge kupası kupa bölge marmara ege akdeniz iç anadolu karadeniz doğu güneydoğu madalya altın region cup trophy medal',
    ['Bir bölge seç: o bölgede bitirdiğin şehirlerden boss arenaları ve kesitler arka arkaya gelir.', 'Düşüş koşuyu bitirmez ama madalyayı düşürür: düşmeden Altın, en çok üç düşüşle Gümüş.', 'Yedi bölgenin kupasını topla; bölgede şehir bittikçe kupa büyür.'],
    { isNew: true },
  ),
  tour: m('tour', 3, true, 'speedrun tam tur yüzde otuz şehir', ['İlk defterin otuz şehri arka arkaya koşulur.', 'Tek süre tutulur; ara süreler gösterilir.', 'Aynalı tur ve Ayna Yolu da buradan açılır.']),
  aynaTour: m('aynaTour', 3, true, 'ayna tam tur aynalı speedrun mirror'),
  mirror: m('mirror', 2, false, 'ayna ters sağdan sola mirror', ['Şehir sağdan sola döner; rüzgâr da ters eser.', 'Hatıra yok; yalnız yol ve süre.', 'Ayna rekorun cihazında kalır.']),
  duel: m('duel', 1, false, 'düello yarış iki kişi duel versus', ['İki oyuncu aynı yolda yarışır.', 'Yan yana ya da sırayla; 1, 3 ya da 5 tur.', 'Şartları sen koyarsın: düşüş cezası, avantaj.'], { players: 2 }),
  coop: m('coop', 1, false, 'co-op birlikte iki kişi arkadaş ortak', ['İki yolcu aynı ekranda birlikte ilerler.', 'Biri düşerse ikisi de son bayraktan doğar.', 'Birbirinin omzuna zıplayarak yüksek yere çıkın.'], { players: 2 }),
  story: m('story', 1, false, 'hikaye hikâye gezi tanış konuş diyalog karakter sohbet şehir insanı story talk dialogue meet characters', ['Bir şehir seç; süre yok, düşüşün sayılmaz.', 'Bir şehir insanına yaklaşınca E ya da Enter’a bas (dokunmatikte “Konuş”), cevabını seç.', 'Üç soruyla üç yıldız topla; yıldızlar Defter → Tanıştıklarım’da durur.']),
  calm: m('calm', 1, false, 'sakin gezi keşif rahat fotoğraf ölümsüz calm explore relax', ['Bir şehir seç ve acele etmeden gez.', 'Düşüş sayılmaz, skor ve rekor yazılmaz.', 'Molada Fotoğraf Kipi ile kartpostal çek.']),
  gezgin: m('gezgin', 2, false, 'gezgin turu tohum rastgele kesit seed random maraton marathon', ['Bir tohum yaz ya da rastgele seç: herkes için aynı kesitler çıkar.', 'Kesitleri istediğin sırayla koş.', 'Hepsi bitince toplam süren tohumun rekoru olur; tohumu arkadaşına söyle.']),
  quiz: m('quiz', 1, false, 'bilmece bilgi yarışma soru test defter şehir quiz trivia', ['Bitirdiğin şehirlerden on soru: hatıra, boss, takma ad, defter sayfası.', 'Dört şehirden doğrusunu seç; hızlı yanıt bonus puan getirir.', 'İlk tam puan Mağaza parçası kazandırır.']),
  editor: m('editor', 1, false, 'düzenleyici harita yap çiz editor'),
  community: m('community', 1, false, 'topluluk harita galeri community'),
}

/** Izgaranın aileleri: renk ve şekil (renk körü için ikinci işaret) */
export type Family = 'yol' | 'meydan' | 'birlikte' | 'kesif'
export const FAMILY: Record<Family, { name: string; glyph: string; tone: string }> = {
  yol: { name: 'Yol', glyph: '◆', tone: 'var(--color-accent)' },
  // "Meydan Okuma" İngilizcede Mücadeleler kutucuğuyla aynı ("Challenges") okunuyordu: aile Arena (boss arenaları ve kupa)
  meydan: { name: 'Arena', glyph: '▲', tone: 'var(--color-coral)' },
  birlikte: { name: 'Birlikte', glyph: '●●', tone: 'var(--color-teal)' },
  kesif: { name: 'Keşfet ve Üret', glyph: '☾', tone: 'var(--color-accent-2)' },
}
export const FAMILY_ORDER: Family[] = ['yol', 'meydan', 'birlikte', 'kesif']

/** Izgaranın kutucukları */
export type TileId = 'kural' | 'sinir' | 'mucadele' | 'boss' | 'kupa' | 'speedrun' | 'duel' | 'coop' | 'kesif' | 'atolye'

export interface Tile {
  id: TileId
  name: string
  family: Family
  /** kutucuğun çeşitleri, ilki asıl mod; tek çeşitli kutucuk doğrudan açar, çoklusu ekranın içinde çeşit sayfasını */
  variants: ModeId[]
}

/** Kutucuk sırası (ızgaradaki sıra, aile aile): ilk dokuzu sayı tuşlarıyla odaklanır; Mücadeleler en başta (5 Aralık 2026, kullanıcı) */
export const TILES: Tile[] = [
  { id: 'mucadele', name: 'Mücadeleler', family: 'yol', variants: ['challenges', 'powers', 'rooms', 'chain', 'kumsaati'] },
  { id: 'kural', name: 'Kurallı Koşu', family: 'yol', variants: ['rules', 'cark', 'plus'] },
  { id: 'sinir', name: 'Sinir Bozucu', family: 'yol', variants: ['rage', 'chase', 'rageCourses'] },
  { id: 'speedrun', name: 'Speedrun', family: 'yol', variants: ['tour', 'aynaTour', 'mirror'] },
  { id: 'kupa', name: 'Bölge Kupası', family: 'meydan', variants: ['kupa'] },
  { id: 'boss', name: 'Boss Rush', family: 'meydan', variants: ['rush', 'rushKabus', 'rushCifte', 'tower'] },
  { id: 'duel', name: 'Düello', family: 'birlikte', variants: ['duel'] },
  { id: 'coop', name: 'Co-op', family: 'birlikte', variants: ['coop'] },
  { id: 'kesif', name: 'Keşfet', family: 'kesif', variants: ['story', 'calm', 'gezgin', 'quiz'] },
  { id: 'atolye', name: 'Atölye', family: 'kesif', variants: ['editor', 'community'] },
]
export const TILE_ORDER: TileId[] = TILES.map((t) => t.id)
export const tileById = (id: TileId) => TILES.find((t) => t.id === id)!
/** çeşidin kutucuğu (Bugün kartları hiçbir kutucukta değil: null) */
export const tileOf = (id: ModeId): Tile | null => TILES.find((t) => t.variants.includes(id)) ?? null

/** aramada büyük/küçük, Türkçe ünlü işareti ve ı/i farkı yok sayılır */
export const foldText = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i')

/** her sözcük metinlerin birinde geçmeli ("iki kişi" iki sözcüktür, ikisi de bulunmalı) */
export function matchesQuery(query: string, texts: string[]): boolean {
  const words = foldText(query).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = foldText(texts.join(' '))
  return words.every((w) => hay.includes(w))
}

/**
 * Arama: kutucuğun hangi çeşitleri bulunur. `texts(id)` çeşidin görünen metinleri (çevrilmiş ad, açıklama, rozet);
 * katalogdaki Türkçe ad ve `tags` her zaman eklenir. Kutucuğun kendi adı eşleşirse bütün çeşitleri sayılır.
 */
export function tileMatches(tile: Tile, query: string, texts: (id: ModeId) => string[] = () => [], tileTexts: string[] = []): ModeId[] {
  if (!query.trim() || matchesQuery(query, [tile.name, ...tileTexts])) return tile.variants
  return tile.variants.filter((id) => matchesQuery(query, [NAME[id], MODES[id].tags, ...texts(id)]))
}

/** sayı tuşu (1-9) → kutucuk; dokuzdan ötesi ve geçersiz tuş yok */
export function tileForDigit(key: string): TileId | null {
  return /^[1-9]$/.test(key) ? (TILE_ORDER[Number(key) - 1] ?? null) : null
}

export interface RecState {
  /** rekoru olan şehir sayısı */
  cities: number
  /** Kurallı Koşu ve Sinir Bozucu dışındaki kural rekorları */
  ruleRecords: number
  bossesBeaten: number
  rushNeeds: number
  rushPlayed: boolean
  dailyUsed: boolean
  /** bugünkü Üçlü'den biten parça sayısı (günlük dahil) */
  trioDone: number
  mirrorOpen: boolean
  mirrorDone: number
  challengeDone: number
  /** Bölge Kupası: açık bölge var mı, kaç bölgede kupa kazanıldı */
  kupaOpen?: boolean
  kupaWon?: number
  /** Günün Çeşitleri açık mı, bugün kaçı bitti */
  plusOpen?: boolean
  plusDone?: number
  /** "Devam Et" şeridindeki mod: tekrar önerilmez */
  last?: string | null
  /** ekranda zaten görünen modlar: önerilmez */
  skip?: ModeId[]
}

export interface Recommendation {
  id: ModeId
  /** Türkçe neden cümlesi (arayüz t() ile çevirir) */
  why: string
}

/** Oyuncunun durumuna göre en çok iki mod, öncelik sırasıyla */
export function recommend(s: RecState): Recommendation[] {
  const out: Recommendation[] = []
  const add = (id: ModeId, why: string) => {
    if (out.length < 2 && s.last !== id && !s.skip?.includes(id) && !out.some((r) => r.id === id)) out.push({ id, why })
  }
  if (s.cities === 0) {
    add('daily', 'Her gün herkese aynı şehir ve kural. Günde tek hak.')
    add('coop', 'İki kişi tek klavyede, Şehir Yolu’ndan başla.')
    return out
  }
  if (!s.dailyUsed) add('daily', 'Bugünün meydan okuması seni bekliyor.')
  if (s.trioDone > 0 && s.trioDone < 3) add('trio', 'Günün Üçlüsü’nden {n}/3 bitti. Kalanı serbest tekrar.')
  if (s.bossesBeaten >= s.rushNeeds && !s.rushPlayed) add('rush', 'Yendiğin boss’lar arka arkaya. İlk rekorunu yaz.')
  if (s.kupaOpen && !s.kupaWon) add('kupa', 'Bir bölgenin şehirleri arka arkaya: ilk kupanı kazan.')
  if (s.plusOpen && !s.plusDone) add('plus', 'Bugünün üç yeni parkuru hazır: Sabah, Öğle, Gece.')
  if (s.cities <= 5 && s.ruleRecords === 0) add('rules', 'İlk şehrini bitirdin: şimdi kuralı sen seç.')
  if (s.mirrorOpen && s.mirrorDone === 0) add('mirror', 'Otuz şehir bitti: bu sefer sağdan sola.')
  if (s.challengeDone === 0 && s.cities >= 3) add('challenges', 'Zor şehirlerin en sıkı yerleri, kısa parkurlarda.')
  if (s.trioDone === 0) add('trio', 'Günün Üçlüsü: meydan okuma, mücadele ve boss.')
  add('rules', 'Bitirdiğin şehri yeni bir kuralla yeniden koş.')
  return out
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Oklarla gezinti: kutucuk kutularından, `from` kutucuğundan verilen yöne en yakın komşunun sırası.
 * Sol/sağ DOM sırasında bir adım; yukarı/aşağı bir alt/üst satırda yatayda en yakın kutucuk.
 * Komşu yoksa `from` döner.
 */
export function neighbor(boxes: Box[], from: number, dir: 'left' | 'right' | 'up' | 'down'): number {
  if (dir === 'left') return Math.max(0, from - 1)
  if (dir === 'right') return Math.min(boxes.length - 1, from + 1)
  const cur = boxes[from]
  if (!cur) return from
  const cx = cur.x + cur.w / 2
  const cy = cur.y + cur.h / 2
  const sign = dir === 'down' ? 1 : -1
  let rowY: number | null = null
  let best = from
  let bestDx = Infinity
  const rows = boxes
    .map((b, i) => ({ i, dy: (b.y + b.h / 2 - cy) * sign, dx: Math.abs(b.x + b.w / 2 - cx) }))
    .filter((r) => r.dy > cur.h / 2)
    .sort((a, b) => a.dy - b.dy)
  for (const r of rows) {
    if (rowY === null) rowY = r.dy
    if (r.dy - rowY > cur.h / 2) break
    if (r.dx < bestDx) ((bestDx = r.dx), (best = r.i))
  }
  return best
}
