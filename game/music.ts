import type { CityKey } from './types'
import { BPM } from './dances'

/**
 * Besteli müzik: notalar burada veri olarak durur, sesi audio.ts çalar. DOM'suz, testlenebilir.
 *
 * Oyunun her yerinde (menü, şehir, boss, Co-op, Yarış, Müzik Kutusu) tek beste çalar: jenerik. Re minör, B'de ve
 * kadansta Hicaz rengi (La7♭9), ~64 BPM sekizlik ızgara, hafif sallantı. "Düşük kortizol" (25 Kasım 2026, kullanıcı
 * isteği): davul yok; uzun soluklu dem (yaylı yatak) her ölçüyü sarar, müzik kutusu çanı (`bell`) akorun tepesinden
 * seyrek notalar serper, piyano keçeli piyano gibi yumuşak. Form: giriş (bir kez) → A (piyano söyler) → A′ (ney,
 * kanun uzun notalara cevap verir, ney üstten çarpar) → B (ney, kanun arpeji) → A″ (ney
 * sorar, kanun oktav yukarıdan cevaplar) → nefes → C (köprü: piyano, ikinci yarıda ney) → A4 (motif başka ritimle, doruk
 * yukarıda, kanun üçlü aşağıdan karşı ezgi) → B′ (karara inen yeni son) → nefes (motifin başı yavaşça anılır) → A'ya
 * döner. 64 ölçülük döngü (~3,4 dk); döngünün ikinci turunda ezgiyi A'da ve nefeste kanun, köprüde ney alır (`pass`):
 * aynı tur ~6,7 dk'da bir döner. Akorlar en yakın çevrimle yürür (`voiceLead`), kararda dörtlü geciktirme üçlüye
 * çözülür. Boss katmanı audio.ts'te, bestenin ölçü köklerine (`roots`) basar.
 */

export type Inst = 'ney' | 'kanun' | 'keys' | 'pad' | 'bell' | 'sub' | 'kick' | 'rim' | 'hat' | 'tom'

export interface NoteEvent {
  /** başladığı adım */
  at: number
  /** süre (adım) */
  dur: number
  inst: Inst
  /** MIDI notaları (davulda boş) */
  midi: number[]
  vol: number
  /** ney süslemesi: notaya bu perdeden girer (alttansa kayarak, üsttense çarpma) */
  from?: number
  /** kanun: tek çekiş yerine tremolo (nota boyunca sık tekrar, kabarıp söner) */
  trem?: boolean
  /** döngünün yalnız çift (0) ya da tek (1) turunda çalar: ikinci turda ezgi başka çalgıda gelir, tekrar duygusu azalır */
  pass?: 0 | 1
}

export interface Song {
  id: string
  /** bir adımın süresi (sn) */
  step: number
  /** döngünün adım sayısı */
  length: number
  events: NoteEvent[]
  /** adım başına o adımda başlayan notalar (çalarken arama yapılmasın) */
  byStep: NoteEvent[][]
  /** bir ölçünün adım sayısı */
  bar: number
  /** ölçü başına bas kökü (MIDI): boss katmanı bestenin armonisine basar */
  roots: number[]
  /** tek adımların gecikmesi (adımın oranı): lo-fi sallantısı */
  swing: number
  /** döngünün döndüğü adım: giriş yalnız ilk seferde çalar */
  loop: number
  /** yankı gecikmesi (sn): noktalı sekizlik, tempoya bağlı */
  echo: number
}

interface Makam {
  root: number
  steps: number[]
}

/** şehrin makamı: kök (MIDI), dizi (yarım ses adımları), yalnız efektler kullanır: bayrak arpeji, hatıra çanı şehrin dizisinde çalar */
export const SCALES: Record<CityKey, Makam> = {
  // Hicaz (Re)
  istanbul: { root: 62, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Nihavend'e yakın
  konya: { root: 57, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  nevsehir: { root: 59, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  gaziantep: { root: 60, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  trabzon: { root: 62, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, ağır zeybek (Çanakkale)
  canakkale: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Karadeniz kıyısı, 7/8 (Sinop)
  sinop: { root: 60, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Uşşak, uzun hava ağırlığı (Diyarbakır)
  diyarbakir: { root: 57, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Trakya 9/8'i (Edirne)
  edirne: { root: 62, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Rast, ağırbaşlı (Bursa)
  bursa: { root: 60, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Hüseyni, Teke zeybeği 9/8 (Antalya)
  antalya: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Hicaz, sıra gecesi (Şanlıurfa)
  sanliurfa: { root: 59, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Uşşak, göl kıyısı (Van)
  van: { root: 57, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, Orta Anadolu oyun havası 9/8 (Kayseri)
  kayseri: { root: 60, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Hicaz, Antakya ağırlığı (Hatay)
  hatay: { root: 62, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Rast, şen bir öğrenci şehri (Eskişehir)
  eskisehir: { root: 60, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Hüseyni, bar havası 5/8 (Erzurum)
  erzurum: { root: 59, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  kocaeli: { root: 60, steps: [0, 2, 3, 5, 7, 8, 11, 12] },
  // Rast, zeybek usulü 9/8
  izmir: { root: 60, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Kürdi, Ankara havası
  ankara: { root: 62, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Çukurova türküsü havası
  adana: { root: 62, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Hicaz (La)
  mardin: { root: 57, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Uşşak'a yakın (Re)
  malatya: { root: 62, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Rast'a yakın (Sol)
  corum: { root: 55, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Karadeniz horonu, 7/8
  ordu: { root: 62, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Hüseyni'ye yakın (La)
  sivas: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Kafkas havası, Uşşak'a yakın
  ardahan: { root: 57, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, Yeşilırmak kıyısında ağır bir türkü (Amasya)
  amasya: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Rast'a yakın, Ege zeybeği 9/8 (Muğla)
  mugla: { root: 62, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Saba'ya yakın (Re)
  bayburt: { root: 50, steps: [0, 2, 3, 4, 7, 8, 10, 12] },
  // Karadeniz, kemençe ve tulum 7/8 (Rize)
  rize: { root: 62, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Karadeniz yaylası 7/8 (Artvin)
  artvin: { root: 60, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Kafkas havası, Uşşak’a yakın (Kars)
  kars: { root: 57, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Uşşak, uzun hava ağırlığı (Bitlis)
  bitlis: { root: 59, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Karadeniz horonu 7/8, Hüseyni (Giresun)
  giresun: { root: 62, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Hicaz, Tokat türküsü ağırlığı (Tokat)
  tokat: { root: 60, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Kürdi, Ege zeybeği 9/8 (Denizli)
  denizli: { root: 57, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, Karadeniz madenci türküsü 9/8 ağırlığı (Zonguldak)
  zonguldak: { root: 50, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Hicaz, Akdeniz kıyısı ve Yörük havası 9/8 (Mersin)
  mersin: { root: 59, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Uşşak, Safranbolu çarşısının sakin ezgisi, 8/8 (Karabük)
  karabuk: { root: 52, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hüzzam'a yakın, Ege zeybeği 9/8 (Aydın)
  aydin: { root: 52, steps: [0, 1, 3, 4, 7, 8, 10, 12] },
  // Hüseyni, dağ havası 9/8 (Ağrı)
  agri: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Uşşak, ağır zeybek 9/8 (Balıkesir)
  balikesir: { root: 55, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, Bingöl dağ havası 10/8
  bingol: { root: 52, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Kürdi, Adıyaman halayı (Adıyaman)
  adiyaman: { root: 55, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Uşşak, Kastamonu türküsü (Kastamonu)
  kastamonu: { root: 57, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hüzzam, Afyon zeybeği 9/8
  afyon: { root: 53, steps: [0, 1, 4, 5, 7, 8, 11, 12] },
  // Kürdi, Harput havası 7/8 (Elazığ)
  elazig: { root: 50, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hüseyni (Sol), Kütahya türküsü ağırlığı, çini atölyesinin sakin ezgisi
  kutahya: { root: 55, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Hüseyni, Karadeniz kıyısının kemençeli horonu 7/8 (Samsun)
  samsun: { root: 58, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Uşşak, Isparta türkülerinin (Gül türküsü) yumuşak ezgisi, göl kıyısının sakinliği
  isparta: { root: 56, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Maraş türkülerinin yanık ezgisi; dondurmacının tokmağı gibi ağır aksak
  kahramanmaras: { root: 54, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Rast, Ege zeybeğinin ağır ve vakur ezgisi (Manisa)
  manisa: { root: 55, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Uşşak, Köroğlu ağırlamasının dağ havası, orman gölünün sakinliği (Bolu)
  bolu: { root: 52, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Kemaliye türkülerinin kanyonda yankılanan yanık ezgisi (Erzincan)
  erzincan: { root: 51, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Kürdi, Trakya karşılamasının 9/8 ezgisi, Marmara kıyısının sakinliği (Tekirdağ)
  tekirdag: { root: 57, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, Kelkit yaylasının kemençeli dağ havası (Gümüşhane)
  gumushane: { root: 53, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Uşşak, Munzur türkülerinin bağlamalı uzun havası (Tunceli)
  tunceli: { root: 50, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hüseyni, Teke zeybeğinin ağır ve oyunlu ezgisi, göl kıyısının sakinliği (Burdur)
  burdur: { root: 55, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Kerem, Orta Anadolu bozlağının bozkırda yankılanan uzun havası (Aksaray)
  aksaray: { root: 54, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Hicaz, dağ köylerinde söylenen dengbêj uzun havası (Hakkari)
  hakkari: { root: 52, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Hüzzam, Sakarya türkülerinin göl kıyısında söylenen yumuşak ezgisi, longozun sabah sisi (Sakarya)
  sakarya: { root: 56, steps: [0, 1, 4, 5, 7, 8, 11, 12] },
  // Hüseyni, Uşak’ın zeybek ve kına havalarının yanık ezgisi, kanyonun öğle sıcağı (Uşak)
  usak: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Kürdi, Niğde’nin bozlak ağırlığı, Aladağlar’ın soğuk berraklığı
  nigde: { root: 54, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Siirt’in uzun havalarının yanık ezgisi, Botan kanyonunun kuru altın öğleden sonrası
  siirt: { root: 55, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Rast, Trakya karşılamasının ağır ve vakur ezgisi, longoz ormanının sabah sisi (Kırklareli)
  kirklareli: { root: 57, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Segâh, Yozgat sürmelisinin bozkırda yankılanan ezgisi, çamlığın serin gölgesi (Yozgat)
  yozgat: { root: 55, steps: [0, 1, 3, 5, 7, 8, 11, 12] },
  // Uşşak, Karaman bozkırının buğday sarısı türküleri, Yunus Emre ilahilerinin sadeliği (Karaman)
  karaman: { root: 58, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Dicle kıyısının yanık dengbêj sesi, Raman’ın sıcak kum-altın akşamı (Batman)
  batman: { root: 56, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Rast, Söğüt şenliğinin mehter ağırlığı, ayva bahçelerinin sakin ezgisi (Bilecik)
  bilecik: { root: 56, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Hüseyni, Çankırı yaren gecelerinin saz ve sohbet türküleri, Ilgaz’ın serin çam gölgesi (Çankırı)
  cankiri: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Segâh, Iğdır'ın Azerbaycan havalarının ve bozlak uzun havasının ezgisi, Aras kıyısının serin akşamı (Iğdır)
  igdir: { root: 52, steps: [0, 1, 3, 5, 7, 8, 11, 12] },
  // Hicaz, Çukurova’nın sıcak ikindisi, fıstık harmanının ağır türküleri (Osmaniye)
  osmaniye: { root: 60, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Rast, Batı Karadeniz’in yağmur sonrası yeşili, fındık toplayanların sakin türküsü (Düzce)
  duzce: { root: 58, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Hüseyni, Kırşehir bozlağının uzun havası, Abdal sazının bozkırda yankısı (Kırşehir)
  kirsehir: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Kürdi, Muş’un uzun havaları, Murat ovasının serin bahar sabahı
  mus: { root: 56, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Hicaz, Kilis’in taş avlularında ikindi sıcağı, zeytin hasadının ağır türküsü
  kilis: { root: 62, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Nihavent, Marmara kıyısının buğulu, yumuşak ezgisi (Yalova)
  yalova: { root: 57, steps: [0, 2, 3, 5, 7, 8, 11, 12] },
  // Rast, Bartın ırmağında akşam kayıkları, Amasra koyunun dingin Karadeniz türküsü (Bartın)
  bartin: { root: 55, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Segâh, Kızılırmak kıyısının uzun havası, fabrika düdüğünden sonra çöken akşam sessizliği (Kırıkkale)
  kirikkale: { root: 55, steps: [0, 1, 3, 5, 7, 8, 11, 12] },
  // Kürdi, Cudi eteğinin dengbêj uzun havası (Şırnak)
  sirnak: { root: 52, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Dor dizisi, rebetiko'nun sakin kipine yakın (Atina)
  atina: { root: 57, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // majör, Napoli şarkılarının aydınlık dizisi (Roma)
  roma: { root: 55, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Paris: majör, akordeon tadında
  paris: { root: 60, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Amsterdam: miksolidyen, çan sesi gibi
  amsterdam: { root: 55, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Prag: armonik minör, eski şehrin gizemi
  prag: { root: 57, steps: [0, 2, 3, 5, 7, 8, 11, 12] },
  // Viyana: majör, vals
  viyana: { root: 58, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Barselona: frigyen dominant, flamenko gitarının dizisi
  barselona: { root: 52, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Lizbon: doğal minör, fadonun hüznü
  lizbon: { root: 55, steps: [0, 2, 3, 5, 7, 8, 10, 12] },
  // Londra: majör, Westminster çanlarının dizisi
  londra: { root: 62, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Berlin: dor, elektronik gecelerin ve eski kabarelerin dizisi
  berlin: { root: 53, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Venedik: lidya, barkarolün süzülen sesi
  venedik: { root: 59, steps: [0, 2, 4, 6, 7, 9, 11, 12] },
  // Budapeşte: Macar minörü, çardaşın artırılmış dördüncüsü
  budapeste: { root: 50, steps: [0, 2, 3, 6, 7, 8, 11, 12] },
  // New York: blues dizisi, cazın hüzünlü beşinci basamağı (blue note)
  newyork: { root: 53, steps: [0, 2, 3, 5, 6, 7, 10, 12] },
  // Meksiko: miksolidyen, mariachi trompetlerinin parlak dizisi
  meksiko: { root: 57, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Havana: majör, son cubano'nun ve salsanın açık dizisi
  havana: { root: 60, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Rio de Janeiro: lidya dominant (akustik dizi), choronun ve Brezilya şarkılarının parlak, artırılmış dördüncülü dizisi
  rio: { root: 55, steps: [0, 2, 4, 6, 7, 9, 10, 12] },
  // Buenos Aires: harmonik minör, bandoneonun hüzünlü tango dizisi (yedinci basamak yükselir)
  buenosaires: { root: 57, steps: [0, 2, 3, 5, 7, 8, 11, 12] },
  // Cusco: And pentatoniği (huaynonun beş perdelik minörü; quena ve charangonun dizisi), boş perdeler bir üst komşuyu tekrarlar
  cusco: { root: 57, steps: [0, 3, 3, 5, 7, 10, 10, 12] },
  // Tokyo: miyako-bushi (in dizisi), koto ve shamisenin beş perdesi (la-si♭-re-mi-fa); boş perdeler bir alt komşuyu tekrarlar
  tokyo: { root: 57, steps: [0, 1, 1, 5, 7, 8, 8, 12] },
  // Kyoto: hirajōshi, koto'nun ve “Sakura sakura” ezgisinin beş perdeli dizisi (la-si-do-mi-fa); boş perdeler bir alt komşuyu tekrarlar
  kyoto: { root: 57, steps: [0, 2, 3, 3, 7, 8, 8, 12] },
  // Seul: pyeongjo, Arirang'ın ve gugak'ın beş perdeli dizisi (sol-la-do-re-mi); boş perdeler bir alt komşuyu tekrarlar
  seul: { root: 55, steps: [0, 2, 2, 5, 7, 9, 9, 12] },
  // Pekin: shang kipi, Çin beşlisinin re'den başlayan dizisi (re-mi-sol-la-do; erhunun ve Pekin operası ezgilerinin sık
  // kullandığı perdeler), boş perdeler bir alt komşuyu tekrarlar
  pekin: { root: 57, steps: [0, 2, 2, 5, 7, 7, 10, 12] },
  // Bangkok: Tay pentatoniği (piphat topluluğunun eşit aralıklı yedi sesli dizisinden ranat ve khong wongun öne çıkardığı beş
  // perde, majöre yakın), boş perdeler bir üst komşuyu tekrarlar
  bangkok: { root: 58, steps: [0, 2, 4, 4, 7, 9, 9, 12] },
  // Semerkant: Şaşmakam'dan esinli, frigyen dizinin yükselen yedincisiyle artırılmış ikili (Irak makamına yakın); tanburun ve
  // doyranın Buhara-Semerkant havası
  semerkant: { root: 52, steps: [0, 1, 3, 5, 7, 8, 11, 12] },
  // San Francisco: Sol miksolidyen (majörün yedisi pes): körfez sisinde tramvay ziliyle açık, aydınlık, hafif blues
  sanfrancisco: { root: 55, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Jaipur: Re üzerinde Yaman ragası (Kalyan thaat; dördüncü tiz, lidyen): akşam ragası, sıcak ve geniş
  jaipur: { root: 50, steps: [0, 2, 4, 6, 7, 9, 11, 12] },
  // Hong Kong: Kanton ezgisinin (yueju, guzheng) gong kipi, majör pentatonik (do-re-mi-sol-la); boş perdeler bir alt komşuyu tekrarlar
  hongkong: { root: 55, steps: [0, 2, 4, 4, 7, 9, 9, 12] },
  // Chicago: La üzerinde blues dizisi (minör pentatonik + pes beşli "blue note"): South Side'ın elektro bluesu, akşam ve sıcak
  chicago: { root: 57, steps: [0, 3, 5, 6, 7, 10, 10, 12] },
  // Reykjavik: Re üzerinde dor dizisi (küçük üçlü, büyük altılı): kış gündüzünün serin, açık ve sakin sesi; boş perdeler yakın komşuyu tekrarlar
  reykjavik: { root: 50, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // New Orleans: Sol üzerinde miksolidyen (küçük yedili) ve blues üçlüsü: caz sokağının sıcak, hafif sallantılı akşamı
  neworleans: { root: 55, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Singapur: Mi bemol üzerinde majör pentatonik (do-re-mi-sol-la): tropik bahçelerin açık, ferah sesi; boş perdeler bir alt komşuyu tekrarlar
  singapur: { root: 51, steps: [0, 2, 4, 4, 7, 9, 9, 12] },
  // Edinburgh: Sol üzerinde majör pentatonik (gayda ezgilerinin açık, yayla sesi); boş perde bir üst komşuyu tekrarlar
  edinburgh: { root: 55, steps: [0, 2, 4, 7, 9, 9, 12, 14] },
  // Honolulu: Do üzerinde miksolidyen (küçük yedili): ukulele ve slack-key gitarın hafif, sallantılı, güneşli sesi
  honolulu: { root: 60, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Kathmandu: Re üzerinde pentatonik (sa re ma pa dha): çan ve çanak tınısı için yüksek kök, vadinin ince, ferah sesi
  kathmandu: { root: 62, steps: [0, 2, 5, 7, 7, 9, 9, 12] },
  // Petra: La üzerinde hicaz benzeri dizi (küçük ikili, artık ikili, büyük üçlü): kızıl kayanın sıcak, gizemli ve ağır sesi
  petra: { root: 57, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Kopenhag: Sol üzerinde lidyen (artık dördüncü): Tivoli'nin müzik kutusu ve karusel şarkısının ışıklı, oyuncak gibi parlak sesi
  kopenhag: { root: 55, steps: [0, 2, 4, 6, 7, 9, 11, 12] },
  // Dubrovnik: Re üzerinde majör, dördüncü derece yerinde (Dalmaçya klapa şarkılarının açık, üç sesli ve sıcak sesi); yüksek kök, deniz havası
  dubrovnik: { root: 62, steps: [0, 2, 4, 5, 7, 9, 11, 12] },
  // Sevilla: Mi üzerinde frigyen (küçük ikili, küçük üçlü): flamenko gitarın kuru, sıcak ve hafif hüzünlü sesi; boş perde yok, kök alçak
  sevilla: { root: 52, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Krakov: Si üzerinde dorik (küçük üçlü, büyük altılı): hejnał borusunun serin, açık ve biraz eski çağ sesi
  krakov: { root: 59, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Québec: Re üzerinde dorik (küçük üçlü, büyük altılı): Fransız-Kanada kemanının ve kış karnavalı reel'inin ayaz, dans ettiren sesi
  quebec: { root: 50, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Cartagena: La üzerinde minör pentatonik (cumbia'nın gaita flütü ve davul ezgisi): sıcak, sallanan ve Karayip tembelliğinde; boş perdeler üst komşuyu tekrarlar
  cartagena: { root: 57, steps: [0, 3, 5, 7, 10, 12, 15, 15] },
  // Valparaíso: Fa üzerinde miksolidyen (küçük yedili): cueca'nın mendilli, tepelere tırmanan ve biraz hüzünlü neşeli sesi
  valparaiso: { root: 53, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Hanoi: La üzerinde Vietnam pentatoniği (do re fa sol la; ca trù ve đàn bầu sesi): sulu, ince ve sakin; boş perdeler bir üst komşuyu tekrarlar
  hanoi: { root: 57, steps: [0, 2, 5, 7, 9, 12, 14, 14] },
  // İsfahan: Mi üzerinde frig dizisi (küçük ikili, küçük üçlü): Şur dastgâhının tar ve santur sesine yakın, loş ve zarif; alçak kök, derin kubbe yankısı
  isfahan: { root: 52, steps: [0, 1, 3, 5, 7, 8, 10, 12] },
  // Dubai: Re üzerinde armonik minör (küçük üçlü, büyük yedili): Körfez'in nehavend tadı, ud ve darbuka çağrışımı; sıcak ve hafif ağır
  dubai: { root: 50, steps: [0, 2, 3, 5, 7, 8, 11, 12] },
  // Floransa: Sol üzerinde armonik majör (küçük altılı, büyük yedili): Rönesans lavtasının ve madrigalin sıcak, hafif hüzünlü, altın saat sesi
  floransa: { root: 55, steps: [0, 2, 4, 5, 7, 8, 11, 12] },
  // Salzburg: Re üzerinde majör üçlü arpej ve ikili geçişler: Mozart'ın Alberti basının açık, kristal sesi; yüksek kök
  salzburg: { root: 62, steps: [0, 2, 4, 7, 7, 9, 12, 16] },
  // Bergen: Mi üzerinde doryen, açık beşli (üçlü atlanır): Grieg'in fiyord yağmurunun serin, geniş ve yalnız sesi
  bergen: { root: 52, steps: [0, 2, 3, 5, 7, 7, 10, 12] },
  // Porto: Sol üzerinde melodik minör (küçük üçlü, büyük altılı ve yedili): fado'nun Portekiz gitarı ve saudade'si; acı tatlı, açık
  porto: { root: 55, steps: [0, 2, 3, 5, 7, 9, 11, 12] },
  // Montevideo: Mi üzerinde minör pentatonik (candombe'nin tamborları ve murga'nın koro ezgisi): sıcak, yürüyen, boş perdeler üst komşuyu tekrarlar
  montevideo: { root: 52, steps: [0, 3, 5, 7, 10, 12, 15, 15] },
  // Oaxaca: warm A Mixolydian (flat seventh), the open fifths of Zapotec brass bands and son istmeño
  oaxaca: { root: 57, steps: [0, 2, 4, 5, 7, 9, 10, 12] },
  // Vancouver: D Dorian, cool and rain-soft, a raised sixth over the minor third
  vancouver: { root: 50, steps: [0, 2, 3, 5, 7, 9, 10, 12] },
  // Shanghai: C major pentatonic stretched over two octaves (gong mode of the guzheng and erhu): bright, open, a little ornamental; high root for river-bell air
  sanghay: { root: 60, steps: [0, 2, 4, 7, 9, 12, 14, 16] },
  // Varanasi: F Bhairav (komal re, komal dha, shuddha ga and ni), the dawn raga of the ghats: sitar and harmonium drone, slow and devotional without a drum
  varanasi: { root: 53, steps: [0, 1, 4, 5, 7, 8, 11, 12] },
  // Taipei: B minor pentatonic with a high reach (Hakka and Hoklo folk songs, the erhu over night-market noise): warm, rounded, a little wistful
  taipei: { root: 59, steps: [0, 3, 5, 7, 10, 12, 15, 17] },
  // Stockholm: G Dorian, the nyckelharpa's cool drone with a bright raised sixth: polska light on winter water; middle root
  stokholm: { root: 55, steps: [0, 2, 3, 7, 9, 10, 12, 14] },
  // Brussels: F major with a lifted fourth (Lydian): the carillon's clear upper partials over the Grand-Place, a little dreamy
  bruksel: { root: 53, steps: [0, 2, 4, 6, 7, 9, 11, 12] },
  // Zürih: alphorn’un doğal dizisi (F majör, artık dördüncü “alphorn fa”): açık, temiz, dağ havası (yalnız efektler)
  zurih: { root: 53, steps: [0, 4, 6, 7, 9, 12, 14, 16] },
  // Quito: E minor pentatonic across two octaves, the sanjuanito and pasillo on rondador panpipes: airy, high and open
  kito: { root: 64, steps: [0, 3, 5, 7, 10, 12, 15, 17] },
  // Toronto: A major pentatonic with a passing seventh: a streetcar bell over an acoustic folk guitar, easygoing and warm (effects only)
  toronto: { root: 57, steps: [0, 2, 4, 7, 9, 11, 12, 16] },
  // La Paz: D minor pentatonic with the major sixth of the morenada, low zampoñas and matracas in the thin air (effects only)
  lapaz: { root: 62, steps: [0, 3, 5, 7, 9, 10, 12, 15] },
  // Osaka: D miyako-bushi (in scale: minor second, fourth, fifth, minor sixth), the shamisen of the bunraku theatre, two octaves for the festival flute
  osaka: { root: 62, steps: [0, 1, 5, 7, 8, 12, 13, 17] },
  // Ulaanbaatar: G major pentatonic over two octaves, the long song and the morin khuur: wide open, no semitones (effects only)
  ulanbator: { root: 55, steps: [0, 2, 4, 7, 9, 12, 14, 16] },
  manila: { root: 57, steps: [0, 2, 5, 7, 9, 12, 14, 17] },
  // Siem Reap: B flat pentatonic as the roneat plays it, wooden bars rippling in octaves over the pin peat gongs (effects only)
  siemreap: { root: 58, steps: [0, 2, 4, 7, 9, 12, 16, 19] },
  // Pisa: D major with open fifths and octaves, like one voice stacking a chord under the Baptistery dome (effects only)
  pisa: { root: 50, steps: [0, 4, 7, 9, 12, 14, 16, 19] },
  // Nuremberg: C major with an added sixth, high and glassy like a music box in a toy shop window (effects only)
  nurnberg: { root: 60, steps: [0, 4, 7, 9, 12, 14, 16, 19] },
  cenevre: { root: 57, steps: [0, 4, 7, 9, 11, 12, 16, 19] },
  // Houston: E lydian, wide fifths that hang without landing, like a slow orbit (effects only)
  houston: { root: 52, steps: [0, 4, 6, 7, 11, 12, 16, 18] },
  // Uyuni: A minor pentatonic with the octave doubled, bare and wide like a zampoña over the salt (effects only)
  uyuni: { root: 57, steps: [0, 3, 5, 7, 10, 12, 15, 17] },
  nazca: { root: 57, steps: [0, 3, 5, 7, 8, 10, 12, 15] },
  // Baku: a raised third over a flat second, the colour of a mugham phrase (effects only)
  baku: { root: 57, steps: [0, 1, 4, 5, 7, 8, 10, 12] },
  // Xi'an: a yu-mode pentatonic over a wide octave, bell above and drum below (effects only)
  sian: { root: 50, steps: [0, 3, 5, 7, 10, 12, 15, 19] },
  // Kanazawa: the in scale, a half step above the root and above the fifth, like a shamisen heard through a lattice (effects only)
  kanazawa: { root: 59, steps: [0, 1, 5, 7, 8, 12, 13, 17] },
  // Dunhuang: a zhi-mode pentatonic with one sharpened passing tone, a pipa plucked in a cave (effects only)
  dunhuang: { root: 55, steps: [0, 2, 5, 6, 7, 9, 12, 14] },
  // Naples: G minor with the flat second leaning on the root, a mandolin under a balcony (effects only)
  napoli: { root: 55, steps: [0, 1, 3, 5, 7, 8, 11, 12] },
  // Dublin: D mixolydian without the sixth, wide harp steps (effects only)
  dublin: { root: 50, steps: [0, 2, 4, 5, 7, 10, 12, 14] },
  // Valencia: A major with a flat sixth, a warm dolçaina colour (effects only)
  valensiya: { root: 57, steps: [0, 2, 4, 5, 7, 8, 12, 14] },
  // Los Angeles: E flat major pentatonic with a passing blue third, a slow evening groove (effects only)
  losangeles: { root: 51, steps: [0, 2, 3, 4, 7, 9, 12, 14] },
  // Panama: F major sixth chord tones over a wide octave, soft like marimba bars in wet air (effects only)
  panama: { root: 53, steps: [0, 2, 4, 7, 9, 12, 14, 16] },
  // Montreal: G major with a wide open top, like a rink organ heard from the street (effects only)
  montreal: { root: 55, steps: [0, 4, 5, 7, 9, 12, 16, 17] },
  // Chongqing: a shang-mode pentatonic, low and close, voices over a steaming pot (effects only)
  chongqing: { root: 50, steps: [0, 2, 5, 7, 10, 12, 14, 17] },
  // Yogyakarta: a pelog colour, half steps leaning on the root and the fifth, soft bronze (effects only)
  yogyakarta: { root: 52, steps: [0, 1, 3, 7, 8, 12, 13, 15] },
  // Tbilisi: E with stacked fourths and a neutral-sounding pair, three voices round a table (effects only)
  tiflis: { root: 52, steps: [0, 2, 3, 5, 7, 9, 10, 14] },
  // Kuala Lumpur: B flat with a flat second and a major third, a joget phrase in warm rain (effects only)
  kualalumpur: { root: 58, steps: [0, 1, 4, 5, 7, 9, 12, 13] },
  // Oslo: D with a raised fourth over a major sixth, sympathetic strings ringing in cold air (effects only)
  oslo: { root: 50, steps: [0, 2, 4, 6, 7, 9, 12, 16] },
  // Valletta: G with a flat second and a minor sixth, a guitar phrase between stone walls (effects only)
  valletta: { root: 55, steps: [0, 1, 3, 5, 7, 8, 12, 15] },
  // Bern: F major chord tones with an added sixth, small tower bells one after another (effects only)
  bern: { root: 53, steps: [0, 4, 7, 9, 12, 14, 16, 19] },
  // Karlovy Vary: A flat major with a leading seventh, a slow waltz under a white colonnade (effects only)
  karlovyvary: { root: 56, steps: [0, 2, 4, 7, 9, 11, 12, 16] },
  // Guanajuato: G major with a sixth and a flat seventh, a night serenade coming down the steps (effects only)
  guanajuato: { root: 55, steps: [0, 4, 7, 9, 10, 12, 16, 19] },
  // Ushuaia: E minor pentatonic with wide gaps, wind in a ship’s rigging (effects only)
  ushuaia: { root: 52, steps: [0, 3, 7, 10, 12, 15, 19, 22] },
  // San José: D major with the sixth over an open octave, marimba bars on a cool morning (effects only)
  sanjose: { root: 50, steps: [0, 4, 7, 9, 11, 12, 16, 19] },
  // Agra: C sharp with a raised fourth and a leading seventh, water drops answering each other in a marble hall (effects only)
  agra: { root: 49, steps: [0, 2, 4, 6, 7, 9, 11, 12] },
  // Harbin: D pentatonic high up, ice bells in still air (effects only)
  harbin: { root: 62, steps: [0, 2, 4, 7, 9, 12, 14, 16] },
  // Chiang Mai: B flat, an open five-note scale, soft gongs under floating lanterns (effects only)
  chiangmai: { root: 58, steps: [0, 2, 5, 7, 9, 12, 14, 17] },
  // Thessaloniki: D with a lowered second and a raised third, a bouzouki on the sea walk at dusk (effects only)
  selanik: { root: 50, steps: [0, 1, 4, 5, 7, 8, 12, 13] },
  // Mostar: B minor with a raised sixth, a sevdah song under the arch (effects only)
  mostar: { root: 59, steps: [0, 2, 3, 7, 9, 12, 14, 15] },
  // Bruges: F major in open fifths and sixths, a carillon over still water (effects only)
  brugge: { root: 53, steps: [0, 4, 7, 9, 12, 14, 16, 19] },
  // Mérida: E with a raised third over a flat sixth, a trova guitar on the avenue, one drop answering in the well (effects only)
  merida: { root: 52, steps: [0, 4, 5, 7, 8, 12, 16, 17] },
  // Bogotá: B minor pentatonic with a ninth, a tiple in thin mountain rain (effects only)
  bogota: { root: 59, steps: [0, 3, 5, 7, 10, 12, 14, 15] },
  // Albuquerque: G in open fourths and fifths, a cedar flute under a wide evening sky (effects only)
  albuquerque: { root: 55, steps: [0, 5, 7, 10, 12, 17, 19, 22] },
  // Paro: D in a wide five-note mountain mode with a low ninth, a dranyen lute across the terraces (effects only)
  paro: { root: 62, steps: [0, 2, 5, 7, 9, 14, 17, 19] },
  // Shiraz: A with a soft second and raised third, a tar answered by a nightingale at the pool (effects only)
  siraz: { root: 57, steps: [0, 1, 4, 5, 7, 12, 13, 16] },
  // Mumbai: C with a raised fourth and no fifth below the octave, a harmonium waiting for rain (effects only)
  mumbai: { root: 60, steps: [0, 2, 4, 6, 9, 11, 14, 16] },
  // Nara: E in the in-sen mode, a koto under cedars, one wooden thump far off (effects only)
  nara: { root: 64, steps: [0, 1, 5, 7, 10, 12, 13, 17] },
}

/** bestenin perdeleri (Re hicaz ve minörü): efektler bu notaların dışına çıkmaz */
const SONG_TONES = new Set([0, 1, 2, 4, 5, 7, 9, 10])
const effectScales = new Map<CityKey, number[]>()

/**
 * Efektlerin çaldığı yedi perde: şehrin makamı, müziğin tonunda olmayan her basamağı en yakın perdeye oturtulmuş hâli.
 * Kök ve karakter kalır; hatıra çanı müziğe yarım ses çarpmaz. Basamaklar artan sırada kalır (iki basamak birleşmez).
 */
export function effectScale(city: CityKey): number[] {
  let out = effectScales.get(city)
  if (!out) {
    const sc = SCALES[city]
    const raw = sc.steps.slice(0, 7).map((s) => sc.root + s)
    // beş sesli diziler (Karayip, Doğu Asya) yedi basamakta oktavı aşar
    const span = raw[6] - raw[0] < 12 ? 12 : Infinity
    let least = Infinity
    // toplam kaymanın en azı; yedi basamak bir oktava sığar
    const seat = (at: number[], cost: number) => {
      if (cost >= least) return
      if (at.length === 7) {
        least = cost
        out = at
        return
      }
      const m = raw[at.length]
      for (const c of [m, m - 1, m + 1, m - 2, m + 2])
        if (SONG_TONES.has(c % 12) && (!at.length || (c > at[at.length - 1] && c < at[0] + span))) seat([...at, c], cost + (c - m) ** 2)
    }
    seat([], 0)
    out ??= raw
    effectScales.set(city, out)
  }
  return out
}

/**
 * Dizinin `d`. perdesi, sonuna gelince de yükselerek: yedi basamak tükenince dizinin seslerinden bir üstteki gelir. (Oktavı aşan
 * beş sesli dizilerde "başa dön, bir oktav ekle" yükselen halka ve hatıra zincirini düşürüyordu.)
 */
export function effectNote(city: CityKey, d: number): number {
  const sc = effectScale(city)
  if (d < sc.length) return sc[Math.max(0, d)]
  const tones = new Set(sc.map(pc))
  let m = sc[sc.length - 1]
  for (let k = sc.length; k <= d; k++) do m++; while (!tones.has(pc(m)))
  return m
}

/** Çanın tınısı: üst sesin oranı ve payı, iki telin akort farkı, sönüş çarpanı. Hepsi yumuşak; hiçbiri ötekinden yüksek değildir */
export const BELLS = [
  { ratio: 4.01, top: 0.12, detune: 7, ring: 1 }, // elektrik piyano
  { ratio: 2.76, top: 0.1, detune: 4, ring: 1.25 }, // tunç çan
  { ratio: 3.93, top: 0.17, detune: 0, ring: 0.7 }, // tahta çubuk
  { ratio: 5.4, top: 0.07, detune: 3, ring: 1.4 }, // cam
  { ratio: 2, top: 0.16, detune: 11, ring: 0.85 }, // iki telli saz
] as const
let bells: Map<CityKey, number> | undefined
/** Aynı perdeleri paylaşan şehirler sırayla ayrı tını alır: iki komşu şehrin hatırası aynı ses değildir */
export function cityBell(city: CityKey): (typeof BELLS)[number] {
  if (!bells) {
    bells = new Map()
    const seen = new Map<string, number>()
    for (const c of Object.keys(SCALES) as CityKey[]) {
      const key = effectScale(c).join()
      const n = seen.get(key) ?? 0
      seen.set(key, n + 1)
      bells.set(c, n % BELLS.length)
    }
  }
  return BELLS[bells.get(city) ?? 0]
}

// ── ortak araçlar ─────────────────────────────────────────────────────────

/** tohumdan küçük rastgele üreteç: aynı tohum, aynı beste (insan eli de buradan: her döngüde aynı) */
function rng(seed: string) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pc = (n: number) => ((n % 12) + 12) % 12

/** bas çok pese inmesin (küçük hoparlörde duyulmaz) */
const lift = (n: number) => (n < 36 ? n + 12 : n)

/**
 * Ses yürütme: akorun tonlarını bir önceki akora en yakın kapalı çevrimle dizer (her ses en kısa yolu yürür;
 * piyano sıçramaz, akorlar birbirine akar). İlk akor orta bölgeye oturur.
 */
export function voiceLead(prev: number[] | null, tones: number[], lo = 52, hi = 76): number[] {
  const pcs = [...new Set(tones.map(pc))]
  let best: number[] = []
  let bestScore = Infinity
  for (let r = 0; r < pcs.length; r++)
    for (let oct = 0; oct < 2; oct++) {
      let n = lo + pc(pcs[r] - lo) + 12 * oct
      const v = [n]
      for (let k = 1; k < pcs.length; k++) {
        n += 1 + pc(pcs[(r + k) % pcs.length] - n - 1)
        v.push(n)
      }
      if (v[v.length - 1] > hi) continue
      const near = (a: number[], b: number[]) => a.reduce((s, x) => s + Math.min(...b.map((y) => Math.abs(x - y))), 0)
      const score = prev ? near(v, prev) + near(prev, v) : Math.abs((v[0] + v[v.length - 1]) / 2 - 63)
      if (score < bestScore) {
        bestScore = score
        best = v
      }
    }
  return best
}

/** cümlenin dinamiği: ortasına doğru kabarır, kararda geri çekilir (ölçü başına çarpan) */
const ARC = [0.92, 0.96, 0.99, 1, 1.03, 1.05, 1, 0.93]

// ── jenerik ───────────────────────────────────────────────────────────────

type Bar = [number | null, number][]
const R = null
// sekizlik birimlerle ölçüler (her ölçü 8): [MIDI ya da sus, süre]
const TITLE_A: Bar[] = [
  [[69, 2], [74, 2], [72, 1], [69, 1], [67, 1], [69, 1]],
  [[65, 3], [67, 1], [69, 2], [70, 2]],
  [[72, 3], [70, 1], [69, 2], [67, 2]],
  [[69, 6], [R, 2]],
  [[69, 2], [74, 2], [76, 1], [77, 1], [76, 1], [74, 1]],
  [[74, 3], [72, 1], [70, 2], [69, 1], [67, 1]],
  [[69, 2], [73, 2], [70, 1], [69, 1], [67, 1], [65, 1]],
  [[64, 1], [65, 1], [62, 6]],
]
// A4: aynı motif başka nefesle (vuruştan sonra girer, senkoplu), üçüncü cümle doruğa (La5) çıkar, Hicaz inişiyle karar
const TITLE_A4: Bar[] = [
  [[R, 1], [69, 1], [74, 3], [72, 1], [69, 2]],
  [[70, 1], [69, 1], [65, 2], [67, 1], [69, 3]],
  [[72, 2], [76, 1], [74, 1], [72, 3], [70, 1]],
  [[69, 5], [R, 1], [69, 1], [72, 1]],
  [[77, 2], [81, 2], [79, 1], [77, 1], [76, 1], [77, 1]],
  [[74, 3], [70, 1], [67, 2], [69, 1], [70, 1]],
  [[73, 2], [76, 2], [74, 1], [73, 1], [70, 1], [69, 1]],
  [[65, 1], [64, 1], [62, 6]],
]
const TITLE_B: Bar[] = [
  [[77, 2], [76, 1], [74, 1], [72, 2], [69, 2]],
  [[67, 2], [72, 2], [76, 3], [74, 1]],
  [[77, 3], [76, 1], [74, 2], [69, 2]],
  [[70, 2], [74, 2], [77, 2], [76, 1], [74, 1]],
  [[74, 2], [79, 3], [77, 1], [76, 1], [74, 1]],
  [[76, 2], [72, 2], [67, 2], [72, 1], [74, 1]],
  [[76, 3], [74, 1], [73, 2], [70, 1], [73, 1]],
  [[69, 6], [R, 2]],
]
// B′: aynı yükseliş, sonu La'da asılı kalmaz: Hicaz rengiyle (Fa, Do#) Re'ye iner, nefese karar vererek girer
const TITLE_B2: Bar[] = [...TITLE_B.slice(0, 6), [[76, 2], [77, 1], [76, 1], [73, 2], [69, 1], [73, 1]], [[74, 6], [R, 2]]]
// C (köprü): A ve B'den ayrı bir kemer: yukarıdan başlar, basamak basamak iner, A7'de (Hicaz rengi) durur
const TITLE_C: Bar[] = [
  [[77, 3], [74, 1], [72, 2], [70, 2]],
  [[69, 2], [72, 2], [77, 3], [76, 1]],
  [[76, 3], [74, 1], [72, 2], [67, 2]],
  [[74, 2], [72, 1], [69, 1], [65, 2], [69, 2]],
  [[74, 4], [77, 2], [79, 2]],
  [[79, 2], [77, 2], [74, 2], [70, 1], [74, 1]],
  [[73, 3], [76, 1], [77, 2], [73, 2]],
  [[76, 2], [73, 2], [69, 4]],
]
// ölçü başına akor: bas kökü ve köksüz yedili/dokuzlu renk (Rhodes'ta sıcak, açık)
const CHORD: Record<string, { root: number; tones: number[]; sus?: number[] }> = {
  // Rem9: Fa La Do Mi; kararda Fa yerine Sol gelir (dörtlü geciktirme), ölçü ortasında Fa'ya çözülür
  Dm: { root: 50, tones: [53, 57, 60, 64], sus: [55, 57, 60, 64] },
  Bb: { root: 46, tones: [50, 53, 57, 60] }, // Si♭maj9
  C: { root: 48, tones: [52, 55, 58, 62] }, // Do9
  F: { root: 41, tones: [57, 60, 64, 67] }, // Famaj9
  Gm: { root: 43, tones: [50, 53, 57, 58] }, // Solm9
  A: { root: 45, tones: [49, 52, 55, 58] }, // La7♭9: Hicaz rengi
}
const CHORDS_A = ['Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A', 'Dm']
const CHORDS_A4 = ['Dm', 'Bb', 'C', 'F', 'Dm', 'Gm', 'A', 'Dm']
const CHORDS_B = ['F', 'C', 'Dm', 'Bb', 'Gm', 'C', 'A', 'A']
const CHORDS_B2 = ['F', 'C', 'Dm', 'Bb', 'Gm', 'C', 'A', 'Dm']
const CHORDS_C = ['Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'A']
const INTRO = ['Dm', 'Bb', 'Gm', 'A']
// nefes: ezgisiz dört ölçü (kırık akor, dem); ilki C'ye, ikincisi başa döner
const BREATH_1 = ['Dm', 'Gm', 'Bb', 'A']
const BREATH_2 = ['Bb', 'Gm', 'F', 'A']
/** Re minörün perdeleri (ney üstten çarparken komşu perdeyi buradan seçer) */
const D_MINOR = new Set([2, 4, 5, 7, 9, 10, 0])

/** bas yürüyüşü: bir sonraki köke yarım ya da tam sesle yaklaşan, şimdiki akorun içinde kalan geçiş notası */
function approach(next: number, chordPcs: Set<number>) {
  for (const n of [next - 1, next + 2, next - 2, next + 1]) if (chordPcs.has(pc(n))) return n
  return next
}

type Kind = 'A' | 'A2' | 'B' | 'A3' | 'nefes' | 'C' | 'A4' | 'B2' | 'nefes2'
interface Section {
  k: Kind
  mel: Bar[]
  ch: string[]
  /** bölümün genel gücü: seyrek bölümler kısık */
  dyn: number
}

/** ezginin notaları bölüm başından adımla; `fresh`: ölçünün ilk notası ya da sustan sonra (ney alttan kayarak girer) */
interface Note {
  at: number
  dur: number
  n: number
  bar: number
  fresh: boolean
}
const flat = (mel: Bar[], BAR: number): Note[] =>
  mel.flatMap((m, bar) => {
    const out: Note[] = []
    let s = bar * BAR
    let prev: number | null = null
    for (const [n, dur] of m) {
      if (n !== null) out.push({ at: s, dur, n, bar, fresh: prev === null })
      prev = n
      s += dur
    }
    return out
  })

function titleSong(): Song {
  // ~76 BPM sekizlik ızgara, tek sekizlikler hafif geç (swing). Giriş bir kez çalar, döngü A'dan döner.
  const ev: NoteEvent[] = []
  const roots: number[] = []
  const rand = rng('jenerik')
  const BAR = 8
  const human = () => 0.9 + rand() * 0.2
  let prevV: number[] | null = null
  let bar = 0
  /** ölçünün eşliği: piyano akoru (en yakın çevrim), dem, bas (kök, beşli, bir sonraki köke geçiş notası) */
  const comp = (name: string, at0: number, style: 'arp' | 'soft' | 'full', next: string | null, vol: number, sus = false) => {
    const ch = CHORD[name]
    const v = voiceLead(prevV, ch.tones, 50, 74)
    const vs = sus && ch.sus ? voiceLead(v, ch.sus, 50, 74) : v
    prevV = v
    roots.push(lift(ch.root))
    if (style === 'arp') {
      // kırık akor: aşağıdan yukarı, tepede dönüp iner
      ;[0, 1, 2, 3, 2, 1, 2, 3].forEach((k, i) => ev.push({ at: at0 + i, dur: 3, inst: 'keys', midi: [v[k]], vol: (i ? 0.05 : 0.065) * vol * human() }))
    } else if (vs !== v) {
      // karar: dörtlü geciktirme ölçü ortasında üçlüye çözülür
      ev.push({ at: at0, dur: 4, inst: 'keys', midi: vs, vol: (style === 'soft' ? 0.08 : 0.095) * vol * human() })
      ev.push({ at: at0 + 4, dur: 4, inst: 'keys', midi: v, vol: (style === 'soft' ? 0.06 : 0.07) * vol * human() })
    } else if (style === 'soft') {
      ev.push({ at: at0, dur: 6, inst: 'keys', midi: v, vol: 0.08 * vol * human() })
      ev.push({ at: at0 + 6, dur: 2, inst: 'keys', midi: v.slice(2), vol: 0.045 * vol * human() })
    } else {
      ev.push({ at: at0, dur: 4, inst: 'keys', midi: v, vol: 0.095 * vol * human() })
      ev.push({ at: at0 + 3, dur: 2, inst: 'keys', midi: v.slice(1), vol: 0.05 * vol * human() })
      ev.push({ at: at0 + 5, dur: 3, inst: 'keys', midi: v.slice(1), vol: 0.06 * vol * human() })
    }
    ev.push({ at: at0, dur: BAR, inst: 'pad', midi: [v[0], v[2], v[3] ?? v[1]], vol: 0.034 * vol })
    const root = lift(ch.root)
    ev.push({ at: at0, dur: 3, inst: 'sub', midi: [root], vol: 0.13 * vol })
    if (style !== 'arp') {
      ev.push({ at: at0 + 4, dur: 2, inst: 'sub', midi: [lift(root + 7)], vol: 0.085 * vol })
      if (next) {
        const pcs = new Set([ch.root, ...ch.tones].map(pc))
        ev.push({ at: at0 + 6, dur: 2, inst: 'sub', midi: [lift(approach(CHORD[next].root, pcs))], vol: 0.075 * vol })
      }
    } else ev.push({ at: at0 + 4, dur: 4, inst: 'sub', midi: [root], vol: 0.07 * vol })
  }
  /** ney: ölçü başında ve uzun notada alttan kayarak girer; `grace` ile bazı uzun notalara üstten çarpar (tohumdan, hep aynı) */
  const ney = (ns: Note[], at0: number, vol: number, arc: (b: number) => number, grace = false, pass?: 0 | 1) => {
    for (const x of ns) {
      let from = x.fresh || x.dur >= 3 ? x.n - ([5, 10, 1].includes(pc(x.n)) ? 1 : 2) : undefined
      if (grace && !x.fresh && x.dur >= 3 && rand() < 0.6) from = [1, 2].map((k) => x.n + k).find((u) => D_MINOR.has(pc(u)))
      ev.push({ at: at0 + x.at, dur: x.dur, inst: 'ney', midi: [x.n], vol: vol * arc(x.bar) * human(), from, pass })
    }
  }
  /** kanun uzun notalara bir oktav yukarıdan, iki sekizlik sonra cevap verir; cümle sonunda tremolo */
  const answer = (ns: Note[], at0: number, bars: number) => {
    for (const x of ns) {
      if (x.dur < 3 || (x.at % BAR) + 2 >= BAR) continue
      const last = x.bar === bars - 1 || x.bar === 3
      ev.push({ at: at0 + x.at + 2, dur: last ? x.dur - 2 : 1, inst: 'kanun', midi: [x.n + 12], vol: last ? 0.022 : 0.035, trem: last })
    }
  }
  /** kanun alttan akorun tonlarını sekizliklerle açar */
  const arp = (name: string, at0: number) => {
    const v = voiceLead(null, CHORD[name].tones, 62, 86)
    ;[0, 1, 2, 3].forEach((k, j) => ev.push({ at: at0 + j, dur: 1, inst: 'kanun', midi: [v[k]], vol: 0.018 + j * 0.003 }))
  }
  /** cümlenin son notasına kanun tremolosu (karar çınlar) */
  const ring = (ns: Note[], at0: number, vol = 0.022) => {
    const f = ns[ns.length - 1]
    ev.push({ at: at0 + f.at + 2, dur: Math.max(2, f.dur - 2), inst: 'kanun', midi: [f.n + 12], vol, trem: true })
  }

  /** müzik kutusu çanı: akorun tonlarından, tohumla seçilmiş (her döngüde aynı), yüksek ve uzun çınlayan */
  const bells = (name: string, at0: number, breath: boolean, i: number, vol: number) => {
    const v = voiceLead(null, CHORD[name].tones, 74, 93)
    if (breath) {
      ev.push({ at: at0 + 1, dur: 6, inst: 'bell', midi: [v[v.length - 1]], vol: 0.04 * vol })
      ev.push({ at: at0 + 5, dur: 3, inst: 'bell', midi: [v[1 + (i % 2)]], vol: 0.03 * vol })
    } else if (i % 2 === 1 || rand() < 0.4) ev.push({ at: at0 + 4 + (i % 2) * 2, dur: 4 - (i % 2) * 2, inst: 'bell', midi: [v[(i * 3) % v.length]], vol: 0.03 * vol * human() })
  }

  // giriş: kırık akorlar, dem kabarır; kanun temanın başını uzaktan anar
  INTRO.forEach((name, i) => comp(name, i * BAR, 'arp', INTRO[i + 1] ?? 'Dm', 0.8 + i * 0.07))
  ;[[81, 2], [86, 2], [84, 1], [81, 1], [79, 2]].reduce((s, [n, d]) => {
    ev.push({ at: 2 * BAR + s, dur: d, inst: 'kanun', midi: [n], vol: 0.03 })
    return s + d
  }, 0)
  ev.push({ at: 3 * BAR + 1, dur: 6, inst: 'kanun', midi: [81], vol: 0.022, trem: true })
  bar = INTRO.length
  const loop = bar * BAR

  const plan: Section[] = [
    { k: 'A', mel: TITLE_A, ch: CHORDS_A, dyn: 0.9 },
    { k: 'A2', mel: TITLE_A, ch: CHORDS_A, dyn: 1 },
    { k: 'B', mel: TITLE_B, ch: CHORDS_B, dyn: 0.97 },
    { k: 'A3', mel: TITLE_A, ch: CHORDS_A, dyn: 1 },
    { k: 'nefes', mel: [], ch: BREATH_1, dyn: 0.75 },
    { k: 'C', mel: TITLE_C, ch: CHORDS_C, dyn: 0.85 },
    { k: 'A4', mel: TITLE_A4, ch: CHORDS_A4, dyn: 1.02 },
    { k: 'B2', mel: TITLE_B2, ch: CHORDS_B2, dyn: 0.97 },
    { k: 'nefes2', mel: [], ch: BREATH_2, dyn: 0.7 },
  ]
  plan.forEach((sec, si) => {
    const nextSec = plan[(si + 1) % plan.length]
    const bars = sec.ch.length
    const breath = sec.mel.length === 0
    const at = bar * BAR
    const arcOf = (b: number) => (bars === 8 ? ARC[b] : 1) * sec.dyn
    for (let i = 0; i < bars; i++) {
      const at0 = at + i * BAR
      const next = sec.ch[i + 1] ?? nextSec.ch[0]
      const lastBar = i === bars - 1
      const style = breath ? 'arp' : sec.k === 'A' || sec.k === 'C' ? 'soft' : 'full'
      comp(sec.ch[i], at0, style, next, breath ? 0.8 * sec.dyn : arcOf(i), lastBar && sec.ch[i] === 'Dm')
      // müzik kutusu: akorun tepesinden iki oktav yukarıda seyrek çan; ezgili bölümde ölçünün ikinci yarısında tek nota,
      // nefeste iki nota (ezgi yokken çan söyler)
      bells(sec.ch[i], at0, breath, i, arcOf(i))
      if (sec.k === 'B' && i % 2 === 0) arp(sec.ch[i], at0)
      if (sec.k === 'B2' && i % 2 === 1 && !lastBar) arp(sec.ch[i], at0)
      // nefes: kanun son ölçüde başın ilk notasını uzaktan anar
      if (breath && lastBar) ev.push({ at: at0 + 1, dur: 6, inst: 'kanun', midi: [sec.k === 'nefes' ? 81 : 74], vol: 0.02, trem: true })
    }
    const ns = flat(sec.mel, BAR)
    switch (sec.k) {
      case 'A':
        // ilk turda piyano söyler; döngünün ikinci turunda ezgiyi kanun alır (uzun notada tremolo), piyano uzun notaları
        // yumuşakça ikiler
        for (const x of ns) {
          const a = arcOf(x.bar)
          ev.push({ at: at + x.at, dur: x.dur, inst: 'keys', midi: [x.n + 12], vol: 0.075 * a * human(), pass: 0 })
          ev.push({ at: at + x.at, dur: x.dur, inst: 'kanun', midi: [x.n + 12], vol: (x.dur >= 4 ? 0.04 : 0.058) * a * human(), trem: x.dur >= 4, pass: 1 })
          if (x.dur >= 3) ev.push({ at: at + x.at, dur: x.dur, inst: 'keys', midi: [x.n], vol: 0.034 * a * human(), pass: 1 })
        }
        break
      case 'A2':
        // ney girer, uzun notalara üstten çarpar; kanun cevap verir
        ney(ns, at, 0.085, arcOf, true)
        answer(ns, at, bars)
        break
      case 'B':
        ney(ns, at, 0.085, arcOf)
        break
      case 'A3':
        // soru-cevap: ney sorar (1. ve 3. cümle), kanun bir oktav yukarıdan cevaplar (2. cümle), karar yine neyde
        ney(
          ns.filter((x) => x.bar < 2 || x.bar >= 4),
          at,
          0.088,
          arcOf,
        )
        for (const x of ns.filter((y) => y.bar === 2 || y.bar === 3)) ev.push({ at: at + x.at, dur: x.dur, inst: 'kanun', midi: [x.n + 12], vol: (x.dur >= 4 ? 0.038 : 0.055) * human(), trem: x.dur >= 4 })
        ring(ns, at)
        break
      case 'C':
        // köprü: ilk turda piyano söyler, ikinci yarıda ney alttan katılır; ikinci turda ney baştan söyler, piyano ikiler.
        // Kanun uzun notalara cevap verir, tek ölçülerde arpejle sarar
        for (const x of ns) {
          const a = arcOf(x.bar)
          ev.push({ at: at + x.at, dur: x.dur, inst: 'keys', midi: [x.n + 12], vol: 0.072 * a * human(), pass: 0 })
          if (x.dur >= 3) ev.push({ at: at + x.at, dur: x.dur, inst: 'keys', midi: [x.n + 12], vol: 0.04 * a * human(), pass: 1 })
        }
        ney(
          ns.filter((x) => x.bar >= 4),
          at,
          0.062,
          arcOf,
          false,
          0,
        )
        ney(ns, at, 0.08, arcOf, true, 1)
        answer(ns, at, bars)
        for (let i = 0; i < bars; i += 2) arp(sec.ch[i], at + i * BAR)
        break
      case 'A4':
        // dördüncü anlatım: ney başka ritimle söyler, piyano uzun notaları oktav yukarıdan ikiler, kanun üçlü aşağıdan
        // bir sekizlik gecikmeli karşı ezgi çalar
        ney(ns, at, 0.088, arcOf, true)
        for (const x of ns.filter((y) => y.dur >= 3)) {
          ev.push({ at: at + x.at, dur: x.dur, inst: 'keys', midi: [x.n + 12], vol: 0.038 * arcOf(x.bar) * human() })
          if ((x.at % BAR) + 1 < BAR) {
            const third = [3, 4].map((k) => x.n - k).find((u) => D_MINOR.has(pc(u))) ?? x.n - 3
            ev.push({ at: at + x.at + 1, dur: 1, inst: 'kanun', midi: [third + 12], vol: 0.026 * human() })
          }
        }
        ring(ns, at)
        break
      case 'B2':
        // B′: ney uzun perdeleri tutar, kanun uzun notanın ortasında oktav yukarıdan tek çekişle ikiler; karar çınlar
        ney(ns, at, 0.08, arcOf, true)
        for (const x of ns.filter((y) => y.dur >= 3 && (y.at % BAR) + 2 < BAR)) ev.push({ at: at + x.at + 2, dur: 1, inst: 'kanun', midi: [x.n + 12], vol: 0.03 * human() })
        ring(ns, at, 0.024)
        break
      case 'nefes2':
        // motifin başı iki kat yavaş anılır (dinlenirken ezgi akılda kalsın): ilk turda piyano, ikinci turda kanun
        flat([TITLE_A[0]], BAR)
          .slice(0, 4)
          .reduce((s, x) => {
            const e = { at: at + BAR + s, dur: x.dur * 2 }
            ev.push({ ...e, inst: 'keys', midi: [x.n + 12], vol: 0.042 * human(), pass: 0 })
            ev.push({ ...e, inst: 'kanun', midi: [x.n + 12], vol: (e.dur >= 4 ? 0.03 : 0.04) * human(), trem: e.dur >= 4, pass: 1 })
            return s + e.dur
          }, 0)
        break
    }
    bar += bars
  })
  const step = 60 / 64 / 2
  return song('title', step, bar * BAR, ev, BAR, roots, 0.06, loop, step * 1.5)
}

function song(id: string, step: number, length: number, events: NoteEvent[], bar: number, roots: number[], swing: number, loop: number, echo: number): Song {
  const byStep: NoteEvent[][] = Array.from({ length }, () => [])
  for (const e of events) byStep[e.at].push(e)
  return { id, step, length, events, byStep, bar, roots, swing, loop, echo }
}

/**
 * Dans müziği (23 Aralık 2026, kullanıcı): yolcu dans tuşuyla dans ederken jeneriğin yerine geçer. Tempo dansların
 * vuruşudur (dances.ts `BPM`), makam ve çalgılar jeneriğinki (Re minör, piyano, kanun, ney): aynı oyunun neşeli yüzü.
 * Yumuşak dörtlük bas davul, kaşık gibi kenar vuruşu, off-beat piyano; ezgi önce kanunda, sonra neyde. Izgara on altılık.
 */
const DANCE_A = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A']
const DANCE_B = ['Bb', 'C', 'Dm', 'F', 'Gm', 'C', 'A', 'A']
/** ezgi: ölçü başına [adım, süre, nota] */
type Riff = [number, number, number][]
const RIFF_A: Riff[] = [
  [[0, 2, 74], [3, 1, 77], [4, 2, 79], [7, 1, 77], [8, 3, 81], [11, 1, 79], [12, 2, 77], [14, 2, 76]],
  [[0, 3, 74], [4, 2, 77], [7, 1, 74], [10, 2, 72], [12, 3, 74]],
  [[0, 2, 72], [3, 1, 76], [4, 2, 77], [7, 1, 76], [8, 3, 79], [11, 1, 77], [12, 2, 76], [14, 2, 72]],
  [[0, 3, 74], [4, 2, 76], [7, 1, 74], [8, 5, 72]],
  [[0, 2, 74], [3, 1, 77], [4, 2, 79], [7, 1, 77], [8, 3, 81], [11, 1, 82], [12, 2, 81], [14, 2, 79]],
  [[0, 3, 77], [4, 2, 74], [7, 1, 77], [10, 2, 79], [12, 3, 77]],
  [[0, 2, 74], [3, 1, 77], [4, 2, 79], [8, 2, 82], [11, 1, 81], [12, 3, 79]],
  [[0, 3, 76], [4, 2, 73], [7, 1, 76], [8, 2, 79], [11, 1, 77], [12, 2, 76], [14, 2, 73]],
]
const RIFF_B: Riff[] = [
  [[0, 6, 77], [6, 2, 76], [8, 6, 74]],
  [[0, 6, 76], [6, 2, 74], [8, 6, 72]],
  [[0, 4, 74], [4, 4, 77], [8, 7, 81]],
  [[0, 6, 79], [6, 2, 77], [8, 6, 76]],
  [[0, 6, 79], [6, 2, 81], [8, 6, 82]],
  [[0, 6, 81], [6, 2, 79], [8, 6, 76]],
  [[0, 4, 77], [4, 4, 76], [8, 7, 73]],
  [[0, 3, 73], [3, 3, 76], [6, 2, 79], [8, 6, 81]],
]
function danceSong(): Song {
  const BAR = 16
  const ev: NoteEvent[] = []
  const roots: number[] = []
  const rand = rng('dans')
  const human = () => 0.92 + rand() * 0.16
  const names = [...DANCE_A, ...DANCE_A, ...DANCE_B, ...DANCE_B]
  let prev: number[] | null = null
  names.forEach((name, bar) => {
    const at0 = bar * BAR
    const add = (at: number, dur: number, inst: Inst, midi: number[], vol: number) => ev.push({ at: at0 + at, dur, inst, midi, vol: 0.55 * vol * human() })
    const ch = CHORD[name]
    const v: number[] = voiceLead(prev, ch.tones, 53, 74)
    prev = v
    const root = lift(ch.root)
    roots.push(root)
    const part = Math.floor(bar / 8)
    const last = bar % 8 === 7
    for (const b of [0, 4, 8, 12]) add(b, 1, 'kick', [], b % 8 ? 0.15 : 0.18)
    // kaşık: ikide ve dörtte; ölçü sonunda küçük bir cevap
    for (const b of [4, 12]) add(b, 1, 'rim', [], 0.075)
    if (bar % 2) for (const b of [14, 15]) add(b, 1, 'rim', [], 0.034)
    for (let s = 0; s < BAR; s++) if (s % 4) add(s, 1, 'hat', [], s % 4 === 2 ? 0.03 : 0.012)
    if (last) for (const [b, n] of [[10, 12], [12, 7], [14, 0]]) add(b, 1, 'tom', [lift(root - 12) + n], 0.09)
    // bas: kökte seken oktav, ölçü sonunda beşli
    for (const [b, d, n, w] of [[0, 2, 0, 1], [3, 1, 0, 0.7], [6, 2, 12, 0.75], [8, 2, 0, 0.9], [11, 1, 0, 0.65], [14, 2, 7, 0.75]]) add(b, d, 'sub', [root + n], 0.15 * w)
    if (part % 2) for (const b of [0, 3, 6, 10]) add(b, 2, 'keys', v, b ? 0.075 : 0.1)
    else for (const b of [2, 6, 10, 14]) add(b, 1, 'keys', v, b % 8 === 2 ? 0.085 : 0.07)
    add(0, BAR, 'pad', [v[0], v[2], v[3] ?? v[1]], 0.026)
    if (bar % 8 === 0) add(0, 8, 'bell', [v[v.length - 1] + 12 < 74 ? v[v.length - 1] + 24 : v[v.length - 1] + 12], 0.05)
    for (const [at, dur, n] of (part < 2 ? RIFF_A : RIFF_B)[bar % 8]) {
      if (part < 2) add(at, dur, 'kanun', [n], 0.12)
      else add(at, dur, 'ney', [n], 0.12)
      // ikinci kez gelen ezgiye piyano alt sekizliden eşlik eder
      if (part === 1 && at % 4 === 0) add(at, dur, 'keys', [n - 12], 0.05)
    }
    // neyin altında kanun boşlukları doldurur
    if (part === 3) for (const b of [2, 7, 10, 15]) add(b, 1, 'kanun', [v[(b >> 1) % v.length] + 12], 0.06)
  })
  const step = 60 / BPM / 4
  return song('dans', step, names.length * BAR, ev, BAR, roots, 0.12, 0, step * 3)
}
let danceCache: Song | null = null
export function danceTheme(): Song {
  return (danceCache ??= danceSong())
}

let titleCache: Song | null = null

/** oyunun tek bestesi: menüde, şehirde, boss'ta ve Müzik Kutusu'nda aynı jenerik */
export function titleTheme(): Song {
  return (titleCache ??= titleSong())
}
