import { talk, type Talk } from './types'

/** Oaxaca: the first two townspeople's Story Walk talks (names match levels.ts). */
export const STORY_OAXACA: Record<string, Talk> = {
  'Mole Ustası Efrén': talk(
    ['¡Hola! Ben Efrén. Mercado’da tezgâhım var; kara mole’yi taş değirmende öğütür, kaynatır, bir gün bekletirim.', '¡Hola! I’m Efrén. I have a stall in the market; I grind black mole on a stone mill, simmer it and let it rest for a day.'],
    [
      [['Kara mole’de kaç malzeme var?', 'How many ingredients are in black mole?'], ['Yirmiden fazla: kuru biber, kakao, tarçın, susam, muz… Hangisini unutsam tadı kaçar, o yüzden yazıya dökmem, kalbimde tutarım.', 'More than twenty: dried chillies, cacao, cinnamon, sesame, plantain… If I forget one the taste is off, so I never write it down; I keep it in my heart.']],
      [['Mole yedi çeşit mi gerçekten?', 'Are there really seven moles?'], ['Yedi demeyi severiz ama hesabı kimse tutmaz! Her ailenin kendi mole’si var; yeter ki yanında sıcak tortilla olsun.', 'We like to say seven, but nobody keeps count! Every family has its own mole; as long as there is warm tortilla beside it.']],
      [['Tezgâhının önünde neden lamba var?', 'Why is there a lamp in front of your stall?'], ['Akşam olunca ışığı aynaya tutarım, komşular tezgâhı uzaktan bulur. Kapıyı da ışık açar burada, yolu da o gösterir.', 'At dusk I hold its light to the mirror so the neighbours find the stall from afar. Here light opens the doors and shows the way too.']],
    ],
    [['Defterine bir söz', 'A saying for your notebook'], ['“Acele eden mole yakar.” Oaxaca’da her şeyin tadı sabırdan gelir.', '“Whoever hurries burns the mole.” In Oaxaca every flavour comes from patience.']],
  ),
  'Çikolatacı Remedios Teyze': talk(
    ['Ben Remedios. Kakaoyu taş değirmende şekerle, tarçınla ve bademle öğütürüm; kokusu sokağın başından gelir.', 'I’m Remedios. I grind cacao on a stone mill with sugar, cinnamon and almonds; you can smell it from the end of the street.'],
    [
      [['Oaxaca çikolatası neden böyle iri taneli?', 'Why is Oaxacan chocolate so coarse?'], ['Bilerek iri öğütürüm: taneleri hissedersin. Sonra suyla ya da sütle köpürtürüm, her fincan tahtadan karıştırıcıyla çalkalanır.', 'I grind it coarse on purpose, so you feel the grains. Then I froth it with water or milk, every cup whisked with a wooden molinillo.']],
      [['Dişli neden dönüyor?', 'Why does the gear turn?'], ['Kakao kendi kendine ezilmez, canım! Dişli çevirir, taş döner, ben de dinlenirim. Üstüne çıkarsan seni de çevirir ama.', 'Cacao does not crush itself, dear! The gear turns, the stone turns and I rest. If you climb on it, it turns you too.']],
      [['Işık huzmesinin çikolatayla ne ilgisi var?', 'What does the beam of light have to do with chocolate?'], ['Hiç! Ama değirmenin damında bir lamba var, ışığı aynaya yollarım; alıcıya varınca kapı açılır. Kakaonun yolunu ışık bulur.', 'Nothing! But there is a lamp on the mill roof; I send its light to the mirror, and when it reaches the receiver the door opens. Light finds the cacao’s way.']],
    ],
    [['Defterine bir söz', 'A saying for your notebook'], ['“Çikolata acele etmez, değirmen de.” Sıcak bir fincan her yolu kısaltır.', '“Chocolate does not hurry, and neither does the mill.” A warm cup shortens every road.']],
  ),
}
