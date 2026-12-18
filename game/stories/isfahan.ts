import { talk, type Talk } from './types'

/** İsfahan: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ISFAHAN: Record<string, Talk> = {
  'Gazcı Behruz': talk(
    ['Selam! Ben Behruz. Büyük Çarşı’nın serin köşesinde gazı döverim; tezgâhımın önünden geçen fıstık kokusundan kurtulamaz.', 'Hello! I’m Behruz. I pound gaz in a cool corner of the Grand Bazaar; nobody walks past my stall without catching the scent of pistachio.'],
    [
      [['Gaz neden bu kadar sevilir?', 'Why is gaz so loved?'], ['Eskiden ağaçlardan toplanan bir özle yapılırdı; şimdi şekerle, yumurta akıyla, badem ve fıstıkla. Yumuşak, kırılgan, ağızda dağılır. Yanında bir bardak çay olmazsa tadı eksik kalır.', 'It used to be made with a sap gathered from trees; now with sugar, egg white, almonds and pistachios. Soft, brittle, it melts in the mouth. Without a glass of tea beside it, something is missing.']],
      [['Gazlarını neden yola saçtın?', 'Why did you scatter your gaz along the road?'], ['Saçmadım, çarşının tepesindeki güvercinler taşıdı! Bacanın tepesine bırakan da oldu. Çıkan alır, çıkamayan kokusuyla yetinir.', 'I didn’t scatter it, the pigeons on the roof carried it off! One even left a piece on the top of a chimney. Whoever climbs takes it, whoever can’t makes do with the smell.']],
      [['Çarşı kaç yıllık?', 'How old is the bazaar?'], ['Yüzyıllık bir çarşı bu; meydanın kuzey kapısından girer, tuğla kubbelerin altında yürürsün. Ben de dedemin tezgâhında durduğum yeri bırakmadım, kubbe de bırakmadı beni.', 'It is centuries old; you enter by the north gate of the square and walk under brick domes. I never left my grandfather’s spot at the stall, and the dome never left me.']],
    ],
    [['Behruz’un sözü', 'Behruz’s saying'], ['Gaz da çarşı da acele kaldırmaz: dövdükçe tatlanır, beklemeden kırılırsa kırığı da tatlıdır.', 'Neither gaz nor the bazaar likes haste: the more you pound the sweeter it gets, and even broken it is still sweet.']],
  ),
  'Kalemkâr Mahtab Teyze': talk(
    ['Ben Mahtab. Bakır tabaklara kalem vururum; kırk yıldır sesimi dinleyen tek şey çekiç.', 'I’m Mahtab. I chisel patterns into copper plates; for forty years the only thing that has listened to my voice is the hammer.'],
    [
      [['Bakıra desen nasıl işlenir?', 'How is a pattern worked into copper?'], ['Önce deseni kâğıda çizerim, sonra ince bir keski ve küçük çekiçle noktalardan geçerim. Her vuruş küçük, ama bütünü ritimle tamamlanır; yarım bırakılan desen kendini ele verir.', 'First I draw the pattern on paper, then go over the dots with a fine chisel and a small hammer. Every blow is small but the whole is completed by rhythm; an unfinished pattern gives itself away.']],
      [['Meydandaki taşlar neden ritimle geliyor?', 'Why do the stones in the square come in rhythm?'], ['Nakş-ı Cihan’da ne varsa ölçülüdür: biri belirir, öbürü kaybolur. Zıplamak için yanıp sönene bakma, yenisine göz dik. Çekiçle aynı: vuruştan sonraki vuruşu bekle.', 'Everything in Naqsh-e Jahan is measured: one appears while another vanishes. To jump, do not watch the one blinking, set your eyes on the new one. Same as a hammer: wait for the blow after the blow.']],
      [['Çehel Sütun’da yirmi sütun neden kırk olur?', 'Why do twenty columns become forty at Chehel Sotoun?'], ['Havuz yansıtır, ve gölgesi olmayan taş yoktur. Bahçede de öyle: gündüz görünen taş gece kaybolur, gece görünen gündüz. İkisini aynı anda tutmaya çalışma, sırayla kullan.', 'The pool reflects, and no stone is without a shadow. The garden is the same: what shows by day vanishes at night, and what shows at night vanishes by day. Do not try to hold both at once, use them in turn.']],
    ],
    [['Mahtab Teyze’nin öğüdü', 'Auntie Mahtab’s advice'], ['Bir desen yüzlerce vuruştur: acele eden bir vuruşu atlar, desen de ondan bozulur.', 'A pattern is hundreds of blows: whoever hurries skips one, and the pattern breaks from it.']],
  ),
}
