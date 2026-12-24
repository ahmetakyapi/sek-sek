import type { Prelude } from './types'

/**
 * Tomara Şelalesi (Şiran): kayadan dökülen sular. Önce düz zemine dökülen iki karoluk şelalenin içinden yürünür (zıplama
 * yarıya iner, güvenli), sonra uçuruma dökülen iki karoluk şelale koşarak atlanır, üç karoluk olanı zıpla + yatay dash.
 * En sonda Tomara'nın kendisi: sol kayadan üç karoluk şelalenin üstünden kaya sundurmaya atlanır. Düşen göle iner, kıyıya
 * şelalenin dışından, sundurmanın altındaki mağaradan çıkar. Nazar boncuğu o mağarada, şelalenin ardında: sundurmanın
 * doğu ucundaki karanlık ağızdan geri dönen ya da göle dalan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Tomara Şelalesi: suyun içinde zıplayış yarıya iner. Dar şelalenin üstünden koşarak atla; genişinde zıpla, havada dash at.'],
  hintsEn: ['Tomara Falls: inside the water your jump drops to half. Run and leap over a narrow fall; over a wide one, jump and dash in mid-air.'],
  npcs: [
    {
      name: 'Yadigâr Teyze',
      look: 'ky2ygH',
      text: 'Tomara, Şiran’ın yeşil vadisinde kayadan dökülür; çocukken altında serinlerdik. Büyük şelaleye düşersen korkma, altı göldür. Kaya sundurmanın altında, suyun ardında bir göz parlar: sundurmadan inince dönüp karanlık ağza bak.',
    },
  ],
  npcsEn: [
    {
      name: 'Aunt Yadigâr',
      text: 'Tomara pours off the rock in Şiran’s green valley; as children we cooled off beneath it. If you fall into the big waterfall, don’t fear: there is a pool below. Under the rock ledge, behind the water, an eye glints: once you step down from the ledge, turn back and look into the dark mouth.',
    },
  ],
  chunks: [
    [
      '                                                              ',
      '                                                              ',
      '         ####    ####     #####           #####               ',
      '         ####    ####     #####           #####               ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;             ;;;                ',
      '          ;;      ;;       ;;;      #######;;;###########     ',
      '          ;;      ;;       ;;;      #######;;;###########     ',
      '          ;;      ;;       ;;;   ##########;;;          %     ',
      ' ?  n     ;;      ;;       ;;;   ##########;;;     !    %     ',
      '##################;;#######;;;#############WWWWWW#############',
      '##################;;#######;;;#############WWWWWW#############',
      '##################;;#######;;;#############WWWWWW#############',
      '##################;;#######;;;################################',
    ],
  ],
}
