import type { Prelude } from './types'

/**
 * Tang Bahçesi: yol en başta ikiye ayrılır ve rengi yolun kendisi verir (üstte baca ve kırmızı kapı, altta tünel ve mavi kapı). İki ipucu da
 * ileridedir: alçak kirişin önündeki kırmızı taş kırmızıyı havada tutar (altından yalnız çekilen, yani mavi geçer), çukurun örtülü mavi taşı
 * maviyi kaldırır. Örtüyü çukurun kıyısındaki plakanın yankısı açar. Nazar boncuğu kirişin önündeki cepte: yalnız kırmızı yolcu oraya yükselir.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Tang Bahçesi: Üst yol kırmızı, alt yol mavi verir. Kırmızı taş kırmızıyı havada tutar; alçak kirişin altından ancak yere basan geçer. Plakanın yankısı çukurdaki mavi taşların örtüsünü açar. Rengini baştan seç, sesini uzun bırak.'],
  hintsEn: ['The Tang Garden: The upper way gives red, the lower way blue. Red stone holds red in the air, and only feet on the ground pass beneath the low beam. The echo of the plate opens the cover over the blue stones in the pit. Choose your colour at the start and leave a long echo.'],
  npcs: [{ name: 'Bahçe Bekçisi Suyin', look: 'ko3vsC', text: 'Bu bahçe Tang günlerini anmak için kuruldu; akşamları göle fenerler yansır. İki yolu da yürü derim: biri seni karşıya geçirir, öbürü kirişin önünde havaya kaldırır. Yanlış yol dediğin, bazen mavi bir gözle bakışmaktır.' }],
  npcsEn: [{ name: 'Suyin the Garden Keeper', text: 'This garden was made to remember the days of the Tang; in the evening the lanterns shine in the lake. Walk both ways, I say: one takes you across, the other lifts you into the air before the beam. What you call the wrong way is sometimes where a blue eye looks back at you.' }],
  chunks: [
    [
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##         í      #######         ##                          ',
      '       ##   ##########   #######         ##                          ',
      '       ##   ##########   #######         ##                          ',
      '       ##   ##########      !###                                     ',
      '       ##   ##########       ###                                     ',
      '            ##########       ###                                     ',
      '            ##########       ###                                     ',
      '            %     Í                                                  ',
      ' ?  n       %     Í            á             F    ı                  ',
      '#########################ììììììì         ###########         ########',
      '################################^^^^^^^^^###########         ########',
      '################################ÁÁÁÁÁÁÁÁÁ###########^^^^^^^^^########',
      '################################ÌÌÌÌÌÌÌÌÌ############################',
    ],
  ],
}
