import { talk, type Talk } from './types'

/** Nürnberg: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_NURNBERG: Record<string, Talk> = {
  'Fırıncı Ottilie': talk(
    ['Grüß Gott, {rol}! Ben Ottilie. Fırınım bütün aralık boyunca hiç soğumaz. Gel, ellerini şu tepsinin üstünde ısıt.', 'Grüß Gott, {rol}! I’m Ottilie. My oven never cools down all through December. Come, warm your hands over this tray.'],
    [
      [['Lebkuchen’in sırrı ne?', 'What is the secret of Lebkuchen?'], ['Sabır, bir de bol fındık ve badem. Tepsiye yapışmasın diye hamurun altına kâğıt gibi ince bir gofret koyarız. Eskiler bunu manastırlardan öğrenmiş.', 'Patience and plenty of nuts. We put a thin wafer under the dough so it won’t stick to the tray. The old bakers learned that from the monasteries.']],
      [['Şu kapıdan geçersem kurabiye büyür mü?', 'Will the biscuit grow if I go through that gate?'], ['Kurabiye büyümez ama sen küçülürsün, bir tanesi sana bir hafta yeter! Torunum bunu bulduğundan beri kapının başından ayrılmıyor.', 'The biscuit won’t grow, but you’ll shrink, and one will last you a week! My grandson hasn’t left that gate since he worked it out.']],
      [['Bu kadar kalabalık bir ayda yorulmaz mısınız?', 'Don’t you get tired in such a crowded month?'], ['Yorulurum. Ama akşam çocuklar camın önüne dizilince elim kendiliğinden una gider. O camda kendi çocukluğumu da görürüm.', 'I do. But when the children line up at the window in the evening, my hand goes to the flour by itself. I see my own childhood in that glass too.']],
    ],
    [['Ottilie’nin tarifi', 'Ottilie’s recipe'], ['Bal ağır akar, acele ettirme. Küçük bir teneke kutuya da koca bir kış sığar.', 'Honey runs slowly, so don’t hurry it. Even a small tin can hold a whole winter.']],
  ),
  'Baskı Ustası Konrad': talk(
    ['Dikkat et {rol}, mürekkep yaş! Ben Konrad, bu evde ağaç baskı gösteririm. Buraya merdivenden değil de tavandan inen pek olmaz.', 'Careful, {rol}, the ink is wet! I’m Konrad, and I show woodcut printing in this house. Few people come down through the ceiling instead of the stairs.'],
    [
      [['Ağaç baskı nasıl yapılır?', 'How is a woodcut made?'], ['Beyaz kalacak yeri oyarsın, siyah kalacak yere dokunmazsın. Üstelik hepsini tersinden düşünürsün; kâğıt çevrilince her şey yerine oturur.', 'You cut away what will stay white and leave what will print black. And you think it all backwards; when the paper turns over, everything falls into place.']],
      [['Dürer’in tavşanı neden bu kadar ciddi?', 'Why is Dürer’s hare so serious?'], ['Beş yüz yıldır kıpırdamadan poz veriyor da ondan! Ben beş dakika dursam burnum kaşınır.', 'Because it has been posing for five hundred years! I can’t hold still for five minutes without my nose itching.']],
      [['Bu evde en çok neyi seversiniz?', 'What do you love most about this house?'], ['Sabah ışığını. Pencereden eğik girer, tezgâha düşer. Ustanın da aynı ışıkta çalıştığını düşününce elim titremez.', 'The morning light. It comes in at a slant and lands on the bench. When I think the master worked by the same light, my hand stops shaking.']],
    ],
    [['Konrad’ın baskısı', 'Konrad’s print'], ['Yanlış oyulan çizgi geri gelmez, ama yeni bir tahta hep vardır. Kusurlu baskıyı da sakla; elini en çok o öğretir.', 'A line cut wrong won’t come back, but there is always another block. Keep the faulty print too; it teaches your hand the most.']],
  ),
}
