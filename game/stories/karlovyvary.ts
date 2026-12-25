import { talk, type Talk } from './types'

/** Karlovy Vary: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KARLOVYVARY: Record<string, Talk> = {
  'Gofretçi Božena': talk(
    ['Hoş geldin {rol}! Ben Božena. Gofretlerim tabak kadar olur ama kâğıt kadar incedir. Bir tane al; ikincisini zaten kendin isteyeceksin.', 'Welcome, {rol}! I’m Božena. My wafers are as big as a plate and as thin as paper. Take one; you will ask for the second yourself.'],
    [
      [['Gofret bu kadar ince nasıl oluyor?', 'How do you get them so thin?'], ['İki sıcak demirin arasına bir kaşık hamur, sonra kapağı kapat ve say. Az sayarsan yumuşak kalır, çok sayarsan dağılır. Ben sayarken şarkı söylerim, nakarat bitince tamamdır.', 'One spoon of batter between two hot irons, then close the lid and count. Count too little and it stays soft, too much and it falls apart. I sing instead of counting; when the chorus ends, it is done.']],
      [['Kaplıca suyu gofretsiz içilmez mi?', 'Can’t anyone drink the water without a wafer?'], ['İçilir tabii! Ama suyumuz biraz demir, biraz tuz tadar. İlk yudumda herkesin yüzü aynı şekle girer. Gofret o yüzü geri düzeltir.', 'Of course you can! But our water tastes a little of iron and a little of salt. Everybody’s face does the same thing at the first sip. The wafer puts it back.']],
      [['Yıllardır aynı köşede misiniz?', 'Have you always stood on this corner?'], ['Annem de burada dururdu. Şehre iyileşmeye gelen çok yorgun insan gördük. Önce suyu içerlerdi, sonra tezgâhın yanında biraz otururlardı. Bana sorarsan iyi gelen biraz da o oturmaktı.', 'My mother stood here too. We have seen many tired people come to this town to get well. First they drank the water, then they sat down by the stall for a while. If you ask me, some of the good was in the sitting.']],
    ],
    [['Božena’nın gofreti', 'Božena’s wafer'], ['Kırıldıysa paylaşmak daha kolaydır.', 'Once it is broken, it is easier to share.']],
  ),
  Radek: talk(
    ['Ahoj {rol}! Ben Radek, gayzere bakan rehberim. Bakmak kolay, ıslanmamak zor. Bir adım geri dur… biraz daha… tamam, şimdi izle!', 'Ahoj, {rol}! I’m Radek, the guide at the geyser. Watching it is easy, staying dry is hard. One step back… a bit more… there, now watch!'],
    [
      [['Bu su nereden geliyor?', 'Where does all this water come from?'], ['Yağmur yavaş yavaş kayaların derinine iner, orada ısınır, gazla birlikte yukarı koşar. Yani şu an gördüğün, çok eski bir yağmur. Acelesi yok ama gelişi görkemli.', 'Rain sinks slowly, deep into the rock, warms up down there and rushes back with the gas. So what you are looking at is very old rain. It is in no hurry, but it knows how to arrive.']],
      [['Hiç şapka kaptırdınız mı?', 'Have you ever lost a hat to it?'], ['Üç tane! Birini bir hafta sonra buldum, taş gibi olmuştu. Şimdi kapının önünde duruyor, kimse yerinden oynatamıyor.', 'Three! I found one of them a week later and it had gone as hard as stone. Now it holds the door open, and nobody can shift it.']],
      [['Her gün aynı şeyi anlatmak yormuyor mu?', 'Isn’t it tiring to tell the same story every day?'], ['Dün gözleri görmeyen bir dede geldi. Ona suyun sesini anlattım, o da bana çocukluğundaki buharın kokusunu. O günden beri aynı şeyi iki kez anlattığımı hiç sanmıyorum.', 'Yesterday an old man came who could not see. I described the sound of the water to him, and he described the smell of the steam from his childhood to me. Since then I don’t think I have ever told the same story twice.']],
    ],
    [['Radek’in notu', 'Radek’s note'], ['Yerin altında acele yok; yine de su yolunu bulur.', 'There is no hurry under the ground, and still the water finds its way.']],
  ),
}
