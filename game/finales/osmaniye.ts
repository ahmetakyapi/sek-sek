import type { Prelude } from './types'

/**
 * Karatepe'nin kapı kabartmaları: kapı duvarları göğe dek yükselir, odalar arası yol kabartmalı ışınlanma kapılarıdır
 * (aynı renk iki kabartma bir çifttir). Plaka kırmızı taşları (`[`, plaka kapalıyken katı) indirir, lacivert taşları
 * (`]`, plaka açıkken katı) kaldırır; her basış ikisini birden çevirir.
 *  1. Turkuaz kabartma (1) kuzey kapısından avluya geçirir. Avlunun altın kabartması (3) havada asılı aslanlı taşın
 *     üstünde: lacivert basamaklar olmadan çıkılmaz (taş iki duvardan da 12 karo uzak, tırmanılmaz).
 *  2. Mercan kabartma (2) yan odaya götürür: orada plaka var. Kırmızı basamakları aş, plakaya bas: lacivert basamaklar
 *     avluda belirir. Aynı mercan kabartmadan avluya dön, basamaklarla aslanlı taşa çık, altın kabartma güney kapısına.
 * Nazar boncuğu yan odada, kırmızı basamakların tepesinde: plakaya basmadan önce yukarı bak (basınca basamaklar kaybolur;
 * yeniden basan geri getirir, kilitlenme yok).
 */
export const prelude: Prelude = {
  medal: 40,
  hints: ['Karatepe’nin kapı kabartmaları: kabartmaya gir, aynı renk kabartmadan çıkarsın. Plaka kırmızı taşları indirir, lacivertleri kaldırır.'],
  hintsEn: ['The gate reliefs of Karatepe: step into a relief and you come out of the one of the same colour. The plate lowers the red stones and raises the dark blue ones.'],
  npcs: [{ name: 'Kabartma Bekçisi Türkan', look: 'ky3bgB', text: 'Bu taşları Geç Hititler oymuş evladım, her kabartma bir kapıya açılır. Altın kabartma havadaki aslanlı taşta; oraya lacivert basamaklar götürür, onları yan odadaki plaka kaldırır. Plakaya basmadan kırmızı basamakların tepesine bir bak: orada bir göz seni bekler.' }],
  npcsEn: [{ name: 'Türkan the Relief Keeper', text: 'The Late Hittites carved these stones, my child, and every relief opens onto a gate. The golden relief is on the lion stone in mid-air; dark blue steps lead up to it, and the plate in the side room raises them. Before you press the plate, look at the top of the red steps: an eye is waiting for you there.' }],
  chunks: [
    [
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##                           ##              ##             ',
      '          ##             3             ##              ##             ',
      '          ##            ###            ##              ##             ',
      '          ##                           ##         !    ##             ',
      '          ##          ]]               ##        [[[   ##             ',
      '          ##                           ##              ##             ',
      '          ##       ]]                  ##      [[      ##             ',
      '          ##                           ##              ##             ',
      '          ##    ]]                     ##    [[        ##             ',
      ' ?  n   1 ## 1  ]]          F    2     ## 2  [[      _ ##  3          ',
      '######################################################################',
      '######################################################################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
