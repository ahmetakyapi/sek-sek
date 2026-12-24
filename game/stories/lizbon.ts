import { talk, type Talk } from './types'

/** Lizbon: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_LIZBON: Record<string, Talk> = {
  'Pastelci Duarte Usta': talk(
    ['Olá! Ben Duarte. Fırınım Alfama’nın en dik sokağında; hamuru her sabah kat kat açarım.', 'Olá! I’m Duarte. My bakery is on the steepest street in Alfama; every morning I roll the dough out in thin layers.'],
    [
      [['Kremanın sırrı ne?', 'What’s the secret of the custard?'], ['Yumurta sarısı, şeker, biraz limon kabuğu; bir de çok sıcak fırın. Üstü hafifçe yanmalı.', 'Egg yolks, sugar, a little lemon peel, and a very hot oven. The top should be slightly scorched.']],
      [['Bir tanesini şimdi yesem kimse fark eder mi?', 'Would anyone notice if I ate one now?'], ['Ben fark ederim! Ama yoldakileri bulursan üçü de senin.', 'I would! But find the ones on the road and all three are yours.']],
      [['Alfama’da sabah nasıl başlar?', 'How does morning begin in Alfama?'], ['Önce martılar, sonra çamaşır ipleri, sonra benim fırınımın kokusu. Tramvay en son uyanır.', 'First the gulls, then the washing lines, then the smell of my oven. The tram wakes up last.']],
    ],
    [['Duarte’nin sözü', 'Duarte’s saying'], ['Yokuş ne kadar dikse, pastel de nata o kadar tatlı gelir.', 'The steeper the hill, the sweeter the pastry.']],
  ),
  'Teresa Teyze': talk(
    ['Ben Teresa. Elli yıldır bu terastan Tejo’ya bakarım; buradaki çiçekleri de ben diktim.', 'I’m Teresa. For fifty years I’ve looked out at the Tagus from this terrace; I planted the flowers here myself.'],
    [
      [['Duvarlardaki çiniler ne anlatıyor?', 'What do the tiles on the walls tell?'], ['Azulejo deriz; kimi bir azizi, kimi bir gemiyi anlatır. Çoğu mavi beyazdır, güneşte serin kalır.', 'We call them azulejos; some show a saint, some a ship. Most are blue and white, and they stay cool in the sun.']],
      [['Bu basamaklar hiç bitmez mi?', 'Do these steps ever end?'], ['Biter, sonra yenisi başlar. Lizbon’da dizlerin de bir şarkısı vardır.', 'They end, and then new ones begin. In Lisbon even your knees have a song.']],
      [['Mahalleyi en çok ne zaman seversiniz?', 'When do you love the neighbourhood most?'], ['Haziranda, Santo António gecelerinde: sokaklarda sardalya kızarır, herkes dans eder.', 'In June, on the nights of Santo António: sardines grill in the streets and everyone dances.']],
    ],
    [['Teresa Teyze’nin öğüdü', 'Aunt Teresa’s advice'], ['Acele eden yokuşta tökezler; Tejo’ya bakarak çıkan hiç yorulmaz.', 'Whoever hurries stumbles on the hill; whoever climbs looking at the Tagus never tires.']],
  ),
}
