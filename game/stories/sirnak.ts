import { talk, type Talk } from './types'

/** Şırnak: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SIRNAK: Record<string, Talk> = {
  'Dokumacı Rengin Usta': talk(
    ['Gel {rol}, tezgâhın yanına otur! Mekiği bir sağa bir sola atıyorum; bu kumaş bitince bir çobanın düğün takımı olacak.', 'Come, {rol}, sit by the loom! I throw the shuttle right, then left; when this cloth is done it will be a shepherd’s wedding suit.'],
    [
      [['Şal şapik neyden dokunur?', 'What is şal şapik woven from?'], ['Tiftik keçisinin yününden. Önce yünü yıkar, iğde eğirir, kök boyayla boyarız. Sonra ince ince dokunur; bir takımın ceketi de şalvarı da aynı kumaştan çıkar, beline de kuşak bağlanır.', 'From the wool of the mohair goat. First we wash the wool, spin it on the spindle and dye it with root dyes. Then it is woven fine and slow; the jacket and the trousers of a suit come from the same cloth, and a sash is tied at the waist.']],
      [['Toplar nasıl uçup gitti?', 'How did the rolls fly away?'], ['Cudi’den bir rüzgâr indi, kapıyı ardına kadar açtı! Toplar yuvarlandı, biri medresenin damına, biri köprüye, biri dağın kayasına. Rüzgâr bile şal şapiği beğenmiş demek, ama geri versin!', 'A wind came down from Cudi and threw the door wide open! The rolls tumbled away, one onto the madrasa roof, one onto the bridge, one onto the mountain rock. So even the wind likes şal şapik, but it had better give them back!']],
      [['Tezgâhın kimden kaldı?', 'Who left you this loom?'], ['Annemin annesinden. O dokurken ben altında oyuncak bebeğimle uyurdum, mekiğin sesi ninni gibiydi. Şimdi kızım altında uyuyor; tezgâh da ses de aynı.', 'From my mother’s mother. While she wove I used to sleep under the loom with my doll; the sound of the shuttle was like a lullaby. Now my daughter sleeps under it; the loom and the sound are the same.']],
    ],
    [['Şal Şapik Sayfası', 'The Şal Şapik Page'], ['İplik tek başına kopar, dokununca kumaş olur. Defterine yaz: Şırnak’ta bir takım şal şapik, haftaların sabrıdır.', 'A single thread breaks; woven together it becomes cloth. Write it down: in Şırnak a set of şal şapik is weeks of patience.']],
  ),
  'Kelekçi Şemsi': talk(
    ['Selam olsun yolcu! Salımı iskeleye bağladım; Dicle bugün sakin, tulumlar da dolgun. Bin istersen, ama ayağını sağlam bas.', 'Peace be with you, traveller! I have tied my raft to the jetty; the Tigris is calm today and the skins are full. Climb aboard if you like, but plant your feet firmly.'],
    [
      [['Kelek ne demek?', 'What is a kelek?'], ['Şişirilmiş keçi tulumlarının üstüne söğüt dallarını bağlarız, işte kelek. Eskiden bununla Dicle’den aşağı buğday, odun, hatta insan taşınırdı. Hafiftir, batmaz, suyun gönlüne göre gider.', 'We tie willow branches on top of inflated goatskins, and there is your kelek. In the old days wheat, firewood, even people were carried down the Tigris on these. It is light, it does not sink, and it goes where the water pleases.']],
      [['Kelekten hiç düştün mü?', 'Ever tumbled off a kelek?'], ['Bir kere, düğün günümde! Gelini karşı kıyıdan alacaktım, heyecandan iki salın arasına bastım. Gelin güldü, ben ıslandım; kırk yıldır o gün anlatılır.', 'Once, on my wedding day! I was to fetch the bride from the far bank and in my excitement I stepped between two rafts. The bride laughed, I got soaked; that day has been told for forty years.']],
      [['Dicle sana ne öğretti?', 'What has the Tigris taught you?'], ['Sabrı. Su acele etmez ama hep varır. Bu kıyıdan Mem ile Zin’in türbesine bakarım; onların hikâyesi de böyle, yüzyıllardır akıp gidiyor.', 'Patience. Water never hurries, yet it always arrives. From this bank I look across at the tomb of Mem and Zin; their story is like that too, flowing on for centuries.']],
    ],
    [['Kelek Sayfası', 'The Kelek Page'], ['Suya karşı kürek çeken yorulur, suyla giden varır. Defterine yaz: Şırnak’ta Dicle yolcuyu sabırla taşır.', 'Whoever rows against the water tires; whoever goes with it arrives. Write it down: in Şırnak the Tigris carries the traveller with patience.']],
  ),
}
