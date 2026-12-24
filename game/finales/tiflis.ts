import type { Prelude } from './types'

/**
 * Metekhi kayalığı ve Kura: asma köprü kayanın kör yüzüne çıkar, karşıya inilecek yer yoktur. Yol, köprünün altından geçen saldadır:
 * sal görünene dek bankta beklenir, köprünün ucuna koşulur ve kalaslar çözülünce salın üstüne düşülür; sal kayanın altındaki mağaraya girer.
 * Nazar boncuğu mağaradan yukarı çıkan bacanın yarısında, sağ duvardaki oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Metekhi Kayalığı: Köprü kör kayaya çıkar, ama altından bir sal geçip mağaraya girer. Kalaslar altından kayınca nereye düşeceğini hesapla: sal gelirken köprünün ucuna koş.'],
  hintsEn: ['The Rock of Metekhi: The bridge leads to a blank cliff, but a raft passes beneath it on its way into the cave. Work out where you will be when the planks give way: run to the far end while the raft is coming.'],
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
      '       ##                          ########   %%!  #        ',
      '       ##   #####õõõõõõõõõõõõõõõõõõ########   %%   #        ',
      '       ##   #####                  ########   ######        ',
      '       ##   #####                             ######        ',
      '       ##   #####                             ######        ',
      '       ##   #####                             ######        ',
      '            #####          |MMM          ###########        ',
      '            #####~~~~~~~~~~~~~~~~~~~~~~~~###########        ',
      ' ?  n       #####~~~~~~~~~~~~~~~~~~~~~~~~###########        ',
      '#################~~~~~~~~~~~~~~~~~~~~~~~~###################',
      '#################~~~~~~~~~~~~~~~~~~~~~~~~###################',
      '#################~~~~~~~~~~~~~~~~~~~~~~~~###################',
      '############################################################',
    ],
  ],
}
