import { talk, type Talk } from './types'

/** Valparaíso: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_VALPARAISO: Record<string, Talk> = {
  'Alfajorcu Nicanor': talk(
    ['¡Buenos días! Ben Nicanor. Plaza Sotomayor’un köşesinde sabah alfajorları dizerim; kabin çanı çalmadan tezgâh dolar.', '¡Buenos días! I’m Nicanor. I set out the morning alfajores on a corner of Plaza Sotomayor; my stall is full before the cabin bell rings.'],
    [
      [['Alfajorun içinde ne var?', 'What is inside an alfajor?'], ['İki yumuşak kurabiye, arada dulce de leche, kenarı hindistancevizi ya da çikolata. Sıcakta yenmez, serin yerde dinlenir; tepeye çıkarken cebinde ezilmesin diye kâğıda sararım.', 'Two soft cookies with dulce de leche between them, the edge rolled in coconut or dipped in chocolate. You don’t eat it warm, it rests somewhere cool; I wrap it in paper so it doesn’t get crushed in your pocket on the way up.']],
      [['Alfajoru tepelere neden dağıttın?', 'Why did you scatter alfajores on the hills?'], ['Kabin yavaş çıkar, insan acıkır. Biri terasta, biri Cerro Alegre’nin çatısında, biri mirador’da bekliyor. Bulan benim adıma yer.', 'The cabin climbs slowly and people get hungry. One waits on the terrace, one on a roof of Cerro Alegre, one at the lookout. Whoever finds it eats it in my name.']],
      [['Kabinler neden çift çalışır?', 'Why do the cabins work in pairs?'], ['Biri yukarı çıkarken öbürü iner; ağırlıkları birbirini tutar. Bizim kabin tek, ama düşünce aynı: çıkan inmeyi, inen çıkmayı hatırlar.', 'One climbs while the other descends, and their weights hold each other. Ours runs alone, but the idea is the same: the one that goes up remembers coming down, and the one that comes down remembers going up.']],
    ],
    [['Nicanor’un sözü', 'Nicanor’s saying'], ['Kabine bin, sayaç dolsun; acele eden yarı yolda kalır, alfajor ise yarısını bile yemez.', 'Board the cabin and let the count fill; whoever hurries is left halfway, and an alfajor is never eaten by halves.']],
  ),
  'Muralista Marisol Teyze': talk(
    ['Ben Marisol. Cerro Alegre’nin duvarlarını kırk yıldır boyarım; yağmur siler, ben yeniden yazarım.', 'I’m Marisol. I have painted the walls of Cerro Alegre for forty years; the rain wipes them and I write them again.'],
    [
      [['Duvarlara ne resmediyorsun?', 'What do you paint on the walls?'], ['Balıkçıyı, kabini, pelikanı, evlerin renklerini. Her sokağın kendi rengi vardır; mavi sokak mavi kalır, kırmızı sokak kırmızı.', 'The fisherman, the cabin, the pelican, the colours of the houses. Every street has its own colour; the blue street stays blue and the red street stays red.']],
      [['Tepedeki evlerin renkleri nereden geldi?', 'Where did the colours of the hillside houses come from?'], ['Eskiden gemi boyasının artığıyla boyanırdı; elde ne varsa. Sonra renk şehrin kimliği oldu, kimse artık tek renge boyamaz.', 'They used to be painted with leftover ship paint, whatever came to hand. Then the colour became the identity of the city and nobody paints in one colour any more.']],
      [['İki plaka neden birbirinin tersini yapıyor?', 'Why do the two plates undo each other?'], ['Çünkü kapılar da boya gibidir: biri sürülünce öbürü örtülür. Önce rafa çık, sonra çatıya; yanlış sırayla bastıysan geri dön, boya kurumaz.', 'Because the gates are like paint: when one is applied the other is covered. Climb to the shelf first, then to the roof; if you pressed in the wrong order go back, the paint doesn’t dry.']],
    ],
    [['Marisol’un öğüdü', 'Marisol’s advice'], ['Ritim taşları gibi: biri belirirken öbürü kaybolur; sen kaybolmadan hemen önce zıpla.', 'Like the rhythm stones: one appears as the other vanishes; jump just before it goes.']],
  ),
}
