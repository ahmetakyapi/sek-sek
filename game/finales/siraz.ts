import type { Prelude } from './types'

/**
 * Şiraz meydan yolu: orsi salonu. Üç cam köprüsünün arasında iki sahanlık, her birinde bir plaka: plaka turuncu ve mavi pencereleri birlikte çevirir.
 * Birinci plaka turuncuyu kaldırır (maviler iner), ikincisi geri çevirir; üçüncüsüne basan çıkış penceresini indirir, üstünden atlanır.
 * İki ışık: ilki iki köprüyü birden dolaşır, ikincisi yalnız sonuncuyu. Nazar boncuğu ikinci plakanın üstündeki bacada.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Orsi Salonu: Her plaka turuncu ve mavi pencereleri çevirir. Önündeki pencerenin rengine bak, gerekmeyen plakanın üstünden atla.'],
  hintsEn: ['The Sash Window Hall: Every plate switches the orange and blue windows. Check the colour of the next one, and jump over a plate you do not need.'],
  npcs: [{ name: 'Salon Bekçisi Daryuş', look: 'eo3bsPg', text: 'Bu salonda konuklar otururdu, güneş de halıyı her saat başka renge boyardı. Pencereler ağırdır: biri kalkınca öbürü iner. İkinci plakanın orada başını kaldır; tavandaki boşlukta bir göz, geçenlere bakıyor.' }],
  npcsEn: [{ name: 'Daryush the Hall Keeper', text: 'Guests used to sit in this hall while the sun painted the carpet a new colour every hour. The windows are heavy: when one goes up, another comes down. By the second plate, look up; there is a gap in the ceiling, and an eye in it watches everyone who passes.' }],
  chunks: [
    [
      '############################################################',
      '############################################################',
      '############################################################',
      '############################################################',
      '############################################################',
      '############################################################',
      '#################################      #####################',
      '#################################     !#####################',
      '#################################   ########################',
      '#################################   ########################',
      '#################################   ########################',
      '#################################   ########################',
      '#################################   ########################',
      '#################################   ########################',
      '#################################   ########################',
      '                           [    #   #Ř  ]       Ř ]         ',
      '          Ř                [    Ř   #   ]         ]         ',
      '                           [            ]         ]         ',
      '                           [            ]         ]         ',
      ' ?  n                _     [      _     ]      _  ]         ',
      '##########řřřřřřřřřř###řřřřřřřřřř####řřřřřřřřř##############',
      '##########          ###          ####         ##############',
      '##########^^^^^^^^^^###^^^^^^^^^^####^^^^^^^^^##############',
      '############################################################',
    ],
  ],
}
