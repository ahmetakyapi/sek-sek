import type { Prelude } from './types'

/**
 * Killi Killi seyir tepesi: iki terazi, arada rüzgârla uçan kerkenez uçurtması. Birinci terazinin yükselen kefesi uçurtmaya yetiştirir;
 * uçurtma yolcusunu ikinci terazinin sol kefesinin üstüne bırakır: inilen kefe batarken sağdaki yükselir, saçağa yalnız oradan çıkılır.
 * Nazar boncuğu, birinci kefeyle aşağı inenin gördüğü oyukta, çıkış terasının altında.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Killi Killi: uçurtmaya yalnız yükselmiş kefeden yetişirsin. Bırakmadan önce hangi kefeye ineceğine bak: o batarken eşi yükselir.'],
  hintsEn: ['Killi Killi: only a raised pan puts the kite within reach. Before you let go, look which pan you will land on: as it sinks, its partner rises.'],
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
