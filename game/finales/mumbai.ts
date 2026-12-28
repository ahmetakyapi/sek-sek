import type { Prelude } from './types'

/**
 * Mumbai meydan yolu: Son Çekim, iki dublör. Birincisi giriş kapısını tutar. İkincisi önce yolcunun konamadığı iskeleye (`=`, üstü bütün yıldız) bırakılır,
 * sonra çukurun dibindeki işarette onunla yer değiştirilir: yolcu iskelede, dublör işarette, son kapı açık. Nazar boncuğu giriş duvarının tepesindeki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Son Çekim: İskeleye sen konamazsın, yıldız seni alır. Önce dublörünü oraya yolla, sonra dipteki yıldızda onunla yer değiştir.'],
  hintsEn: ['The Last Shot: You cannot land on the scaffold; its star takes you away. Send your double there first, then swap with them from the star down below.'],
  npcs: [{ name: 'Klaketçi Anjali', look: 'ky5bgG', text: 'Son çekimdeyiz, kimse yorulmadı diyelim! Işıkçı lambayı kaybetti, ben yerini biliyorum ama söylemem. Kapının üstündeki duvara tırmanan, iskeleye bakmadan önce bir de arkasına baksın.' }],
  npcsEn: [{ name: 'Anjali with the Clapperboard', text: 'It is the last shot, so let us all pretend we are not tired! The lighting crew lost something shiny. I know where it is, but I am not telling. If you climb the wall above the gate, look behind you before you look at the scaffold.' }],
  chunks: [
    [
      '              ####                      Ś        ###',
      '              ####                      Ś        ###',
      '              ####                      Ś        ###',
      '              #                         Ś        ###',
      '              #!                        Ś        ###',
      '          ď   ####                      Ś        ###',
      '         ###  ####                      Ś        ###',
      '     ď        ####                      Ś        ###',
      '   ####       ####           Ď   #############   ###',
      '              ####   ###     =   #############   ###',
      '              ####   ###         #############   ###',
      '              ####   ###         #############   ###',
      '              ####   ###                 #####   ###',
      '              ####   ###                 #####   ###',
      '              ####   ###                 #####   ###',
      '              Ś      ###                 #####   ###',
      '              Ś      ###                 #####   ###',
      '              Ś                          #####      ',
      '       Ď      Ś                       Ď  #####      ',
      ' ? n   ś      Ś                       ś  #####      ',
      '##########################XXXXX#####################',
      '##########################     #####################',
      '##########################^^^^^#####################',
      '####################################################',
    ],
  ],
}
