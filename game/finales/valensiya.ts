import type { Prelude } from './types'

/**
 * Miguelete (Micalet) kulesi: çanlar zeminden zıplayarak yetişilmeyecek kadar yüksekte, çubuktan yukarı fırlayarak çalınır; sıra panoda.
 * Kapı açılınca sarmal baca: iki kat sırayla açılır ve kapanır, kapanan kat dinlenme yeri olur. Tepeden meydana çubukla atlanır.
 * Nazar boncuğu çan odasının üstündeki tavan arasında: bacanın tepesinde sola bakan karanlık ağzı görür.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Miguelete Kulesi: Çubuktan yukarı fırlayıp çanlara panodaki sırayla dokun. Kapı açılınca tırman: açılan kattan geç, kapanınca üstünde soluklan.'],
  hintsEn: ['The Miguelete Tower: Fling yourself from a bar to touch the bells in the board’s order. Then climb: pass a floor while it is open, rest once it closes.'],
  npcs: [{ name: 'Çancı Empar', look: 'ky2bwG', text: 'Kulemizin sekiz yüzü, iki yüz yedi basamağı var; en büyük çanı da adını verdi. Yanlış çanı çalan utanmasın, baştan çalar. Tırmananlar hep göğe bakar, tepeye varınca sola bakan pek çıkmaz.' }],
  npcsEn: [{ name: 'Empar the Bell-Ringer', text: 'Our tower has eight sides and two hundred and seven steps, and its biggest bell gave it its name. No shame in ringing the wrong one, just start again. Climbers always look to the sky; hardly anyone looks left at the top.' }],
  chunks: [
    [
      '                            Š########                             ',
      '                            Š########                             ',
      '                            Š      ##                             ',
      '                            Š      ##                             ',
      '                            Š      %%              °              ',
      '                            Š !    %%                             ',
      '                            Š########   ######                    ',
      '                            Š########   ######                    ',
      '                            Š      ##   ######                    ',
      '                            Š      ##}}}######                    ',
      '                            Š      ##   ######                    ',
      '           ß     ß     ß    Š      ##   ######                    ',
      '                            Š      ##   ######                    ',
      '                            Š      ##{{{######                    ',
      '                            Š      ##   ######                    ',
      '     øøø      °     °       Š      ##   ######                    ',
      '                            Š      ##   ######                    ',
      '                            Š           ######                    ',
      '                            Š           ######                    ',
      '  ? n                       Š  F        ######                    ',
      '###########      ######   ####################              ######',
      '###########      ######   ####################              ######',
      '###########^^^^^^######^^^####################^^^^^^^^^^^^^^######',
      '##################################################################',
    ],
  ],
}
