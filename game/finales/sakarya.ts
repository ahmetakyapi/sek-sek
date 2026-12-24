import type { Prelude } from './types'

/**
 * Çark Deresi'nin su değirmenleri: dere üstündeki ark setlerinin arasında çarkın kepçeleri (`{` ile `}` ritim taşı, 1,6 sn'de
 * yer değiştirir, kaybolmadan yanıp söner) sırayla suya girip çıkar. Kepçe taşında durulmaz: yanıp sönerken öbürüne atla.
 *  1. Basamaklardan ilk arkın setine çık; üç kepçe taşıyla birinci değirmenin damına geç.
 *  2. Değirmenin damından üç kepçe taşıyla ikinci değirmene; oradan meydana in.
 * Altı derin su (W): düşen yüzer, setin dibindeki basamaktan geri çıkar. Nazar boncuğu ikinci değirmenin dibindeki
 * karanlık ağızda (%): inince arkana bak (Değirmenci Fuat: "çark yukarıda döner, taşı aşağıda öğütür").
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Çark Deresi: çarkın kepçeleri sırayla suya girer. Kepçe yanıp sönerken öbürüne atla; düşersen yüz, basamaktan geri çık.'],
  hintsEn: ['Çark Deresi: the buckets of the wheel dip into the water in turn. Jump to the next bucket while this one flashes; if you fall, swim and climb back up the step.'],
  npcs: [{ name: 'Değirmenci Fuat', look: 'eo3kcNm', text: 'Bu derenin adı çarklarından gelir evladım; eskiden şehrin içme suyunu da bu çarklar çekerdi. Çark yukarıda döner, taşı aşağıda öğütür. Son değirmenden inince arkana bak, taşın yanında bir göz parlıyor.' }],
  npcsEn: [{ name: 'Fuat the Miller', text: 'This stream takes its name from its wheels, my child; they once lifted the town’s drinking water too. The wheel turns up top, its stone grinds down below. When you come down from the last mill, look behind you; an eye is glinting by the millstone.' }],
  chunks: [
    [
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '                                                                    ',
      '           ######## {{{ }}} {{{ ######## }}} {{{ }}} ######         ',
      '           ########             ########             ######         ',
      '        ############            #########            ###  %         ',
      ' ?  n   ############            #########            ###! %         ',
      '####################WWWWWWWWWWWW#########WWWWWWWWWWWW###############',
      '####################WWWWWWWWWWWW#########WWWWWWWWWWWW###############',
      '####################################################################',
      '####################################################################',
    ],
  ],
}
