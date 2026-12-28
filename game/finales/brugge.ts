import type { Prelude } from './types'

/**
 * Brugge meydan yolu: Belfort’un Çan Odası. Dört makara yan yana, üç çan üç ipin üstünde: her çana ancak kendi ipinden zıplanır.
 * Panonun sırası 2-1-3: ip önce ortaya, sonra sola, en son sağa gerilir. Düşen güvenli zemine iner; nazar boncuğu aşağıdaki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Çan Odası: Panodaki sıraya bak. Hangi çan çalacaksa ipi onun altına ger; zıpla, yukarı dash at.'],
  hintsEn: ['The Bell Chamber: Read the order on the board. String the thread under the bell you need, jump, then dash up.'],
  npcs: [{ name: 'Çan Ustası Lieven', look: 'eo2gkO', text: 'Kırk yedi çana bakarım, üçü yanlış sırayla çalınınca küser. İp kayarsa korkma, altı sağlam döşeme. Hatta düşenler şanslıdır: herkes yukarı bakar, ben mavi boncuğumu hep aşağıda saklarım.' }],
  npcsEn: [{ name: 'Lieven the Bell Master', text: 'I look after forty-seven bells, and three of them sulk when they are rung out of order. If the thread slips, do not worry, the floor below is sound. Falling is even lucky: everyone looks up, so I always keep my blue bead down there.' }],
  chunks: [
    [
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #        ß     ß     ß         Š        ',
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #                              Š        ',
      '#       #     ļ     ļ     ļ     ļ      Š        ',
      '#       #   ###                     #######     ',
      '#       #   ###                     #######     ',
      '#       #   ###   #                    ####     ',
      '#       #   ###   #                    ####     ',
      '#  øøø  #   ###   #                    ####     ',
      '#       #   ###   #                    ####     ',
      '#       #   ###   #                    ####     ',
      '            ###                        % ##     ',
      '  ?  n      ###                        %!##     ',
      '################################################',
      '################################################',
      '################################################',
      '################################################',
    ],
  ],
}
