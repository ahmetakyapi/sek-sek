import type { Prelude } from './types'

/**
 * Québec Carnival Night: two worlds over a spiked canal (world gate 0; Day = sun stone (, Night = shadow stone )). The road starts in Day.
 *  1. Day stones lead to the first island; its gate turns the world to Night and the day stones melt away.
 *  2. Night stones lead to the second island. Stay in Night to climb the night-stone ladder to the evil eye bead and come back;
 *     then its gate brings Day again and the day stones solidify.
 *  3. Day stones lead to the third island; its gate brings Night, so the tall day-stone pillar before the square gate turns to a ghost.
 *  Flags keep the world they were taken in.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: [
    'Karnaval gecesi: güneş taşı yalnız gündüz, gölge taşı yalnız gece katıdır. Adadaki kapıdan geçince gündüz ile gece yer değiştirir; gece ekran mora çalar. Atlamadan önce önündeki taşa bak.',
    'İkinci ada: gece taşları buradan yukarı merdiven gibi çıkıyor, tepede bir göz parlıyor. Kapıya girmeden çık, dönüp sonra gir.',
    'Önündeki direk güneş taşı: gündüz duvardır, gece içinden geçilir. Son adanın kapısı hangisini getirecek, atlamadan önce düşün.',
  ],
  hintsEn: [
    'Carnival night: sun stones are solid only by day, shadow stones only by night. The gate on the island swaps day and night; at night the screen turns purple. Check the stone ahead before you jump.',
    'The second island: from here the night stones climb like a stair, and an eye glows at the top. Climb before you enter the gate, then come back and go in.',
    'The pillar ahead is sun stone: a wall by day, open at night. Before you jump, work out which one the last island’s gate will bring.',
  ],
  npcs: [{ name: 'Buz Heykeltıraşı Océane', look: 'kg1waK', text: 'Karnaval gecesi kanalın üstüne taş dizerim: bazısı gündüz için, bazısı gece için. Kapıdan geçince dünya döner, taşların yarısı buz gibi çözülür. İlk iki adada gündüzden geceye, geceden gündüze geç; son adada gece olmadan direkten geçemezsin. Nazar boncuğu gece taşlarının merdivenini çıkınca parlar.' }],
  npcsEn: [{ name: 'Ice Sculptor Océane', text: 'On carnival night I lay stones over the canal, some for the day and some for the night. When you pass a gate the world turns and half the stones melt like ice. Go from day to night and night to day on the first two islands; on the last island you cannot pass the pillar until it is night. The evil eye bead glows once you climb the ladder of night stones.' }],
  chunks: [
    [
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                                          (           ',
      '                                              !           (           ',
      '                                             ))           (           ',
      '                                                          (           ',
      '                                          ))              (           ',
      '                                                          (           ',
      '                                       ))                 (           ',
      ' ?  n               F0 ?          F 0           F 0     ? (           ',
      '##########  ((  ((  ####  ))  ))  ####  ((  ((  ####  ################',
      '##########          ####          ####          ####  ################',
      '##########^^^^^^^^^^####^^^^^^^^^^####^^^^^^^^^^####^^################',
      '######################################################################',
    ],
  ],
}
