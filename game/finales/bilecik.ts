import type { Prelude } from './types'

/**
 * Eski demiryolu tüneli: üç makas kolu (plaka `_`) iki ray takımını yer değiştirir (`[` baştan katı, `]` baştan boş).
 * Birinci makas tünel kapısını (`[`) açar, dikenli yarığın üstüne rayları (`]`) döşer ve yarığın ardında iki basamak kurar.
 * İkinci makas o rayları söker, ikinci kapıyı (`]`) açar, ikinci yarığın raylarını (`[`) döşer. Üçüncü makas son kapıyı
 * açar. Kapan yok: her makasa iki yandan da basılır, geri basan eski hâli kurar.
 * Nazar boncuğu birinci yarığın ardında, tünel tavanının altında: ikinci makasa basmadan beliren basamaklara çıkan alır.
 */
export const prelude: Prelude = {
  medal: 35, // ölçüldü: meydan yolu çözücüde 11,8 sn × 1,2 + boss 16 sn
  hints: ['Eski tünelin makasları: her makas kolu iki ray takımını yer değiştirir, biri döşenirken öbürü sökülür. Önce bak, sonra bas!'],
  hintsEn: ['The switches of the old tunnel: every switch lever swaps the two sets of rails, one is laid as the other is lifted. Look first, then step!'],
  npcs: [
    {
      name: 'Makasçı Naci',
      look: 'eo3kcO',
      text: 'Kırk yıl bu hatta makas çevirdim. Kola bastın mı bir ray döşenir, öbürü kalkar; tünelin kapıları da onlarla açılır. İkinci kola koşmadan önce yarığın ardında tavana doğru bir bak: karanlıkta bir göz parlıyor.',
    },
  ],
  npcsEn: [
    {
      name: 'Naci the Switchman',
      text: 'I threw switches on this line for forty years. Step on a lever and one rail is laid while the other is lifted; the tunnel doors open with them too. Before you run to the second lever, look up towards the ceiling beyond the gap: an eye is shining in the dark.',
    },
  ],
  chunks: [
    [
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '           ########################################             ',
      '             [                  ]            [                  ',
      '             [                  ]            [                  ',
      '             [            !     ]            [                  ',
      '             [                  ]            [                  ',
      '             [           ]]     ]            [                  ',
      '             [                  ]            [                  ',
      '             [        ]]        ]            [                  ',
      ' ?  n   _    [               _  ]         _  [                  ',
      '################]]]]]##############[[[[[########################',
      '################^^^^^##############^^^^^########################',
      '################################################################',
      '################################################################',
    ],
  ],
}
