import type { Prelude } from './types'

/**
 * Yedigöller: yedi göl basamak basamak iner, aralarından çağlayanlar dökülür. Orman patikasından en üstteki Büyükgöl'e
 * çıkılır, sonra göl göl aşağı: alçak setlerin üstünden sıçrayarak, göğe dek çıkan kayaların altından dalarak (havasız
 * en çok 3 karo, nefesten çok kısa). Oynanış sualtı: yüz, dal, yüzeyde kulaçla kıyıya fırla. Bütün yol bulmaca değil.
 * Nazar boncuğu beşinci göl Nazlıgöl'ün dibinde, doğu kıyısının altındaki su cebinde: görünür, dalan alır.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: ['Yedigöller: göller basamak basamak iner. Yüzeyde zıpla, kulaçla kıyıya fırla; kaya göğe dek çıkıyorsa altından dal, nefesin yeter.'],
  hintsEn: ['Seven Lakes: the lakes step down one below the other. At the surface, jump to leap out onto the shore; where the rock rises to the sky, dive beneath it, your breath will last.'],
  npcs: [{ name: 'Göl Bekçisi Mithat Amca', look: 'ey3bgKm', text: 'Gençliğimden beri bu yedi gölü beklerim; her biri bir öncekinin suyunu içer. Beşinci göl Nazlıgöl’dür, nazlı olduğu kadar da sinsidir: dibine in, doğu kıyısının altına bak, orada bir göz parlar.' }],
  npcsEn: [{ name: 'Uncle Mithat the Lake Warden', text: 'I have watched over these seven lakes since I was young; each one drinks the water of the one above. The fifth is Nazlıgöl, as coy as its name: sink to its bed and look under the eastern shore, an eye glints there.' }],
  chunks: [
    [
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '                           ##          ###             ##       ',
      '               ##WWWW##    ##          ###             ##       ',
      '               ##WWWW##    ##          ###             ##       ',
      '             ####WWWW##WWWW##          ###             ##       ',
      '             ##########WWWW##          ###             ##       ',
      '           ############WWWWWWWWWW##    ###             ##       ',
      '           ############WWWWWWWWWW##    ###             ##       ',
      '         ####################WWWW##WWWW###             ##       ',
      '         ##########################WWWW###             ##       ',
      '       ############################WWWWWWWWWWWW####    ##       ',
      '       ############################WWWWWWWWWWWW####    ##       ',
      '     #####################################WWWWWWW##WWWW##       ',
      ' ? n #####################################WWWWWW!##WWWW##       ',
      '###################################################WWWWWWWWWW###',
      '###################################################WWWWWWWWWW###',
      '#########################################################WWWW###',
      '################################################################',
    ],
  ],
}
