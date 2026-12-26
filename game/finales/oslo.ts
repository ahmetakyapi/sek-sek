import type { Prelude } from './types'

/**
 * Holmenkollen: kulenin tepesinden tek pist, iki küçülme kapısı, karşıda yalnız küçük olanı taşıyan, çam dalından ince köprü (`Ó`).
 * Rayı sonuna dek süren iki kapıdan da geçer: küçülür, yeniden büyür, köprüden aşağı düşer. İki çözüm var: iki kapının arasında,
 * küçükken zıpla; ya da ilk kapının üstünden atla, ikincisi seni küçültsün. Köprünün altındaki ışınlanma kapısı kuleye döndürür;
 * nazar boncuğu o kapının üstünden atlayanındır (yanlış inişin ödülü).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Holmenkollen: İlk kapı küçültür, ikincisi büyütür; karşıdaki ince köprü yalnız küçüğü taşır. Nerede zıplayacağına rayın başında karar ver.'],
  hintsEn: ['Holmenkollen: The first gate shrinks you, the second makes you big; the thin bridge ahead only holds the small. Decide where to jump at the top of the rail.'],
  npcs: [{ name: 'Pist Bekçisi Torbjørn', look: 'eo1wrKw', text: 'Burada 1892’den beri kayakla atlanır; hafif olan uzağa gider. Çam dallarından aşağı düşersen kızma, ışınlanma kapısı seni kuleye çıkarır. Ben arada bilerek düşerim: o kapının üstünden atlayınca arkadaki karanlıkta mavi bir şey parlıyor.' }],
  npcsEn: [{ name: 'Torbjørn the Hill Keeper', text: 'People have been ski jumping here since 1892, and the light ones fly far. Don’t be cross if you drop through the pine twigs: the portal takes you back up the tower. Now and then I fall on purpose. Jump over that portal and something blue glints in the dark behind it.' }],
  chunks: [
    [
      '         ##                                          ò          ',
      '         ##    1                                     ò          ',
      '         ##                                          ò          ',
      '         ##                                          ò          ',
      '         ##                                          ò          ',
      '         ##                                          ò          ',
      '         ##   ####žž                                 ò          ',
      '         ##   ####  žò                               ò          ',
      '         ##   ####   ž                               ò          ',
      '         ##   ####    ž                              ò          ',
      '         ##   ####     ž       ò                     ò          ',
      '         ##   ####      žžžžžžžž                     ò          ',
      '         ##   ####                 ÓÓÓÓÓÓÓÓÓÓÓÓÓÓ###############',
      '         ##   ####                                       #######',
      '         ##   ####                                       #######',
      '              ####                                       #######',
      '              ####                                       #######',
      '              ####                                       #######',
      '        ##########                                       #######',
      ' ?  n   ##########                    ##                 %% ####',
      '##################                    ##              1  %%!####',
      '##################                    ##########################',
      '##################~~~~~~~~~~~~~~~~~~~~##########################',
      '##################~~~~~~~~~~~~~~~~~~~~##########################',
    ],
  ],
}
