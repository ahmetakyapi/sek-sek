import type { LevelDef } from './types'

type Difficulty = LevelDef['difficulty']

/**
 * Madalyalar (altın, gümüş, bronz; sn): her şehrin kusursuz koşusundan hesaplanır, elle yazılmaz.
 *   altın = çözücü süresi × 1,2 + insan paylı boss botunun süresi × 1,0 · gümüş = altın × 1,3 · bronz = altın × 1,75
 * dünya defterlerinde (Avrupa, Amerika, Asya) çarpanlar zorluğa göre daha bol: `WORLD_PAY`.
 * hepsi 5 saniyeye yuvarlanır ve levels.ts'teki eski süreden uzun olmaz (16 Kasım 2026: madalyalar kısaltıldı; 1 Aralık 2026,
 * kullanıcı: altın daha zor alınsın, 1,4 / 1,1 çarpanları 1,2 / 1,0 oldu).
 * Çözücü süresi `npx tsx scripts/solver-time.ts <şehir>`, boss süresi `npx tsx scripts/bossbot.ts <şehir>` ("insan paylı").
 * Haritası ya da boss'u değişen şehirde ikisini yeniden ölç (tests/antiCheat.test.ts de SOLVER_TIME'ı kullanır).
 */
/** çözücünün çıkışa vardığı süre (sn; boss'suz, düşman ve ok kapalı): `solver-time.ts` son satırındaki "meydan yolu dahil" toplam.
 *  Yalnız yol toplamı yazılan şehirlerde altın meydan yolunu saymıyordu (1 Ocak 2027: 25 dünya şehri düzeltildi). */
export const SOLVER_TIME: Record<string, number> = {
  istanbul: 61.1, edirne: 53.0, kocaeli: 51.3, bursa: 53.6, eskisehir: 52.6, canakkale: 52.6, izmir: 56.1,
  antalya: 52.7, ankara: 73.6, konya: 74.7, nevsehir: 95.2, kayseri: 53.1, adana: 52.6, hatay: 56.1,
  gaziantep: 71.6, sanliurfa: 48.6, diyarbakir: 52.5, mardin: 67.2, malatya: 53.1, corum: 58.2, sinop: 56.4,
  ordu: 63.8, trabzon: 58.8, sivas: 65.0, van: 58.3, erzurum: 72.2, ardahan: 60.7, amasya: 93.7, mugla: 66.5,
  bayburt: 81.3, rize: 56.7, artvin: 68.5, kars: 60.1, bitlis: 58.7, agri: 72.0, giresun: 66.2, tokat: 69.9, denizli: 61.7, zonguldak: 77.8, mersin: 62.7, karabuk: 65.0,
  aydin: 62.6,
  balikesir: 50.0,
  elazig: 64.1,
  afyon: 65.6,
  bingol: 53.0,
  adiyaman: 64.9,
  kastamonu: 65.2,
  kutahya: 58.1,
  samsun: 73,
  isparta: 60.6,
  kahramanmaras: 59.1,
  manisa: 65.5,
  bolu: 76.9,
  erzincan: 69.7,
  tekirdag: 63.2,
  gumushane: 79.4,
  tunceli: 74.4,
  burdur: 59.2,
  aksaray: 74.2,
  hakkari: 80.8,
  sakarya: 72.9,
  usak: 78.8,
  nigde: 81.3,
  siirt: 82.9,
  kirklareli: 65.9,
  yozgat: 94.1,
  karaman: 88.1,
  batman: 80.1,
  bilecik: 70.6,
  cankiri: 76.4,
  igdir: 84.3,
  osmaniye: 101.5,
  duzce: 69.5,
  kirsehir: 74.9,
  mus: 83.5,
  kilis: 85.0,
  yalova: 67.1,
  bartin: 66.1,
  kirikkale: 86.8,
  sirnak: 96.1,
  atina: 85.8,
  roma: 72.6,
  paris: 92.3,
  amsterdam: 75.6,
  prag: 90.5,
  viyana: 79.7,
  barselona: 100.9,
  lizbon: 99.3,
  londra: 90.3,
  berlin: 119.5,
  venedik: 86.3,
  budapeste: 97.9,
  newyork: 102.2,
  meksiko: 104.4,
  havana: 89.7,
  rio: 100.9,
  buenosaires: 87.0,
  cusco: 86.6,
  tokyo: 115.7, // tren hızlandı, nehir kısaldı (çözücü 107,4); madalya daralmasın
  kyoto: 109.4, // nehir kısaldı (çözücü 105,1); madalya daralmasın
  seul: 105.2,
  pekin: 124.7, // 1 Ocak 2027: harita kısaldı, ölçülen 117.4; eski değer durur (semerkant gibi)
  bangkok: 104.5, // 1 Ocak 2027: harita kısaldı, ölçülen 102.9; eski değer durur
  semerkant: 106.2, // 1 Ocak 2027: harita kısaldı, ölçülen 99.7 (meydan yolu dahil); kazanılmış madalya düşmesin diye eski değer durur
  sanfrancisco: 88.4,
  jaipur: 90.6,
  hongkong: 124.8,
  chicago: 104.8,
  reykjavik: 121.8,
  neworleans: 122.1,
  singapur: 158.8,
  edinburgh: 179.9,
  honolulu: 173.8, // npx tsx scripts/solver-time.ts honolulu
  kathmandu: 157.7,
  petra: 137.6,
  kopenhag: 87.2, // npx tsx scripts/solver-time.ts kopenhag
  dubrovnik: 119.2,
  sevilla: 120.5, // npx tsx scripts/solver-time.ts sevilla
  krakov: 109.7, // npx tsx scripts/solver-time.ts krakov
  quebec: 110.5, // npx tsx scripts/solver-time.ts quebec
  cartagena: 192.8, // npx tsx scripts/solver-time.ts cartagena
  valparaiso: 115.1, // npx tsx scripts/solver-time.ts valparaiso
  hanoi: 116.5,
  isfahan: 107.8,
  dubai: 127.6,
  floransa: 137.5, // sum of per-part solver replays (whole-map solver-time.ts timed out under machine load)
  salzburg: 123, // npx tsx scripts/solver-time.ts salzburg
  bergen: 99.5, // npx tsx scripts/solver-time.ts bergen
  porto: 154.3,
  montevideo: 127, // npx tsx scripts/solver-time.ts montevideo (126.4)
  oaxaca: 177.2, // halat alçaldı (çözücü 172,2); madalya daralmasın
  vancouver: 143.7, // tekne yolu kısaldı, halkalar düzleşti (çözücü 129,4); madalya daralmasın
  sanghay: 121.7, // npx tsx scripts/solver-time.ts sanghay
  varanasi: 153.9, // npx tsx scripts/solver-time.ts varanasi
  taipei: 140, // npx tsx scripts/solver-time.ts taipei
  stokholm: 133, // npx tsx scripts/solver-time.ts stokholm (road 109.2 + square road 23.8)
  bruksel: 135.1, // npx tsx scripts/solver-time.ts bruksel (road 117.5 + square road 17.6); 1 Ocak 2027 measured shorter after the map eased, kept so the gold time does not get tighter
  zurih: 136.4, // npx tsx scripts/solver-time.ts zurih (road 120.3 + square road 16.1); 1 Ocak 2027 measured 130.5 after spikes were removed, kept so the gold time does not get tighter
  kito: 133.4, // npx tsx scripts/solver-time.ts kito (road 116.6 + square road 16.8)
  toronto: 127.2, // npx tsx scripts/solver-time.ts toronto (road 112.2 + square road 15.0)
  lapaz: 122.3, // npx tsx scripts/solver-time.ts lapaz (road 102.5 + square road 19.8)
  osaka: 137.3, // npx tsx scripts/solver-time.ts osaka (road 120.5 + square road 16.8)
  ulanbator: 139.6, // npx tsx scripts/solver-time.ts ulanbator (road 105.7 + square road 33.9)
  manila: 124.5, // npx tsx scripts/solver-time.ts manila (road 101.8 + square road 22.7)
  siemreap: 111.7, // npx tsx scripts/solver-time.ts siemreap (road 95.0 + square road 16.7)
  pisa: 128.9, // npx tsx scripts/solver-time.ts pisa (road 104.2 + square road 24.7)
  nurnberg: 135.5, // npx tsx scripts/solver-time.ts nurnberg (road 113.2 + square road 22.3)
  cenevre: 130.9, // npx tsx scripts/solver-time.ts cenevre (yol 98.7 + meydan yolu 32.2)
  houston: 137.3, // npx tsx scripts/solver-time.ts houston (road 114.9 + square road 22.4)
  uyuni: 126.7, // npx tsx scripts/solver-time.ts uyuni (road 108.8 + square road 17.9)
  nazca: 116, // npx tsx scripts/solver-time.ts nazca (road 99.3 + square road 16.7)
  baku: 144,
  sian: 124, // npx tsx scripts/solver-time.ts sian (road 100.6 + square road 23.4)
  kanazawa: 139.4, // npx tsx scripts/solver-time.ts kanazawa (road 116.8 + square road 22.6)
  dunhuang: 133.8, // npx tsx scripts/solver-time.ts dunhuang (yol 112.5 + meydan yolu 21.3)
  napoli: 127.9, // npx tsx scripts/solver-time.ts napoli (road 107.7 + square road 20.3)
  dublin: 121.4, // npx tsx scripts/solver-time.ts dublin (road 101.7 + square road 19.7)
  valensiya: 130.4, // npx tsx scripts/solver-time.ts valensiya (road 104.3 + square road 26.2)
  losangeles: 136.8, // npx tsx scripts/solver-time.ts losangeles (road 115.8 + square road 21.0); since the bar's longer grab the search finds 141.4, the shorter road is still open
  panama: 135.1, // node scripts/run.mjs scripts/solver-time.ts panama (road 98.1 + square road 37.0)
  montreal: 124.9, // npx tsx scripts/solver-time.ts montreal (road 104.7 + square road 20.2)
  chongqing: 121.5, // npx tsx scripts/solver-time.ts chongqing (road 97.5 + square road 23.9)
  yogyakarta: 116.3, // node scripts/run.mjs scripts/solver-time.ts yogyakarta (road 90.2 + square road 26.1)
  tiflis: 139.9,
  kualalumpur: 124.6, // node scripts/run.mjs scripts/solver-time.ts kualalumpur (road 104.2 + square road 20.4)
  oslo: 86.6, // node scripts/run.mjs scripts/solver-time.ts oslo (road 67.4 + square road 19.2)
  valletta: 121.9, // node scripts/run.mjs scripts/solver-time.ts valletta (road 98.6 + square road 23.3)
  bern: 114.3,
  karlovyvary: 116.2, // node scripts/run.mjs scripts/solver-time.ts karlovyvary (road 94.4 + square road 21.8)
  guanajuato: 105.8, // solver-time.ts guanajuato (path total incl. the square road)
  ushuaia: 107.3, // solver-time.ts ushuaia (path total incl. the square road)
  sanjose: 105.2, // node scripts/run.mjs scripts/solver-time.ts sanjose (road 86.6 + square road 18.6)
  agra: 110.8, // solver-time.ts agra (path total incl. the square road)
  harbin: 103.1, // node scripts/run.mjs scripts/solver-time.ts harbin (road 86.9 + square road 16.2)
  chiangmai: 134.6, // solver-time.ts chiangmai, shortest of three runs per part (road 111.6 + square road 23.0)
  selanik: 115.7, // node scripts/run.mjs scripts/solver-time.ts selanik (road 88.2 + square road 27.5)
  mostar: 100, // node scripts/run.mjs scripts/solver-time.ts mostar (97.1 after the lower bridge ledge; kept so the medal does not tighten)
  brugge: 91.7, // node scripts/run.mjs scripts/solver-time.ts brugge (road 72.2 + square road 19.4)
  merida: 103, // node scripts/run.mjs scripts/solver-time.ts merida (road 82.2 + square road 20.8)
  bogota: 117.8, // node scripts/run.mjs scripts/solver-time.ts bogota (road 95.0 + square road 22.8)
  albuquerque: 123.3, // node scripts/run.mjs scripts/solver-time.ts albuquerque (road 103.5 + square road 19.8)
  paro: 105.6, // node scripts/run.mjs scripts/solver-time.ts paro (road 81.6 + square road 24.0)
  siraz: 112.1, // node scripts/run.mjs scripts/solver-time.ts siraz (road 84.5 + square road 27.6)
  mumbai: 111.2, // node scripts/run.mjs scripts/solver-time.ts mumbai (road 88.2 + square road 23.0)
  nara: 110.6, // node scripts/run.mjs scripts/solver-time.ts nara (road 95.4 + square road 15.2)
}

/**
 * Hile sınırının süresi, madalya süresinden ayrı tutulan şehirler (sn): çözücünün ilk bulduğu yol buralarda en kısadan çok uzundur,
 * `SOLVER_TIME`'ın yarısı gerçek hızlı koşuyu reddedebilirdi (`lib/antiCheat.ts` `cityFloorMs`).
 */
export const FLOOR_TIME: Record<string, number> = { cartagena: 114.1, oaxaca: 127, porto: 120.7 }

/** insan paylı boss botunun boss'u yendiği süre (sn) */
export const BOSS_TIME: Record<string, number> = {
  // 5 Aralık 2026: yeni boss hareketleri (sweep, rain, volley) alan Edirne, Ankara, Nevşehir, Kayseri, Sivas, Erzurum yeniden ölçüldü
  istanbul: 17, edirne: 15, kocaeli: 17, bursa: 17, eskisehir: 14, canakkale: 16, izmir: 19, antalya: 22,
  ankara: 19, konya: 19, nevsehir: 16, kayseri: 23, adana: 23, hatay: 26, gaziantep: 14, sanliurfa: 36,
  diyarbakir: 22, mardin: 43, corum: 38, malatya: 29, sinop: 45, ordu: 54, trabzon: 47, sivas: 27, van: 25, erzurum: 27,
  ardahan: 31, amasya: 27, mugla: 29, bayburt: 60, rize: 36, artvin: 37, kars: 22, bitlis: 25, agri: 64,
  giresun: 21, tokat: 25,
  denizli: 28,
  zonguldak: 33,
  mersin: 34,
  karabuk: 25,
  aydin: 39,
  balikesir: 51,
  elazig: 46,
  afyon: 41,
  bingol: 28,
  adiyaman: 21,
  kastamonu: 50,
  kutahya: 30,
  samsun: 33,
  isparta: 26,
  kahramanmaras: 32,
  manisa: 28,
  bolu: 32,
  erzincan: 37,
  tekirdag: 22,
  gumushane: 22,
  tunceli: 52,
  burdur: 15,
  aksaray: 25,
  hakkari: 26,
  sakarya: 29,
  usak: 19,
  nigde: 46,
  siirt: 31,
  kirklareli: 16,
  yozgat: 22,
  karaman: 26,
  batman: 32,
  bilecik: 16,
  cankiri: 23,
  igdir: 54,
  osmaniye: 20,
  duzce: 18,
  kirsehir: 22,
  mus: 42,
  kilis: 26,
  yalova: 15,
  bartin: 14,
  kirikkale: 26,
  sirnak: 33,
  atina: 25,
  roma: 28,
  paris: 30,
  amsterdam: 25,
  prag: 25,
  viyana: 32,
  barselona: 20,
  lizbon: 23,
  londra: 36,
  berlin: 32,
  venedik: 24,
  budapeste: 30,
  newyork: 21,
  meksiko: 18,
  havana: 16,
  rio: 27,
  buenosaires: 47,
  cusco: 30,
  tokyo: 25,
  kyoto: 27,
  seul: 19,
  pekin: 33,
  bangkok: 23,
  semerkant: 34,
  sanfrancisco: 51,
  jaipur: 27,
  hongkong: 20,
  chicago: 54,
  reykjavik: 27,
  neworleans: 54,
  singapur: 28,
  edinburgh: 43, // npx tsx scripts/bossbot.ts edinburgh ("insan paylı")
  honolulu: 33, // npx tsx scripts/bossbot.ts honolulu ("insan paylı")
  kathmandu: 32,
  petra: 37,
  kopenhag: 28, // bossbot "insan paylı"
  dubrovnik: 34,
  sevilla: 28, // npx tsx scripts/bossbot.ts sevilla ("insan paylı")
  krakov: 30, // npx tsx scripts/bossbot.ts krakov ("insan paylı"; 21 Aralık 2026 kalkan tek plakaya indi: 41 → 30)
  quebec: 29, // npx tsx scripts/bossbot.ts quebec ("insan paylı")
  cartagena: 41, // npx tsx scripts/bossbot.ts cartagena ("insan paylı")
  valparaiso: 35, // npx tsx scripts/bossbot.ts valparaiso ("insan paylı")
  hanoi: 27, // npx tsx scripts/bossbot.ts hanoi ("insan paylı")
  isfahan: 30,
  dubai: 38,
  floransa: 21, // npx tsx scripts/bossbot.ts floransa ("insan paylı")
  salzburg: 21, // npx tsx scripts/bossbot.ts salzburg ("insan paylı")
  bergen: 21, // npx tsx scripts/bossbot.ts bergen ("insan paylı")
  porto: 32, // npx tsx scripts/bossbot.ts porto ("insan paylı")
  montevideo: 20, // npx tsx scripts/bossbot.ts montevideo (insan paylı 20 sn)
  oaxaca: 25, // npx tsx scripts/bossbot.ts oaxaca ("insan paylı"; 21 Aralık 2026 yaratıklar sıra hâlinde yürür: 40 → 25)
  vancouver: 22, // npx tsx scripts/bossbot.ts vancouver ("insan paylı")
  sanghay: 20, // npx tsx scripts/bossbot.ts sanghay ("insan paylı")
  varanasi: 22, // npx tsx scripts/bossbot.ts varanasi ("insan paylı")
  taipei: 19, // npx tsx scripts/bossbot.ts taipei ("insan paylı")
  stokholm: 27, // npx tsx scripts/bossbot.ts stokholm
  bruksel: 39, // npx tsx scripts/bossbot.ts bruksel
  zurih: 22, // npx tsx scripts/bossbot.ts zurih
  kito: 29, // npx tsx scripts/bossbot.ts kito
  toronto: 26, // npx tsx scripts/bossbot.ts toronto
  lapaz: 26, // npx tsx scripts/bossbot.ts lapaz
  osaka: 29, // npx tsx scripts/bossbot.ts osaka
  ulanbator: 35, // npx tsx scripts/bossbot.ts ulanbator
  manila: 23, // npx tsx scripts/bossbot.ts manila
  siemreap: 30, // npx tsx scripts/bossbot.ts siemreap
  pisa: 25, // npx tsx scripts/bossbot.ts pisa
  nurnberg: 28, // npx tsx scripts/bossbot.ts nurnberg (11 of 12 seeds 25-39 s without a fall; seed 7 falls three times, 103 s)
  cenevre: 25, // npx tsx scripts/bossbot.ts cenevre
  houston: 24, // npx tsx scripts/bossbot.ts houston (24.0, 0 falls)
  uyuni: 21, // npx tsx scripts/bossbot.ts uyuni: seeds 1-3 give 20; seed 7 dies once and restarts (27)
  nazca: 25, // npx tsx scripts/bossbot.ts nazca
  baku: 26, // npx tsx scripts/bossbot.ts baku
  sian: 26, // npx tsx scripts/bossbot.ts sian: no deaths, human-paced bots 26
  kanazawa: 24, // npx tsx scripts/bossbot.ts kanazawa: no deaths, human-paced bots 23 and 23
  dunhuang: 32, // npx tsx scripts/bossbot.ts dunhuang
  napoli: 35, // npx tsx scripts/bossbot.ts napoli (human pace 35, weak 24)
  dublin: 30, // npx tsx scripts/bossbot.ts dublin: no deaths, human-paced bots 30 and 28
  valensiya: 40, // node scripts/run.mjs scripts/bossbot.ts valensiya (human-paced bot, seed 7)
  losangeles: 25, // npx tsx scripts/bossbot.ts losangeles: no deaths for the human-paced bot (25), its weak twin 34
  panama: 26,
  montreal: 29, // npx tsx scripts/bossbot.ts montreal (human pace 29, weak 30)
  chongqing: 30,
  yogyakarta: 27, // bossbot.ts yogyakarta (human pace 27, weak 27)
  tiflis: 44, // npx tsx scripts/bossbot.ts tiflis (human pace 44, weak 30)
  kualalumpur: 18, // npx tsx scripts/bossbot.ts kualalumpur (human pace 18, weak 21)
  oslo: 29, // node scripts/run.mjs scripts/bossbot.ts oslo ("insan paylı")
  valletta: 21, // node scripts/run.mjs scripts/bossbot.ts valletta ("insan paylı")
  bern: 25, // node scripts/run.mjs scripts/bossbot.ts bern ("insan paylı")
  karlovyvary: 30, // node scripts/run.mjs scripts/bossbot.ts karlovyvary ("insan paylı")
  guanajuato: 30, // node scripts/run.mjs scripts/bossbot.ts guanajuato ("insan paylı")
  ushuaia: 18, // node scripts/run.mjs scripts/bossbot.ts ushuaia ("insan paylı")
  sanjose: 36, // node scripts/run.mjs scripts/bossbot.ts sanjose ("insan paylı")
  agra: 28, // node scripts/run.mjs scripts/bossbot.ts agra ("insan paylı")
  harbin: 27, // node scripts/run.mjs scripts/bossbot.ts harbin ("insan paylı")
  chiangmai: 22, // node scripts/run.mjs scripts/bossbot.ts chiangmai ("insan paylı")
  selanik: 28, // node scripts/run.mjs scripts/bossbot.ts selanik ("insan paylı")
  mostar: 22, // node scripts/run.mjs scripts/bossbot.ts mostar ("insan paylı")
  brugge: 31, // node scripts/run.mjs scripts/bossbot.ts brugge ("insan paylı")
  merida: 21, // node scripts/run.mjs scripts/bossbot.ts merida ("insan paylı")
  bogota: 32, // node scripts/run.mjs scripts/bossbot.ts bogota ("insan paylı": 26 and 37 in two runs)
  albuquerque: 28, // node scripts/run.mjs scripts/bossbot.ts albuquerque ("insan paylı")
  paro: 26, // node scripts/run.mjs scripts/bossbot.ts paro ("insan paylı")
  siraz: 24, // node scripts/run.mjs scripts/bossbot.ts siraz ("insan paylı")
  mumbai: 36, // node scripts/run.mjs scripts/bossbot.ts mumbai ("insan paylı")
  nara: 22, // node scripts/run.mjs scripts/bossbot.ts nara ("insan paylı")
}

const up5 = (s: number) => Math.ceil(s / 5) * 5

/**
 * Dünya defterlerinde insan payı zorluğa göre açılır [çözücü çarpanı, boss çarpanı] (29 Aralık 2026, kullanıcı: "Valencia zordu,
 * altın baya zor"): çözücü bulmacayı bilerek ve hiç beklemeden geçer, zor şehirde bu payın karşılığı daha uzundur.
 */
const WORLD_PAY: Record<Difficulty, [number, number]> = { Kolay: [1.25, 1], Orta: [1.25, 1], Zor: [1.3, 1.1], 'Çok Zor': [1.35, 1.15] }

/** şehrin madalyaları: ölçüm varsa formülden, yoksa eskisi. `world`: dünya şehrinin zorluğu; Türkiye'de süre eskisinden uzun olmaz */
export function medalsFor(id: string, old: [number, number, number], world?: Difficulty): [number, number, number] {
  const s = SOLVER_TIME[id]
  const b = BOSS_TIME[id]
  if (s === undefined || b === undefined) return old
  if (world) {
    const [ps, pb] = WORLD_PAY[world]
    const gold = up5(s * ps + b * pb)
    return [gold, up5(gold * 1.3), up5(gold * 1.75)]
  }
  const gold = Math.min(old[0], up5(s * 1.2 + b))
  const silver = Math.max(gold + 10, Math.min(old[1], up5(gold * 1.3)))
  const bronze = Math.max(silver + 10, Math.min(old[2], up5(gold * 1.75)))
  return [gold, silver, bronze]
}
