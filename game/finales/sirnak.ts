import type { Prelude } from './types'

/**
 * Cudi'nin zirvesi: Nuh'un gemisinin oturduğuna inanılan doruğa dikey tırmanış (duvar sekmesi + rüzgâr + uçuş tüyü + kanat
 * halkası). Kaya duvarının altından girilen düz dipli bacada duvardan duvara sekilir; kayanın tepesinde bayrak ve tüy: tüyle sekiz
 * karoluk dikenli uçurumun ötesindeki yüksek doruğa uçulur (ikinci bayrak orada). Doruktan iki kanat halkasıyla dikenli yarığın üstünden
 * karşı kayaya geçilir. Nazar boncuğu bu kayanın doğu yüzünde, karanlık bir ağzın (%) ardında: kayadan inen, dönüp bakınca
 * görür. Rüzgâr arkadan eser, uçuşu ve süzülüşü uzatır.
 */
export const prelude: Prelude = {
  medal: 80, // ölçüldü: meydan yolu çözücüde 12,8 sn × 1,2 + boss 62 sn
  hints: ['Cudi’nin zirvesi: bacada duvardan duvara sek, tepede tüyü al ve zıplamayı basılı tutup doruğa uç. Doruktan halkaların içinden geç, her halkada havada bir kez daha zıpla. Rüzgâr arkandan eser.'],
  hintsEn: ['The summit of Cudi: wall-jump up the chimney, grab the feather at the top and hold jump to fly to the peak. From the peak pass through the rings and jump once more in the air at each. The wind blows at your back.'],
  npcs: [
    {
      name: 'Çoban Azime',
      look: 'ky4ygG',
      text: 'Derler ki tufandan sonra gemi bu dağın başına oturmuş; her yaz doruğa çıkıp dua ederiz. Rüzgâr hep arkadan eser, tüyle uçarken seni ileri taşır. Halkalardan sonra karşı kayadan inince dönüp bak: kayanın dibinde bir göz parlar.',
    },
  ],
  npcsEn: [
    {
      name: 'Azime the Shepherd',
      text: 'They say that after the flood the ark came to rest on the top of this mountain; every summer we climb to the peak to pray. The wind always blows from behind, so it carries you forward when you fly with the feather. After the rings, once you climb down the far rock, turn and look: an eye glints at its foot.',
    },
  ],
  chunks: [
    [
      '          ##                                                            ',
      '          ##                                                            ',
      '          ##                                                            ',
      '          ##                                                            ',
      '          ##                                                            ',
      '          ##                       F      9                             ',
      '          ##                     ######       9                         ',
      '          ##                     ######                                 ',
      '          ##                     ######                                 ',
      '          ##     F    4          ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '          ##   ##########        ######           ########              ',
      '               ##########        ######           #####  %              ',
      ' ?  n          ##########        ######           #####! %              ',
      '#########################^^^^^^^^######^^^^^^^^^^^######################',
      '########################################################################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
