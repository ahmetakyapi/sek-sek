import { talk, type Talk } from './types'

/** Hong Kong: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HONGKONG: Record<string, Talk> = {
  'Tartçı Kwok Usta': talk(
    ['Jo san! Ben Kwok. Mong Kok’taki çay salonumda sabahın beşinden beri yumurtalı tart pişiriyorum; tepsi fırından çıkınca kuyruk köşeyi döner.', 'Jo san! I’m Kwok. In my tea café in Mong Kok I’ve been baking egg tarts since five in the morning; when a tray comes out of the oven, the queue goes round the corner.'],
    [
      [['Hamuru neden bu kadar kat kat?', 'Why is the pastry so flaky?'], ['Yağı hamurun içine katlar, açar, yeniden katlarım; yüzlerce ince kat çıkar. Isırınca çıtırdar, sonra içindeki muhallebi dilinde erir.', 'I fold the fat into the dough, roll it out and fold it again; hundreds of thin layers come out. It crackles when you bite, then the custard melts on your tongue.']],
      [['Tartı soğuk yiyen olur mu?', 'Does anyone eat a tart cold?'], ['Olur ama ben görmeyeyim! Soğuk tart yiyeni sütlü çaya davet ederim; bir sonrakini sıcak yesin diye.', 'They do, but not in front of me! Whoever eats a cold tart gets invited for a milk tea, so they eat the next one warm.']],
      [['Bu kalabalık şehirde salonu ayakta tutan ne?', 'What keeps a café going in such a crowded city?'], ['Mahalle. Aynı masada aynı amcalar otuz yıldır gazete okur; ben de onların çayını sormadan koyarım. Kuleler yükselir, masa aynı kalır.', 'The neighbourhood. The same uncles have read the paper at the same table for thirty years, and I pour their tea without asking. The towers grow, the table stays the same.']],
    ],
    [['Kwok Usta’nın sözü', 'Master Kwok’s saying'], ['Tart da insan da sıcakken en güzeldir; bekletme, ikram et.', 'Tarts and people are best while warm; don’t keep them waiting, share them.']],
  ),
  'Siu Fong Teyze': talk(
    ['Ben Siu Fong. Mid-Levels’ta otuz yıldır çiçek satarım; her sabah yürüyen merdivenle inip akşam onunla çıkarım.', 'I’m Siu Fong. I’ve sold flowers in the Mid-Levels for thirty years; every morning I ride the escalator down and every evening back up.'],
    [
      [['Merdiven neden yön değiştiriyor?', 'Why does the escalator change direction?'], ['Sabah herkes aşağıya, işe iner; o yüzden aşağı akar. Sonra gün boyu yokuşu çıkanlar için döner. Şehir sabah aşağı, akşam yukarı nefes alır.', 'In the morning everyone goes down to work, so it runs downhill. Then it turns for those climbing the slope all day. The city breathes down in the morning and up at night.']],
      [['Çiçekleri merdivende mi taşıyorsunuz?', 'Do you carry the flowers on the escalator?'], ['Tabii! Bir keresinde bir kucak orkideyle durdum, arkamdaki yirmi kişi çiçek kokusuyla işe vardı. Kimse şikâyet etmedi.', 'Of course! Once I stood there with an armful of orchids, and the twenty people behind me reached work smelling of flowers. Nobody complained.']],
      [['Bu kadar dik bir şehirde yaşamak zor değil mi?', 'Isn’t it hard to live in such a steep city?'], ['Zor ama güzel. Her basamaktan liman biraz daha görünür. Yorulunca dururum, arkama bakarım; ne kadar çıktığımı görmek yeter.', 'Hard but beautiful. From every step you see a little more of the harbour. When I’m tired I stop and look back; seeing how far I’ve come is enough.']],
    ],
    [['Siu Fong Teyze’nin öğüdü', 'Auntie Siu Fong’s advice'], ['Yokuşu bir kerede çıkmaya çalışma; basamak basamak, ritmini bozmadan.', 'Don’t try to climb the slope in one go; step by step, without losing your rhythm.']],
  ),
}
