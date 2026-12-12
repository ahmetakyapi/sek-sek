import type { Prelude } from './types'

/**
 * Kemaliye Taş Yolu: köylülerin kazma kürekle kayaya oyduğu tüneller. Her tünelin iki ağzı aynı renktir (ışınlanma
 * kapısı): ilk odada tek kapı kuralı öğretir; ikinci odada mercan kapı geri, kayanın gözüne döner, altın kapı duvarın
 * ardındaki altın ağza çıkar (duvarın ötesindeki rengi oku). Nazar boncuğu kayanın gözünde, mercan ağzın arkasında.
 */
export const prelude: Prelude = {
  medal: 60,
  hints: [
    'Kemaliye Taş Yolu. Her tünelin iki ağzı aynı renktir: bir ağızdan girersen öbüründen çıkarsın.',
    'Hangi ağız nereye çıkar? Duvarın ötesine bak: aradığın renk orada parlar.',
  ],
  hintsEn: [
    'The Kemaliye Stone Road. Both mouths of a tunnel share one colour: walk into one and you come out of the other.',
    'Which mouth leads where? Look past the wall: the colour you need glows over there.',
  ],
  npcs: [
    {
      name: 'Tünelci Orhan Usta',
      look: 'zanaatkar',
      text: 'Bu yolu köylüler kazmayla, kürekle, yıllarca oydu; kayada tünel üstüne tünel. Mercan ağız insanı geri yollar ama kızma: kayanın gözüne çıkarsın. Çıkınca hemen atlama, bir arkana bak.',
    },
  ],
  npcsEn: [
    {
      name: 'Orhan the Tunnel Master',
      text: 'Villagers carved this road with picks and shovels over many years, tunnel after tunnel in the rock. The coral mouth sends you back, but don’t be cross: it brings you out at the rock’s eye. Once there, don’t jump straight away; look behind you.',
    },
  ],
  chunks: [
    [
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                                  ###              ###          ',
      '                ##########        ###              ###          ',
      '                ##########        ###              ###          ',
      '                ##########        ###              ###          ',
      '                ##########        ###              ###          ',
      '      ######    #####    %        ###              ###          ',
      '      ######    #####! 2 %        ###              ###          ',
      '      ######    ##########        ###          3   ###          ',
      '      ######    ##########        ###         ###  ###          ',
      '      ######    ##########        ###         ###  ###          ',
      '      ######    ##########        ###         ###  ###          ',
      '      %    %    %        %        ###         ###  ###          ',
      ' ?  n %    %    %        % ?   1  ###  2   1  ###  ###   3      ',
      '############   #################################################',
      '############^^^#################################################',
      '################################################################',
      '################################################################',
    ],
  ],
}
