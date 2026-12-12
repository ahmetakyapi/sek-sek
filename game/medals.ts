/**
 * Madalyalar (altın, gümüş, bronz; sn): her şehrin kusursuz koşusundan hesaplanır, elle yazılmaz.
 *   altın = çözücü süresi × 1,2 + insan paylı boss botunun süresi × 1,0 · gümüş = altın × 1,3 · bronz = altın × 1,75
 * hepsi 5 saniyeye yuvarlanır ve levels.ts'teki eski süreden uzun olmaz (16 Kasım 2026: madalyalar kısaltıldı; 1 Aralık 2026,
 * kullanıcı: altın daha zor alınsın, 1,4 / 1,1 çarpanları 1,2 / 1,0 oldu).
 * Çözücü süresi `npx tsx scripts/solver-time.ts <şehir>`, boss süresi `npx tsx scripts/bossbot.ts <şehir>` ("insan paylı").
 * Haritası ya da boss'u değişen şehirde ikisini yeniden ölç (tests/antiCheat.test.ts de SOLVER_TIME'ı kullanır).
 */
/** çözücünün çıkışa vardığı süre (sn; boss'suz, düşman ve ok kapalı) */
export const SOLVER_TIME: Record<string, number> = {
  istanbul: 61.1, edirne: 53.0, kocaeli: 51.3, bursa: 53.6, eskisehir: 52.6, canakkale: 52.6, izmir: 56.1,
  antalya: 52.7, ankara: 73.6, konya: 74.7, nevsehir: 95.2, kayseri: 53.1, adana: 52.6, hatay: 56.1,
  gaziantep: 71.6, sanliurfa: 48.6, diyarbakir: 52.5, mardin: 67.2, malatya: 53.1, corum: 58.2, sinop: 56.4,
  ordu: 71.3, trabzon: 58.8, sivas: 65.0, van: 58.3, erzurum: 72.2, ardahan: 60.7, amasya: 93.7, mugla: 66.5,
  bayburt: 81.3, rize: 56.7, artvin: 68.5, kars: 60.1, bitlis: 58.0, agri: 72.0, giresun: 66.2, tokat: 60.7, denizli: 59.8, zonguldak: 77.8, mersin: 62.7, karabuk: 68.6,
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
  bolu: 74.7,
  erzincan: 69.7,
  tekirdag: 63.2,
  gumushane: 79.4,
  tunceli: 74.4,
  burdur: 59.2,
  aksaray: 72.9,
  hakkari: 83.2,
  sakarya: 70.3,
  usak: 75.9,
  nigde: 81.3,
  siirt: 84.2,
  kirklareli: 65.9,
  yozgat: 91.3,
  karaman: 88.1,
  batman: 80.1,
  bilecik: 70.6,
  cankiri: 71.3,
  igdir: 89,
  osmaniye: 94.9,
  duzce: 69.5,
  kirsehir: 73.5,
  mus: 87.8,
  kilis: 85.0,
  yalova: 68.3,
  bartin: 66.1,
  kirikkale: 86.8,
  sirnak: 101.2,
  atina: 85.8,
  roma: 72.6,
  paris: 92.3,
  amsterdam: 75.6,
  prag: 90.5,
  viyana: 79.7,
  barselona: 100.9,
  lizbon: 87.1,
  londra: 90.3,
  berlin: 119.5,
  venedik: 86.7,
  budapeste: 97.9,
  newyork: 102.2,
  meksiko: 95.8,
  havana: 91.0,
  rio: 103.4,
  buenosaires: 87.0,
  cusco: 87.8,
  tokyo: 60, // TASLAK: npx tsx scripts/solver-time.ts tokyo
  kyoto: 60, // TASLAK: npx tsx scripts/solver-time.ts kyoto
  seul: 60, // TASLAK: npx tsx scripts/solver-time.ts seul
  pekin: 60, // TASLAK: npx tsx scripts/solver-time.ts pekin
  bangkok: 60, // TASLAK: npx tsx scripts/solver-time.ts bangkok
  semerkant: 60, // TASLAK: npx tsx scripts/solver-time.ts semerkant
}

/** insan paylı boss botunun boss'u yendiği süre (sn) */
export const BOSS_TIME: Record<string, number> = {
  // 5 Aralık 2026: yeni boss hareketleri (sweep, rain, volley) alan Edirne, Ankara, Nevşehir, Kayseri, Sivas, Erzurum yeniden ölçüldü
  istanbul: 17, edirne: 15, kocaeli: 17, bursa: 17, eskisehir: 14, canakkale: 85, izmir: 19, antalya: 22,
  ankara: 19, konya: 16, nevsehir: 16, kayseri: 23, adana: 23, hatay: 26, gaziantep: 14, sanliurfa: 36,
  diyarbakir: 115, mardin: 43, corum: 132, malatya: 29, sinop: 45, ordu: 54, trabzon: 47, sivas: 27, van: 53, erzurum: 27,
  ardahan: 31, amasya: 27, mugla: 29, bayburt: 60, rize: 36, artvin: 37, kars: 74, bitlis: 25, agri: 38,
  giresun: 21, tokat: 67,
  denizli: 54,
  zonguldak: 33,
  mersin: 34,
  karabuk: 67,
  aydin: 39,
  balikesir: 51,
  elazig: 63,
  afyon: 83,
  bingol: 89,
  adiyaman: 21,
  kastamonu: 50,
  kutahya: 30,
  samsun: 65,
  isparta: 26,
  kahramanmaras: 32,
  manisa: 25,
  bolu: 67,
  erzincan: 82,
  tekirdag: 22,
  gumushane: 74,
  tunceli: 52,
  burdur: 15,
  aksaray: 23,
  hakkari: 89,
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
  sirnak: 62,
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
  tokyo: 40, // TASLAK: npx tsx scripts/bossbot.ts tokyo ("insan paylı")
  kyoto: 40, // TASLAK: npx tsx scripts/bossbot.ts kyoto ("insan paylı")
  seul: 40, // TASLAK: npx tsx scripts/bossbot.ts seul ("insan paylı")
  pekin: 40, // TASLAK: npx tsx scripts/bossbot.ts pekin ("insan paylı")
  bangkok: 40, // TASLAK: npx tsx scripts/bossbot.ts bangkok ("insan paylı")
  semerkant: 40, // TASLAK: npx tsx scripts/bossbot.ts semerkant ("insan paylı")
}

const up5 = (s: number) => Math.ceil(s / 5) * 5

/** şehrin madalyaları: ölçüm varsa formülden (eskisinden uzun olmaz), yoksa eskisi */
export function medalsFor(id: string, old: [number, number, number]): [number, number, number] {
  const s = SOLVER_TIME[id]
  const b = BOSS_TIME[id]
  if (s === undefined || b === undefined) return old
  const gold = Math.min(old[0], up5(s * 1.2 + b))
  const silver = Math.max(gold + 10, Math.min(old[1], up5(gold * 1.3)))
  const bronze = Math.max(silver + 10, Math.min(old[2], up5(gold * 1.75)))
  return [gold, silver, bronze]
}
