import { talk, type Talk } from './types'

/** Montevideo: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MONTEVIDEO: Record<string, Talk> = {
  'Mate Ustası Eusebio': talk(
    ['Buenas tardes! Ben Eusebio. Mate kabaklarını kurutur, oyar, cilalarım; kırk yıldır Rambla’nın kenarında tezgâhım var.', 'Buenas tardes! I’m Eusebio. I dry, hollow out and polish mate gourds; I have had my stall by the Rambla for forty years.'],
    [
      [['Mate nasıl içilir?', 'How do you drink mate?'], ['Kabağa yeşil yaprak doldurulur, sıcak su (kaynamamış) yavaşça dökülür, bombilla denen metal pipetle çekilir. Pipeti oynatma, yaprağı karıştırırsan tadı kaçar.', 'The gourd is filled with green leaves, hot (not boiling) water is poured in slowly, and you sip through the metal straw called a bombilla. Don’t stir the straw or you spoil the taste.']],
      [['Termosu neden hep koltuğunun altında?', 'Why is the thermos always under your arm?'], ['Çünkü mate bitmez: kabak elde, termos kolun altında; yürürken de, otururken de. Bir elim boş kalsın diye yan taraftan tutmayı öğrenirsin.', 'Because mate never ends: gourd in hand, thermos under the arm, walking or sitting. You learn to carry it sideways so one hand stays free.']],
      [['Neden hep bir kabağı başkasına uzatırsın?', 'Why do you always pass the gourd to someone else?'], ['Mate tek kişiyle içilmez; kabak elden ele döner. Verene teşekkür edilmez: “gracias” demek “yeter, bitirdim” anlamına gelir. Sessizce geri uzatırsan daha içeceksin demektir.', 'Mate is not drunk alone; the gourd goes hand to hand. You don’t thank the server: saying “gracias” means “enough, I’m done”. Passing it back quietly means you want more.']],
    ],
    [['Eusebio’nun sözü', 'Eusebio’s saying'], ['Tahta gıcırdadığında kalkmak için değil, nereye düşeceğini bilmek için dinle.', 'When the plank creaks, listen not to stand up but to know where you will land.']],
  ),
  'Davulcu Candela': talk(
    ['Ben Candela. Barrio Sur’da büyüdüm; sokakta ilk öğrendiğim şey yürümek değil, davulun vuruşunu saymaktı.', 'I’m Candela. I grew up in Barrio Sur; the first thing I learned in the street was not walking but counting the beat of the drum.'],
    [
      [['Candombe’de hangi davullar çalınır?', 'Which drums are played in candombe?'], ['Üç tane: ince sesli chico, ortadaki repique ve en kalın piano. Chico ritmi tutar, piano temeli atar, repique de sokağa soru sorup cevap verir gibi çalar.', 'Three: the high chico, the middle repique and the deepest piano. The chico keeps the beat, the piano lays the base, and the repique plays as if asking the street questions and answering them.']],
      [['Davulları nasıl ısıtırsınız?', 'How do you warm up the drums?'], ['Ateş yakar, davulları çevresine dizeriz; deri ısınıp gerilince ses incelir, sokak da ısınır. Tam tonu kulak bulur, ben de her akşam kulağıma güvenirim.', 'We light a fire and set the drums around it; as the skin warms and tightens the sound gets higher and the street warms up too. The ear finds the exact pitch, and every evening I trust mine.']],
      [['Neden hep çatıya çıkarsınız?', 'Why do you always climb to the roof?'], ['Çünkü davul yukarıdan daha uzağa gider. Çatıdan bakınca bütün sokağın ritmini bir arada görürsün: hangi taş yanacak, hangisi sönecek, hepsi bellidir.', 'Because the drum carries further from above. From the roof you see the rhythm of the whole street at once: which stone will light and which will go out is all plain.']],
    ],
    [['Candela’nın sözü', 'Candela’s saying'], ['Ritim yanana değil, yanacak olana zıplar; sen de öyle yap.', 'Rhythm jumps not to what is lit but to what is about to be; do the same.']],
  ),
}
