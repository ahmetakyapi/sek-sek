import type { Prelude } from './types'

/**
 * Qorikancha, İnkaların Güneş Tapınağı: plaka (_) basılınca gündüz ile gece yer değiştirir (render SWITCH_SKIN 'daynight').
 * Inti'nin altın taşları ([) gündüz, Killa'nın gümüş taşları (]) gece sağlamdır; ikisi de tepeye dayanan birer kapı olur.
 *  1. Girişteki plaka geceyi getirir: altın kapı kalkar, dikenli avlunun gümüş basamak taşları belirir (öğretir).
 *  2. Taş adada bayrak; gece adanın üstünde gümüş basamaklar göğe çıkar: nazar boncuğu en tepede (yalnız gece, plakadan önce).
 *     Adanın ucundaki plaka gündüzü getirir: gümüş kapı kalkar.
 *  3. İkinci dikenli avlu iki yarı: önce altın taşlar (gündüz), ortadaki taş sütunun tepesindeki plakaya basıp geceye dön,
 *     sonra gümüş taşlar. Karşı kıyıdaki son plaka güneşi yeniden doğurur; arena gündüz başlar.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Qorikancha: plaka gündüzle geceyi değiştirir. Altın taşlar gündüz, gümüş taşlar gece sağlamdır: önündeki taşa bak, sonra bas.'],
  hintsEn: ['Qorikancha: the plate swaps day and night. Gold stones are solid by day, silver stones by night: look at the stones ahead, then step on it.'],
  npcs: [{ name: 'Tapınak Bekçisi Florentino', look: 'ey5kgP', text: 'Qorikancha İnkaların Güneş Tapınağı’ydı; duvarları altın levhalarla kaplıydı, Ay’ın odası gümüşle. Gece olunca taş adanın üstünde gümüş basamaklar belirir: güne dönmeden en tepedekine çık, yıldızların arasında mavi bir parıltı görürsün.' }],
  npcsEn: [{ name: 'Florentino the Temple Keeper', text: 'Qorikancha was the Temple of the Sun of the Incas; its walls were covered in sheets of gold, and the Moon’s chamber in silver. When night falls, silver steps appear above the stone island: climb to the highest one before you bring back the day, and you will see a blue glint among the stars.' }],
  chunks: [
    [
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                         ]                                  ',
      '           [                  !      ]                                  ',
      '           [                         ]                                  ',
      '           [                 ]]      ]                                  ',
      '           [                         ]                                  ',
      '           [              ]]         ]                                  ',
      '           [                         ]                                  ',
      '           [                 ]]      ]                                  ',
      '           [                         ]           _                      ',
      '           [  ]]  ]]  ]] ###         ]  [[  [[   ##  ]]  ]]             ',
      ' ?  n   _  [             ###    F  _ ]           ##             _       ',
      '#############            ##############          ##          ###########',
      '#############^^^^^^^^^^^^##############^^^^^^^^^^##^^^^^^^^^^###########',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
