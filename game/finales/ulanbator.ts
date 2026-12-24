import type { Prelude } from './types'

/**
 * Terelj, Kaplumbağa Kayası'nın ovoosu: gelenek üç kez, güneş yönünde dönmektir. Dört çan, sıra 4-2-1-3: soldaki bacadan tepeye, basamak
 * basamak sağa, sonra kayanın yarığından (`1`, ışınlanma kapısı) başa. İlk turda 4., ikincide 2., üçüncüde 1. ile 3. çalınır; aradaki çanların üstünden atlanır. İki basamak arası
 * yedi satır ve altı oyuk, iniş de arkadan kapanan çatlak taş olduğundan geri tırmanılmaz. Nazar boncuğu çatlak taşın öbür yanında.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kaplumbağa Kayası: ovoonun çevresinde güneş yönünde dön, kayaya soldan tırman, sağdaki çatlak taştan in, kayanın yarığından ışınlanıp başa gel. Her turda panodaki sıradaki çana dokun, yoldaki yanlış çanın üstünden atla.'],
  hintsEn: ['Turtle Rock: circle the ovoo the way the sun goes: climb the rock on the left, drop through the cracked stone on the right, slip back through the portal in the rock. On each lap touch the next bell on the board and jump over a wrong one in your path.'],
  npcs: [{ name: 'Çadır Sahibi Bolor', look: 'ko3esJ', text: 'Yolcu, yolu açık olsun diye ovoonun çevresinde üç kez döner, bir taş bırakır. Herkes çatlak taşa basınca aşağı düşer; oysa hiç durmadan öbür yanına geçen, duvarın dibinde mavi bir göz görür.' }],
  npcsEn: [{ name: 'Bolor the Camp Host', text: 'A traveller walks around the ovoo three times and leaves a stone, so that the road stays open. Everyone drops the moment they step on the cracked stone; but whoever crosses it without stopping sees a blue eye at the foot of the wall.' }],
  chunks: [
    [
      '           ##                              ##     ',
      '           ##                              ##     ',
      '           ##                              ##     ',
      '           ##                              ##     ',
      '           ##                              ##     ',
      '           ##       ß                      ##     ',
      '           ##   #######                    ##     ',
      '           ##   #######                    ##     ',
      '           ##   ##                         ##     ',
      '           ##   ##                         ##     ',
      '           ##   ##         ß               ##     ',
      '           ##   ##                         ##     ',
      '           ##   ##               ß       ! ##     ',
      '           ##   ##       #############XX#####     ',
      '           ##   ##       #############  #####     ',
      '       ##  ##   ##                         ##     ',
      '  øøø  ##  ##   ##                         ##     ',
      '       ##                                  Š      ',
      '       ##                                ß Š      ',
      '?   n  ##           1              # 1     Š      ',
      '######################             ###############',
      '######################             ###############',
      '######################^^^^^^^^^^^^^###############',
      '##################################################',
    ],
  ],
}
