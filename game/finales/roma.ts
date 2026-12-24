import type { Prelude } from './types'

/**
 * Kolezyum'un yeraltı (Hypogeum): arenanın kum zemininin altındaki dehliz. Gladyatör kafesleri dikey asansördür (N).
 * İlk kafes güvenli zeminde öğretir (orta kata çıkar). Orta katta gladyatör kapağından ok gelir (<); sandık taşı oku
 * ilk kafesin önünde durdurur. İkinci kafes dibi dikenli kuyudan kum zemindeki kapağa çıkar; üstüne binen okun hattından
 * kalkar. Nazar boncuğu ikinci kafesin kuyusunda, sağ duvardaki karanlık oyukta (%): kafes yükselirken sağa adım at.
 * Kum zeminden sağa inilir, arena önünde düz yol.
 */
export const prelude: Prelude = {
  medal: 60,
  hints: ['Hypogeum: Kolezyum’un yer altı. Gladyatörleri arenaya taşıyan kafesler iner, çıkar: üstüne bin ve bekle. Kapaktan ok gelir; üstünden zıpla ya da kafesle yüksel.'],
  hintsEn: ['The Hypogeum, under the Colosseum. The cages that carried gladiators into the arena go up and down: step on and wait. Arrows fly from the hatch; jump over them or rise with the cage.'],
  npcs: [{ name: 'Arena Kapıcısı Lucia', look: 'ky3bgG', text: 'Babam da dedem de bu kapıların kapıcısıydı. Gladyatör buradan kafesle çıkar, kumun üstünde birden belirirdi. İkinci kafes yükselirken sağdaki duvara iyi bak: karanlık bir oyuk vardır, eskiler uğur diye içine bir şey bırakmış.' }],
  npcsEn: [{ name: 'Lucia the Arena Gatekeeper', text: 'My father and my grandfather kept these gates before me. Gladiators rode the cages up from here and suddenly appeared on the sand. As the second cage rises, look closely at the wall on the right: there is a dark hollow, and the old folk left something inside for luck.' }],
  chunks: [
    [
      '        ##                                                      ',
      '        ##                                                      ',
      '        ##                                                      ',
      '        ##                                                      ',
      '        ##                                                      ',
      '        ##                                                      ',
      '        ##                            :                         ',
      '        ##                                                      ',
      '        ##############################   ##########             ',
      '        ##############################   ##########             ',
      '        ##                               %  #######             ',
      '        ##                               % !#######             ',
      '        ##                               ##########             ',
      '        ##   :    #                      <#########             ',
      '        ##      ######################NNN##########             ',
      '        ##      ######################:  ##########             ',
      '        ##      ######################   ##########             ',
      '        ##      ######################   ##########             ',
      '                ######################   ##########             ',
      ' ?  n     F  NNN######################^^^##########             ',
      '################################################################',
      '################################################################',
      '################################################################',
      '################################################################',
    ],
  ],
}
