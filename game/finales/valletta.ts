import type { Prelude } from './types'

/**
 * Selam Bataryası: dört topluk tek bulmaca, sondan başa sayılır. Her uçuş bir vuruş (0,5 sn) sürer, bütün namlular aynı saatle döner:
 * varılan top hep 45° ileridedir. Son atış sağa olacaksa ilki çıkışın ters yanına (sol üste) olmalı; doğru başlayan ↖ ↑ ↗ → diye durmadan
 * akar. Sağdaki top yanıltır (kapalı avluya düşürür). Nazar boncuğu üçüncü toptan sola uçanındır. Her yanlış atış güvenli zemine düşer.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Selam Bataryası: Bütün namlular birlikte döner ve her atış seni tam bir vuruş taşır. Son topun sağa bakması gerek; geriye doğru say, ilk atışın yönünü bul.'],
  hintsEn: ['The Saluting Battery: All the barrels turn together and every flight lasts exactly one beat. The last cannon must point right; count backwards to find where the first shot goes.'],
  npcs: [{ name: 'Topçu Ċensu', look: 'ey3sgA', text: 'Her gün öğlen buradan top atarım; şehir ona bakıp çorbayı ocaktan alır. Bu dizide herkes ilk atışta çıkışa bakar, sonra avluda bulur kendini. Bir de üçüncü topta acele etme: ben orada sola bakarım, yüksekte mavi bir şey göz kırpar.' }],
  npcsEn: [{ name: 'Ċensu the Gunner', text: 'I fire the gun here every day at noon, and the whole city takes its soup off the stove. On this row everyone aims the first shot at the way out and ends up in the yard. And don’t hurry in the third cannon. I look left from there, where something blue winks from up high.' }],
  chunks: [
    [
      '                                                              ',
      '                                                              ',
      '                                                              ',
      '                     Č                                        ',
      '                                                              ',
      '                                  #############               ',
      '                     ##########################               ',
      '   !             Č  ###########################               ',
      '  #####             ##############################            ',
      '                                  ################            ',
      '                                  ################            ',
      '                                  ###################         ',
      '                 Č         Č      ###################         ',
      '                                  ###################         ',
      '                                  ######################      ',
      '                                  ######################      ',
      '                                  ######################      ',
      '                      Č           #########################   ',
      '                                  #########################   ',
      ' ?  n                             #########################   ',
      '##############################################################',
      '##############################################################',
      '##############################################################',
      '##############################################################',
    ],
  ],
}
