import type { Prelude } from './types'

/**
 * Hősök tere ve Városliget: kanat halkası (9) içinden geçene bir kez havada zıplama hakkı verir; yere, suya değince söner.
 * Millennium sütununun tepesindeki Cebrail'in kanatları gibi. Ana yolda hiç kullanılmayan mekanik: yalnız zıplayıp kanatla uçulur.
 *  1. Sol sütunlu galeri dört karo yüksek: önündeki halkadan geç, havada bir daha zıpla, damına çık (öğretir; düşen yeniden dener).
 *  2. Millennium sütunu galeriden de dört karo yüksek: galerinin ucundaki halkadan geç, havada zıplayıp sütunun tepesine çık,
 *     sağ galeriye in. Sütunla galeri arasına düşen iki duvar arasında sekerek galeriye döner.
 *  3. Bayrak, Városliget'in buz pisti, sonra buzun kırıldığı on karoluk delik (~): halkadan halkaya uçarak karşıya.
 *  4. Nazar boncuğu Vajdahunyad Kalesi'nin kapı kulesinin tepesinde (beş karo): önündeki halkadan geçip havada zıplayan alır.
 *     Yol kulenin kemerinin altından geçer; nazara uğramayan da arenaya varır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kahramanlar Meydanı: kanat halkasından geçince havada bir kez daha zıplarsın; yere ya da suya değince söner. Tepede zıpla, halkadan halkaya geç.'],
  hintsEn: ['Heroes’ Square: a wing ring gives you one more jump in mid-air; it fades when you touch ground or water. Jump at the top and go from ring to ring.'],
  npcs: [{ name: 'Patenci Kinga', look: 'kg1wuK', text: 'Kışın Kent Parkı’nın gölü buz pistine döner, ben de çocuklara paten öğretirim. Sütunun tepesindeki Cebrail kanat açmış; bu halkalar da kanat verir. Gölün ötesinde Vajdahunyad Kalesi’nin kapı kulesine bak: önündeki halkadan geçip havada zıplayan, tepedeki mavi parıltıyı alır.' }],
  npcsEn: [{ name: 'Kinga the Skater', text: 'In winter the City Park lake turns into an ice rink, and I teach children to skate. Gabriel spreads his wings on top of the column, and these rings give you wings too. Beyond the lake, look at the gate tower of Vajdahunyad Castle: whoever flies through the ring in front of it and jumps in mid-air takes the blue gleam on top.' }],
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
      '                           ###                                          ',
      '                          9###                                          ',
      '                           ###                                    !     ',
      '                           ###                                  ####    ',
      '              ###########  ###########                          ####    ',
      '           9  ###########  ###########              9   9     9 ####    ',
      '              ###########  ###########                                  ',
      ' ?  n         ###########  ###########   F                              ',
      '###########################################IIIII##~~~~~~~~~~############',
      '##################################################~~~~~~~~~~############',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
