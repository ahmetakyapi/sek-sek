import type { Prelude } from './types'

/**
 * Dupnisa'nın kuru ve ıslak katları: mağara rehberinin iki lamba anahtarı (plaka `_`) ışıklı yolu yakar ve söndürür.
 * Birinci anahtar ıslak kattaki gölün üstüne ışıklı taşları (`]`) dizer, kuru kata çıkan basamakları kurar ve taş kapıyı (`[`)
 * açar. Kuru katın galerisinin ucunda nazar boncuğu durur. İkinci anahtar (galerinin altında) ışıkları söndürür: basamaklar
 * kaybolur, ikinci kapı (`]`) açılır. Kapan yok: ikinci anahtara bir daha basan basamakları geri kurar; gölde düşen yüzer.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Dupnisa’nın lamba anahtarları: her basış ışıklı taşları yakar ya da söndürür, biri belirirken öbürü kaybolur. Önce bak, sonra bas!'],
  hintsEn: ['The lamp switches of Dupnisa: every press lights or dims the glowing stones, one appears as the other vanishes. Look first, then step!'],
  npcs: [
    {
      name: 'Mağara Rehberi Levent',
      look: 'eo2CcKt',
      text: 'Dupnisa’nın iki katı var: altta göl, üstte kuru galeriler. Lambayı yakınca kuru kata basamak çıkar. İkinci anahtara koşmadan önce yukarı bak; galerinin ucunda bir göz parlıyor.',
    },
  ],
  npcsEn: [
    {
      name: 'Levent the Cave Guide',
      text: 'Dupnisa has two floors: a lake below, dry galleries above. Light the lamps and steps rise to the dry floor. Before you run to the second switch, look up; an eye is glinting at the end of the gallery.',
    },
  ],
  chunks: [
    [
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                       ]       ',
      '                            [                 !     ]       ',
      '                            [           #########   ]       ',
      '                            [                       ]       ',
      '                            [       ]]              ]       ',
      '                            [                       ]       ',
      '                            [    ]]                 ]       ',
      ' ?  n   _                   [    ]]          _      ]       ',
      '############]]]]]]]]]]]]]]##################################',
      '############WWWWWWWWWWWWWW##################################',
      '############WWWWWWWWWWWWWW##################################',
      '############################################################',
    ],
  ],
}
