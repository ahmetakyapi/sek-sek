import type { Prelude } from './types'

/**
 * Kabukichō, Shinjuku: kızıl kapı gündüzle geceyi değiştirir (evren kapısı 0; Gün = gündüz, Gölge = gece, ekran mora çalar).
 * Dükkân tenteleri güneş taşıdır (( : gündüz sağlam), neon tabelalar gölge taşı () : gece sağlam). Meydan yolu gündüz başlar.
 *  1. Girişteki kapıdan geçince gece olur; dikenli sokak çukurunun neon tabelaları yanar, üstlerinden geçilir.
 *  2. Adada bayrak (gece saklanır); adanın kapısı gündüzü getirir. İkinci çukurun ilk yarısı tentelerle geçilir, ortadaki
 *     direğin tepesindeki kapı geceye döndürür, ikinci yarı neonlarla. Kapının üstünden atlayan değiştiremez, neonda düşer.
 *  Nazar boncuğu: ilk çukurun son neon tabelasından göğe çıkan gece merdiveninin tepesinde. Adanın kapısından geçmeden çık:
 *  gündüz olunca merdiven söner (geri dönüp kapıdan yeniden geçen geceyi geri getirir).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kabukichō: kızıl kapıdan geçince gündüzle gece yer değiştirir. Neon tabelalar yalnız gece yanar ve sağlamdır, dükkân tenteleri yalnız gündüz; kapının üstünden atlarsan değişmez. Önündeki taşa bak, sonra kapıdan geç.'],
  hintsEn: ['Kabukichō: walk through a red gate and day and night swap. The neon signs only light up and hold you at night, the shop awnings only by day; jump over a gate and nothing changes. Look at the stones ahead, then walk through the gate.'],
  npcs: [{ name: 'Neon Tamircisi Masaru', look: 'amca', text: 'Kabukichō’de gece olunca binlerce neon tabela yanar; kırk yıldır onları ben onarırım. Gündüz sönük tabelaya basılmaz, tenteye basılır; gece tersi. Gece sokağı geçince son tabeladan yukarı bak: neonlar göğe bir merdiven kurar, en tepede mavi bir parıltı var. Adadaki kapıdan geçersen gündüz olur, merdiven söner.' }],
  npcsEn: [{ name: 'Masaru the Neon Repairman', text: 'When night falls in Kabukichō thousands of neon signs light up; I have repaired them for forty years. By day you can’t step on a dark sign, only on an awning; at night it’s the other way round. Once you have crossed the street at night, look up from the last sign: the neon builds a stair to the sky, and at the very top there is a blue glint. Walk through the gate on the island and it turns to day, and the stair goes dark.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                      !                                 ',
      '                                     ))                                 ',
      '                                                                        ',
      '                                  ))                                    ',
      '                                                                        ',
      '                               ))                  0                    ',
      '                                                   ##                   ',
      '                 ))  ))  ))  ))            ((  ((  ##   ))  ))          ',
      ' ?  n       0                     F   0            ##                   ',
      '###############                ##########          ##            #######',
      '###############^^^^^^^^^^^^^^^^##########^^^^^^^^^^##^^^^^^^^^^^^#######',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
