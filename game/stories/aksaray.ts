import { talk, type Talk } from './types'

/** Aksaray: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_AKSARAY: Record<string, Talk> = {
  'Halıcı Güllü Usta': talk(
    ['Gel {rol}, gel! Tezgâhta yarım bir halı var, düğümleri sayıyorum. Taşpınar’ın halısı sık dokunur; bir karışlık yerde binlerce düğüm vardır.', 'Come, {rol}, come! There is half a carpet on the loom and I am counting the knots. Taşpınar carpets are woven tight; a patch the size of your hand holds thousands of knots.'],
    [
      [['Halının renkleri nereden geliyor?', 'Where do the carpet’s colours come from?'], ['Kökboyadan. Kırmızıyı kökten, sarıyı çiçekten, laciverti çivitten alırız. Yün kazanda kaynar, güneşte kurur; renk yıllar geçse de solmaz.', 'From natural dyes. We take red from roots, yellow from flowers and indigo for the dark blue. The wool boils in the cauldron and dries in the sun; the colour does not fade for years.']],
      [['Hiç düğümü şaşırdın mı?', 'Have you ever got a knot wrong?'], ['Bir kere, bir sırayı ters dokudum! Ustam güldü, “Halıda bir kusur bırak, nazar değmesin” dedi. O kusur hâlâ o halıda duruyor, kimse bulamıyor.', 'Once I wove a whole row backwards! My master laughed and said, “Leave one flaw in a carpet to keep the evil eye away.” That flaw is still in that carpet, and nobody can find it.']],
      [['Bu zanaatı kimden öğrendin?', 'Who taught you this craft?'], ['Annemin elinden; o da kendi annesinden almış. Kızken tezgâhın önünde oturur, annemin parmaklarını izlerdim. Her halı bir mektup gibidir: dokuyanın derdini de sevincini de taşır.', 'From my mother’s hands; she had it from her own mother. As a girl I sat by the loom and watched my mother’s fingers. Every carpet is like a letter: it carries the weaver’s sorrows and joys alike.']],
    ],
    [['Halıcının Defteri', 'The Weaver’s Page'], ['Büyük iş küçük düğümlerle olur. Defterine yaz: Aksaray’da bir halı yüz binlerce düğümle biter. Her biri sabırla atılır.', 'Great work is made of small knots. Write it down: in Aksaray a carpet is finished with hundreds of thousands of knots, each one tied with patience.']],
  ),
  'Kervancı Asım Amca': talk(
    ['Selam olsun yolcuya! Ben bu yolları kervanla yürüdüm, şimdi Sultanhanı’nın avlusunda yorgun develere bakıyorum. Otur biraz, yolun uzun.', 'Peace be upon the traveller! I walked these roads with the caravans; now I look after tired camels in the courtyard of Sultanhanı. Sit a while, your road is long.'],
    [
      [['Kervansaraylar ne işe yarardı?', 'What were caravanserais for?'], ['Selçuklu zamanında yol boyunca birer günlük arayla hanlar kurulurdu. Kervan akşam kapıdan girer, hayvanlar ahıra, yolcular odalara geçerdi. Kapı kapanınca herkes güvendeydi.', 'In Seljuk times inns were built a day’s journey apart along the road. The caravan came in through the gate at dusk, the animals went to the stables and the travellers to the rooms. Once the gate closed, everyone was safe.']],
      [['Deve seni hiç dinlemedi mi?', 'Has a camel ever ignored you?'], ['Hiç dinlemedi ki! Deve inatçıdır, istemezse çöker, kalkmaz. Şimdi de biri kaçtı, meydanda herkese toslıyor. Çöküp soluklanınca hörgücüne bas, aklı başına gelir.', 'It has never listened! A camel is stubborn: if it does not want to go, it kneels and will not get up. Now one has run off and is charging everyone in the square. When it kneels to catch its breath, stomp its hump and it will come to its senses.']],
      [['En uzun yolculuğun hangisiydi?', 'What was your longest journey?'], ['Konya’dan Kayseri’ye kırk gün sürdü, kar yolları kapattı. Hanlarda kaldık, ekmeğimizi paylaştık. Yolculuk insanı tanıtır derler; ben o kışta çok dost tanıdım.', 'From Konya to Kayseri: it took forty days, the snow closed the roads. We stayed in the inns and shared our bread. They say a journey shows you who people are; that winter I met many friends.']],
    ],
    [['Kervancının Defteri', 'The Caravan Man’s Page'], ['Yol paylaşınca kısalır. Defterine yaz: Aksaray’da kervanlar bir günlük yolun sonunda hep bir kapı bulurdu.', 'A road grows shorter when shared. Write it down: in Aksaray the caravans always found a gate at the end of a day’s road.']],
  ),
}
