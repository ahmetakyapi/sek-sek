import type { Prelude } from './types'

/**
 * Wat Phra Kaew: Zümrüt Buda Tapınağı'nın avlusu. Yerdeki gonglar (_) altın ([) ve kırmızı (]) kapıların yerini
 * değiştirir: çalınca altınlar kaybolur, kırmızılar belirir; bir daha çalınca tersi. İlk gong altın avlu kapısını açar,
 * dikenli hendeğin üstünde kırmızı basamak taşları belirir; bayraktan sonraki ikinci gong altın taşları geri getirip
 * kırmızı kapıyı açar, üçüncüsü son altın kapıyı açıp kırmızı taşlarla son hendeği geçirir. Nazar boncuğu ikinci gongun
 * ardında göğe doğru çıkan kırmızı basamakların tepesinde: gonga basmadan basamaklara atlayan alır, sonra geri dönüp gongu
 * çalar (gong durumu bayrakta saklanır).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Wat Phra Kaew: gongun önünden geçince çalar; altın ve kırmızı taşlar yer değiştirir. Hangi rengin yolu açtığına önce bak.'],
  hintsEn: ['Wat Phra Kaew: walk past a gong and it rings, swapping the gold and red stones. See which colour opens the way first.'],
  npcs: [{ name: 'Saray Muhafızı Chaiwat', look: 'eo4bsT', text: 'Zümrüt Buda’nın avlusunda her gong bir kapıyı açar, bir başkasını kapatır; yakşalar da bu yüzden hep nöbette. Bayraktan sonraki gongu hemen çalma: kırmızı basamaklar göğe çıkar, en tepedekinde mavi bir parıltı var.' }],
  npcsEn: [{ name: 'Chaiwat the Palace Guard', text: 'In the courtyard of the Emerald Buddha every gong opens one gate and shuts another; that’s why the yakshas are always on watch. Don’t sound the gong after the flag straight away: the red steps climb towards the sky, and on the highest one there’s a blue glint.' }],
  chunks: [
    [
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                            ]   [             ',
      '         [                                  !         ]   [             ',
      '         [                                ####        ]   [             ',
      '         [                                            ]   [             ',
      '         [                             ]]             ]   [             ',
      '         [                                            ]   [             ',
      '         [                          ]]                ]   [             ',
      '         [                                            ]   [             ',
      '         [                       ]]                   ]   [             ',
      '         [                                            ]   [             ',
      '         [ ]]  ]]  ]]         ]][[  [[  [[  [[  [[    ]   [ ]]  ]]      ',
      ' ? n   _ [               F  _                         ] _ [             ',
      '##########             ######                       #######         ####',
      '##########^^^^^^^^^^^^^######^^^^^^^^^^^^^^^^^^^^^^^#######^^^^^^^^^####',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
