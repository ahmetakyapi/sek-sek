import { talk, type Talk } from './types'

/** Ulan Batur: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ULANBATOR: Record<string, Talk> = {
  'Aaruulcu Oyuun': talk(
    ['Sain baina uu, yolcu! Ben Oyuun. Yazın bozkırda sağarım, kuruturum; güzün meydana gelir satarım.', 'Sain baina uu, traveller! I’m Oyuun. In summer I milk and dry on the steppe, in autumn I come to the square and sell.'],
    [
      [['Aaruul neden bu kadar sert?', 'Why is aaruul so hard?'], ['Güneş suyunu alır, rüzgâr gerisini. Kışa dayansın diye böyle; ısırma, ağzında beklet. Acele eden dişinden olur.', 'The sun takes its water and the wind takes the rest. It is made to last the winter; do not bite, let it wait in your mouth. The hasty lose a tooth.']],
      [['Rüzgâr tezgâhını hiç uçurdu mu?', 'Has the wind ever blown your stall away?'], ['Bir kere, ta karşı kaldırıma! Müşteri de peşinden koştu, o gün en çok satışı orada yaptım.', 'Once, right across the street! The customers ran after it, and I sold more there that day than ever.']],
      [['Bunu size kim öğretti?', 'Who taught you this?'], ['Ninem. Beni çadırın önüne çıkarır, göğü okuturdu: bulut varsa serme, rüzgâr varsa bekleme. Hâlâ önce göğe bakarım.', 'My grandmother. She would take me out in front of the ger and have me read the sky: if there are clouds do not lay it out, if there is wind do not wait. I still look at the sky first.']],
    ],
    [['Oyuun’un tepsisi', 'Oyuun’s tray'], ['Rüzgârla kavga edilmez, ne zaman bırakacağın bilinir.', 'You do not quarrel with the wind, you learn when to let go.']],
  ),
  'Çancı Dorj': talk(
    ['Hoş geldin evladım. Ben Dorj, Gandan’ın çanlarına kırk yıldır ben bakarım; her birini sesinden tanırım.', 'Welcome, my child. I’m Dorj. I have cared for the bells of Gandan for forty years and I know each one by its voice.'],
    [
      [['Çanların neden bir sırası var?', 'Why do the bells have an order?'], ['Biri çağırır, biri susturur, biri uğurlar. Sırayı bozarsan kimse kızmaz, yalnız dinleyen şaşırır; baştan başlarsın, olur biter.', 'One calls, one hushes, one sends you on your way. Nobody is angry if you break the order, the listeners are only puzzled; you start again and that is that.']],
      [['Hiç uyurken çan duyuyor musunuz?', 'Do you ever hear bells in your sleep?'], ['Duyarım, üstelik hep yanlış sırada! Karım, uykunda düzeltmeye çalışıyorsun diyor.', 'I do, and always in the wrong order! My wife says I try to correct them in my sleep.']],
      [['Kırk yıl aynı çanlara bakmak nasıl bir şey?', 'What is it like to care for the same bells for forty years?'], ['Çan değişmez, çalan değişir. Çocukken gelenler şimdi torunlarını getiriyor; ben de her sabah ilk kez çalar gibi çalıyorum.', 'The bell does not change, the one who rings it does. People who came as children now bring their grandchildren, and every morning I ring as if for the first time.']],
    ],
    [['Dorj’un sözü', 'Dorj’s saying'], ['Bazen doğru çana giden yol, öbür çanın yanından sessizce geçer.', 'Sometimes the way to the right bell passes silently by another.']],
  ),
}
