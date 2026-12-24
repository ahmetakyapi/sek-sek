import type { Prelude } from './types'

/**
 * Laeken'deki kraliyet seraları: güneş ışığı iki aynayla cam kapının alıcısına taşınır.
 *  1. Yerdeki ayna ışını aşağı kırar; üstüne inince ışın yukarı, seranın çatısındaki aynaya çıkar.
 *  2. Çatıdaki ayna önce sola, nazar boncuğunun rafına bakar (ışığın gösterdiği gizli yer); üstüne inince sağa, alıcıya döner.
 *  Eski ısıtma bacası yukarı çıkarır, kapı ışık tuttukça açıktır. Fazladan bir iniş aynayı geri çevirir: inişleri say.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kraliyet Seraları: aynanın üstüne her inişinde ışık demeti yön değiştirir. Işığı yukarıdaki alıcıya ulaştır, cam kapı açılsın.'],
  hintsEn: ['Royal Greenhouses: every time you land on a mirror the light beam changes direction. Bring the light to the receiver up high and the glass gate opens.'],
  npcs: [{ name: 'Sera Bahçıvanı Ghislaine', look: 'ko6hsC', text: 'Bu seralar halka yılda yalnız birkaç hafta, baharda açılır. Yukarı çıkmak istersen eski ısıtma bacasında duvardan duvara sek. Çatıdaki aynayı çevirmeden önce ışığın nereye düştüğüne de bak: güneş bazen saklı şeyleri gösterir.' }],
  npcsEn: [{ name: 'Ghislaine the Greenhouse Gardener', text: 'These greenhouses open to the public for only a few weeks a year, in spring. To get up high, bounce from wall to wall in the old heating shaft. Before you turn the mirror under the roof, look where the light falls: the sun sometimes points at hidden things.' }],
  chunks: [
    [
      '                     Ä                  ',
      '                     Ä                  ',
      '                     Ä                  ',
      '                     Ä                  ',
      '                     Ä                  ',
      '                     Ä                  ',
      '                     Ä                  ',
      '                     Ä                  ',
      '     !    Ñ         ÜÄ                  ',
      '     ===   ==#   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '             #   #   Ä                  ',
      '                     Ä                  ',
      ' ? n Ş    Ñ          Ä                  ',
      '########################  XX  ##########',
      '########################      ##########',
      '########################^^^^^^##########',
      '########################################',
    ],
  ],
}
