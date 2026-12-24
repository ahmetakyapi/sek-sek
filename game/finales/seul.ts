import type { Prelude } from './types'

/**
 * Namdaemun Pazarı: Seul'ün en eski pazarı, Sungnyemun kapısının dibinde. Yükleme rıhtımından pazarın çukur sokağına
 * inilir; yüksek tezgâh (3 karo) yalnız sandıkla aşılır: tezgâhın birkaç adım önündeki sandık dibine dek itilir, üstünden
 * tezgâha çıkılır (kısa itiş: kovalamacada köpek yetişmesin). Kapan yok: ters itilen sandık rıhtımın dibindeki su oluğuna (~)
 * düşer ve yerine döner. Nazar boncuğu sokağın ortasındaki tentenin iki karo üstünde: yerden yetişilmez, tenteye çıkan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Namdaemun Pazarı: sandığa doğru yürü, itilir. Yüksek tezgâha dek it, üstüne çık, oradan tezgâha zıpla. Ters ittiysen sola, oluğa düşür: sandık yerine döner.'],
  hintsEn: ['Namdaemun Market: walk into the crate to push it. Push it all the way to the high stall, climb on and jump onto the stall. Pushed it the wrong way? Shove it left into the gutter and it goes back to its place.'],
  npcs: [{ name: 'Hamal Manbok', look: 'ey3wgO', text: 'Namdaemun Pazarı 1414’ten beri açık derler; ben otuz yıldır burada yük taşırım. Tentenin üstüne çıkıp başını kaldır: orada mavi bir parıltı var.' }],
  npcsEn: [{ name: 'Manbok the Porter', text: 'They say Namdaemun Market has been open since 1414; I’ve carried loads here for thirty years. Climb onto the awning and look up: there’s a blue glint up there.' }],
  chunks: [
    [
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                               !                                  ',
      '                                                                  ',
      '                F                                                 ',
      '            ########         =====      ######                    ',
      '          ##########                    ######                    ',
      ' ?  n     ##########                p   ######          k         ',
      '####################~#############################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
