import type { Prelude } from './types'

/**
 * Chiang Mai meydan yolu: Yi Peng gecesi. Alttaki ateş fenerin, taraçadaki ateş yolcunundur: birinci feneri yak ve BİNMEDEN bırak gitsin,
 * bacadan taraçaya çık, yukarıdaki alevle yükselmiş fenerin üstünden geç ve üçüncü feneri canlı alevle yak.
 * Nazar boncuğu ikinci fenerin üstündeki küçük çatıda; alan bir tur daha atar.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Yi Peng Gecesi: Fener sensiz de yükselir. Aşağıdaki ateş onun, yukarıdaki ateş senin.'],
  hintsEn: ['The Night of Yi Peng: A lantern rises without you too. The fire below is for it, the fire above is for you.'],
  npcs: [{ name: 'Fener Ustası Saengdao', look: 'ky4egHg', text: 'Altmış yıldır fener yaparım, hiçbirinin nereye konduğunu bilmem; güzelliği de orada. Ortadaki fenerde bir an fazla kalan, küçük bir çatı görür. Önce onu al, sonra acele et; ateş yine yanar.' }],
  npcsEn: [{ name: 'Saengdao the Lantern Maker', text: 'I have made lanterns for sixty years and never learned where a single one came down; that is the beauty of it. Whoever stays a moment longer on the middle lantern sees a little roof. Take what is there first and hurry afterwards; the fire will still be burning.' }],
  chunks: [
    [
      '                                                         ',
      '                      !                                  ',
      '                      ##                                 ',
      '                                                         ',
      '                         :                               ',
      '    ##                                                   ',
      '    ##            #####                                  ',
      '    ##    ŋ                                              ',
      '    ##   ##  :           ŊŊŊ                             ',
      '    ##   ##                                              ',
      '    ##   ##                                    ##########',
      '    ##   ##                                :         ####',
      '    ##   ##                                          ####',
      '    ##   ##                                          ####',
      '    ##   ##                                          ####',
      '    ##   ##                                          ####',
      '    ##   ##  ŊŊŊ                                     ####',
      '                                                     ####',
      '                                                     ####',
      '  ? n         ŋ                            ŊŊŊ       ####',
      '###########################WWWWWWWW######################',
      '###########################WWWWWWWW######################',
      '###########################WWWWWWWW######################',
      '#########################################################',
    ],
  ],
}
