import type { Prelude } from './types'

/**
 * Mostar meydan yolu: köprü altındaki dalış platformu, iki dalış. Birincisi yarıda kesilir (taşı kır, sağ duvara tutun, kapıdan gir; dip diken),
 * ikincisi hiç kesilmez (tek düşüşte iki taş, sonra nehir). Nazar boncuğu ikinci kuyuda, iki taşın arasındaki sol oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Dalış Platformu: İlk dalışta taşı kır, hemen sağ duvara tutun ve kapıdan gir. İkinci dalışta hiç fren yapma.'],
  hintsEn: ['The Diving Platform: On the first dive break the stone, then hug the right wall and slip through the door. On the second, never brake.'],
  npcs: [{ name: 'Dalış Hakemi Emira', look: 'ko2CkJ', text: 'Puanı atlayışa değil, inişe veririm. Kimi yarıda durmayı bilir, kimi sonuna dek gitmeyi. İkinci kuyuda acele etmeyen biri iki taşın arasında sola baksın; orada bana hep göz kırpan bir şey var.' }],
  npcsEn: [{ name: 'Emira the Diving Judge', text: 'I score the landing, not the leap. Some know how to stop halfway, some know how to go all the way. In the second well, anyone not in a hurry should look left between the two stones; something in there always winks at me.' }],
  chunks: [
    [
      '#######        ##          #############',
      '#######        ##          #############',
      '#######        ##          #############',
      '#######        ##          #############',
      '#######   ##   ##   ####   #############',
      '#######   ##   ##   ####   #############',
      '#######   ##   ##   ####   #############',
      '#######   ##   ##   ####   #############',
      '#######   ##   ##   ####   #############',
      '#######   ##   ##   ####   #############',
      '#######   ##   ##   ####ťťť#############',
      '#######   ##ťťť##   ####   #############',
      '#######   ##   ##   ##     #############',
      '#######   ##   ##   ##!    #############',
      '#######   ##        ####   #############',
      '          ##        ####ťťť#############',
      '          ##        ##                  ',
      '          ##   #######                  ',
      '          ##   #######                  ',
      ' ?  n     ##^^^#######                  ',
      '######################WWWWWWWWW#########',
      '######################WWWWWWWWW#########',
      '######################WWWWWWWWW#########',
      '########################################',
    ],
  ],
}
