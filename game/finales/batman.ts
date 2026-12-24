import type { Prelude } from './types'

/**
 * Hasankeyf mağara kenti: kayaya oyulmuş odalar, birbirine ışık kapılarıyla (1, 2) bağlı. Kayalık göğe dek çıkar: odalardan
 * geçmeden aşılmaz.
 *  1. Alt oda: tavandan sarkan kaya sütunu ile seki arasındaki bacada duvardan duvara sekip sekiye çık; sekideki kapı (1)
 *     kayalığın ortasındaki odaya taşır.
 *  2. Orta oda: sağ uçtaki kapı (2) kayalığın dibindeki çıkış odasına iner. Hiçbir kapı kapan değil: her kapı iki yönlü.
 * Nazar boncuğu orta odanın tavanındaki bacada: bacadan sarkan halata tırmanan, soldaki küçük odada bulur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Hasankeyf’in kaya odaları: ışınlanma kapısına giren eşinden çıkar. Alt odada sütunla seki arasında duvardan duvara sekip sekideki kapıya ulaş.'],
  hintsEn: ['The rock rooms of Hasankeyf: step into a portal and you come out of its twin. In the lower room, wall jump between the pillar and the ledge to reach the portal on the ledge.'],
  npcs: [{ name: 'Mağara Rehberi Gülnaz', look: 'ko3ysR', text: 'Bu kayada binlerce oda var evladım; dedelerimiz yazın serin, kışın ılık diye buralarda yaşadı. Orta odanın tavanında bir baca açılır, içinden bir halat sarkar. Tırmanan soldaki küçük odada bir gözün parladığını görür.' }],
  npcsEn: [{ name: 'Gülnaz the Cave Guide', text: 'There are thousands of rooms in this rock, my child; our grandparents lived here because they were cool in summer and mild in winter. A shaft opens in the ceiling of the middle room and a rope hangs down it. Whoever climbs it sees an eye glinting in the small room on the left.' }],
  chunks: [
    [
      '        ######################################################    ',
      '        ######################################################    ',
      '        ###########################          #################    ',
      '        ########################### !        #################    ',
      '        ###############################      #################    ',
      '        ############################### L ####################    ',
      '        ############################### L ####################    ',
      '        ############################### L ####################    ',
      '        ############################### L ####################    ',
      '        ####################            L      ###############    ',
      '        ####################            L      ###############    ',
      '        #################### 1               2 ###############    ',
      '        ######################################################    ',
      '              ##         #####################################    ',
      '              ##       1 #####################################    ',
      '              ##   ###########################################    ',
      '              ##   #############################                  ',
      '              ##   #############################                  ',
      '                   #############################                  ',
      ' ?  n              #############################  2               ',
      '##################################################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
