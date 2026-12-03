import type { Prelude } from './types'

/**
 * Uçmakdere'den süzülüş: yamaç paraşütçülerinin tepesi. Önce derin suyun üstünde tek kanat halkası (9: havada bir zıplama
 * hakkı; düşen yüzer), sonra tepenin dibinde uçuş tüyü (4: zıplama basılıyken yükselir, bırakınca süzülür) basamaklı tepeye
 * çıkarır. Tepenin ucundaki tüyle on karoluk dikenli koyun üstünden iniş tarlasına süzülünür; tarladan iki halkalı zincirle
 * ikinci dikenli koy aşılır. Nazar boncuğu koyun üstündeki kaya çıkıntısında: tüyü alıp basılı tutarak yükselen alır.
 */
export const prelude: Prelude = {
  medal: 45,
  hints: [
    'Uçmakdere: tüyü al, zıplamayı basılı tut, yüksel; bırakınca süzülürsün. Halkadan geçince havada bir kez daha zıplarsın.',
  ],
  hintsEn: [
    'Uçmakdere: grab the feather and hold jump to rise; let go and you glide. Fly through a ring and you can jump once more in mid-air.',
  ],
  npcs: [
    {
      name: 'Paraşüt Hocası Seher Abla',
      look: 'teyze',
      text: 'Otuz yıldır bu tepeden kalkarım, deniz hep aynı mavi. Tepedeki tüyü alınca hemen süzülme; zıplamayı basılı tut, koyun üstündeki kayaya bir yüksel. Orada bir göz denize bakıyor.',
    },
  ],
  npcsEn: [
    {
      name: 'Seher Abla the Paragliding Coach',
      text: 'Thirty years I have taken off from this hill, and the sea is always the same blue. When you grab the feather on the hilltop, do not glide straight away; hold jump and rise to the rock above the cove. An eye up there is watching the sea.',
    },
  ],
  chunks: [
    [
      '                                                                   ',
      '                                                                   ',
      '                                                                   ',
      '                                                                   ',
      '                                                                   ',
      '                                                                   ',
      '                                                                   ',
      '                                                                   ',
      '                                      !                            ',
      '                                      ##                           ',
      '                                      ##                           ',
      '                                                                   ',
      '                                                                   ',
      '                                4                                  ',
      '                            ######                    9   9        ',
      '                            ######                                 ',
      '              9           ########          ########               ',
      '                          ########          ########           ### ',
      '                        ##########          ########           ### ',
      ' ?  n                4  ##########          ########           ### ',
      '###########WWWWWWWW###############^^^^^^^^^^########^^^^^^^^^^^####',
      '###########WWWWWWWW################################################',
      '###################################################################',
      '###################################################################',
    ],
  ],
}
