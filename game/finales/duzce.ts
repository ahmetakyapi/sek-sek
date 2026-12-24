import type { Prelude } from './types'

/**
 * Samandere Şelalesi'nin su taşları: şelalenin dibindeki havuzlarda taşlar (`{` ile `}` ritim taşı, 1,6 sn'de yer değiştirir,
 * kaybolmadan yanıp söner) sırayla suya girip çıkar. Taşta durulmaz: yanıp sönerken öbürüne atla.
 *  1. Birinci havuz: üç su taşı, kıyıdan kıyıya.
 *  2. İkinci havuz: iki su taşının arasından şelale dökülür (2 karo): taştan taşa koşarak atla, şelalenin içinde zıplanmaz.
 *  3. Basamaktan yüksek havuza: iki su taşı, aralarında ikinci şelale; sonra son kaya.
 * Altı derin su (W): düşen yüzer, kıyıdan geri çıkar. Nazar boncuğu son kayanın doğu yüzündeki oyukta (%): kayadan inince
 * arkana dön (Pakize Teyze: "son kayanın sırtı değil, ardı").
 */
export const prelude: Prelude = {
  medal: 30, // ölçüldü: meydan yolu çözücüde 9,5 sn × 1,2 + boss 18 sn
  hints: ['Samandere’nin su taşları: taşlar sırayla suya girer. Taş yanıp sönerken öbürüne atla; şelalenin üstünden koşarak geç, düşersen yüz.'],
  hintsEn: ['The water stones of Samandere: the stones dip into the water in turn. Jump to the next stone while this one flashes; run across the waterfall, and if you fall, swim.'],
  npcs: [{ name: 'Samandereli Pakize Teyze', look: 'ky2ygR', text: 'Samandere’nin suyu basamak basamak iner, taşları bir batırır bir çıkarır. Acele etme, taşın yanıp sönmesini bekle. Son kayayı aşınca arkana dön; kayanın sırtı değil, ardı parlıyor.' }],
  npcsEn: [{ name: 'Auntie Pakize of Samandere', text: 'Samandere’s water comes down step by step, sinking the stones and raising them again. Don’t rush, wait for the stone to flash. Once you are over the last rock, turn around; it is not the rock’s back that glints, but its far side.' }],
  chunks: [
    [
      '                          ##########       ##########         ',
      '                          ##########       ##########         ',
      '                          ##########       ##########         ',
      '                          ##########       ##########         ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;             ',
      '                              ;;               ;;    #####    ',
      '                              ;;        ###  {{;;}}  ##  %    ',
      ' ?  n     {{  }}  {{        }};;{{      ###    ;;    ## !%    ',
      '########WWWWWWWWWWWWWW####WWWWWWWWWW#######WWWWWWWWWW#########',
      '########WWWWWWWWWWWWWW####WWWWWWWWWW#######WWWWWWWWWW#########',
      '########WWWWWWWWWWWWWW####WWWWWWWWWW#######WWWWWWWWWW#########',
      '##############################################################',
    ],
  ],
}
