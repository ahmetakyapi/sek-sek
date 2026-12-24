import type { Prelude } from './types'

/**
 * Boztepe teleferiği: vadiyi gidip gelen kabinlerle geç. İlk kabin fındık bahçesinin üstünde güvenle öğretir;
 * sonra iki kabin vadinin ortasında kavuşur (birinden ötekine atla), en sonda ikincisi bir basamak yukarıdan geçer.
 * Direk adasında dalda saksağan bekler. Nazar boncuğu bahçe çukurunun dibindeki sahte duvarın ardında.
 */
export const prelude: Prelude = {
  medal: 70,
  hints: [
    'Boztepe teleferiği: kabine bin, karşıya varınca yamaca zıpla. Alttaki fındık bahçesi yumuşaktır, düşersen korkma.',
    'Vadinin ortasında kabinler yan yana gelince ötekine atla. Saksağanın tepesinde ünlem belirince hemen altından koşup geç!',
  ],
  hintsEn: [
    'Boztepe cable car: ride the cabin and hop onto the slope on the far side. The hazelnut grove below is soft, so do not fear a fall.',
    'Jump across when the cabins meet in the middle of the valley. When an exclamation mark appears above the magpie, run under it before it dives!',
  ],
  npcs: [{ name: 'Çaycı Nuriye Abla', look: 'ko2euR', text: 'Boztepe’nin çayı demli, manzarası bedava. Kabinler acele etmez, sen de etme; ikisi ortada kavuşunca geç. Bahçenin dibine de bir bak: sincaplar fındığı kovuğa saklar.' }],
  npcsEn: [{ name: 'Nuriye the Tea Seller', text: 'Boztepe’s tea is strong and the view is free. The cabins never hurry, and neither should you; cross when the two meet in the middle. Take a look at the bottom of the grove too: squirrels hide their hazelnuts in a hollow.' }],
  chunks: [
    [
      '                                         j                         ',
      '                                                                   ',
      '                                                                   ',
      '                                                           t       ',
      '      l          ?                   t            |    MMM###      ',
      '                ####MMM    |    MMM########MMM    |       #####    ',
      ' ? n ###        ####               ########               #####  l ',
      '#####%%%MMM     ####               ########               #########',
      '#####! % k      ####               ########               #########',
      '####################~~~~~~~~~~~~~~~########~~~~~~~~~~~~~~~#########',
      '####################~~~~~~~~~~~~~~~########~~~~~~~~~~~~~~~#########',
    ],
  ],
}
