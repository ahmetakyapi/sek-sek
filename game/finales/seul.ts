import type { Prelude } from './types'

/**
 * Namdaemun Pazarı: Seul'ün en eski pazarı, Sungnyemun kapısının dibinde. Yükleme rıhtımından pazarın çukur sokağına
 * inilir; yüksek tezgâh (4 karo) yürüyüp zıplayarak yalnız sandıkla aşılır (dash ve duvar sekmesi sandıksız da aşar): tezgâhın birkaç adım önündeki sandık dibine dek itilir, üstünden
 * tezgâha çıkılır (kısa itiş: kovalamacada köpek yetişmesin). Kapan yok: ters itilen sandık rıhtımın dibindeki su oluğuna (~)
 * düşer ve yerine döner. Nazar boncuğu sokağın başındaki tentenin (tezgâha oradan atlanamaz) iki karo üstünde: yerden yetişilmez, tenteye çıkan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Namdaemun Pazarı: sandığı yürüyerek yüksek tezgâha dek it, üstüne çıkıp zıpla. Ters ittiysen sola, oluğa düşür: yerine döner.'],
  hintsEn: ['Namdaemun Market: walk into the crate to push it to the high stall, climb on and jump. If you pushed it wrong, shove it left into the gutter: it resets.'],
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
      '                           !                                      ',
      '                                                                  ',
      '                F                       ######                    ',
      '            ########     =====          ######                    ',
      '          ##########                    ######                    ',
      ' ?  n     ##########                p   ######          k         ',
      '####################~#############################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
