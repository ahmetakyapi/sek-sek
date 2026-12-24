import { talk, type Talk } from './types'

/** Barselona: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BARSELONA: Record<string, Talk> = {
  'Churrero Jordi Usta': talk(
    ['Hola! Ben Jordi. Bu tezgâhta sabahtan akşama churros kızartırım; sıcak çikolata da benden.', 'Hola! I’m Jordi. I fry churros at this stall from morning till night; the hot chocolate is on me too.'],
    [
      [['Churros neden yıldız gibi çizgili?', 'Why are churros ridged like a star?'], ['Hamuru yıldız ağızlı bir huniden sıkarım; çizgiler sayesinde dışı çıtır, içi yumuşak olur.', 'I pipe the dough through a star-shaped nozzle; the ridges make it crisp outside and soft inside.']],
      [['Çikolatayı churros’suz alabilir miyim?', 'Can I have the chocolate without the churros?'], ['Kaşıkla mı içeceksin? Burada kaşık churros’tur, dostum!', 'With a spoon? Around here the churro is the spoon, my friend!']],
      [['Adınız Katalonya’nın koruyucusuyla aynı, değil mi?', 'You share your name with Catalonia’s patron saint, don’t you?'], ['Evet, Sant Jordi! Onun gününde Rambla güllerle ve kitaplarla dolar.', 'Yes, Sant Jordi! On his day the Rambla fills with roses and books.']],
    ],
    [['Churrero’nun sözü', 'The churro maker’s saying'], ['Yağ kızmadan hamur atılmaz; yol da sabır ister.', 'You don’t drop the dough before the oil is hot; the road needs patience too.']],
  ),
  'Çiçekçi Montserrat Teyze': talk(
    ['Bon dia, evladım! Ben Montserrat. Kırk yıl Rambla’da çiçek sattım, şimdi limanın kıyısındayım.', 'Bon dia, dear! I’m Montserrat. I sold flowers on the Rambla for forty years; now I’m down by the harbour.'],
    [
      [['En çok hangi çiçek satılır?', 'Which flower sells the most?'], ['Gül. Sant Jordi günü bütün şehir birbirine gül ve kitap armağan eder.', 'The rose. On Sant Jordi’s day the whole city gives each other roses and books.']],
      [['Martılar çiçeklerinizi yemiyor mu?', 'Don’t the gulls eat your flowers?'], ['Ah, onlar churros peşinde! Çiçeğe dönüp bakmazlar bile.', 'Oh, they’re after the churros! They don’t even glance at flowers.']],
      [['Adınız nereden geliyor?', 'Where does your name come from?'], ['Şehrin yakınındaki testere dişli dağdan; yamacında eski bir manastır vardır.', 'From the saw-toothed mountain near the city; there is an old monastery high on its slopes.']],
    ],
    [['Çiçekçinin öğüdü', 'The flower seller’s advice'], ['Deniz kıyısında acele etme; dalga da geri gelir, golondrina da.', 'Don’t hurry by the sea; the waves come back, and so does the golondrina.']],
  ),
}
