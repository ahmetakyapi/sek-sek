import type { Prelude } from './types'

/**
 * Miguelete (Micalet) kulesi: çanlar zeminden zıplayarak yetişilmeyecek kadar yüksekte, çubuktan yukarı fırlayarak çalınır; sıra panoda.
 * Kapı açılınca sarmal baca: iki kat sırayla açılır ve kapanır, kapanan kat dinlenme yeri olur. Tepeden meydana çubukla atlanır.
 * Nazar boncuğu çan odasının üstündeki tavan arasında: bacanın tepesinde sola bakan karanlık ağzı görür.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Miguelete Kulesi: Çanlar yüksekte, onlara çubuktan yukarı fırlayarak dokun. Doğru sıra panoda yazar. Kapı açılınca kuleye tırman: açılan kattan geç, altında kapanınca üstünde soluklan.'],
  hintsEn: ['The Miguelete Tower: The bells hang high, so fling yourself up from a bar to touch them. The board shows the right order. Once the gate opens, climb the tower: pass through a floor while it is open and rest on it when it closes beneath you.'],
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
