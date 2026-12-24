import type { Prelude } from './types'

/**
 * Piazza dei Miracoli: yankı ile ters yerçekimi birbirine bağlı. Yolcu plakanın üstünden ters geçer ve onu bastıramaz; yankı kapısı ise
 * yalnız tavandan geçilir. Önce tavandaki küçük kapıyla düzel, geri dönüp plakada bekle, sonra yerdeki kapıyla yeniden tavana düş.
 * Ardından katedralin sallanan avizesi (sarkaç halat). Nazar boncuğu plakanın gerisindeki mahzende: plakadan hemen koşan görmez.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Mucizeler Meydanı: Baş aşağı yürüyen yerdeki yankıyı uyandıramaz, yankı kapısı ise yalnız tavandan geçilir. Önce hangi hâlde nerede olman gerektiğini sırala. Sonra katedralin avizesine asıl, öne savrulurken bırak.'],
  hintsEn: ['The Square of Miracles: You cannot press a plate while upside down, yet the echo gate can only be passed on the ceiling. Work out which way up you must be, and where. Then catch the cathedral lamp and let go as it swings forward.'],
  npcs: [{ name: 'Zangoç Settimia', look: 'ky3bgB', text: 'Bu çayıra “Mucizeler Meydanı” denir; katedral, vaftizhane ve kule yan yana durur. Herkes plakaya basıp kapıya koşar. Arkasına, alçak kemerin altına bakan ise mavi bir pırıltı görür.' }],
  npcsEn: [{ name: 'Settimia the Sexton', text: 'They call this lawn the Square of Miracles: cathedral, baptistery and tower, all side by side. Everyone presses the plate and runs for the gate. Those who look behind them, under the low arch, see a blue glimmer.' }],
  chunks: [
    [
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '       #############################   ###################              ',
      '         à      ##          à          Á    à           #               ',
      '         à      ##          à          Á    à           ö               ',
      '         à                             Á    à           ö               ',
      '         à                             Á    à           ö               ',
      '         à           #####             #    à           ö               ',
      '         à           #####             #    à           ö               ',
      '         à           #####             #    à           ö               ',
      '         à           #   %     à       #    à           ö               ',
      ' ?  n    à  ^^^^^^^^^# ! %    áà ^^^^^^#    à  F                   ^^   ',
      '###################################################          ###########',
      '###################################################          ###########',
      '###################################################^^^^^^^^^^###########',
      '########################################################################',
    ],
  ],
}
