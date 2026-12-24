import type { Prelude } from './types'

/**
 * Registan: şehrin ana meydanında karşı karşıya duran üç medrese. Plaka (_) her basışta medreselerin taşlarını değiştirir:
 * tuğla taşlar ([) bir zamanda, firuze çini taşlar (]) öbüründe sağlamdır; ikisi de tepeye dayanan birer kapı olur (varsayılan
 * blok görünüşü zaten turuncu tuğla ile mavi çinidir).
 *  1. Uluğ Bey Medresesi: girişteki plaka çiniyi getirir, tuğla kapı kalkar, dikenli avlunun firuze basamak taşları belirir.
 *  2. Şirdar'ın kaidesi: bayrak ve ikinci plaka tuğlayı geri getirir; firuze kapı kalkar, ikinci avlunun tuğla taşları belirir.
 *     Avlunun ortasındaki taş kaidenin tepesindeki plaka yeniden çiniyi getirir: üçüncü avlunun firuze taşları.
 *  3. Tilla Kari'nin eşiğindeki son plaka tuğlayı geri getirir: eşiğin üstünde tuğla basamaklar belirir; altın kubbenin
 *     tepesinde nazar boncuğu (Rehber Nodira söyler: son plakaya basınca yukarı bak).
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Registan: her plaka medreselerin taşlarını değiştirir; tuğla taşlar ile firuze çiniler sırayla sağlamlaşır. Kapı yolunu kesiyorsa plakaya bas, avluyu hangi taşlar beliriyorsa onların üstünden geç.'],
  hintsEn: ['The Registan: every plate changes the stones of the madrasas; fired-brick stones and turquoise tiles take turns being solid. If a gate blocks your way, step on the plate, then cross the courtyard on whichever stones appear.'],
  npcs: [{ name: 'Rehber Nodira', look: 'kg3CcI', text: 'Registan eskiden kervanların yükünü indirdiği kumlu meydandı; adı da “kumlu yer” demek. Üç medresenin kapıları renk değiştirir: biri tuğla, biri firuze. Tilla Kari’nin eşiğindeki son plakaya basınca yukarı bak; firuze kubbenin üstünde mavi bir parıltı var.' }],
  npcsEn: [{ name: 'Nodira the Guide', text: 'The Registan used to be the sandy square where caravans unloaded their goods; its name even means “sandy place”. The gates of the three madrasas change colour: one brick, one turquoise. When you step on the last plate at the threshold of Tilya-Kori, look up; there is a blue glint above the turquoise dome.' }],
  chunks: [
    [
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                      ',
      '           [                     ]                                  !   ',
      '           [                     ]                                      ',
      '           [                     ]                                 [[   ',
      '           [                     ]                                      ',
      '           [                     ]               _                    [[',
      '           [                     ]              ###                     ',
      '           [              F   _  ]              ### ]]  ]]  ]]     [[   ',
      '           [ ]]  ]]  ]] ######## ]   [[  [[  [[ ###             _       ',
      ' ?  n   _  [            ######## ]              ###            ###      ',
      '############            ############            ###            #########',
      '############^^^^^^^^^^^^############^^^^^^^^^^^^###^^^^^^^^^^^^#########',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
