import type { Prelude } from './types'

/**
 * Makar Sankranti: Ocak'ta Pembe Şehir'in damlarında uçurtma şenliği. Uçurtma ipi (`ü`) rüzgârsız haritada hattın uzun
 * yanına gider; her tutamağın soluna durak (`|`) konur ki uçurtma hep sağa gitsin.
 *  1. Kuru sokağın üstünden ilk uçurtma (öğretir: düşen yürüyüp çıkar).
 *  2. Dikenli avlunun üstünden ikinci uçurtma; sonunda yere bırakır.
 *  3. Damlar: üçüncü uçurtma dikenli avlunun üstünden küçük bir dama, oradan dördüncüsü son dama. Son uçurtmanın ucunda
 *     zıplayan balkonu yakalar: nazar boncuğu orada (damdan 3 karo yüksek; yerden tutturulmaz, uçurtmadan rahat).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Makar Sankranti: uçurtmanın makarasına zıpla, tutun; uçurtma seni ipinin ucuna dek taşır. Varınca zıpla ya da bırak. Dikenli avlunun üstünde erken bırakma.'],
  hintsEn: ['Makar Sankranti: jump up to the kite’s spool and hold on; the kite carries you to the end of its string. When you arrive, jump or let go. Don’t let go early over the thorny courtyards.'],
  npcs: [{ name: 'Uçurtmacı Salim Amca', look: 'ey5tgBw', text: 'Ocakta Makar Sankranti gelir, bütün Jaipur damlara çıkar; gökte yer kalmaz. Uçurtmalarımı ince kâğıttan kendim yaparım. Son uçurtmanın ucunda hemen inme, bir zıpla: balkonda mavi bir şey parlıyor.' }],
  npcsEn: [{ name: 'Salim the Kite Maker', text: 'In January comes Makar Sankranti and all of Jaipur climbs onto the rooftops; there’s no room left in the sky. I make my kites myself from thin paper. At the end of the last kite, don’t get down straight away, jump: something blue glints on the balcony.' }],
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
      '                                                                  !     ',
      '                                                                 ===    ',
      '                                        |ü          |ü          |       ',
      '                                                  F                     ',
      '      |ü         |     |ü            |####        #####       #####     ',
      ' ? n                F                 ####        #####       #####     ',
      '#########      ###########         #######        #####       ##########',
      '##########################^^^^^^^^^#######^^^^^^^^#####^^^^^^^##########',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
