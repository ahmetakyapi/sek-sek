import type { Prelude } from './types'

/**
 * Yörünge kirişi: aynı mıknatıslı kiriş iki yerçekiminde iki yol olur. Üstte düz yolcu havada yürür, duvar gelince delikte durup kendini bırakır;
 * deliğin altındaki yatay kapı onu tam düşerken çevirir ve bu kez kirişin altına itilir. Alt yolda renk değişir, ikinci delikten yukarı düşüp
 * üstteki kapıda yeniden düzelir. Kapıda oyalanan geri çevrilir: dönünce hemen yana koş. Nazar boncuğu alt yolun gerisinde.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Yörünge Kirişi: Aynı kiriş ayaktayken yukarı, baş aşağıyken aşağı iter. Yol kapanınca deliğin üstünde dur ve bırak kendini; kapı seni çevirince oyalanma, hemen yana koş.'],
  hintsEn: ['The Orbital Girder: The same girder pushes you up when you stand and down when you hang. When the way is blocked, stop above the gap and let yourself fall; once the gate turns you, do not linger, run sideways at once.'],
  npcs: [{ name: 'Uçuş Yöneticisi Wanda', look: 'ko1CaPg', text: 'Yörüngede “aşağı” diye bir yer yoktur, yalnız bir öneridir. Bu kirişte ekipleri çalıştırırım: üstünden giden de, altından giden de haklıdır. Kirişin altına inen hemen ileri koşar; bir an geriye bakana ise mavi bir göz kırpar.' }],
  npcsEn: [{ name: 'Wanda the Flight Director', text: 'There is no “down” in orbit, only a suggestion. I train crews on this girder, and those above it are as right as those below. Everyone who drops beneath it runs straight ahead; the one who looks back for a moment gets a wink from a blue eye.' }],
  chunks: [
    [
      '     ##################################################     ',
      '     #############vvvvvvvvvvvvv##vvvvvvvvvvvvvvvvvvvvv#     ',
      '     ##     í                  ##                           ',
      '     ##     í                  ##                           ',
      '     ##     í                  ##                           ',
      '     ##     í                  ##                           ',
      '     ##     í                  ##         ààà               ',
      '     ##     í                  ##                           ',
      '     ##     í  ^^^^^^^^^^^^   ^##^^^^^^^^^   ^^^^^^^^^      ',
      '     ##   #####ìììììììììììì   ############   ÌÌÌÌÌÌÌÌÌ      ',
      '     ##   #################   ############   #########      ',
      '     ##   #####ìììììììììììì   ìììììÌÌÌÌÌÌÌ   #########      ',
      '     ##   #####vvvvvvvvvvvv   vvvvvvvvvvvv   ##vvvvvvv      ',
      '     ##   #####                    Í         ##             ',
      '     ##   #####            ààà     Í         ##             ',
      '     ##   #####                    Í         ##             ',
      '          #####                    Í         ##             ',
      '          #####        !           Í         ##             ',
      '          #####                    Í         ##             ',
      ' ? n      #####^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##             ',
      '############################################################',
      '############################################################',
      '############################################################',
      '############################################################',
    ],
  ],
}
