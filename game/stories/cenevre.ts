import { talk, type Talk } from './types'

/** Cenevre: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_CENEVRE: Record<string, Talk> = {
  'Çikolatacı Amélie': talk(
    ['Bonjour {rol}! Ben Amélie. Sabahları göle girer, öğlene dek çikolata dökerim. Ellerim hep kakao kokar, kusura bakma.', 'Bonjour, {rol}! I’m Amélie. I swim in the lake at dawn and pour chocolate till noon. My hands always smell of cocoa, forgive me.'],
    [
      [['Çikolata kazanın içinde ne var?', 'What is inside the chocolate cauldron?'], ['Badem ezmesinden sebzeler! Minik havuçlar, bezelyeler, pırasalar. Royaume Ana’nın çorbasından geriye onlar kaldı.', 'Vegetables made of marzipan! Tiny carrots, peas and leeks. They are what is left of Mère Royaume’s soup.']],
      [['Bu güzelim kazanı kırmaya kıyıyor musunuz?', 'Do you really have the heart to smash it?'], ['Kıymak ne demek, onu dört gözle bekleriz! Masanın en yaşlısıyla en küçüğü el ele verir, bir vuruşta kırarlar. Bizim evde torunum hep benden önce vurur.', 'Have the heart? We wait for it all year! The oldest and the youngest at the table join hands and break it with one blow. At ours my grandchild always strikes before me.']],
      [['Bu göl kıyısı senin için ne demek?', 'What does this lakeshore mean to you?'], ['Pâquis herkesindir: banker de girer, öğrenci de, balıkçı da. Suda herkesin yalnız başı görünür. Eşitlik dedikleri biraz da budur.', 'The Pâquis baths belong to everyone: bankers, students, fishermen. In the water you only see people’s heads. That is a good part of what they call equality.']],
    ],
    [['Amélie’nin tarifi', 'Amélie’s recipe'], ['Çikolatayı aceleyle soğutursan matlaşır, sabredersen parlar. İnsan da öyle.', 'Cool chocolate in a hurry and it turns dull; be patient and it shines. So do people.']],
  ),
  'Saat Ustası Gaspard': talk(
    ['Gir {rol}, ama yavaş kapat kapıyı; içeride iki yüz saat aynı anda düşünüyor. Ben Gaspard, elli yıldır bu tezgâhtayım.', 'Come in, {rol}, but close the door gently; two hundred watches are thinking in here. I’m Gaspard, fifty years at this bench.'],
    [
      [['Bir saatin içinde kaç parça olur?', 'How many parts are there in a watch?'], ['Sade olanında yüz küsur, süslüsünde yüzlerce. En küçüğünü nefesimle kaybettiğim oldu; üç gün yerde aradım.', 'A hundred or so in a simple one, many hundreds in a fancy one. I once lost the smallest with a breath and spent three days looking on the floor.']],
      [['Sen hiç bir yere geç kaldın mı?', 'Have you ever been late for anything?'], ['Kendi düğünüme! Saatimi gösterip geç kaldığımı söylediler, ben de saatin ileri gittiğini kanıtlamaya çalışmıştım.', 'My own wedding! They pointed at my watch to show me I was late, and I tried to prove that the watch was running fast.']],
      [['Zamanla bu kadar uğraşınca insan ne öğreniyor?', 'What do you learn from working with time for so long?'], ['Onu tutamayacağını. Ama bir anı doğru yakalarsan sana uzun gelir. Ben elli yılı o anlardan sayarım.', 'That you cannot hold it. But catch a moment rightly and it feels long. I count my fifty years by those.']],
    ],
    [['Gaspard’ın öğüdü', 'Gaspard’s advice'], ['Çarkı zorlama; dönmüyorsa ya yönü yanlıştır ya da sırası gelmemiştir.', 'Never force a wheel; if it will not turn, either the direction is wrong or its time has not come.']],
  ),
}
