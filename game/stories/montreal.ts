import { talk, type Talk } from './types'

/** Montreal: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MONTREAL: Record<string, Talk> = {
  'Simit Ustası Marcelin': talk(
    ['Bonjour {rol}! Ben Marcelin. Fırınım gece gündüz yanar; kar yağarken kapıdaki kuyruk uzar, çünkü en sıcak yer burasıdır.', 'Bonjour, {rol}! I’m Marcelin. My oven burns day and night, and the queue grows when it snows, because this is the warmest spot in town.'],
    [
      [['Simidin ortası neden bu kadar büyük?', 'Why is the hole in the bagel so big?'], ['Kolay pişsin, kolay taşınsın diye. Tarif Doğu Avrupalı Yahudi fırıncılardan; on ikisini ipe dizip sokak sokak satarlarmış. Ustam da ortasından sokağı seyrederdi.', 'So it bakes well and travels well. The recipe came with Jewish bakers from Eastern Europe, who sold bagels by the dozen on a string. The baker who taught me used to watch the street through the hole, too.']],
      [['Hiç uyumuyor musun?', 'Do you ever sleep?'], ['Fırın uyursa ben de uyurum, bir kez denedik. Sabah bütün mahalle pijamayla kapıma dizildi, bir daha denemedik.', 'I sleep when the oven sleeps, and we tried that once. By morning the whole neighbourhood stood at my door in pyjamas. We never tried again.']],
      [['İyi hamuru nereden anlarsın?', 'How do you know good dough?'], ['Parmağımla basarım, yavaşça geri gelirse hazırdır. İnsan da öyle: üstüne basılınca kendini toplaması biraz sürer, acele ettirmeyeceksin.', 'I press it with a finger, and if it slowly comes back, it is ready. People are the same: pressed down, they need a little while to rise. You mustn’t hurry them.']],
    ],
    [['Marcelin’in un torbası', 'Marcelin’s flour sack'], ['Soğuk günde sıcak bir şey bölüş. Yarısı eksilir sanırsın, oysa iki kişi ısınır.', 'Share something warm on a cold day. You think you lose half of it, but two people are warmed.']],
  ),
  'Pist Bakıcısı Fernande': talk(
    ['Hoş geldin {rol}. Ben Fernande; bu pisti elli kıştır ben sularım. Kürek şurada, sohbet burada.', 'Welcome, {rol}. I’m Fernande, and I have watered this rink for fifty winters. The shovel is there, the chat is here.'],
    [
      [['İyi buz nasıl yapılır?', 'How do you make good ice?'], ['İnce ince. Bir gecede kalın dökersen çatlar. Her gece bir kat su, her sabah bir kat sabır.', 'In thin layers. Pour it thick in one night and it cracks. One coat of water every night, one coat of patience every morning.']],
      [['Hiç pak çarptı mı sana?', 'Has a puck ever hit you?'], ['Bir kere, tam termosuma! Çocuklar özür diledi, ben de gol saydım. O gün maçı termos kazandı.', 'Once, right on my thermos! The children said sorry and I called it a goal. The thermos won that game.']],
      [['Bunca kış neden bırakmadın?', 'Why have you kept at it so long?'], ['İlk kez kayan bir çocuk düşer, kalkar, sonra dönüp sana güler. O gülüş için bir kova su nedir ki?', 'A child on skates for the first time falls, gets up, then turns around and beams at you. What is a bucket of water next to that?']],
    ],
    [['Fernande’nin kova sapı', 'The handle of Fernande’s pail'], ['Kaymayı düşmemekle değil, kalkmakla öğrenirsin. Buz herkese aynı davranır, o yüzden adildir.', 'You learn to skate by getting up, not by never falling. Ice treats everyone the same, and that makes it fair.']],
  ),
}
