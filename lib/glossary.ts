/** Oyun Hakkında sözlüğü: her terim küçük, canlı bir sahnede kendini gösterir (`components/MechScene.tsx`). DOM'suz. */
import { emptyInput, type CityKey, type Input, type LevelDef } from '@/game/types'
import { customLevel } from '@/lib/customLevel'

/** r: sağa, j: zıpla, d: dash; saniye olarak [tuş, basış, bırakış] */
export type Press = readonly ['r' | 'j' | 'd', number, number]

export interface Term {
  /** simgenin sahnedeki ortası: sütun ve zeminden yükseklik (karo); resmi `scripts/art/sozluk.cjs` basar */
  at: readonly [number, number]
  city: CityKey
  title: string
  text: string
  /** üstten alta satırlar, en altta yolcunun durduğu satır (P); en çok 15 sütun */
  rows: string[]
  /** zeminin ilk iki satırı (yoksa düz taş) */
  floor?: string[]
  play: readonly Press[]
  /** sahne bu kadar saniyede başa döner */
  loop: number
}

const W = 60
const H = 24
/** yolcunun durduğu satırın altı ve sahnenin ilk sütunu: çevresi düz zemin, kamera kenara çarpmaz */
export const GROUND = 18
export const LEFT = 22
export const SCENE_COLS = 15

export const TERMS: readonly Term[] = [
  { at: [7.5, 1.2], city: 'istanbul', title: 'Bayrak', text: 'Dokununca checkpoint olur; düşersen buradan başlarsın.', rows: ['  P    F'], play: [['r', 0.7, 2]], loop: 4 },
  { at: [9.5, 3.6], city: 'antalya', title: 'Gizli Pul', text: 'Her şehirde bir tane: bulunca defterine gizli bir sayfa açılır.', rows: ['         $', '       =====', '', '  P'], play: [['r', 0.7, 1.75], ['j', 1.1, 1.6]], loop: 4 },
  { at: [6.6, 1.1], city: 'nevsehir', title: 'Tünel Ağzı', text: 'Kayadaki karanlık aralıklardan içeri girilir. Gizli pullar ve nazar boncukları oralarda saklı.', rows: ['      #########', '      #########', '      #########', '      %%      #', '  P   %%  $   #'], play: [['r', 0.7, 2.1]], loop: 4.4 },
  { at: [7.5, 2.6], city: 'istanbul', title: 'Dash Halkası', text: 'Toplanmaz, içinden geçilir: havada dash’ini yeniler. Dash at, halkadan geç, bir daha dash at.', rows: ['       *', '', '  P'], floor: ['####~~~~~~~####', '####~~~~~~~####'], play: [['r', 0.7, 2], ['j', 0.85, 1.25], ['d', 1.12, 1.2], ['d', 1.5, 1.58]], loop: 4 },
  { at: [6.5, 3.6], city: 'istanbul', title: 'Kanat Halkası', text: 'İçinden geçince havada bir kez daha zıplarsın. Yere değince hak söner, halka biraz sonra yeniden dolar.', rows: ['', '      9  ######', '         ######', '         ######', '  P      ######'], play: [['r', 0.7, 2.2], ['j', 0.95, 1.3], ['j', 1.42, 1.9]], loop: 4 },
  { at: [5.5, 1.6], city: 'nevsehir', title: 'Uçuş Tüyü', text: 'Yükselmek için zıplama tuşunu basılı tut, süzülmek için bırak. Süre azalınca halka altın rengine döner.', rows: ['     4', '  P'], play: [['r', 0.7, 2.6], ['j', 0.9, 1.1], ['j', 1.4, 2], ['j', 2.3, 2.5]], loop: 4.6 },
  { at: [6.5, 1], city: 'istanbul', title: 'Işınlanma Kapısı', text: 'Aynı renkteki iki kapı birbirine bağlıdır: birinden girersen öbüründen çıkarsın, hızın da seninle gelir.', rows: ['         1', '        =====', '', '', '  P   1'], play: [['r', 0.7, 1.65]], loop: 4 },
  { at: [7.5, 0.6], city: 'istanbul', title: 'Yürüyen Bant', text: 'Üstünde durursan seni taşır. Bantla koşmak hızlı, banda karşı yavaş; banttan zıplayan hızını yanına alır.', rows: ['  P'], floor: ['####7777777####'], play: [['r', 0.7, 1.15]], loop: 5 },
  { at: [6.5, 2.6], city: 'istanbul', title: 'Anahtar ve Kapı', text: 'Kapı anahtarsız açılmaz. Anahtar çoğu zaman en zor köşededir.', rows: ['          #', '          #', '      K   D', '          D', '  P       D'], play: [['r', 0.7, 2.4], ['j', 1, 1.35]], loop: 4.4 },
  { at: [6, 0.7], city: 'bursa', title: 'Basınç Plakası', text: 'Bastıkça turuncu ve mavi bloklar yer değiştirir. Sıra önemlidir.', rows: ['         [', '         [', '         [', '  P  _   ['], play: [['r', 0.7, 2.3]], loop: 4.4 },
  { at: [6.5, 0.9], city: 'istanbul', title: 'Hazine Sandığı', text: 'Anahtarla açılır; açılınca gizli köprü taşları belirir ve yol açılır.', rows: ['  P K 5'], floor: ['########6666###', '########~~~~###'], play: [['r', 0.7, 1.35], ['r', 2.1, 3.3]], loop: 5 },
  { at: [5.5, 1.1], city: 'istanbul', title: 'Evren Kapısı', text: 'İki dünya, tek yol: kapıdan geçince Gün Evreni ile Gölge Evreni yer değiştirir; bir evrende olmayan taş öbüründe köprü olur.', rows: ['  P  0'], floor: ['#######))))####', '#######~~~~####'], play: [['r', 0.7, 2.6]], loop: 4.6 },
  { at: [7.5, 0.2], city: 'istanbul', title: 'Çatlak Taş', text: 'Üstüne basınca dağılır, biraz sonra yerine gelir. Durma, sek.', rows: ['  P'], floor: ['#####XXXXX#####', '#####~~~~~#####'], play: [['r', 0.7, 2.3]], loop: 5 },
  { at: [7.5, 3.6], city: 'gaziantep', title: 'Bakır Tokmak', text: 'Gaziantep’te titreyip iner. Bekle, kalkarken altından geç.', rows: ['   #########', '       Y', '', '', '  P'], play: [['r', 2.15, 3.9]], loop: 5 },
  { at: [8, 0.6], city: 'istanbul', title: 'Diken', text: 'Değen bayrağa döner. Üstünden atla, duvardan sek ya da dash ile geç.', rows: ['  P    ^^'], play: [['r', 0.7, 2.2], ['j', 1.25, 1.75]], loop: 4 },
  { at: [11.5, 0.9], city: 'istanbul', title: 'Dost ve Düşman', text: 'Şehrin hayvanları dosttur: yanına git, sev. Kırmızı hatla parlayan canlılar tehlikelidir.', rows: ['  P  k  #  e  #'], play: [['r', 0.7, 1.02]], loop: 6 },
  { at: [9.3, 3.6], city: 'konya', title: 'Sema Halkası', text: 'Konya’da bir merkezin etrafında döner. Ritmini yakala, tepede atla.', rows: ['      OOO', '', '', '  P'], play: [['r', 1.7, 2.2], ['j', 1.8, 2.2]], loop: 8 },
  { at: [6.5, 3.4], city: 'nevsehir', title: 'Balon', text: 'Kapadokya’da sepete binince yükselir, inince yavaşça çöker.', rows: ['', '     BBB', '  P'], play: [['r', 0.7, 1.4], ['j', 0.85, 1.2]], loop: 5 },
  { at: [8, 2.6], city: 'trabzon', title: 'Horon ve Koçari', text: 'Trabzon’da oyuncular kol kola zıplar; ellerine bin, en tepede atla. Koçari daha ağır vurur.', rows: ['      HHHH', '', '  P'], play: [['r', 2.1, 2.6], ['j', 2.2, 2.6]], loop: 6 },
  { at: [9.5, 5.6], city: 'istanbul', title: 'Nazar Boncuğu', text: 'Meydan yolunda saklı, her şehirde bir tane. Dikkatli bakan bulur.', rows: ['      #  !', '      #  ######', '      #  ######', '      #  ######', '         ######', '  P      ######'], play: [['r', 0.7, 3.4], ['j', 1.6, 1.75], ['j', 1.95, 2.1], ['j', 2.3, 2.45], ['j', 2.65, 2.72]], loop: 5 },
]

/** Simge şeridi: beş sütun, dört satır, `TERMS` sırasıyla */
export const ICON_COLS = 5

/** Sahnenin bölümü: terimin satırları geniş, düz bir zeminin ortasına kurulur */
export function termLevel(term: Term): LevelDef {
  const map = Array.from({ length: H }, (_, y) => (y >= GROUND ? '#' : ' ').repeat(W).split(''))
  const put = (row: string, y: number) => [...row].forEach((ch, i) => (map[y][LEFT + i] = ch))
  term.rows.forEach((row, i) => put(row, GROUND - term.rows.length + i))
  term.floor?.forEach((row, i) => put(row, GROUND + i))
  map[GROUND - 1][W - 2] = 'E'
  return customLevel(map.map((r) => r.join('')), term.city)
}

/** Sahnenin `t` anındaki tuşlar; `prev` bir önceki adımın anı (basış anı bir kez bildirilir) */
export function termInput(term: Term, t: number, prev: number): Input {
  const down = (key: Press[0]) => term.play.some(([k, a, b]) => k === key && t >= a && t < b)
  const pressed = (key: Press[0]) => term.play.some(([k, a]) => k === key && prev < a && t >= a)
  return { ...emptyInput(), right: down('r'), jump: down('j'), jumpPressed: pressed('j'), dashPressed: pressed('d') }
}
