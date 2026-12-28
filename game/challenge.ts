/**
 * Zorlu bölüm kuralı (15 Aralık 2026, kullanıcı: "yeni bölümler ekledikçe artık hep challenge işler olsun: zamanlamalı
 * atlamalar, üst üste tam zamanında zıplama, daha kafa yoran bölümler; bu artık zorunlu"). Bu listeye giren her şehir
 * (`scripts/new-city.ts` yeni şehri kendisi ekler) Zor ya da Çok Zor etiketlidir, haritasında en az `ZORLU_MIN.chimneys`
 * duvar sekmesi bacası (baca sekmesi, `CHIMNEY` sim.ts) ve en az `ZORLU_MIN.timing` zamanlama nesnesi vardır.
 * Denetim: `scripts/city-check.ts` ve `tests/sim.test.ts`. Adil kalır: zayıf oyuncu botu yine geçer (`audit-difficulty`).
 */
export const ZORLU: readonly string[] = [
  'chicago',
  'hongkong',
  'reykjavik',
  'neworleans',
  'singapur',
  'edinburgh',
  'honolulu',
  'kathmandu',
  'petra',
  'kopenhag',
  'dubrovnik',
  'sevilla',
  'krakov',
  'quebec',
  'cartagena',
  'valparaiso',
  'hanoi',
  'isfahan',
  'dubai',
  'floransa',
  'salzburg',
  'bergen',
  'porto',
  'montevideo',
  'oaxaca',
  'vancouver',
  'sanghay',
  'varanasi',
  'taipei',
  'stokholm',
  'bruksel',
  'zurih',
  'kito',
  'toronto',
  'lapaz',
  'osaka',
  'ulanbator',
  'manila',
  'siemreap',
  'pisa',
  'nurnberg',
  'cenevre',
  'houston',
  'uyuni',
  'nazca',
  'baku',
  'sian',
  'kanazawa',
  'dunhuang',
  'napoli',
  'dublin',
  'valensiya',
  'losangeles',
  'panama',
  'montreal',
  'chongqing',
  'yogyakarta',
  'tiflis',
  'kualalumpur',
  'oslo',
  'valletta',
  'bern',
  'karlovyvary',
  'guanajuato',
  'ushuaia',
  'sanjose',
  'agra',
  'harbin',
  'chiangmai',
  'selanik',
  'mostar',
  'brugge',
  'merida',
  'bogota',
  'albuquerque',
  'paro',
  'siraz',
  'mumbai',
  'nara',
]

/**
 * 16 Aralık 2026 (kullanıcı: "yeni haritalar düz bir çizgi gibi ilerlemesin, hep zor detaylar çıksın, tek düze olmasın"):
 * baca ve zamanlama alt sınırı yükseldi; zamanlama nesneleri en az `kinds` türden gelir (aynı fikir tekrar etmez) ve
 * meydan kapısına dek, başlangıçtan `CALM_GRACE` sütun sonra, hiçbir engel (zamanlama nesnesi, diken, su, düşman, yay,
 * halka, halat, çukur) içermeyen düz yol en çok `calm` sütun sürer.
 */
export const ZORLU_MIN = { chimneys: 4, timing: 24, kinds: 5, calm: 30 }

/**
 * 17 Aralık 2026 (kullanıcı: "çok çok çok zor olsun, oynaması hep mantık ve zamanlama getirsin, çözerek geçsin, bazı detaylar
 * hariç oradan kaçarak geçemesin; artık yeni eklenecek her harita çok zor olacak, kolay bölüm yok, sınırlarını zorla"):
 * bu tarihten sonra eklenen her şehir `COK_ZOR` listesine girer (`new-city.ts` ekler) ve `COK_ZOR_MIN` ölçütünü sağlar.
 * ZORLU'nun üstüne biner: daha çok baca, daha çok zamanlama, daha çok tür, düz yol en çok 16 sütun. Ayrıca her şehirde en az
 * `gates` kapı (anahtar kapısı `D`, açılır köprü `,`, ritim ya da renk bloğu, evren kapısı `0`...) bulmacayı çözmeden geçilmez kılar.
 */
export const COK_ZOR: readonly string[] = [
  'reykjavik',
  'neworleans',
  'singapur',
  'edinburgh',
  'honolulu',
  'kathmandu',
  'petra',
  'kopenhag',
  'dubrovnik',
  'sevilla',
  'krakov',
  'quebec',
  'cartagena',
  'valparaiso',
  'hanoi',
  'isfahan',
  'dubai',
  'floransa',
  'salzburg',
  'bergen',
  'porto',
  'montevideo',
  'oaxaca',
  'vancouver',
  'sanghay',
  'varanasi',
  'taipei',
  'stokholm',
  'bruksel',
  'zurih',
  'kito',
  'toronto',
  'lapaz',
  'osaka',
  'ulanbator',
  'manila',
  'siemreap',
  'pisa',
  'nurnberg',
  'cenevre',
  'houston',
  'uyuni',
  'nazca',
  'baku',
  'sian',
  'kanazawa',
  'dunhuang',
  'napoli',
  'dublin',
  'valensiya',
  'losangeles',
  'panama',
  'montreal',
  'chongqing',
  'yogyakarta',
  'tiflis',
  'kualalumpur',
  'oslo',
  'valletta',
  'bern',
  'karlovyvary',
  'guanajuato',
  'ushuaia',
  'sanjose',
  'agra',
  'harbin',
  'chiangmai',
  'selanik',
  'mostar',
  'brugge',
  'merida',
  'bogota',
  'albuquerque',
  'paro',
  'siraz',
  'mumbai',
  'nara',
]
export const COK_ZOR_MIN = { chimneys: 6, timing: 40, kinds: 7, calm: 16 }
/** başlangıçta güvenli öğretim payı (sütun) */
export const CALM_GRACE = 24

/** zamanlama isteyen karolar: hareketli platform, çatlak taş, ok, ritim ve renk blokları, araç, köprü, dişli, vals, bambu, uçurtma, fünikiler (Ç), sarkaç halat (ö Ö), tokmak, horon */
// states.ts: yankı kapısı, kum saati, hafıza taşı, mıknatıs taşı, ters yerçekimi kapısı ve yaprak zamanlama; plaka, boy ve kutup kapısı ile delik engel sayılır
// guard stones (é É) count as timing (they swap on every jump); the bell puzzle (ß Š ø) is an obstacle
// seesaw pivot (ï Ï) counts as timing (creak / hard landing); the beam parts and planks below are obstacles (HAZARD), not timing
// wonders.ts: top, baloncuk, kanca, yelkenli taş, buz bloğu, ateş ve fener zamanlama; ray, boya, gül, yansı ve izafiyet engel sayılır
// marvels.ts: şemsiye, balon, mochi, kilit taşı, yılanın başı, yay, vitray ve takas yıldızı zamanlama; altın, dantel, yılan yolu ve dekor engel sayılır
const TIMING = new Set([...'MNX><[]_-/,çşığü`YHJ{}ÇöÖïÏâûÛéÉÁôêÊìÌàÓčČēŝŴŌŊŋūőŐńťŹĵĴřĎ'])
/** engel sayılan öbür karolar: diken, su, dash ve kanat halkası, yay, uçuş tüyü, düşmanlar, halat, bant, kapılar, evren taşları */
const HAZARD = new Set([...'^v~W*S9O4efhcuxjyULR78123()0ëŞĞñÑÜÄßŠøáòóíÍžīąęįųĄĘĮŏĝůŵĭĩĬōġĠņŅļźŘśŚ'])
const SOLID = new Set([...'#iI'])
/** bacanın duvarı sayılanlar: katı taş ve nefes bacasının yüzleri (kapalı hâlindeki açıklık ölçülür) */
const WALL = new Set([...SOLID, 'û', 'Û'])

export interface ChallengeCount {
  /** en az 4 karo yüksek, içi 1-3 karo geniş, iki yanı duvar olan dikey geçit */
  chimneys: number
  timing: number
  /** farklı zamanlama karosu türü */
  kinds: number
  /** başlangıç payından sonra meydan kapısına dek en uzun engelsiz sütun dizisi ve başladığı sütun */
  calm: number
  calmAt: number
}

/** Haritadaki bacaları ve zamanlama karolarını sayar (saf; harita satırları eşit boyda olmayabilir) */
export function challengeOf(map: string[]): ChallengeCount {
  const at = (r: number, c: number) => map[r]?.[c] ?? ' '
  // satır satır "duvar | 1-3 boşluk | duvar" aralıkları; aynı sütunlarda art arda en az 4 satır sürenler baca
  const runs = new Map<string, number>()
  let chimneys = 0
  for (let r = 0; r < map.length; r++) {
    const row = map[r]
    const seen = new Set<string>()
    for (let c = 0; c < row.length; c++) {
      if (!WALL.has(at(r, c)) || WALL.has(at(r, c + 1))) continue
      let w = 0
      while (w < 4 && !WALL.has(at(r, c + 1 + w))) w++
      if (w < 1 || w > 3 || !WALL.has(at(r, c + 1 + w))) continue
      const key = `${c}:${w}`
      seen.add(key)
      const n = (runs.get(key) ?? 0) + 1
      runs.set(key, n)
      if (n === 4) chimneys++
    }
    for (const k of [...runs.keys()]) if (!seen.has(k)) runs.delete(k)
  }
  let timing = 0
  const kinds = new Set<string>()
  for (const row of map)
    for (const ch of row)
      if (TIMING.has(ch)) {
        timing++
        kinds.add(ch)
      }
  // düz yol: sütunda engel yoksa ve alt altı satırda zemin varsa (yoksa çukurdur, engel sayılır)
  const cols = Math.max(0, ...map.map((r) => r.length))
  const gate = Math.max(-1, ...map.map((r) => r.indexOf('@')))
  const end = gate > 0 ? gate : cols
  let run = 0
  let calm = 0
  let calmAt = 0
  for (let c = CALM_GRACE; c < end; c++) {
    let busy = false
    let floor = false
    for (let r = 0; r < map.length && !busy; r++) {
      const ch = at(r, c)
      if (TIMING.has(ch) || HAZARD.has(ch)) busy = true
      if (r >= map.length - 6 && SOLID.has(ch)) floor = true
    }
    run = busy || !floor ? 0 : run + 1
    if (run > calm) {
      calm = run
      calmAt = c - run + 1
    }
  }
  return { chimneys, timing, kinds: kinds.size, calm, calmAt }
}
