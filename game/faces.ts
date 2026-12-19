/**
 * Önden portrelerin yüz yapısı (19 Aralık 2026, sahibi: "bütün yüzler aynı kalıptan; her karakterin kendi yüzü olsun").
 * Saf veri: kılık başına kafa biçimi, göz, kaş, burun, ağız ve yaş izleri. Çizimi `portraitDraw.ts` (`headPath`, `face`,
 * `nose`, `mouth`, `marks`). Kafatası (alın ve tepe) bütün yüzlerde aynı kalır: saç ve başlıklar ona oturur; yalnız
 * elmacıktan aşağısı (yanak, çene hattı, çene) ve yüzün içi değişir. Birim portre birimidir (100 x 119), yüz hafifçe sağa
 * dönük, çene ekseni x 55,5.
 * Yan profille aynı kişi okunsun diye değerler oyundaki çizime (heroDraw `LOOKS`) ve karakterin yaşına bakılarak seçildi.
 */
import type { Look } from './heroDraw'

export interface FaceSpec {
  /** kadın yüzü: yumuşak hatlı çene, kirpik, dudak rengi */
  fem: boolean
  /** yaş: izler (kırışık, göz altı, sarkma) buna göre koyulaşır */
  age: 'genc' | 'yetiskin' | 'orta' | 'yasli'
  // ── kafa
  /** elmacık genişliği: yanağın dışa taşması (0 düz, 2 dolgun) */
  cheek: number
  /** çene köşesinin eksenden uzaklığı: uzak (sağ) ve yakın (sol) yan */
  jawR: number
  jawL: number
  /** çene köşesinin yüksekliği */
  jawY: number
  /** çene ucunun yüksekliği ve düz kısmının yarı genişliği (0 sivri) */
  chinY: number
  chinW: number
  /** çene hattının köşeliliği (0 yuvarlak, 1 köşeli) */
  square: number
  /** boynun yarı genişliği */
  neck: number
  // ── göz
  /** göz merkezlerinin yüksekliği ve iki göz arası (merkezden merkeze) */
  eyeY: number
  eyeGap: number
  /** göz yarı genişliği ve yarı yüksekliği */
  eyeW: number
  eyeH: number
  /** dış ucun kalkışı (radyan, + yukarı) */
  tilt: number
  /** kapak: 0 tek kapak (düz), 1 çift kapak (kıvrımlı), 2 düşük kapak (yaş ya da derin bakış) */
  lid: 0 | 1 | 2
  /** iris büyüklüğü (göz yüksekliğine oran) */
  iris: number
  /** dış uçtaki kirpik sayısı (yakın ve uzak göz) */
  lashes: [number, number]
  // ── kaş
  /** kalınlık, kavis yüksekliği, gözden uzaklık (+ yukarı), iç ucun kalkışı (+ yukarı: şaşkın / şefkatli, - çatık) */
  browW: number
  browArch: number
  browY: number
  browIn: number
  /** gür kaş: kıl telleri */
  bushy: boolean
  // ── burun
  /** burun ucunun yüksekliği, kanat yarı genişliği, ucun iriliği */
  noseY: number
  noseW: number
  noseTip: number
  /** sırt biçimi: 0 düz, 1 hafif kemerli (kartal), -1 kalkık uç */
  noseBridge: number
  // ── ağız
  /** ağız ortasının yüksekliği ve genişlik çarpanı */
  mouthY: number
  mouthW: number
  /** alt dudağın dolgunluğu (0 ince, 1 dolgun) */
  lip: number
  /** dudak rengi (boş: tenin koyu tonu) */
  lipC?: string
  /** kılığın kendi gülüşü: açık (dişler görünür), tek yana, kapalı, yumuşak geniş */
  smile: 'open' | 'smirk' | 'closed' | 'warm'
  // ── izler
  freckles?: number
  /** gamze: yakın yanakta */
  dimple?: boolean
  /** göz kenarında kaz ayağı, burun kanadından ağza inen çizgi, alında çizgi, göz altı torbası */
  crow?: number
  naso?: number
  forehead?: number
  bags?: number
  /** elmacık altında gölge (belirgin elmacık kemiği) */
  bones?: number
  /** ben (x, y) */
  mole?: [number, number]
  /** traş gölgesi: çenede serin ton */
  stubble?: number
  /** çene ucunda çukur */
  cleft?: boolean
  /** yanakta boya lekesi (ressam) */
  paint?: string
  /** kulak büyüklüğü */
  ear: number
}

const F: Omit<FaceSpec, 'fem' | 'age'> = {
  cheek: 0.4, jawR: 14.5, jawL: 20.7, jawY: 73.5, chinY: 84, chinW: 0, square: 0, neck: 7.5,
  eyeY: 55.2, eyeGap: 18.4, eyeW: 4, eyeH: 3.8, tilt: 0.04, lid: 1, iris: 0.94, lashes: [0, 0],
  browW: 1, browArch: 4.4, browY: 0, browIn: 0, bushy: false,
  noseY: 65.8, noseW: 3.2, noseTip: 1.5, noseBridge: 0,
  mouthY: 73, mouthW: 1, lip: 0.6, smile: 'closed', ear: 1,
}

export const FACES: Record<Look, FaceSpec> = {
  // Haritacı, 26: oval yüz, sivri yumuşak çene, iri badem göz ve kirpik, ince kavisli kaş, kalkık uçlu küçük burun,
  // dolgun dudak (profilde kırmızı), çil; içten açık gülüş
  uktun: { ...F, fem: true, age: 'genc', cheek: 0.5, jawR: 13.8, jawL: 20, jawY: 72.6, chinY: 83.4, neck: 7, eyeW: 4.3, eyeH: 4.1, tilt: 0.1, iris: 0.98, lashes: [3, 2], browW: 0.85, browArch: 4.8, browY: 0.4, noseY: 65, noseW: 2.8, noseTip: 1.3, noseBridge: -1, mouthY: 72.4, lip: 0.9, lipC: '#d2545e', smile: 'open', freckles: 1 },
  // Telefoncu, 28: geniş köşeli çene (kısa sakal), gür düz kaş, hafif derin göz, düz geniş burun; tek yana gülüş
  memo: { ...F, fem: false, age: 'yetiskin', cheek: 0.6, jawR: 16, jawL: 22, jawY: 75, chinY: 85.6, chinW: 3, square: 0.8, neck: 10.6, eyeW: 3.8, eyeH: 3.3, tilt: 0, lid: 2, iris: 0.96, browW: 1.55, browArch: 2.6, browY: -0.6, browIn: -0.4, bushy: true, noseY: 66.8, noseW: 3.8, noseTip: 1.8, mouthY: 74.2, mouthW: 1.05, lip: 0.5, smile: 'smirk', ear: 1.05 },
  // Kemancı, 24: kalp biçimli yüz (geniş elmacık, dar sivri çene), iri yuvarlak mavi göz, yüksek ince kaş, düğme burun,
  // küçük yay dudak, gözün altında ben
  lina: { ...F, fem: true, age: 'genc', cheek: 1.1, jawR: 12.6, jawL: 18.6, jawY: 72, chinY: 83.6, neck: 6.6, eyeW: 4.2, eyeH: 4.4, tilt: 0.02, iris: 0.92, lashes: [2, 1], browW: 0.75, browArch: 5.6, browY: 1, browIn: 0.3, noseY: 64.6, noseW: 2.6, noseTip: 1.5, noseBridge: -0.6, mouthY: 72.6, mouthW: 0.86, lip: 0.8, lipC: '#c4485a', smile: 'closed', mole: [69.4, 61.6], bones: 0.5, ear: 0.92 },
  // Kurye, 27: uzunca oval yüz, belirgin kemerli burun, gür hafif kavisli kaş, geniş sıcak gülüş, gamze; traş gölgesi
  teo: { ...F, fem: false, age: 'yetiskin', cheek: 0.3, jawR: 14.6, jawL: 20.6, jawY: 75.4, chinY: 86.4, chinW: 1.6, square: 0.45, neck: 10, eyeW: 3.9, eyeH: 3.6, tilt: 0.05, iris: 0.98, browW: 1.25, browArch: 3.8, browY: -0.2, bushy: true, noseY: 67.2, noseW: 3.4, noseTip: 1.6, noseBridge: 1, mouthY: 74.8, mouthW: 1.1, lip: 0.7, smile: 'warm', dimple: true, stubble: 0.22 },
  // Aşçı çırağı, 22: yuvarlak dolgun yanaklı yüz, koyu badem göz, belirgin koyu kaş, yuvarlak küçük burun, gamze
  defne: { ...F, fem: true, age: 'genc', cheek: 1.6, jawR: 15.4, jawL: 21.4, jawY: 74.4, chinY: 84, chinW: 1, neck: 7.2, eyeW: 4.1, eyeH: 3.7, tilt: 0.08, iris: 1, lashes: [2, 1], browW: 1.1, browArch: 3.6, browY: -0.2, noseY: 65.6, noseW: 3.4, noseTip: 1.9, mouthY: 73.2, mouthW: 1, lip: 0.85, lipC: '#c45a52', smile: 'warm', dimple: true },
  // Kemençeci, 23: uzun dar yüz, köşeli çene, dar yeşil göz, düz çatık kaş, uzun kartal burun (Karadeniz), ince dudak
  ayaz: { ...F, fem: false, age: 'genc', cheek: -0.2, jawR: 13.6, jawL: 19.4, jawY: 76, chinY: 87.2, chinW: 2.4, square: 0.9, neck: 9.6, eyeY: 55.4, eyeW: 3.9, eyeH: 3.1, tilt: -0.02, lid: 2, iris: 1.02, browW: 1.35, browArch: 1.8, browY: -0.8, browIn: -0.8, bushy: true, noseY: 68, noseW: 3, noseTip: 1.4, noseBridge: 1.6, mouthY: 75.6, mouthW: 0.95, lip: 0.3, smile: 'smirk', bones: 0.8 },
  // Sokak ressamı, 25: yumuşak köşeli yüz, hafif çekik badem göz, düz kaş, ince düz burun, kırmızı ruj, dudak kenarında ben,
  // yanakta boya lekesi
  lale: { ...F, fem: true, age: 'genc', cheek: 0.7, jawR: 14.4, jawL: 20.6, jawY: 73.6, chinY: 83.8, chinW: 1.4, square: 0.3, neck: 7, eyeW: 4.3, eyeH: 3.5, tilt: 0.16, iris: 0.98, lashes: [2, 1], browW: 0.95, browArch: 2.6, browY: 0, noseY: 65.4, noseW: 2.7, noseTip: 1.2, mouthY: 73, mouthW: 0.98, lip: 0.85, lipC: '#c8303e', smile: 'closed', mole: [63.2, 76.2], paint: '#2fb3c0' },
  // ── şehir insanları
  // Amca, ~65: geniş yüz, sarkık çene hattı, gür kır kaş, iri yuvarlak burun, ince dudak; alın ve göz kırışıkları
  amca: { ...F, fem: false, age: 'yasli', cheek: 1, jawR: 16, jawL: 22.4, jawY: 76, chinY: 86, chinW: 3.4, square: 0.4, neck: 10.8, eyeW: 3.6, eyeH: 3.1, lid: 2, iris: 0.96, browW: 1.7, browArch: 3, browY: -0.4, browIn: 0.5, bushy: true, noseY: 67.4, noseW: 4.2, noseTip: 2.4, mouthY: 75, mouthW: 1, lip: 0.3, smile: 'closed', crow: 1, naso: 1, forehead: 1, bags: 1, ear: 1.15 },
  // Teyze, ~60: yuvarlak dolgun yüz, sevecen kısık göz, yumuşak kaş, küçük yuvarlak burun, sıcak gülüş; kaz ayağı
  teyze: { ...F, fem: true, age: 'yasli', cheek: 1.6, jawR: 15.6, jawL: 21.6, jawY: 75, chinY: 84.6, chinW: 2.2, neck: 8, eyeW: 3.8, eyeH: 3.2, tilt: 0.02, lid: 2, iris: 0.96, lashes: [1, 0], browW: 0.95, browArch: 3.6, browY: 0.4, browIn: 0.6, noseY: 66, noseW: 3.6, noseTip: 2, mouthY: 73.6, mouthW: 1.04, lip: 0.6, lipC: '#b04456', smile: 'warm', crow: 1, naso: 0.8, bags: 0.6 },
  // Usta, ~45: yuvarlak geniş yüz, dolgun yanak, kalın kaş, iri burun, gülüş çizgileri
  usta: { ...F, fem: false, age: 'orta', cheek: 1.4, jawR: 16.2, jawL: 22, jawY: 75.6, chinY: 86, chinW: 3.6, square: 0.3, neck: 11.2, eyeW: 3.7, eyeH: 3.3, lid: 1, browW: 1.6, browArch: 3.4, browY: 0, bushy: true, noseY: 67, noseW: 4.2, noseTip: 2.3, mouthY: 75, mouthW: 1.04, lip: 0.5, smile: 'closed', naso: 0.6, crow: 0.4 },
  // Zanaatkâr, ~40: dikdörtgen yüz, güçlü çene, derin göz, düz kaş, kemerli burun, alında tek çizgi
  zanaatkar: { ...F, fem: false, age: 'orta', cheek: 0.2, jawR: 15.4, jawL: 21.4, jawY: 76.4, chinY: 86.6, chinW: 3.4, square: 0.85, neck: 10.8, eyeW: 3.8, eyeH: 3.1, lid: 2, browW: 1.5, browArch: 2.2, browY: -0.8, browIn: -0.3, bushy: true, noseY: 67.6, noseW: 3.4, noseTip: 1.6, noseBridge: 1, mouthY: 75.4, mouthW: 1, lip: 0.4, smile: 'closed', forehead: 0.5, bones: 0.6, stubble: 0.3 },
  // Rehber, genç kadın: yuvarlak oval yüz, parlak iri göz, güneş çili, kalkık burun, geniş açık gülüş
  rehber: { ...F, fem: true, age: 'genc', cheek: 0.9, jawR: 14.2, jawL: 20.4, jawY: 73, chinY: 83.6, chinW: 0.6, neck: 7, eyeW: 4.2, eyeH: 4, tilt: 0.06, iris: 0.98, lashes: [2, 1], browW: 0.9, browArch: 4.2, browY: 0.6, browIn: 0.3, noseY: 65.2, noseW: 2.9, noseTip: 1.5, noseBridge: -1, mouthY: 72.8, mouthW: 1.06, lip: 0.8, lipC: '#d06058', smile: 'warm', freckles: 0.8 },
  // Genç: ince yanak, çil, yeşil göz, gamze
  genc: { ...F, fem: false, age: 'genc', cheek: -0.4, jawR: 13.6, jawL: 19.4, jawY: 74.4, chinY: 85.2, chinW: 0.8, square: 0.2, neck: 8.8, eyeW: 4, eyeH: 3.7, tilt: 0.04, browW: 0.95, browArch: 4, browY: 0.4, noseY: 66, noseW: 3, noseTip: 1.5, noseBridge: -0.4, mouthY: 74, mouthW: 1.02, lip: 0.6, smile: 'warm', freckles: 1, dimple: true },
  // Çoban, ~40: uzun güneş yanığı yüz, yüksek elmacık, kısık bakış, ağır düz kaş, uzun burun; göz kenarında güneş izi
  coban: { ...F, fem: false, age: 'orta', cheek: 0.1, jawR: 14.4, jawL: 20.2, jawY: 76.6, chinY: 87.4, chinW: 2.4, square: 0.7, neck: 10, eyeW: 3.7, eyeH: 2.9, tilt: 0, lid: 2, browW: 1.6, browArch: 2, browY: -0.6, browIn: -0.4, bushy: true, noseY: 68, noseW: 3.4, noseTip: 1.7, noseBridge: 0.6, mouthY: 75.8, mouthW: 1, lip: 0.4, smile: 'closed', crow: 0.8, naso: 0.6, bones: 1, stubble: 0.25 },
  // Ozan, ~75: uzun yüz (ak sakal), gür ak kaş, düşük kapak, uzun burun; derin kırışıklar
  ozan: { ...F, fem: false, age: 'yasli', cheek: 0.2, jawR: 14.8, jawL: 20.8, jawY: 76, chinY: 86.6, chinW: 2, square: 0.3, neck: 10, eyeW: 3.6, eyeH: 2.9, lid: 2, iris: 0.94, browW: 1.8, browArch: 3.4, browY: -0.2, browIn: 0.8, bushy: true, noseY: 68, noseW: 3.6, noseTip: 2, noseBridge: 1, mouthY: 75.4, mouthW: 0.95, lip: 0.3, smile: 'closed', crow: 1.2, forehead: 1.2, bags: 1, ear: 1.2 },
}
