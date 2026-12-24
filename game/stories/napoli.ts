import { talk, type Talk } from './types'

/** Napoli: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_NAPOLI: Record<string, Talk> = {
  'Sfogliatella Ustası Ciro': talk(
    ['Buongiorno {rol}! Ben Ciro. Sabahın dördünde hamur açarım, altıda şehrin yarısı kapımdadır. Sıcak ye, ama önce üfle: ricotta Vezüv gibidir, içi dışından belli olmaz.', 'Buongiorno, {rol}! I’m Ciro. I roll dough at four in the morning, and by six half the city is at my door. Eat it hot, but blow on it first: ricotta is like Vesuvius, you can’t tell the inside from the outside.'],
    [
      [['Sfogliatella’nın katları nasıl bu kadar ince oluyor?', 'How do the layers of a sfogliatella get so thin?'], ['Hamuru kâğıt gibi çeker, yağlar, rulo yapar, dilimlersin. Bir ucundan tutunca akordeon gibi açılır. Annem “arkasından gazete okunmuyorsa kalındır” derdi.', 'You stretch the dough like paper, grease it, roll it and slice it. Pull one end and it opens like an accordion. My mother used to say it was too thick if you couldn’t read the paper through it.']],
      [['Bir sütunu devirsem beni fırına alır mısın?', 'If I knock down a column, will you hire me?'], ['Sütun kolay, sen bir de şu mermerin üstünde yirmi metre hamuru koparmadan aç! Koparırsan yersin, işin cezası budur.', 'Columns are easy; try opening twenty metres of dough on this marble without tearing it! If you tear it you eat it, that’s the penalty.']],
      [['Yanardağın dibinde yaşamak sizi korkutmuyor mu?', 'Doesn’t it scare you to live at the foot of a volcano?'], ['Büyükbabam 1944’te damdan kül süpürmüş, öğleden sonra dükkânı açmış. Dağa saygı duyarız, ona sırtımızı dönmeyiz, kayısıyı da onun toprağından toplarız.', 'In 1944 my grandfather swept ash off the roof and opened the shop that same afternoon. We respect the mountain, we never turn our back on it, and we pick our apricots from its soil.']],
    ],
    [['Ciro’nun mermer tezgâhı', 'Ciro’s marble counter'], ['Hamur katlanır ama kırılmaz; sabah erken kalkan insan da öyledir.', 'Dough folds but doesn’t break, and neither do people who get up early.']],
  ),
  'Çamaşırcı Assunta': talk(
    ['Eğ başını {rol}, çarşaflar ıslak! Ben Assunta. Bu sokakta güneş günde bir saat görünür, biz de çamaşırı o saate yetiştiririz.', 'Mind your head, {rol}, the sheets are wet! I’m Assunta. The sun visits this street for one hour a day, and we get the washing ready in time for it.'],
    [
      [['Neden balkondan sepet sarkıtıyorsunuz?', 'Why do you lower baskets from the balcony?'], ['Biz ona panaro deriz. Beş kat inip çıkmaktansa sepeti salarım; fırıncı ekmeği koyar, ben de parayı. Bazen içinden bir de mektup çıkar.', 'We call it the panaro. Instead of five floors of stairs I send down the basket; the baker puts in the bread and I put in the money. Now and then there’s a letter in it too.']],
      [['Çarşafların arasında kaybolan yolcu oldu mu?', 'Has a traveller ever got lost among your sheets?'], ['Bir turist üç gün önce girdi, dün amcaoğlunun masasında gördüm; ikinci tabağı istiyordu. Kaybolmak burada akşam yemeğine çağrılmaktır.', 'A tourist walked in three days ago, and yesterday I saw him at my cousin’s table asking for seconds. Around here, getting lost means being invited to dinner.']],
      [['Bu mahalleyi ayakta tutan nedir?', 'What keeps this neighbourhood standing?'], ['16. yüzyılda askerler için kurulmuş, sonra bize kalmış. Duvarlar birbirine yaslanır, biz de öyle; biri ses çıkarmazsa öbürü kapısını çalar.', 'It was built for soldiers in the 16th century and then left to us. The walls lean on each other and so do we; if one of us goes quiet, another knocks at the door.']],
    ],
    [['Assunta’nın mandalı', 'Assunta’s clothes peg'], ['Karşı pencereye uzanamıyorsan sesini uzat; tuz da gelir, dost da.', 'If you can’t reach the window across, let your voice reach it; salt will come, and so will a friend.']],
  ),
}
