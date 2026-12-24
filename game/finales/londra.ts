import type { Prelude } from './types'

/**
 * Londra Metrosu (the Tube): duvarlarla ayrılmış dört peron, aralarındaki yol ışınlanma kapılarıdır (aynı renk iki kapı bir
 * hattın iki durağı). Renkler gerçek hatlara uyar: 1 turkuaz = açık mavi Victoria, 2 mercan = kırmızı Central, 3 altın =
 * sarı Circle. Tower Hill sarı hattadır; sarı hatta yalnız Victoria'dan aktarılır.
 *  A. Oxford Circus: yerdeki kırmızı kapı (Central) tuzaktır, Bank'a götürür. Kapının üstünden atla, raylı çukurun
 *     ("Mind the gap") üstünden geç, açık mavi kapıya (Victoria) gir.
 *  B. Bank: çıkmaz peron; tünel ağzının (%) ardındaki cepte nazar boncuğu. Aynı kırmızı kapıdan Oxford Circus'a dönülür.
 *  C. Victoria: bayrak, sonra beş karoluk dikenli ray çukuru (dash'li zıplayış), sarı kapı (Circle).
 *  D. Tower Hill: sarı kapıdan çıkılır, arena sağda.
 * Bütün kapılar yerde; varılan kapının önü en az 2 karo açık, her kapıdan geri dönülür.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Metro haritası: Tower Hill sarı Circle hattında. Bu haritada sarı hatta yalnız açık mavi Victoria hattından aktarılır; kırmızı Central seni Bank’a götürür. Mind the gap!'],
  hintsEn: ['The Tube map: Tower Hill is on the yellow Circle line. On this map you can only change to yellow from the light blue Victoria line; the red Central line takes you to Bank. Mind the gap!'],
  npcs: [{ name: 'Makinist Alfie', look: 'eg2kuD', text: 'Yirmi yıldır bu tünellerde tren sürerim; Londra Metrosu dünyanın en eski metrosudur. Kırmızı hatta binen Bank’ta iner, ama kızma: Bank’ta tünelin ağzına bir bak, eskilerin bıraktığı bir uğur orada durur.' }],
  npcsEn: [{ name: 'Alfie the Train Driver', text: 'I’ve driven trains through these tunnels for twenty years; the London Underground is the oldest metro in the world. Take the red line and you’ll end up at Bank, but don’t be cross: at Bank, peek into the tunnel mouth; the old-timers left a charm there.' }],
  chunks: [
    [
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      ###          #####                  ###         ',
      '                      %##          % ###                  %##         ',
      ' ?  n    2         1  %##   2      %!###  1  F           3%##  3      ',
      '############   #################################     #################',
      '############^^^#################################^^^^^#################',
      '######################################################################',
      '######################################################################',
    ],
  ],
}
