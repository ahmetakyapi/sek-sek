import type { Prelude } from './types'

/**
 * Artemis Tapınağı'nın Sütunları: tek düğme (plaka), iki takım taş. Mavi taşlar (]) düğme açıkken, turuncu taşlar ([)
 * düğme kapalıyken katıdır; her plaka basışta düğmeyi çevirir. Üç plaka da çukurun ya da sahanlığın tam kıyısında: bas,
 * önündeki yol belirsin (üstünden atlarsan çukura düşersin). Her basışta bir öncekinin yolu kaybolur: sıra önemli.
 *  1. Giriş plakası: mavi köprü çıkar, geç. Bayrağın ardında mavi sütunlar iki basamak yükselir (düğme açıkken katı).
 *  2. Sütunların tepesindeki sahanlıkta plakaya bas: düğme kapanır, mavi sütunlar kaybolur (arkanda kalır), çukurun
 *     üstünde turuncu köprü belirir. Köprünün ardında basamaklarla yere inilir, bayrak.
 *  3. Son çukurun kıyısındaki plaka düğmeyi yeniden açar, mavi köprü çıkar. Bu plakanın ardında, bayraktan sonra, ritim
 *     basamakları ({ }) yükselir: kaybolmadan önce yanıp sönen takımdan öbürüne zıpla; en tepedeki taş sahanlıkta nazar
 *     boncuğu. Düşen yere iner, yeniden dener.
 * Düğme bayrakla saklanır: ölen, bayrağı aldığı düğme durumuyla doğar; her durumdan bir plakaya dönülür (kilitlenme yok).
 */
export const prelude: Prelude = {
  medal: 70,
  hints: [
    'Artemis’in sütunları: plakaya basınca mavi köprü belirir, turuncu taşlar gider. Her basış bir öncekinin yolunu kaldırır.',
    'Mavi sütunların tepesindeki plaka turuncu köprüyü getirir, mavi sütunları götürür. Aşağıdaki ritim basamaklarında yanıp sönen takımdan öbürüne zıpla.',
  ],
  hintsEn: [
    'The columns of Artemis: step on the plate and the blue bridge appears while the orange stones go. Every press removes the way behind you.',
    'The plate on the blue columns brings the orange bridge and takes the blue columns away. On the rhythm steps below, jump from the blinking set to the other.',
  ],
  npcs: [{ name: 'Efe Necati', look: 'eo4tcAm', text: 'Magnesia’da Artemis’in sütunları sıra sıra dururmuş, her biri yerini bilirmiş derler. Bastığın plakayı say; çifte basan yerinde sayar. Bayraktan sonra yükselen ritim taşlarının tepesinde de bir şey parlıyor, ama oraya çıkmak sabır ister.' }],
  npcsEn: [{ name: 'Efe Necati', text: 'They say the columns of Artemis at Magnesia stood row upon row, and every one knew its place. Count the plates you step on: step twice and you stay where you were. Something also glints at the top of the rising rhythm stones after the flag, but getting up there takes patience.' }],
  chunks: [
    [
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                                       ',
      '                                                         !             ',
      '                                                        ##             ',
      '                                                        ##             ',
      '                                                     {{                ',
      '                                                                       ',
      '                                                  }}                   ',
      '                            _                                          ',
      '                      ]] ####[[[[[[[####       {{                      ',
      '                      ]] ####       ####                               ',
      '                   ]] ]] ####       ######  ##                         ',
      ' ? n    _        F ]] ]] ####       ######?F##             _           ',
      '#########]]]]]]]#############       ########################]]]]]]]####',
      '#########       #############       ########################       ####',
      '#########^^^^^^^#############^^^^^^^########################^^^^^^^####',
      '#######################################################################',
    ],
  ],
}
