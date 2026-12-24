import { talk, type Talk } from './types'

/** Uşak: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_USAK: Record<string, Talk> = {
  'Halı Ustası Binnaz': talk(
    ['Hoş geldin {rol}! Tezgâhın başından kalkamıyorum, kusura bakma; atkıyı tarakla vurmazsam ilmekler gevşer. Uşak’ın halısı da sabırla sıkışır.', 'Welcome, {rol}! Forgive me for not getting up from the loom; if I don’t beat the weft down with the comb, the knots go slack. An Uşak carpet tightens with patience too.'],
    [
      [['Uşak halısını ötekilerden ayıran ne?', 'What sets an Uşak carpet apart?'], ['Madalyonu ve yıldızı. Ortaya büyük bir madalyon, köşelere yarımlarını koyarız; yıldızlı Uşak’ta yıldızlar halıyı baştan sona dolaşır. Yüzyıllar önce bu halılar Avrupa’daki saraylara gider, ressamlar onları tablolarına çizerdi.', 'The medallion and the star. We set a large medallion in the middle and halves of it in the corners; on a star Uşak the stars wander from end to end. Centuries ago these carpets went to palaces in Europe, and painters put them in their pictures.']],
      [['Bu kadar ilmeği hiç saymaya kalktın mı?', 'Have you ever tried to count all these knots?'], ['Bir kış saydım! Üç yüz binde uyuyakalmışım, kedi de yumağı sokağa kadar götürmüş. O günden beri saymıyorum, dokuyorum. Halı bitince zaten kendini sayar.', 'One winter I did! I fell asleep at three hundred thousand, and the cat dragged the ball of yarn all the way out to the street. Since then I don’t count, I weave. When the carpet is done, it counts itself anyway.']],
      [['Tezgâha ilk ne zaman oturdun?', 'When did you first sit at the loom?'], ['Yedi yaşında, ninemin dizinin dibinde. Bana önce düğüm değil, ipi koklamayı öğretti: iyi yün kuzu gibi kokar, derdi. Şimdi torunum yanımda oturuyor, ben de ona aynısını söylüyorum.', 'At seven, at my grandmother’s knee. She didn’t teach me knots first; she taught me to smell the yarn: good wool smells like a lamb, she said. Now my granddaughter sits beside me and I tell her the very same thing.']],
    ],
    [['Dokumacının Defteri', 'The Weaver’s Notebook'], ['Halı tersinden okunur. Defterine yaz: Uşak’ta bir halının değeri önünde değil, arkasındaki düğümlerin düzgünlüğünde saklıdır.', 'A carpet is read from the back. Write it down: in Uşak a carpet’s worth lies not on its face but in how even the knots are on its back.']],
  ),
  'Köprübaşı Arif Amca': talk(
    ['Gel otur şu taşa yolcu. Ben her sabah buraya gelir, Banaz Çayı’nın sesini dinlerim. Köprü de benim gibi yaşlı ama ikimiz de hâlâ ayaktayız.', 'Come, sit on this stone, traveller. Every morning I come here and listen to the Banaz stream. The bridge is old like me, but we are both still standing.'],
    [
      [['Bu köprüyü kim yapmış?', 'Who built this bridge?'], ['Kimi Frigler der, kimi Romalılar. Ben derim ki ustası kim olursa olsun, taşları birbirine öyle oturtmuş ki yüzyıllar geçmiş, sel gelmiş, kemer yine ayakta. Üstündeki yolu da Kanatlı Denizatı kırdı, taşın suçu yok.', 'Some say the Phrygians, some say the Romans. I say whoever the master was, he fitted the stones so well that centuries went by, floods came and went, and the arch still stands. It was the Winged Seahorse that broke the road on top; the stones are not to blame.']],
      [['Çayda hiç balık tuttun mu?', 'Have you ever caught a fish in the stream?'], ['Kırk yıldır oltam suda, bir tane tuttum! O da kertenkeleyle yarışırken elimden kaçtı. Şimdi balıklar beni görünce gülüyor, ben de onlara selam veriyorum.', 'My line has been in the water for forty years and I caught one! Then it slipped from my hand while I was racing a lizard. Now the fish laugh when they see me, and I wave back at them.']],
      [['Kanyonun öbür ucuna hiç gittin mi?', 'Have you ever been to the far end of the canyon?'], ['Gençken yürüdüm, günlerce. Çay kayayı oymuş, oymuş, sonunda dağı ikiye bölmüş. Orada anladım ki sabırlı su taşı yener; insan da öyle olmalı.', 'When I was young I walked it, for days. The stream carved and carved the rock until it split the mountain in two. There I learned that patient water beats stone; a person should be the same.']],
    ],
    [['Köprübaşının Defteri', 'The Bridgehead Page'], ['Eski köprü sabırla geçilir. Defterine yaz: Uşak’ta Banaz Çayı her gün biraz daha derine iner ama Clandras’ın taşları yerinden oynamaz.', 'An old bridge is crossed with patience. Write it down: in Uşak the Banaz stream sinks a little deeper every day, yet the stones of Clandras never budge.']],
  ),
}
