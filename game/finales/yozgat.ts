import type { Prelude } from './types'

/**
 * Kerkenes'in sur kapıları: kırmızı kapı ([) plaka kapalıyken, lacivert kapı (]) plaka açıkken katıdır; her plakaya basış
 * ikisini birden çevirir. Tavan sur geçidinin örtüsüdür (göğe dek katı). Her bölmede bir plaka var: kilitlenme yok.
 *  1. Kırmızı kapı yolu keser: önündeki plakaya bas, kırmızı iner, lacivert kapı kalkar.
 *  2. İkinci bölmede plaka açıkken lacivert basamaklar yukarı çıkar (nazar en tepede). Bölmenin plakasına basınca lacivert
 *     kapı iner, basamaklar kaybolur; geç, bayrak.
 *  3. Üçüncü bölmenin plakası son kırmızı kapıyı indirir, meydana çık.
 * Nazar boncuğu ikinci bölmenin lacivert basamaklarının tepesinde: plakaya basmadan önce yukarı bak (Bekçi Kurban: "başını kaldır").
 */
export const prelude: Prelude = {
  medal: 40,
  hints: ['Kerkenes’in sur kapıları: plakaya her basış kırmızı kapıyı indirir, laciverti kaldırır, ya da tersini yapar. Kapı yolunu keserse bölmenin plakasına bas.'],
  hintsEn: ['The wall gates of Kerkenes: every step on a plate lowers the red gate and raises the dark blue one, or the other way round. If a gate blocks your way, press the plate in your chamber.'],
  npcs: [{ name: 'Sur Bekçisi Kurban', look: 'eo4ccT', text: 'Bu surları Frigler örmüş evladım, kapıları da sırayla açılırmış. Her plaka bir kapıyı indirir, öbürünü kaldırır. İlk kapıdan geçince plakaya basmadan başını kaldır: lacivert basamaklar seni bir göze götürür, plakaya basınca kaybolurlar.' }],
  npcsEn: [{ name: 'Kurban the Wall Watchman', text: 'The Phrygians built these walls, my child, and their gates opened one after another. Every plate lowers one gate and raises the other. Once you pass the first gate, look up before you press the plate: dark blue steps lead you to an eye, and they vanish once you press it.' }],
  chunks: [
    [
      '          #####################################################         ',
      '          #####################################################         ',
      '          #####################################################         ',
      '          #####################################################         ',
      '          #####################################################         ',
      '          #####################################################         ',
      '          #####################################################         ',
      '                    [[                  ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[          !       ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[         ]]       ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[      ]]          ]]            [[                ',
      '                    [[                  ]]            [[                ',
      '                    [[   ]]             ]]            [[                ',
      ' ?  n          _    [[              _   ]]   F    _   [[                ',
      '########################################################################',
      '########################################################################',
      '########################################################################',
      '########################################################################',
    ],

  ],
}
