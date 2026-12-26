import type { Prelude } from './types'

/**
 * Niagara, Horseshoe Şelalesi: sis (`V`) kaldırır, şelale (`;`) iter, dash suyu düz geçer. Kapı (`[`) aşağıda ve kapalı görünür; plakası yukarıda, ikinci
 * şelalenin ardındaki kayada. İlk şelalede kendini bırakan arkadaki tünele iner: nazar boncuğu orada, çıkışı yine ilk sis. Kontrol barajının nefes alan
 * kapağı (`ûÛ`) ikinci sisin ortasındadır: kapalıyken üstünde durulur. Plakaya basmadan düşen, aynı sisle geri çıkar; kimse sıkışmaz.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Niagara: Sis seni kaldırır, şelale aşağı iter: tepeye çıkınca suyun içinden dash’le geç. Kapının plakası ikinci şelalenin ardında.'],
  hintsEn: ['Niagara: The mist lifts you, the falls push you down: from the top, dash through the water. The plate for the gate is behind the second fall.'],
  npcs: [{ name: 'Sis Kaptanı Lorna', look: 'ko2cbB', text: 'Kırk yıldır ziyaretçilere yağmurluk dağıtırım; eskiden maviydi, şimdi kırmızı. Bir teki bile kuru dönmedi. Eskiler ilk şelalenin arkasına bir tünel kazdı. Herkes suyu hızla geçmek ister, mavi göze ise kendini suya bırakan rastlar.' }],
  npcsEn: [{ name: 'Captain Lorna of the Mist', text: 'I have handed out raincoats for forty years, once blue and now red, and not one came back dry. Long ago they dug a tunnel behind the first fall. Everyone tries to rush through the water, but only those who let it take them ever meet the blue eye.' }],
  chunks: [
    [
      '                 ;;;             ;;;     [[         ',
      '                 ;;;             ;;;     [[         ',
      '                 ;;;             ;;;     [[         ',
      '                 ;;;  VVV VV     ;;;     [[         ',
      '                 ;;;  VVV VV  F  ;;;   _ [[         ',
      '                 ;;;  VVV VV ### ;;; ####[[         ',
      '                 ;;;  VVV VV ### ;;; ####[[         ',
      '                 ;;;  VVV VV     ;;;     [[         ',
      '           VVV   ;;;  VVV VV     ;;;     [[         ',
      '           VVV   ;;;  VVV ûÛ     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '           VVV   ;;;    !#VV     ;;;     [[         ',
      '           VVV   #########VV     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '           VVV   ;;;     #VV     ;;;     [[         ',
      '   ?  n    VVV   ;;;     #VV     ;;;     [[    ^^   ',
      '#########  VVV   ;;;     ###########################',
      '#########  VVV   ;;;     ###########################',
      '#########^^^^^^^^^^^^^^^^###########################',
      '####################################################',
    ],
  ],
}
