import type { Prelude } from './types'

/**
 * Killi Killi seyir tepesi: iki terazi, arada rüzgârla uçan kerkenez uçurtması. Birinci terazinin yükselen kefesi uçurtmaya yetiştirir;
 * uçurtma yolcusunu ikinci terazinin sol kefesinin üstüne bırakır: inilen kefe batarken sağdaki yükselir, saçağa yalnız oradan çıkılır.
 * Nazar boncuğu, birinci kefeyle aşağı inenin gördüğü oyukta, çıkış terasının altında.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Killi Killi: uçurtmaya yalnız yükselmiş kefeden yetişirsin. Uçurtma seni ikinci terazinin üstüne götürür; bırakmadan önce hangi kefeye ineceğine bak, çünkü o kefe batarken eşi yükselir.'],
  hintsEn: ['Killi Killi: only a raised pan puts the kite within reach. The kite carries you above a second set of scales; before you let go, look which pan you will land on, because its partner rises as it sinks.'],
  npcs: [{ name: 'Seyir Bekçisi Primitiva', look: 'ky4hwKu', text: 'Bu tepenin adı kerkenezden gelir; akşam olunca vadi bir çanak dolusu yıldıza döner. Kefeyle aşağı inersen bir de arkana bak: terasın altında mavi bir göz bekler.' }],
  npcsEn: [{ name: 'Lookout Keeper Primitiva', text: 'This hill is named after the kestrel; at dusk the valley turns into a bowl full of stars. If you ride the pan down, look behind you too: a blue eye waits under the terrace.' }],
  chunks: [
    [
      '                                            #                       ',
      '                                            #                       ',
      '                                            #                       ',
      '                                            #                       ',
      '                                            #                       ',
      '                                            #                       ',
      '                                            #            F          ',
      '                       ü                    #          ########     ',
      '                                            #          ########     ',
      '                                            #               ###     ',
      '                                            #               ###     ',
      '                                            #               ###     ',
      '                                                            ###     ',
      '                                                            ###     ',
      '                                         âââ  ==  âââ       ###     ',
      '   ?  n                                                     ###     ',
      '  ######## âââ  ==  âââ                                     ###     ',
      '  ########                                                  ###     ',
      '##########                                                  ###     ',
      '######## %                                                  ###     ',
      '########!%                                                  ########',
      '###############                                             ########',
      '###############^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ ########',
      '########################################################### ########',
    ],
  ],
}
