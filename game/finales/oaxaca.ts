import type { Prelude } from './types'

/**
 * Cerro del Fortín, the hill of the Guelaguetza: the Feather Dance. Flight feathers (`4`) carry you from tier to tier over spiked floors;
 * a feather grows back after 5 s, so a missed flight is retried from the tier you stand on.
 *  1. From the ground a feather lifts you onto the first stone tier.
 *  2. A second feather on that tier crosses six tiles of spikes to the second tier; a third crosses seven to the top tier, where the evil eye bead hangs.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Guelaguetza Tepesi: Tüy Dansı. Tüyü al, zıplamayı basılı tut: havalanırsın. Her basamağın üstünde bir tüy daha var; tüy yeniden büyür, düşersen yeniden dene. En üst basamakta nazar boncuğu asılı.'],
  hintsEn: ['Guelaguetza Hill: the Feather Dance. Grab the feather and hold jump to take off. Every tier has another feather, and feathers grow back, so if you fall try again. The evil eye bead hangs on the top tier.'],
  npcs: [{ name: 'Tüy Ustası Teodora', look: 'ko4usL', text: 'Temmuzda bu tepede Guelaguetza kutlanır, Tüy Dansı’nı da buradan seyrederler. Tüyü al ve havalan: her basamak bir sonraki tüye çıkar. En yukarıda, dansçıların başlıklarının hizasında bir nazar boncuğu asılı kalmış.' }],
  npcsEn: [{ name: 'Teodora the Headdress Maker', text: 'Every July the Guelaguetza is held on this hill and the Feather Dance is watched from here. Grab the feather and take off: each tier leads to the next feather. At the very top, level with the dancers’ headdresses, an evil eye bead has stayed hanging.' }],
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
      '                                                !                 ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                 F 4         #######              ',
      '                       4       #######       #######              ',
      '                  #######      #######       #######              ',
      '                  #######      #######       #######              ',
      '                  #######      #######       #######              ',
      '                  #######      #######       #######              ',
      '                  #######      #######       #######              ',
      '  ? n     F 4     #######      #######       #######              ',
      '#########################      #######       #####################',
      '#########################      #######       #####################',
      '#########################^^^^^^#######^^^^^^^#####################',
      '##################################################################',
    ],
  ],
}
