import { talk, type Talk } from './types'

/** Şian: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SIAN: Record<string, Talk> = {
  'Roujiamo Ustası Weiguo': talk(
    ['Ben Weiguo. Fıçı fırınım sabah çanından önce yanar, akşam davulundan sonra söner.', 'I’m Weiguo. My barrel oven is lit before the morning bell and goes out after the evening drum.'],
    [
      [['Etin sırrı nedir?', 'What is the secret of the meat?'], ['Sabır. Tencerenin suyunu hiç bitirmem, üstüne eklerim; dünün tadı bugüne karışır. Bir de baharatı sayma, kokla.', 'Patience. I never let the pot run dry, I only add to it, so yesterday’s taste joins today’s. And don’t count the spices, smell them.']],
      [['Toprak askerler de yer miydi bunu?', 'Would the clay soldiers have eaten these?'], ['Onlar iki bin yıldır sırada bekliyor; önlerine tezgâh açsam ilk günden zengin olurdum!', 'They’ve been standing in line for two thousand years; if I opened a stall in front of them I’d be rich on day one!']],
      [['Hamuru açmayı size kim gösterdi?', 'Who showed you how to roll the dough?'], ['Annem. Ekmeği açarken konuşmazdı, elleri anlatırdı. Ben de çırağıma az söylerim, çok gösteririm.', 'My mother. She never spoke while rolling the bread; her hands did the telling. I say little to my apprentice too, and show a lot.']],
    ],
    [['Weiguo’nun tarifi', 'Weiguo’s recipe'], ['Ekmek çıtırdamıyorsa bekle. Ses gelmeden kapı da açılmaz, sofra da.', 'If the bread doesn’t crackle, wait. Neither a gate nor a table opens before the sound comes.']],
  ),
  'Pusulacı Meilin': talk(
    ['Ben Meilin. İğneyi mıknatıs taşına sürer, suya bırakırım; o da utanmadan hep aynı yere bakar.', 'I’m Meilin. I rub a needle on lodestone and lay it on water, and it stares at the same spot without a blush.'],
    [
      [['Eski pusulalar neye benzerdi?', 'What did old compasses look like?'], ['Bir kaşığa benzediği anlatılır; düz bir tabağın üstünde döner, sapı güneyi gösterirmiş. Biz bugün de iğneye “güneyi gösteren” deriz.', 'They say they looked like a spoon that turned on a smooth plate, its handle pointing south. We still call the needle “the one that points south”.']],
      [['Kaybolan müşteriniz oldu mu?', 'Have you ever lost a customer?'], ['Biri pusulayı alıp dükkândan çıktı, on dakika sonra geri geldi. “Bozuk bu,” dedi, “beni yine buraya getirdi.” Çay koydum.', 'One bought a compass, walked out and was back in ten minutes. “It’s broken,” he said, “it brought me here again.” I poured him tea.']],
      [['Taş size ne öğretti?', 'What has the stone taught you?'], ['İtilmek de bir yardımdır. Doğru yerde duruyorsan seni iten şey yukarı taşır.', 'Being pushed can be a kind of help. If you stand in the right place, what pushes you carries you up.']],
    ],
    [['Meilin’in iğnesi', 'Meilin’s needle'], ['İğne titriyorsa acele etme. Yönünü ararken herkes biraz titrer.', 'If the needle trembles, don’t rush it. Everyone trembles a little while finding their way.']],
  ),
}
