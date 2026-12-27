import type { Prelude } from './types'

/**
 * Metekhi kayalığı ve Kura: asma köprü kayanın kör yüzüne çıkar, karşıya inilecek yer yoktur. Yol, köprünün altından geçen saldadır:
 * sal bankın dibinden yola çıkınca köprünün ucuna koşulur ve kalaslar çözülünce salın üstüne düşülür; sal kayanın altındaki mağaraya girer.
 * Nazar boncuğu mağaradan yukarı çıkan bacanın yarısında, sağ duvardaki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Metekhi Kayalığı: Köprünün sonu kör kaya, altından mağaraya sal geçer. Sal yola çıkınca köprünün ucuna koş, kalaslar çözülünce üstüne düş.'],
  hintsEn: ['The Rock of Metekhi: The bridge ends at a cliff, but a raft passes beneath. Run to the far end as it sets off below you, and drop when the planks give way.'],
  npcs: [{ name: 'Salcı Tengiz', look: 'eo3vsBt', text: 'Metekhi Kilisesi 13. yüzyıldan beri bu kayanın üstünde. Önünde at süren bronz kral ırmağa bakar, ben de sala. Köprü seni götürmez, bırakır; bazen aynı şeydir. Mağaradan çıkarken bacanın yarısında soluklan: sağdaki oyuktan mavi bir göz bakar.' }],
  npcsEn: [{ name: 'Tengiz the Raftsman', text: 'The Metekhi Church has stood on this rock since the 13th century. The bronze king on horseback before it watches the river, and I watch the raft. The bridge won’t take you across, it will let you go; sometimes that is the same thing. On your way up from the cave, catch your breath halfway up the shaft: a blue eye looks out of the hollow on the right.' }],
  chunks: [
    [
      '       ##                          ########                 ',
      '       ##                          ########                 ',
      '       ##                          ########                 ',
      '       ##                          ########                 ',
      '       ##                          ########                 ',
      '       ##                          ########                 ',
      '       ##                          ########   ######        ',
      '       ##                          ########   ######        ',
      '       ##                          ########   ######        ',
      '       ##                          ########   ######        ',
      '       ##                          ########   ######        ',
      '       ##     F                    ########   %%!  #        ',
      '       ##   ###########õõõõõõõõõõõõ########   %%   #        ',
      '       ##   ###########            ########   ######        ',
      '       ##   ###########                       ######        ',
      '       ##   ###########                       ######        ',
      '       ##   ###########                       ######        ',
      '            ###########MMM               ###########        ',
      '            ###########~~~~~~~~~~~~~~~~~~###########        ',
      ' ?  n       ###########~~~~~~~~~~~~~~~~~~###########        ',
      '#######################~~~~~~~~~~~~~~~~~~###################',
      '#######################~~~~~~~~~~~~~~~~~~###################',
      '#######################~~~~~~~~~~~~~~~~~~###################',
      '############################################################',
    ],
  ],
}
