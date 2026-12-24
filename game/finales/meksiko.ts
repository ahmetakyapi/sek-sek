import type { Prelude } from './types'

/**
 * Ölüler Günü gecesi, Panteón: iki evren (Gün ve Gölge; `0` kapı, `(` güneş taşı, `)` gölge taşı). Yol üç dikenli çukurdan
 * geçer; çukurların basamak taşları bir evrende sağlamdır, öbüründe hayalet. İlk çukur güneş taşlarıyla Gün'de geçilir;
 * kapıdan geçince Gölge'ye dönülür, ikinci çukurun gölge taşları belirir. Adacıktaki ikinci kapı yeniden Gün'e döndürür,
 * son çukurun güneş taşları belirir. Bayraklar kapıların hemen ardında: düşen o evrende doğar. Nazar boncuğu ilk kapının
 * tepesindeki güneş basamaklarında: kapıdan geçmeden, Gün'deyken çıkan alır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Ölüler Günü: kapıdan geçince evren değişir. Güneş taşları yalnız Gün’de, gölge taşları yalnız Gölge’de sağlamdır: önündeki taşlar hangi evrenin, ona bak.'],
  hintsEn: ['Day of the Dead: passing through a gate changes the realm. Sun stones are solid only in the Day realm, shade stones only in the Shadow realm: look at which realm the stones ahead belong to.'],
  npcs: [{ name: 'Mezarlık Bekçisi Ramiro', look: 'ey4bgDm', text: 'Ölüler Günü gecesi bu kapılar aralanır, gidenler bir geceliğine eve döner. Kapıdan geç, öbür evrenin taşları belirir. İlk kapının üstündeki güneş basamaklarını kapıdan geçmeden çık: mavi parıltı tepededir.' }],
  npcsEn: [{ name: 'Ramiro the Graveyard Keeper', text: 'On the night of the Day of the Dead these gates open a crack, and those who are gone come home for one night. Pass through a gate and the stones of the other realm appear. Climb the sun steps above the first gate before you pass through it: the blue glint is at the top.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                   !                                    ',
      '                                  ((                                    ',
      '                                                                        ',
      '                               ((                                       ',
      '                                                                        ',
      '   ?   n                          0  F            0 F                   ',
      '###############  ((   ((   (( #########  ))  )) #####  ((  ((  ((#######',
      '###############               #########         #####            #######',
      '###############^^^^^^^^^^^^^^^#########^^^^^^^^^#####^^^^^^^^^^^^#######',
      '########################################################################',
    ],
  ],
}
