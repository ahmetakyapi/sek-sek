import type { Prelude } from './types'

/**
 * Sumiyoshi'nin Davul Köprüsü (Sorihashi, "taiko-bashi"): neon yok, fener taşları var (nöbet taşı `é` `É`) ve iki davul (yay `S`). Davulun
 * fırlatışı zıplayış sayılmaz: davula hangi takım katıyken inersen o takım katı kalır.
 *  1. É é, davul, É é: davuldan önceki son taş é ise ardından gelen É'dir (davul saymaz ama davula zıplamak sayar).
 *  2. Köprünün tepesindeki tahta: ikinci davulun ardında yine É var, tahtada bir zıplayış harcamadan davula inen é'yi katı bulur.
 *  Nazar boncuğu ilk davulun üstündeki tahtada: davulun en tepesinde yana çekilen konar; oradan zıplamadan yürüyüp düşen aşağıdaki É'yi katı bulur.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Sumiyoshi’nin Davul Köprüsü: taşlar her zıplayışında değişir, davulun seni fırlatması ise sayılmaz. Davula inmeden önce ardındaki taşın işaretine bak; sayı tutmuyorsa tahtada düzelt.'],
  hintsEn: ['Sumiyoshi’s Drum Bridge: the stones swap on every jump, but being thrown by a drum does not count. Before you drop onto a drum, look at the mark on the stone behind it; if your count is off, fix it on the plank.'],
  npcs: [{ name: 'Davulcu Kazuko', look: 'ky2bwI', text: 'Bu kemerli köprüden geçen, tapınağa arınmış varırmış. Benim davullarım sayıyı bozmaz, yalnız yükseltir. İlk davulun üstündeki tahtada bir göz parlıyor: oradan inerken zıplama, yalnız yürü.' }],
  npcsEn: [{ name: 'Kazuko the Drummer', text: 'They say whoever crosses this arched bridge reaches the shrine cleansed. My drums never spoil your count, they only lift you. An eye glints on the plank above the first drum: when you leave it, do not jump, just walk off.' }],
  chunks: [
    [
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                      !                                           ',
      '                     ==                                           ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                                                  ',
      '                                 ==                               ',
      ' ?  n          éé   S        éé       S                           ',
      '#########  ÉÉ      ##    ÉÉ          ##     ÉÉ  éé  ##############',
      '#########                                           ##############',
      '#########~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##############',
      '#########~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##############',
    ],
  ],
}
