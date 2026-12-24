import { talk, type Talk } from './types'

/** Roma: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ROMA: Record<string, Talk> = {
  'Gelatocu Marco Usta': talk(
    ['Ciao, yolcu! Trastevere’nin en eski gelato arabası benim. Fıstık, limon, stracciatella: hangisinden başlayalım?', 'Ciao, traveller! Mine is the oldest gelato cart in Trastevere. Pistachio, lemon, stracciatella: where shall we start?'],
    [
      [['Gelatoyu dondurmadan ayıran sır nedir?', 'What makes gelato different from ice cream?'], ['Yavaş çırparım, içine az hava girer. Bir de sabır: iyi fıstık ezmesi ağır ağır öğütülür.', 'I churn it slowly so little air gets in. And patience: good pistachio paste is ground slowly.']],
      [['Günde kaç külah satarsınız?', 'How many cones do you sell a day?'], ['Yazın saymayı bıraktım! Bir keresinde bir çocuk on iki top istedi; düşmesin diye bütün meydan nefesini tuttu.', 'In summer I stop counting! Once a child asked for twelve scoops, and the whole square held its breath.']],
      [['Bu arabayı kimden devraldınız?', 'Who handed this cart down to you?'], ['Nonnamdan, yani büyükannemden. Tarifleri bir defterde, kimseye göstermem. Sana gösterirdim ama defterin zaten dolu.', 'From my nonna. The recipes are in a notebook I show no one. I’d show you, but your notebook’s already full.']],
    ],
    [['Deftere bir söz', 'A line for the notebook'], ['Yaz: “Roma’da Romalı gibi yaşa, gelatoyu erimeden ye.”', 'Write: “When in Rome, do as the Romans do, and eat your gelato before it melts.”']],
  ),
  'Rehber Giulia': talk(
    ['Buongiorno! Trevi’nin önünde turist grubumu kaybettim, madem buradasın, artık benim grubum sensin.', 'Buongiorno! I lost my tour group in front of the Trevi, so if you’re here you’re my group now.'],
    [
      [['Çeşmeye atılan paralar ne oluyor?', 'What happens to the coins thrown in the fountain?'], ['Her hafta toplanır ve yardım kurumuna gider. Yani attığın para hem seni geri getirir hem birine iyilik eder.', 'They’re collected every week and given to charity. So your coin brings you back and does someone a kindness.']],
      [['Sırtımı dönmezsem ne olur?', 'What if I don’t turn my back?'], ['O zaman yalnız para gider, sen burada kalırsın! Şaka şaka, gelenek gelenektir; bir dene.', 'Then only the coin goes and you stay here! Just kidding, tradition is tradition; give it a try.']],
      [['Roma’da en sevdiğiniz köşe hangisi?', 'Which corner of Rome do you love most?'], ['Pantheon’un içi, yağmurlu bir günde. Kubbenin deliğinden yağmur damlaları süzülür, mermer zemin onları yutar.', 'Inside the Pantheon on a rainy day. Raindrops drift down through the hole in the dome and the marble floor swallows them.']],
    ],
    [['Deftere bir söz', 'A line for the notebook'], ['Şunu yaz: “Bütün yollar Roma’ya çıkar, ama en güzeli yürüyerek gelinenidir.”', 'Write this: “All roads lead to Rome, but the best one is the one you walk.”']],
  ),
}
