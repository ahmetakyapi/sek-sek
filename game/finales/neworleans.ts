import type { Prelude } from './types'

/**
 * Bayou (Honey Island bataklığı): derin suyun üstünde yüzen adalar ve nilüfer yaprakları. Kaidedeki hoparlörden caz atılır
 * gibi alçaktan sağa ok uçar (19. satır): adadayken ya da kıyıda ayakta duran vurulur, zıplayan geçer.
 *  1. Yüzen adalar (+) üstünde 1,5 sn durana kadar dayanır; kısa basıp geç. Adaların arası suyla dolu: nefes 6 sn.
 *  2. Nilüfer yaprakları (=) adadan yukarı basamak basamak çıkar; üçüncü yaprağın üstündeki plakaya basınca bataklık kapısı
 *     (duvar [) açılır. Plaka yapraktadır: adalardan geçip kapıya koşmak yetmez.
 *  3. Saklı nazar boncuğu son yaprağın üstünde: plakadan bir basamak daha yukarı.
 *  4. Yüksek kıyı oku durdurur; kapıdan sonra boss arenası.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Bayou: yüzen adalar bir saniye sonra batar, durma. Adadan nilüfer yapraklarına çık: üçüncü yaprağın üstündeki plaka kapıyı açar. Kaideden alçak ok uçar, zıplayarak geç.'],
  hintsEn: ['The bayou: the floating islands sink after a second, so keep moving. Climb from the island onto the lily pads: the plate on the third pad opens the gate. A low arrow flies from the stand, so jump it.'],
  npcs: [{ name: 'Bataklıkçı Thibodeaux Dede', look: 'amca', text: 'Pirogumu bu bataklıkta kırk yıldır kürek çekerim; timsahlar bana selam verir, ben onlara bakmam. Nilüferler kalınlaşır ama adalar yalan söyler: durma. En yüksek yaprağa bak, orada gözü boncuklu bir şey asılı.' }],
  npcsEn: [{ name: 'Old Thibodeaux the Swamper', text: 'I have paddled my pirogue through this bayou for forty years; the gators nod at me and I never look back. The lily pads thicken, but the islands lie: do not stop. Look to the highest pad, something with an eye is hanging there.' }],
  chunks: [
    [
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                        [         ',
      '                                   !    [         ',
      '                                  ==    [         ',
      '                              _         [         ',
      '                              ==        [         ',
      '                                        [         ',
      '                          ==            [         ',
      '                                        [         ',
      '                      ==      ######### [         ',
      ' ?  n   #>                    ######### [         ',
      '##########WW+++WWW+++WWW+++WWW####################',
      '##########WWWWWWWWWWWWWWWWWWWW####################',
      '##################################################',
      '##################################################',
    ],
  ],
}
