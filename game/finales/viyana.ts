import type { Prelude } from './types'

/**
 * Viyana Devlet Operası: kulisten sahneye. Tek bulmaca iki perde: düğmeler (`_`) iki dekor takımını değiştirir
 * (`[` düğme kapalıyken, `]` açıkken katı). Bütün perdeler tepeye dayanır: üstünden tırmanılmaz.
 *  1. Kulis: 1. düğme sol perdeyi kaldırır ama sağ perdeyi indirir ve kulis merdivenini (`]`) kurar. Merdivenden
 *     kulis köprüsüne çık, 2. düğme sağ perdeyi kaldırır (merdiven ve sol perde geri gider). Düşen köprüden ya da
 *     yerdeki düğmeden durumu yeniden kurar: kimse sıkışmaz.
 *  2. Sahne: orkestra çukurunun (diken) üstünde vals taşları (`{` `}` ritim taşı, 1,6 sn'de yer değiştirir, kaybolmadan
 *     yanıp söner): yanıp sönerken öbür takıma atla. Bayrak sahne basamaklarının önünde.
 * Nazar boncuğu suflör kulübesinde: sahnenin sağ kanadından inince arkadaki karanlık ağızda (%)
 * (Suflör Liesl: "sahne yukarıda dans eder, ben aşağıda fısıldarım; inince arkana bak").
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Opera’nın kulisi: düğmeye basınca bir perde kalkar, öbürü iner. Merdiven çıkınca köprüdeki düğmeye bas. Sahnede vals taşları yanıp sönerken öbürüne atla: bir, iki, üç!'],
  hintsEn: ['Backstage at the Opera: step on a switch and one curtain rises while the other falls. When the stairs appear, climb to the switch on the bridge. On stage, jump to the next waltz stone while yours flashes: one, two, three!'],
  npcs: [{ name: 'Suflör Liesl', look: 'ko1brIg', text: 'Otuz yıldır sahnenin ağzındaki kulübede oturup unutulan sözü fısıldarım. Sahne yukarıda dans eder, ben aşağıda fısıldarım. Sağ kanattan inince arkana bak; kulübemin karanlık ağzında biri uğur diye bir göz bırakmış.' }],
  npcsEn: [{ name: 'Liesl the Prompter', text: 'For thirty years I have sat in the little box at the edge of the stage, whispering forgotten lines. The stage dances up above, I whisper down below. When you come down from the right wing, look behind you; someone left an eye for luck in the dark mouth of my box.' }],
  chunks: [
    [
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [              ]                                        ',
      '              [         _    ]                                        ',
      '              [        ###   ]                                        ',
      '              [              ]          ##{{{ }}} {{{ }}}#########    ',
      '              [     ]]       ]        ####               #########    ',
      '              [              ]        ####               #########    ',
      '              [  ]]          ]      ######               #####  %     ',
      ' ?  n      _  [              ]   F  ######^^^^^^^^^^^^^^^#####! %     ',
      '######################################################################',
      '######################################################################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
