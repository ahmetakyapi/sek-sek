import type { Prelude } from './types'

/**
 * Munzur Gözeleri efsanesi: gözeler yerin altından birbirine bağlıdır. Her gözenin dibinde bir ışınlanma kapısı var
 * (aynı renk iki göze bir çifttir), aralarında tavana dek kaya duvarları. Sıra soldan sağa değil: ilk göze en uzağa
 * çıkarır (1), oradaki altın göze geri, ortadaki odaya döndürür (3), oradaki mercan göze duvarların ötesine (2).
 * Batmak kendiliğinden: dalan dibe iner, kapı alır; yüzeyde kulaçla kıyıya çıkılır. Sonda kısa bir ıslak taş koşusu.
 * İkinci odadaki kuru gözeler (1, 3) yerde parlar: suyu yerin altına çekilmiş. Nazar boncuğu son mercan gözede,
 * doğu kıyısının altındaki su cebinin dibinde.
 */
export const prelude: Prelude = {
  medal: 55,
  hints: [
    'Munzur’un gözeleri yerin altından birbirine bağlıdır: bir gözeye dal, dipteki kapı seni aynı renkli gözeden çıkarır.',
    'Kurumuş gözenin kapısı yerde parlar: üstüne yürü. Yol hep ileri gitmez; geri götüren göze, ileri gidecek gözeye kavuşturur.',
  ],
  hintsEn: [
    'The springs of Munzur are joined beneath the earth: dive into one and the gate at its bottom brings you out of the spring of the same colour.',
    'A dried-up spring\'s gate glows on the ground: walk onto it. The way does not always run forward; the spring that takes you back leads you to the one that goes on.',
  ],
  npcs: [
    {
      name: 'Gözeci Zelha Nine',
      look: 'ky3ywG',
      text: 'Munzur bu gözelerden doğar; derler ki hepsi yerin altında el ele tutuşur. Dalınca şaşırma, aynı renk göze seni karşılar. Kurumuş gözeler de yolu bilir, kapısı yerde parlar. Son mercan gözeden çıkmadan dibine bak: doğu kıyısının altında bir göz parlar.',
    },
  ],
  npcsEn: [
    {
      name: 'Grandma Zelha of the Springs',
      text: 'The Munzur is born of these springs; they say they all hold hands under the earth. Don’t be startled when you dive, the spring of the same colour will greet you. The dried-up springs know the way too; their gates glow on the ground. Before you climb out of the last coral spring, look at its bottom: an eye glints beneath its eastern bank.',
    },
  ],
  chunks: [
    [
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##############################                    ',
      '          ##              ##          ##                    ',
      '          ##              ##          ##                    ',
      '          ##              ##          ##          ii        ',
      ' ? n      ##              ##  1  ? 3  ##          ii        ',
      '######WWW#######WWW###WWW################WWW###^^^##^^######',
      '#######1#########3#####2#################WWWWWW#############',
      '##########################################2#WW!#############',
      '############################################################',
    ],
  ],
}
