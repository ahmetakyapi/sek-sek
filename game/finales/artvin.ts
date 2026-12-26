import type { Prelude } from './types'

/**
 * Teleferik istasyonları: tek bir tel dört istasyonun üstünden geçer; tele asılı iki renkli kapı ve son istasyonun
 * köprüsü plakalarla çevrilir (bir plaka hepsini birden çevirir: turuncu açılırsa mavi kapanır).
 *  1. A istasyonunun plakası turuncu kapıyı açar: tele asıl, geç, B istasyonuna in.
 *  2. Sıradaki kapı mavi: B’nin plakasına bas (turuncu arkanda kapanır, mavi açılır), yeniden asıl, ara direğe in.
 *  3. C’nin köprüsü mavi, ama mavi şimdi kapalı: ara direğin plakası köprüyü kurar. Tele dön, köprüye in.
 * Kilitlenme yok: B, ara direk ve A’da plaka var; vadi aralıkları (10 karo) dash’le aşılmaz.
 * Nazar boncuğu telin üstünde, ara direğin yanındaki dar taşın hizasında sallanır: telden taşa in, telin içinden
 * yukarı zıpla (düşerken tel seni yeniden yakalar).
 */
export const prelude: Prelude = {
  medal: 70,
  hints: [
    'Teleferik istasyonunda plakaya bas: bütün turuncu kapılar açılır, mavi kapılar kapanır. Tele asılıp kapıdan geç.',
    'Buradaki plaka sıradaki mavi kapıyı açar ama arkandaki turuncuyu kapatır. Ara direktekine basmadan önce karşı istasyonun köprüsüne bak.',
  ],
  hintsEn: [
    'At the cable car station, step on a plate: all the orange gates open and the blue ones close. Hang from the wire and pass the gate.',
    'This plate opens the next blue gate but closes the orange one behind you. Before you press the one on the middle pylon, look at the far station’s bridge.',
  ],
  npcs: [{ name: 'İstasyon Şefi Kâmil Dayı', look: 'eo3ccAm', text: 'Köyün sepeti kırk yıldır bu telde gider gelir evlat; kapıyı açan da benim, kapatan da. Ara direğin yanında dar bir taş var; tam onun üstünde, telin de üstünde bir şey sallanıyor. Sepetten bakan görmez, taşa inen görür.' }],
  npcsEn: [{ name: 'Uncle Kâmil the Station Master', text: 'The village basket has run on this wire for forty years, my child; I am the one who opens the gates and closes them too. Beside the middle pylon there is a narrow stone; right above it, above the wire too, something dangles. Nobody sees it from the basket, but whoever steps down on the stone does.' }],
  chunks: [
    [
      '                                            !                         ',
      '                                                                      ',
      '            RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR               ##    ',
      '                    [            ]                              ##    ',
      '                    [            ]          ##              ######    ',
      '              _           ? _           _   ##           F  ######    ',
      '            ####          ####          ### ##]]]]]]]]]]###########   ',
      '            ####          ####          ### ##          ###########   ',
      '          ######          ####          ### ##          ###########   ',
      '  ?  n    ######          ####          ### ##          ###########   ',
      '################          ####          ### ##          ##############',
      '################          ####          ### ##          ##############',
      '################^^^^^^^^^^####^^^^^^^^^^###^##^^^^^^^^^^##############',
      '######################################################################',
    ],
  ],
}
