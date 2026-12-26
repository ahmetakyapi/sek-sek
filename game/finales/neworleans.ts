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
  hints: ['Bayou: yüzen adalar bir saniye sonra batar, durma. Üçüncü nilüfer yaprağındaki plaka kapıyı açar; kaideden gelen alçak oku zıplayarak geç.'],
  hintsEn: ['The bayou: the floating islands sink after a second, so keep moving. The plate on the third lily pad opens the gate; jump the low arrow from the stand.'],
  npcs: [{ name: 'Kayıkçı Landry Dede', look: 'ey2vgCw', text: 'Bu bataklığın her dönemecini bilirim; timsahlar bana selam verir, ben başımı çevirmem. Nilüferler sağlam görünür ama ayağının altında batar: durma. En yüksek yaprağa bak, orada mavi bir göz asılı.' }],
  npcsEn: [{ name: 'Old Landry the Boatman', text: 'I know every bend of this bayou by pirogue; the gators nod at me and I never look back. The lily pads look firm but sink under your feet: do not stop. Look to the highest pad, a blue eye is hanging there.' }],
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
