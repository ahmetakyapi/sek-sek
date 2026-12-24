import type { Prelude } from './types'

/**
 * Sambadrom: karnaval geçidinin caddesi (passarela) dikenli bir hendek; üstünde samba ritmiyle yanıp sönen taşlar ({ ve }
 * iki takım, 1,6 sn'de bir yer değiştirir). Ortada bir alegori arabasının taş kaidesinde soluklanılır; ikinci dizi bir
 * kademe yukarıda. Hendeğin ardında tribün (arquibancada) basamak basamak yükselir, tepesinde bayrak. Nazar boncuğu
 * tribünün tepesinin üstünde, ritim taşının üstünde: taş belirince üstüne zıplayan alır (yüksek zıplayan tribünden de).
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Sambadrom: taşlar samba ritmiyle yanar söner. Yanıp sönen az sonra kaybolur, öbürü belirir: belirirken üstüne zıpla, hendeğe düşme. Sonra tribünün basamaklarından çık.'],
  hintsEn: ['The Sambadrome: the stones flash on and off to the rhythm of samba. The flashing one will soon disappear and the other appears: jump onto it as it appears, and don’t fall into the trench. Then climb the steps of the stands.'],
  npcs: [{ name: 'Bateri Şefi Tião', look: 'eo6bsE', text: 'Karnavalda samba okulumuzun davulcuları çalmaya başladı mı tribünler titrer; bu taşlar bile ritme uyar, biri sönerken öbürü yanar. Tribünün tepesine çıkınca başını kaldır: bir ritim taşının üstünde mavi bir parıltı var.' }],
  npcsEn: [{ name: 'Tião the Bateria Leader', text: 'At Carnival, when our samba school’s drummers start to play, the stands shake; even these stones keep the rhythm, one goes dark as the other lights up. When you reach the top of the stands, look up: there’s a blue glint above a rhythm stone.' }],
  chunks: [
    [
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                                        ',
      '                                                        !               ',
      '                                                       }}               ',
      '                                                                        ',
      '                                                      F                 ',
      '                                                    ######              ',
      '                                                    ######              ',
      '                                                  ##########            ',
      '                               {{  }}             ##########            ',
      '                {{  }}   ###           {{       ##############          ',
      '   ?   n                 ###                    ##############          ',
      '##############           ###                ############################',
      '##############^^^^^^^^^^^###^^^^^^^^^^^^^^^^############################',
      '########################################################################',
      '########################################################################',
    ],
  ],
}
