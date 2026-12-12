import { talk, type Talk } from './types'

/** Meksiko: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MEKSIKO: Record<string, Talk> = {
  'Alebrijeci Chuy Usta': talk(
    ['¡Hola! Ben Chuy. Zócalo’nun köşesinde tezgâhım var; kâğıt hamurundan alebrije yapar, sonra hepsini nokta nokta boyarım.', '¡Hola! I’m Chuy. I have a stall on the corner of the Zócalo; I make alebrijes out of papier-mâché and then paint every one of them dot by dot.'],
    [
      [['Alebrijenin rengini neye göre seçiyorsun?', 'How do you choose an alebrije’s colours?'], ['Düşüme göre! Rüyamda mor bir kedi gördüysem mor olur, kanadı da turuncu.', 'By my dreams! If I dreamed of a purple cat, it turns out purple, with orange wings.']],
      [['Kanatlı jaguar uçabiliyor mu?', 'Can a winged jaguar fly?'], ['Gece tezgâhtan kaçıyorsa uçuyordur! Sabah hep bir yerinde toz buluyorum.', 'If it escapes from the stall at night, it must! Every morning I find dust on it somewhere.']],
      [['Bu zanaatı kimden öğrendiniz?', 'Who taught you this craft?'], ['Babamdan; o da bu meydanda Ölüler Günü için kâğıt iskelet yapardı. Ellerimiz aynı, düşlerimiz başka.', 'My father; he used to make paper skeletons for the Day of the Dead on this square. Our hands are the same, our dreams different.']],
    ],
    [['Chuy’nin sözü', 'Chuy’s saying'], ['Düşlediğini boya; renk korkağa yakışmaz.', 'Paint what you dream; colour doesn’t suit the timid.']],
  ),
  'Guadalupe Teyze': talk(
    ['Ben Guadalupe. Her sabah Zócalo’nun kenarında tamale satarım; bayrağın göndere çekilişini kırk yıldır seyrederim.', 'I’m Guadalupe. Every morning I sell tamales at the edge of the Zócalo; for forty years I’ve watched the flag being raised.'],
    [
      [['Şehir gerçekten bir gölün üstünde mi?', 'Is the city really on top of a lake?'], ['Öyle! Aztek’ler Texcoco Gölü’nün adasına kurdu; göl kurudu ama şehir hâlâ yavaş yavaş çöker, kiliseler bile eğiktir.', 'It is! The Aztecs built it on an island in Lake Texcoco; the lake dried up, but the city still sinks little by little, and even the churches lean.']],
      [['Tamaleyi mısır yaprağıyla mı yiyoruz?', 'Do we eat the tamale with the corn husk?'], ['Yaprağı yiyeni bir kez gördüm, bütün meydan güldü! Yaprağı aç, içini ye.', 'I saw someone eat the husk once, and the whole square laughed! Open the husk and eat what’s inside.']],
      [['Meydanın en güzel günü hangisi?', 'Which is the square’s best day?'], ['Ölüler Günü: her yer turuncu çiçek, şeker kafatası, mum. Gidenler bir geceliğine eve döner.', 'The Day of the Dead: orange flowers, sugar skulls and candles everywhere. Those who are gone come home for one night.']],
    ],
    [['Guadalupe Teyze’nin öğüdü', 'Aunt Guadalupe’s advice'], ['Eski taşın üstüne yeni ev kurulur; ama temeli unutan yıkılır.', 'A new house is built on old stones; but whoever forgets the foundations falls.']],
  ),
}
