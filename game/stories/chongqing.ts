import { talk, type Talk } from './types'

/** Chongqing: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_CHONGQING: Record<string, Talk> = {
  'Erişteci Dequan': talk(
    ['Ni hao {rol}! Ben Dequan. Sabah beşte ocağı yakarım, yedide tabure kalmaz. Ayakta yersen de olur.', 'Ni hao, {rol}! I’m Dequan. I light the stove at five, and by seven every stool is taken. You are welcome to eat standing.'],
    [
      [['Bu kadar acıya nasıl alıştın?', 'How did you get used to so much spice?'], ['Alışmadım, arkadaş olduk. Önce dudağın yanar, sonra kulağın, en son dertlerin.', 'I didn’t, we became friends. First your lips burn, then your ears, and your worries last of all.']],
      [['Acısız bir kâse olur mu?', 'Could I have a bowl without chilli?'], ['Olur tabii. Adına sıcak su diyoruz, onu da bedava veriyoruz.', 'Of course. We call it hot water, and we give that away for free.']],
      [['Eriştenin sırrı ocakta mı, elde mi?', 'Is the secret in the stove or the hand?'], ['Sırada bekleyende. Kimin acelesi var, kim konuşmak ister, ona göre haşlarım.', 'In whoever is waiting. I look at who is in a hurry and who wants to talk, and I boil to match.']],
    ],
    [['Dequan’ın kâsesi', 'Dequan’s bowl'], ['Erişteyi önce karıştır, sonra ye: tat dibe çökmüştür. İnsan da biraz öyledir.', 'Stir the noodles before you eat: the flavour sinks to the bottom. People are a bit like that too.']],
  ),
  'Makasçı Lanying': talk(
    ['Durağa hoş geldin {rol}. Ben Lanying. Bu binada on sekiz yıldır hem oturur hem çalışırım; işe giderken yağmur görmem.', 'Welcome to the station, {rol}. I’m Lanying. For eighteen years I have lived and worked in this building, so I never see rain on my way to work.'],
    [
      [['Tren geçerken evde uyunur mu?', 'Can you sleep with a train going by?'], ['Uyunur. Asıl gece tren durunca uyanırım, sessizlik fazla gelir.', 'You can. It is when the trains stop at night that I wake up. The silence is too loud.']],
      [['Salonundan geçen yolcular selam verir mi?', 'Do passengers wave at your sofa?'], ['Verir. Bir keresinde biri camdan çorbanın tuzu eksik diye işaret etti, ben de tuzluğu gösterdim.', 'They do. Once a man mimed that my soup needed salt, so I held up the salt shaker.']],
      [['Bu iş sana ne öğretti?', 'What has this job taught you?'], ['Herkes bir yere geç kaldığını sanır. Kapı kapanınca yüzler yumuşar, çünkü artık yapacak bir şey yoktur.', 'Everyone thinks they are late for something. Once the doors close, faces soften, because there is nothing left to do.']],
    ],
    [['Lanying’in tarifesi', 'Lanying’s timetable'], ['Kaçan trenin arkasından bakma, camında kendini görürsün. Dön, gelen treni karşıla.', 'Don’t stare after the train you missed; you will only see yourself in its window. Turn around and greet the next one.']],
  ),
}
