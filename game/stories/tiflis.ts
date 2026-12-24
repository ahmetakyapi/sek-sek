import { talk, type Talk } from './types'

/** Tiflis: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_TIFLIS: Record<string, Talk> = {
  'Çurçhelacı Zurab': talk(
    ['Gamarcoba {rol}! Ben Zurab. Sonbaharda kazan kaynatırım, kışın tezgâhta otururum. Mum sanıp yakmaya kalkanlar oldu; ısır, yanmaz, tatlıdır.', 'Gamarjoba, {rol}! I’m Zurab. In autumn I stir the cauldron, in winter I sit at my stall. Some have taken these for candles and tried to light them; bite one instead, it’s sweet.'],
    [
      [['Çurçhela nasıl yapılır?', 'How do you make churchkhela?'], ['Cevizi ipe dizersin. Üzüm şırasını unla koyulaştırıp ipi içine daldırır, asıp kurutursun, sonra bir daha. Acele eden mum gibi ince yapar, sabreden parmak gibi kalın.', 'You thread walnuts on a string. You thicken grape juice with flour, dip the string, hang it to dry and then dip it again. Hurry and it comes out thin as a taper; be patient and it’s as thick as a thumb.']],
      [['Bu ip beni köprüden karşıya taşır mı?', 'Would this string hold me across the bridge?'], ['Ceviz taşır, seni taşımaz! Ama cebine bir tane koy; köprüde düşünmek için vakit yok, ağzında bir şey olursa bağırmazsın da.', 'It holds walnuts, not you! But put one in your pocket. There’s no time to think on that bridge, and with your mouth full at least you won’t scream.']],
      [['Çurçhela dizmeyi size kim öğretti?', 'Who taught you to string churchkhela?'], ['Ninemden. Savaşa giden dedemin torbasına çurçhela koyarmış; bozulmaz, hafiftir, karnı tok tutar. Ben her ipin başına bir düğüm fazla atarım, onun için.', 'My grandmother. She packed churchkhela in my grandfather’s bag when he went to war, because it keeps, weighs little and fills the belly. I tie one extra knot at the top of every string, for him.']],
    ],
    [['Zurab’ın ipi', 'Zurab’s string'], ['Bir kere daldırmakla tat tutmaz; güzel şey kat kat olur.', 'One dip won’t hold the flavour; good things are made layer by layer.']],
  ),
  'Bahçıvan Mzia': talk(
    ['Yavaş bas {rol}, orada yeni fide var! Ben Mzia. Şehrin ortasında bir vadi, vadinin içinde bir şelale; benim işyerim burası.', 'Tread lightly, {rol}, there’s a new seedling there! I’m Mzia. A gorge in the middle of the city and a waterfall inside the gorge: this is where I work.'],
    [
      [['Kayanın içinde incir nasıl büyür?', 'How can a fig tree grow inside a rock?'], ['Kuş çekirdeği bırakır, su bir çatlak bulur, gerisi inattır. Kimse dikmedi onları. Ben yalnız altlarını süpürürüm, bir de olgunları kuşlardan önce toplarım.', 'A bird drops the seed, water finds a crack, and the rest is stubbornness. Nobody planted them. I only sweep underneath, and pick the ripe ones before the birds do.']],
      [['Taşlar gerçekten zıplayışımı mı sayıyor?', 'Do the stones really count my jumps?'], ['Sayar tabii! Geçen gün bir çocuk ip atladı, bütün vadi açılıp kapandı. Sen tek mi çift mi, onu bil yeter; yüzü geçersen ben de şaşırırım.', 'Of course they do! The other day a child was skipping rope here and the whole gorge kept opening and closing. Just know whether you’re on odd or even; past a hundred even I lose track.']],
      [['Şehrin gürültüsünü özlemiyor musunuz?', 'Don’t you miss the noise of the city?'], ['Şelalenin sesi hepsini örter. Hamamdan çıkan da gelir buraya, kalbi kırılan da. Su ikisine de aynı şeyi söyler: “Bekleme, ak.”', 'The waterfall covers all of it. People come here after the baths, and they come with broken hearts. The water tells them both the same thing: “Don’t wait, flow.”']],
    ],
    [['Mzia’nın inciri', 'Mzia’s fig'], ['Kök salmak için toprak şart değil, bir çatlak yeter.', 'You don’t need soil to take root; a crack will do.']],
  ),
}
