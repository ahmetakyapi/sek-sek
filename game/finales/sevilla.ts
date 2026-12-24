import type { Prelude } from './types'

/**
 * Sevilla flamenko tablaosu: vals sahnesi (`ş`) bir ölçüde üç vuruşta sağa, üç vuruşta sola taşır; sahne üç basamak yükselen üç adadır,
 * aralar dikenli, ölçünün üçüncü vuruşunda ok solar: yön değişmeden önce zıpla. İkinci adanın üstündeki ahşap kirişte (`=`) nazar boncuğu
 * (Bailaora Esperanza: "ayaklar sahnede, gözler kirişte").
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Flamenko tablaosu: sahne üç vuruşta bir yön değiştirir. Üçüncü vuruşta ok solar, gelecek yöne zıpla; dikenli aralığa ada ucunda değil, ritimde atla.'],
  hintsEn: ['The flamenco tablao: the stage changes direction every three beats. On the third beat the arrow fades, so jump to the coming direction; leap the spiked gap on the beat, not at the edge of the island.'],
  npcs: [{ name: 'Flamenkocu Esperanza', look: 'ko3usF', text: 'Tablaoda ayaklar sahnede, gözler kirişte. Üç vuruş sağa, üç vuruş sola: ritmi kaçırırsan sahne seni taşır. İkinci adada yukarıya bak, ahşap kirişte bir göz parlar.' }],
  npcsEn: [{ name: 'Esperanza the Flamenco Dancer', text: 'At the tablao the feet are on the stage, the eyes on the beam. Three beats to the right, three to the left: miss the rhythm and the stage carries you. On the second island look up, an eye glows on the wooden beam.' }],
  chunks: [
    [
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                                                    ',
      '                           !                        ',
      '                          ===                       ',
      '                                  şşşşşşşş          ',
      ' ?  n                  şşşşşşşş   ########     ^^   ',
      '##########şşşşşşşşşş   ########^^^########^^^#######',
      '####################^^^#############################',
      '####################################################',
      '####################################################',
    ],
  ],
}
