import { talk, type Talk } from './types'

/** Bogotá: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BOGOTA: Record<string, Talk> = {
  'Aguapanelacı Milena': talk(
    ['Hoş geldin {rol}! Ben Milena. Üşüdüysen aguapanela, yorulduysan yine aguapanela.', 'Welcome, {rol}! I’m Milena. If you are cold, aguapanela. If you are tired, also aguapanela.'],
    [
      [['Aguapanela nasıl yapılır?', 'How do you make aguapanela?'], ['Panelayı sıcak suda eritirsin, limonunu sıkarsın. Zor olan yapmak değil, soğumadan sohbeti bitirmek.', 'You melt panela in hot water and squeeze in some lime. Making it is easy. Finishing the chat before it cools is the hard part.']],
      [['Burada hava hep böyle mi?', 'Is the weather always like this?'], ['Hayır, yarım saat sonra başka türlü! Bogotálı dört mevsimi bir güne sığdırır, dördüne de aynı ceketle çıkar.', 'No, in half an hour it will be something else! We fit four seasons into one day and wear the same jacket to all of them.']],
      [['Bu sokağı en çok ne zaman seversiniz?', 'When do you love this street most?'], ['Akşam, hikâyeciler Chorro’ya gelince. Bir keresinde bir hikâye o kadar güzeldi ki tezgâhı açık unuttum; kimse bir bardak bile eksiltmemişti.', 'In the evening, when the storytellers come to the Chorro. Once a story was so good that I left my stall open. Not a single cup was missing.']],
    ],
    [['Milena’nın tezgâhı', 'Milena’s stall'], ['Sıcak bardak iki elle tutulur; o sırada kimse acele edemez.', 'A hot cup is held with both hands, and nobody can hurry while holding one.']],
  ),
  'Zümrütçü Hernán': talk(
    ['Gel {rol}, ışığa geç. Ben Hernán. Kırk yıldır bakarım, hâlâ iki aynı yeşil görmedim.', 'Step into the light, {rol}. I’m Hernán. Forty years of looking, and I have never seen the same green twice.'],
    [
      [['İyi zümrüt nasıl anlaşılır?', 'How do you tell a good emerald?'], ['İçine bak, küçük bir bahçe görürsün: ince çizgiler, tüy gibi izler. Kusursuz olana daha uzun bakarım, bir şey saklıyordur.', 'Look inside and you see a little garden: fine lines, marks like feathers. If it is flawless, I look longer. It is hiding something.']],
      [['Hiç taş düşürdünüz mü?', 'Have you ever dropped a stone?'], ['Bir kez. Bütün meydan eğildi, aradı. Bulan çocuk taşı değil, avucundaki bilyeyi verdi önce; ikisi de yeşildi.', 'Once. The whole square bent down to look. The child who found it handed me a marble first. Both were green.']],
      [['Terazinize güvenir misiniz?', 'Do you trust your scales?'], ['Teraziye güvenirim. Kendime de sabah kahvesinden sonra güvenirim. Önce kahve, sonra pazarlık.', 'I trust the scales. I trust myself too, after the morning coffee. Coffee first, bargaining second.']],
    ],
    [['Hernán’ın kâğıdı', 'Hernán’s paper'], ['Taşın içindeki iz kusur değildir; nereden geldiğini anlatır.', 'A mark inside a stone is not a flaw; it tells you where the stone came from.']],
  ),
}
