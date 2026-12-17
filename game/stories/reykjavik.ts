import { talk, type Talk } from './types'

/** Reykjavik: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_REYKJAVIK: Record<string, Talk> = {
  'Gunnar Usta': talk(
    ['Ben Gunnar. Hallgrímskirkja’nın dibinde bazalt taşı yontarım; kilisenin kulesi bile benden daha sabırlıdır.', 'I’m Gunnar. I carve basalt at the foot of Hallgrímskirkja; even the church tower is less patient than I am.'],
    [
      [['Bazalt neden altıgen sütun olur?', 'Why does basalt form hexagonal columns?'], ['Lav soğurken çatlar ve çatlaklar altı köşeli sütunlar çizer. Doğanın cetveli yok ama iyi bir geometrisi var. Kilisenin kulesi o sütunlardan ilham aldı.', 'As lava cools it cracks, and the cracks draw six-sided columns. Nature has no ruler, but it has good geometry. The church tower took its inspiration from those columns.']],
      [['Kule kaç metre yüksekliğinde?', 'How tall is the tower?'], ['Yaklaşık yetmiş dört metre. Üstüne çıkınca bütün şehir, dağlar ve körfez ayağının altına serilir. Bir taşçı için en güzel manzara, kendi işinin tepesinden görünendir.', 'About seventy-four metres. From the top the whole city, the mountains and the bay spread out beneath your feet. For a stonemason the best view is the one from the top of his own work.']],
      [['Kilise ne zaman bitti?', 'When was the church finished?'], ['Kırk yıldan uzun sürdü: 1945’te başladı, 1986’da bitti. Bazı taşlar, işin başındaki ustalardan çok torunlarının elinde yerine oturdu.', 'It took more than forty years: it began in 1945 and finished in 1986. Some stones were set by the grandchildren of the masters who began the work.']],
    ],
    [['Gunnar’ın sözü', 'Gunnar’s saying'], ['Taş acele etmez; sen de etme, ama sıçrarken tereddüt de etme.', 'Stone doesn’t hurry; neither should you, but don’t hesitate when you leap.']],
  ),
  'Sigrid Teyze': talk(
    ['Ben Sigrid. Haukadalur’un yolunda sıcak su kaynaklarının başında çay demlerim; yere her dokunuşumda toprak biraz ısınır gibi gelir.', 'I’m Sigrid. I brew tea by the hot springs on the road to Haukadalur; every time I touch the ground it feels as if the earth warms a little.'],
    [
      [['Strokkur ne sıklıkla patlar?', 'How often does Strokkur erupt?'], ['Altı on dakikada bir. Önce su kabarır, bir mavi balon gibi şişer, sonra “pat!” diye on beş yirmi metre yüksekliğe fırlar. Turistler hep fotoğraf makinesini geç kaldırır.', 'Every six to ten minutes. First the water swells like a blue bubble, then “bang!” it shoots fifteen or twenty metres high. The tourists always lift their cameras too late.']],
      [['“Geyser” sözü nereden geliyor?', 'Where does the word “geyser” come from?'], ['İzlandacada “geysir” fışkırmak demek; yanındaki Geysir’in adından dünyanın bütün dillerine yayıldı. Bizim dilimizden bir söz, her dilde bir kaynak.', 'In Icelandic “geysir” means to gush; from the name of the Geysir next door it spread into all the world’s languages. A word from our language, a spring in every tongue.']],
      [['Sıcak su evleri de ısıtıyor mu?', 'Does hot water heat the houses too?'], ['Evet, Reykjavik’in çoğu evi yerin altındaki sıcak suyla ısınır. Kışın kaldırımların altından bile buhar çıkar; şehre “dumanlı koy” adını boşuna vermemişler.', 'Yes, most homes in Reykjavik are heated by hot water from underground. In winter steam even rises from under the pavements; they didn’t call the city “smoky bay” for nothing.']],
    ],
    [['Sigrid’in öğüdü', 'Sigrid’s advice'], ['Kapak kapalıysa bekle; basınç her zaman bir yol bulur, sen de bulursun.', 'If the lid is shut, wait; pressure always finds a way, and so will you.']],
  ),
}
