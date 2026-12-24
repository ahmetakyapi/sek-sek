import type { Prelude } from './types'

/**
 * Nijō Kalesi: Ninomaru Sarayı'nın bülbül döşemeleri (uguisubari). Basılınca öten döşeme (_) sürgülü kapıları değiştirir:
 * turuncu [ kapılar ve bambu basamaklar ilk başta kapalı (katı), mavi ] kapılar açık. 1. döşeme ilk kapıyı açar, hendeğin
 * mavi köprüsünü kurar; 2. döşeme ikinci kapıyı açar, bu kez turuncu basamakları ve ikinci hendeğin köprüsünü kurar;
 * 3. döşeme son kapıyı açar. Kapan yok: hendeğe düşen sudan (~) doğuş noktasına döner. Nazar boncuğu ikinci döşemenin
 * solundaki rafta: döşemeye basınca kurulan turuncu basamaklardan geri dönüp tırmanan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Nijō Kalesi: bülbül döşemesine bas, öter ve sürgülü kapılar yer değiştirir; turuncular kapanırsa maviler açılır. Önündeki kapı kapalıysa geri dönüp öbür döşemeye bas.'],
  hintsEn: ['Nijō Castle: step on a nightingale floorboard and it chirps as the sliding doors swap; when the orange ones close, the blue ones open. If the door ahead is shut, go back and step on the other floorboard.'],
  npcs: [{ name: 'Kapı Bekçisi Shozo', look: 'ey3bgGg', text: 'Ninomaru Sarayı’nın döşemeleri bülbül gibi öter; derler ki eskiden gizlice yaklaşan kimse duyulmadan içeri giremezmiş. İkinci döşemeye bastıktan sonra arkana dön ve basamaklara bak: raftan mavi bir parıltı göz kırpıyor.' }],
  npcsEn: [{ name: 'Shozo the Gatekeeper', text: 'The floors of Ninomaru Palace sing like nightingales; they say that in the old days nobody creeping up could get in without being heard. After you step on the second floorboard, turn around and look at the steps: a blue glint is winking from the shelf.' }],
  chunks: [
    [
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #                  #                     #         ',
      '             #            !     #                     #         ',
      '             #            ##    #                     #         ',
      '             #                  #                     #         ',
      '             #               [[ #                     #         ',
      '             [                  ]                     [         ',
      '             [            [[    ]                     [         ',
      '             [                  ]                     [         ',
      ' ?  n    _   [               _  ]              F  _   [         ',
      '##################]]]]]]]#############[[[[[[[###################',
      '##################       #############       ###################',
      '##################~~~~~~~#############~~~~~~~###################',
      '################################################################',
    ],
  ],
}
