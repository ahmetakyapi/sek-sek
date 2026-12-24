import { talk, type Talk } from './types'

/** San José: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SANJOSE: Record<string, Talk> = {
  'Kahveci Olman': talk(
    ['Pura vida {rol}! Ben Olman. Tiyatronun önünde kahve demlerim; oyun başlamadan bir fincan, bitince bir fincan. Oyunu hiç görmedim, sesini bilirim.', 'Pura vida, {rol}! I’m Olman. I brew coffee outside the theatre: a cup before the play, a cup after it. I have never seen the play, but I know its sound.'],
    [
      [['“Pura vida” ne demek?', 'What does “pura vida” mean?'], ['Merhaba demek, sağ ol demek, iyiyim demek, olsun demek. Sözü uzatmayı sevmeyiz; iki kelime bütün güne yeter.', 'It means hello, it means thank you, it means I’m well, it means never mind. We don’t like long speeches; two words last us the whole day.']],
      [['Avizelere asılmak serbest mi?', 'Are we allowed to swing from the chandeliers?'], ['Biletini aldıysan loca senin, avize benim bileceğim iş değil! Ama kahveni bitir de öyle asıl, halı yeni yıkandı.', 'If you bought a ticket the box is yours; the chandelier is none of my business! But finish your coffee first, they’ve just washed the carpet.']],
      [['Kahve demlemeyi kimden öğrendiniz?', 'Who taught you to brew coffee?'], ['Annemden. Bez süzgeci sabunla yıkatmazdı: “Sabun unutmaz” derdi. Ben de bugün hâlâ yalnız sıcak suyla yıkarım.', 'My mother. She never let me wash the cloth filter with soap. “Soap doesn’t forget,” she would say. To this day I use nothing but hot water.']],
    ],
    [['Olman’ın süzgeci', 'Olman’s filter'], ['Suyu yavaş dök; acele kahveyi değil, seni acıtır.', 'Pour the water slowly; hurry makes you bitter, not the coffee.']],
  ),
  'Pazarcı Xinia': talk(
    ['Gel {rol}, gel! Ben Xinia. Yolunu mu kaybettin, karnın mı aç? Bu çarşıda ikisi hep birlikte gelir.', 'Come in, {rol}, come in! I’m Xinia. Are you lost or hungry? In this market the two always arrive together.'],
    [
      [['Burada en çok ne yenir?', 'What do people eat here?'], ['Sabah gallo pinto: dünden kalan pirinçle siyah fasulye, tavada yeniden doğar. Öğlen casado, yani “evli” tabağı: pirinçle fasulye yan yana, ayrılmaları yasak.', 'Gallo pinto in the morning: yesterday’s rice and black beans, born again in the pan. At noon a casado, which means “married”: rice and beans side by side, and they’re not allowed to part.']],
      [['Kepenkler neden kendi kendine iniyor?', 'Why do the shutters close by themselves?'], ['Kendi kendine inmiyor, dedikoduya iniyor! Karşı dükkân ne satıyor diye bakıyor, sonra utanıp kapanıyorlar.', 'They don’t close by themselves, they close over gossip! They peek at what the shop across is selling, get embarrassed and shut.']],
      [['Bu tezgâh hep sizin miydi?', 'Has this stall always been yours?'], ['Büyükannemindi. Çarşı erken açılırdı, o ben uyurken kapıyı sessizce çekerdi. Şimdi ben çekiyorum, kızım da duymamış gibi yapıyor.', 'It was my grandmother’s. The market opened early, and she would close our door softly while I slept. Now I’m the one closing it, and my daughter pretends not to hear.']],
    ],
    [['Xinia’nın tezgâhı', 'Xinia’s stall'], ['Dünden kalan her şey bayat değildir; bazısı yalnız ateşini bekler.', 'Not everything left from yesterday is stale; some of it is only waiting for its fire.']],
  ),
}
