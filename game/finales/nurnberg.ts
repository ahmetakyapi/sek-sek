import type { Prelude } from './types'

/**
 * Männleinlaufen (Frauenkirche saati): elektörler gibi imparatorun çevresinde dolaşılır. Üst yolun ortasındaki kapı her girişte boy
 * değiştirir, alt yol fare deliğidir. Plaka sağda, delikli köprünün (yalnız büyüğü taşır) ucunda; çıkış yalnız küçüğe açık.
 * İlk kez üstten geçen küçülür ve köprüden düşer: ya alttan dolaşıp ikinci turda büyük varır ya da kapıya geri dönüp boyunu düzeltir.
 * Basınca kapıda yeniden küçülünür, köprüden düşülür, çıkılır. Nazar boncuğu alt yolun ortasında, imparatorun altındaki oyukta (küçük).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Männleinlaufen: Elektörler gibi imparatorun çevresinde dön. Üstteki kapıya her girişte boyun değişir, alttan yalnız küçük geçer. Delikli köprü plakaya yalnız büyüğü taşır, çıkış ise küçüğü bekler. Köprüye hangi boyda çıkacağını önce hesapla.'],
  hintsEn: ['The Männleinlaufen: Walk around the emperor like the electors do. Each time you enter the gate on top your size changes; only the small can pass below. The bridge full of holes carries only the big to the plate, but the exit waits for the small. Work out first which size you will be when you reach the bridge.'],
  npcs: [{ name: 'Saat Ustası Hedwig', look: 'ko2ocPg', text: 'Yedi elektör beş yüz yıldır her öğlen imparatorun çevresinde üç tur atar, bir kez bile acele etmediler. Tepeden karşıya küçük varan üzülmesin; imparatorun altındaki oyuğu zaten yalnız o boydakiler görür.' }],
  npcsEn: [{ name: 'Hedwig the Clock Keeper', text: 'For five hundred years the seven electors have circled the emperor three times at noon, and never once in a hurry. If you come over the top and arrive small, don’t be sad; only at that size do you ever see the nook under the emperor.' }],
  chunks: [
    [
      '        ################   #####        ',
      '        ################   #####        ',
      '        ################   #####        ',
      '        ################   #####        ',
      '        ################   #####        ',
      '        ################   #####        ',
      '        ################   #####        ',
      '               ò           #####        ',
      '               ò           #####        ',
      '               ò           #####        ',
      '               ò           #####        ',
      '               ò e     _   #####        ',
      '        ##   ######óóó##   #####        ',
      '        ##   ######   ##   #####        ',
      '        ##   ######   ##   #####        ',
      '        ##   ######   ##   #####        ',
      '        ##   ######   ##   #####        ',
      '        ##   ## !##   ##   [####        ',
      '             ##  ##        [####        ',
      ' ?  n        óóóóóó        [óóóó        ',
      '########################################',
      '########################################',
      '########################################',
      '########################################',
    ],
  ],
}
