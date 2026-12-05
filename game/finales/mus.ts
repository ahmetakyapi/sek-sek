import type { Prelude } from './types'

/**
 * Murat Nehri'nin donan kıyısı ve Haspet kayası: nehrin kıyı gölleri saatle donar ve çözülür (Z: 2,4 sn buz, 2,4 sn su).
 *  1. Küçük kıyı gölünde kural öğrenilir: buzken yürü, suyken yüz.
 *  2. Haspet'in kayası göğe dek yükselir, ötesine yalnız altından dalarak geçilir: su çözülünce dal.
 *  3. Kayayla yar arasında dar bir baca, tabanı da donan su: buz tutunca tabana bas, duvardan duvara sekerek yarın
 *     tepesine çık (su çözülürse yüzüp duvara sıçra).
 *  4. Yardan inince ikinci kıyı: buzken koş, suyken yüz.
 * Nazar boncuğu bacanın içinde, kayanın yüzündeki küçük bir oyukta: sekerken sola bakan görür, oyuğa girip alır.
 * (Oyuk suya değmez: donma anında suyun içindeki oyuncu çözücüde doğru izlenmiyor.)
 */
export const prelude: Prelude = {
  medal: 65, // ölçüldü: meydan yolu çözücüde 18,8 sn × 1,2 + boss 42 sn
  hints: ['Murat’ın kıyısı saatle donar ve çözülür: buzken üstünden yürü, çözülünce dal. Kayanın ötesine altından yüzerek geçilir; bacada duvardan duvara sek.'],
  hintsEn: ['The banks of the Murat freeze and thaw with the clock: walk across while it is ice, dive once it melts. Swim under the rock, then bounce from wall to wall up the chimney.'],
  npcs: [{ name: 'Sal Ustası Şakir', look: 'amca', text: 'Murat kışın kıyıdan donar, ortası akar; buzun çatırtısını duyunca dur, acele etme. Haspet’in kayasının altından dalınca karşına dar bir baca çıkar. Sekerken kayanın yüzüne bak: küçük bir oyukta bir göz parlar.' }],
  npcsEn: [{ name: 'Şakir the Raft Builder', text: 'In winter the Murat freezes at the banks while the middle keeps flowing; when you hear the ice crack, stop and don’t hurry. Dive under the Haspet rock and a narrow chimney waits for you. As you bounce up, look at the face of the rock: an eye glints in a small hollow.' }],
  chunks: [
    [
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####                                    ',
      '                      ####   ##############                   ',
      '                      ####   ##############                   ',
      '                      ####   ##############                   ',
      '                      ##     ##############                   ',
      '                      ##!    ##############                   ',
      '                      ####   ##############                   ',
      '                      ####   ##############                   ',
      '                      ####   ##############                   ',
      '                      ####   ##############                   ',
      '                      ####   ##############                   ',
      ' ?  n                 ####   ##############                   ',
      '#########ZZZZZZ###ZZZZ####ZZ####################ZZZZZZZ#######',
      '#########WWWWWW###WWWWWWWWWW####################WWWWWWW#######',
      '#########WWWWWW###WWWWWWWWWW####################WWWWWWW#######',
      '##############################################################',
    ],
  ],
}
