import type { Prelude } from './types'

/**
 * Casa Batlló: renkli camlı cephe ve ejder pulu çatı. Plakaya (`_`) her yeni basış iki cam takımını yer değiştirir: turuncu camlar
 * (`[`) düğme kapalıyken, mavi camlar (`]`) açıkken katı. Turuncu vitray duvarı tepeye dayanır: üstünden tırmanılmaz.
 *  1. Giriş: 1. plaka turuncu vitrayı açar ve mavi kemik balkonları kurar; balkonlardan terasa çık. Düşen içerideki yedek plakayla
 *     balkonları yeniden kurar: kimse sıkışmaz.
 *  2. Teras: 2. plaka mavileri söndürür, dikenli avlunun üstünde turuncu pul köprüyü kurar. Köprüden ejderin sırtına, bayrak.
 * Nazar boncuğu "gereksiz" görünen 3. plakanın ardında: basınca ejderin sırtında mavi basamaklar belirir, Aziz Yorgi'nin
 * kulesinin tepesine çıkılır (Camcı Núria: "son camı da yak, kuleye bak"). Yol bundan etkilenmez, sırttan inilip arenaya yürünür.
 */
export const prelude: Prelude = {
  medal: 45,
  hints: [
    'Casa Batlló: plakaya her basışında turuncu ve mavi camlar yer değiştirir. Turuncu vitray kapıyı kapatıyor: bas, mavi balkonlardan terasa çık.',
    'Terastaki plaka mavileri söndürür, turuncu pul köprüyü kurar. Önce terasa çık, sonra bas; balkonda basarsan aşağı düşersin.',
  ],
  hintsEn: [
    'Casa Batlló: every time you step on a plate, the orange and blue glass swap. The orange stained glass bars the door: press it and climb the blue balconies to the terrace.',
    'The plate on the terrace puts out the blue glass and lays the orange scale bridge. Reach the terrace first, then press; press it on a balcony and you will fall.',
  ],
  npcs: [{ name: 'Camcı Núria', look: 'ko3osE', text: 'Bon dia! Camcılığı, Gaudí’nin ustalarının yetiştirdiği bir ustadan öğrendim; turuncular yanınca maviler söner. Ejderin sırtındaki son plakaya herkes boşuna der. Bas da Aziz Yorgi’nin kulesine bak: tepesinde bir göz parlar.' }],
  npcsEn: [{ name: 'Núria the Glazier', text: 'Bon dia! I learned glassmaking from a master trained by Gaudí’s craftsmen; when the oranges light up, the blues go out. Everyone says the last plate on the dragon’s back is pointless. Press it and look at Saint George’s tower: an eye gleams at the top.' }],
  chunks: [
    [
      '             [                                                        ',
      '             [                                                        ',
      '             [                                                        ',
      '             [                                                        ',
      '             [                                                        ',
      '             [                                                        ',
      '             [                                                        ',
      '             [                                                        ',
      '             [                                            !           ',
      '             [                                                        ',
      '             [                                           ]]           ',
      '             [                                           ]]           ',
      '             [                                        ]] ]]           ',
      '             [           ?     _               F   _  ]] ]]           ',
      '             [         ############[[[[[[[[[[################         ',
      '             [         ############          ################         ',
      '             [      ]] ############          ################         ',
      '             [      ]] ############          ################         ',
      '             [   ]] ]] ############          ################         ',
      ' ?  n   _    [ _ ]] ]] ############^^^^^^^^^^################         ',
      '######################################################################',
      '######################################################################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
