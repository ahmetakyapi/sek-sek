import type { Prelude } from './types'

/**
 * Fabrikanın atölyesi: çatı göğe dek katı. Gümüşhane'nin madeninden ve Çankırı'nın tuz galerisinden farkı: preslerin
 * saatine göre yürümek ve kalıp kapısıyla kalıp köprüsünü doğru sırayla çevirmek.
 *  1. Pres hattı: iki tokmak (Y) sırayla iner; titreyince dur, inip kalkınca altından geç.
 *  2. Döküm bandı: sağa akan bant dikenli çukura taşır, banttan atla. Bayrak.
 *  3. Kalıp kapısı ve kalıp köprüsü aynı renktedir ([): düğmeye her basış ikisini birden çevirir. Kapı yolu keser: ilk düğme
 *     kapıyı açar ama köprüyü de götürür. Kapıdan geçince ikinci düğme köprüyü geri getirir (kapı da kapanır, arkada kalır).
 * Nazar boncuğu son presin dibindeki sığ kalıp çukurunda (çukurun yarısına tokmak iner): tokmak kalkınca in, alıp hemen çık
 * (Ustabaşı Necip: "son presin dibine bak, tokmak kalkınca in, oyalanma").
 */
export const prelude: Prelude = {
  medal: 45,
  hints: ['Fabrika atölyesi: pres titreyince dur, inip kalkınca altından geç. Düğmeye her basış kalıp kapısını ve kalıp köprüsünü birlikte çevirir: önce kapıyı aç, sonra köprüyü getir.'],
  hintsEn: ['The factory workshop: when a press shakes, stop; once it has come down and risen, pass underneath. Every press of a button swaps the mould gate and the mould bridge together: open the gate first, then bring back the bridge.'],
  npcs: [{ name: 'Ustabaşı Necip', look: 'ey3fgEm', text: 'Kırk yıl bu atölyede pres başında durdum evladım. Presin de bir saati vardır: titrer, iner, kalkar. Son presin dibinde sığ bir kalıp çukuru var, içinde bir göz parlar; tokmak kalkınca in, alıp hemen çık, oyalanma.' }],
  npcsEn: [{ name: 'Necip the Foreman', text: 'I stood at the presses in this workshop for forty years, my child. A press keeps its own time too: it shakes, comes down, rises. At the foot of the last press there is a shallow mould pit, and an eye glints inside; step down once the hammer rises, grab it and get out at once, don’t linger.' }],
  chunks: [
    [
      '        ############################################################    ',
      '        ############################################################    ',
      '        ############################################################    ',
      '        ############################################################    ',
      '        ############################################################    ',
      '        ############################################################    ',
      '        ############################################################    ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '               Y     Y                         [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      '                                               [[                       ',
      ' ?  n                                    F  _  [[  _                    ',
      '##################### !####777777777   ###############[[[[##############',
      '####################################^^^###############^^^^##############',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
