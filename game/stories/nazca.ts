import { talk, type Talk } from './types'

/** Nazca: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_NAZCA: Record<string, Talk> = {
  'Çömlekçi Abelardo': talk(
    ['Hoş geldin {rol}! Ben Abelardo. Çarkım yok, atalarım gibi elimle sararım kili. Fırın sıcak, sohbet de öyle.', 'Welcome, {rol}! I’m Abelardo. I have no wheel; I coil the clay by hand like my ancestors. The kiln is warm and so is the talk.'],
    [
      [['Renkleri nereden buluyorsun?', 'Where do you find your colours?'], ['Yerden. Kırmızı bir tepeden, beyaz başka bir tepeden gelir. Boya satın almam; dağa çıkar, çanta doldururum.', 'From the ground. Red comes from one hill, white from another. I don’t buy paint; I walk up the mountain and fill my bag.']],
      [['Bu kabın neden iki ağzı var?', 'Why does this pot have two spouts?'], ['Biri su döker, öbürü hava alır. Karım der ki bende de öyle olmalıymış: konuşurken biraz da nefes almalıymışım!', 'One pours the water, the other lets the air in. My wife says I should be built the same way, so that I might breathe now and then while I talk!']],
      [['Eski ustalardan en çok ne öğrendin?', 'What did the old masters teach you most?'], ['Sabrı. Kap kurumadan fırına girerse çatlar. İki bin yıl önce de böyleydi. Bir kırık parçada onların parmak izini bulunca elimi üstüne koyarım, tam oturur.', 'Patience. Put a pot in the kiln before it dries and it cracks. It was the same two thousand years ago. When I find their fingerprint on a shard, I lay my own finger there, and it fits.']],
    ],
    [['Abelardo’nun sözü', 'Abelardo’s saying'], ['Kırılan kabı atma, desenini aklında tut. Yenisini o öğretir.', 'Don’t throw away a broken pot before you have learned its pattern. It will teach you the next one.']],
  ),
  'Dokumacı Eusebia': talk(
    ['Merhaba {rol}, gel gölgeye. Ben Eusebia. Alpaka yünü eğirir, sinek kuşu dokurum; gözüm iyi görür ama ezberim daha iyidir.', 'Hello, {rol}, come into the shade. I’m Eusebia. I spin alpaca and weave hummingbirds; my eyes are good, but my memory is better.'],
    [
      [['Deseni bir yere çiziyor musun?', 'Do you draw the pattern anywhere?'], ['Hayır, sayarım. Üç kırmızı, iki beyaz, bir boş. Boşlukları unutan kuşu uçuramaz.', 'No, I count it. Three red, two white, one empty. Forget the empty ones and the bird will never fly.']],
      [['Hiç yanlış dokuduğun oldu mu?', 'Have you ever woven one wrong?'], ['Olmaz mı! Bir kuş üç kanatlı çıktı. Torunum “Bu daha hızlı uçar” dedi, ona verdim.', 'Of course! One bird came out with three wings. My grandson said it would fly faster, so I gave it to him.']],
      [['Çizgilere bakınca ne hissediyorsun?', 'What do you feel when you look at the lines?'], ['Onları çizenler belki hiç yukarıdan görmedi. Yine de bitirdiler. Göremeyeceğin bir şeyi özenle yapmak, bence sevginin ta kendisi.', 'The people who drew them perhaps never saw them from above. They finished them all the same. Making with care something you will never see, I think that is what love is.']],
    ],
    [['Eusebia’nın sayımı', 'Eusebia’s count'], ['Deseni ipler değil, aralarındaki boşluklar tutar.', 'It is not the threads that hold a pattern, but the gaps between them.']],
  ),
}
