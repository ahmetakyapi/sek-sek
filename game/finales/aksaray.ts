import type { Prelude } from './types'

/**
 * Aşıklı Höyük: dünyanın en eski köylerinden; sokak yok, evler sırt sırta, evlere damdan girilir. Damların üstünde göğe
 * uzanan kazı direkleri (##) yolu keser: ileri yalnız evlerin içinden, damdan inip halatla öbür dama çıkarak gidilir.
 *  1. İlk ev (öğretir): çatlak kapağa (X) bas, eve düş; halata zıplayıp tırman, direğin öbür yanındaki dama çık.
 *  2. İkinci ev: halatın ağzını tahta kapak ([) tutar. Plakaya bas: bütün tahta kapaklar açılır, kerpiç bölmeler (]) kalkar.
 *  3. Üçüncü ev: açık kapaktan düşülür; kerpiç bölme yolu keser. Bölmenin önündeki plaka bölmeyi indirir ama kapakları
 *     kapatır; bölmenin ardındaki plaka kapakları yeniden açar. Her plakaya yeniden basılır: hiçbir durum kilitlemez.
 * Nazar boncuğu üçüncü evin duvarındaki oyukta (ocak nişi): kerpiç basamaklar yalnız bölme ayaktayken durur, plakaya basmadan çık.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: [
    'Aşıklı Höyük: burada evlere kapıdan değil, damdan girilir. Çatlak kapağa bas, eve düş; içeride halata zıpla, tırman ve öbür dama çık.',
    'Plakaya her basış bütün tahta kapakları ve kerpiç bölmeleri birden değiştirir. Bölme yolunu keserse bas; kapak kapanırsa ilerideki plakaya bas.',
  ],
  hintsEn: [
    'Aşıklı Höyük: you enter the houses here through the roof, not through a door. Step on the cracked hatch and drop in; inside, jump to the rope, climb it and come out on the next roof.',
    'Every step on a plate swaps all the wooden hatches and mud-brick walls at once. If a wall blocks you, press; if a hatch closes, press the plate further on.',
  ],
  npcs: [{ name: 'Höyük Kazıcısı Feyyaz Hoca', look: 'eo3HcMg', text: 'On bin yıl önce burada komşular damdan dama yürürdü evladım, kapı yerine tavanda delik. Üçüncü evin duvarında eski bir ocak nişi var; basamakları plakaya basınca kayboluyor. Önce yukarı bak, sonra bas.' }],
  npcsEn: [{ name: 'Professor Feyyaz the Mound Excavator', text: 'Ten thousand years ago neighbours walked here from roof to roof, my child, with a hole in the ceiling instead of a door. In the wall of the third house there is an old hearth niche; its steps vanish once you press the plate. Look up first, then press.' }],
  chunks: [
    [
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ##           ##             ##              ',
      '                      ## L         ## ?           ##              ',
      '                ###XXX###L #####XXX####[[#######[[######[[##      ',
      '              #####      L  ###        L  #          ]  L  #      ',
      '              #####      L  ###        L  #!         ]  L  ###    ',
      '            #######      L  ###        L  ###        ]  L  ###    ',
      '            #######      L  ###        L  ###]       ]  L  #####  ',
      '          #########         ###           ###]       ]     #####  ',
      ' ?  n     #########         ###      _    ###]]    _ ] _   #####  ',
      '##################################################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
