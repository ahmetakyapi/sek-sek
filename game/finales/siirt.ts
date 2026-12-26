import type { Prelude } from './types'

/**
 * Tillo Işık Kubbesi: İbrahim Hakkı'nın ışık düzeneği gibi, kubbede ışık ve gölge yer değiştirir (evren kapısı 0, güneş taşı (,
 * gölge taşı )). Gün'de başlanır: güneş taşı köprüsünden geçilir (öğretir), kapıdan Gölge'ye geçilir, gölge köprüsü ve göğe dek
 * güneş duvarı (Gölge'de hayalet) aşılır. Bayrak Gölge'de alınır. Sonraki kapının üstünden atlayan (ya da içine girip dönen) Gölge'de
 * kalır ve dokuz karoluk gölge köprüsünden geçer; son kapı Gün'e döndürür, güneş köprüsü arenaya varır (arenaya hep Gün'de girilir).
 * Nazar boncuğu güneş duvarının önündeki gölge taşı merdiveninin tepesinde: yalnız Gölge'de basılır, Gün'de soluk hayalet görünür.
 * Köprüler dokuz karo (dash'li zıplayış sekiz aşar): yanlış evrende atlanmaz; düşen bayrağa döner, kimse sıkışmaz.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Işık Kubbesi: evren kapısı Gün ile Gölge’yi değiştirir, her taş yalnız kendi evreninde katıdır. Kapının üstünden atlarsan evren dönmez.'],
  hintsEn: ['The Dome of Light: the realm gate swaps Sun and Shadow, and each stone is solid only in its own realm. Jump over the gate and nothing changes.'],
  npcs: [
    {
      name: 'Kandilci Ziynet Nine',
      look: 'ky4ywP',
      text: 'Bu kubbede ışık da gölge de yol olur, yeter ki hangisinde yürüdüğünü bil. Gölgeye geçince güneş duvarının önünde bir merdiven belirir; tepesinde bir göz parlar. Duvarı geçince önüne çıkan kapıyı atla ki gölgede kalasın.',
    },
  ],
  npcsEn: [
    {
      name: 'Granny Ziynet the Lamp Keeper',
      text: 'In this dome both light and shadow are a road, as long as you know which one you are walking in. Once you cross into the shadow, a stair appears in front of the sun wall; an eye glints at its top. Past the wall, jump over the gate ahead of you so that you stay in the shadow.',
    },
  ],
  chunks: [
    [
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                    ((                                  ',
      '                                 !  ((                                  ',
      '                                ))  ((                                  ',
      '                                    ((                                  ',
      '                             ))     ((                                  ',
      '                                    ((                                  ',
      '                          ))        ((                                  ',
      ' ?  n           0                   ((  F   0             0             ',
      '########((((((#####))))))######################)))))))))#####(((((((((##',
      '########^^^^^^#####^^^^^^######################^^^^^^^^^#####^^^^^^^^^##',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
