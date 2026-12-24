import type { Prelude } from './types'

/**
 * Cacabey'in yıldız kubbesi: medrese 13. yüzyılda rasathane olarak kuruldu. Kubbenin altında göğe dek çıkan üç duvar dört
 * oda ayırır; aynı renkli iki kapı bir çifttir (yıldızdan yıldıza). Yol hep ileri gitmez: turkuaz kapı en uzak odaya (C)
 * atar, oradaki mercan kapı geri, ortadaki odaya (B) döndürür, B'nin sekisindeki altın kapı son odaya (D) çıkarır.
 * Nazar boncuğu C'de, mercan kapının üstündeki Kutup Yıldızı rafında: kapıya girmeden basamaklardan rafa zıpla.
 * Kaçırılan nazar kaybolmaz: B'de mercan varış kapısına geri yürüyen C'ye döner.
 */
export const prelude: Prelude = {
  medal: 40,
  hints: ['Cacabey’in yıldız kubbesi: aynı renkli iki kapı bir çifttir, birinden girersen öbüründen çıkarsın. Yol hep ileri gitmez; kapıdan çıkınca nerede olduğuna bak.'],
  hintsEn: ['The star dome of Cacabey: two gates of the same colour are a pair; walk into one and you come out of the other. The way does not always run forward; when you come out, look where you are.'],
  npcs: [{ name: 'Rasathane Bekçisi Kudret', look: 'eo3kcA', text: 'Cacabey bu medreseyi yıldız gözlemek için yaptırmış; kubbenin tepesindeki delikten gök görünürmüş. Kapılar da yıldız gibi: turkuaz seni kubbenin öbür ucuna atar, mercan geri getirir. Mercan kapıya girmeden başını kaldır: Kutup Yıldızı’nın rafında bir göz parlar.' }],
  npcsEn: [{ name: 'Kudret the Observatory Keeper', text: 'Cacabey had this madrasa built for watching the stars; you could see the sky through the hole at the top of the dome. The gates are like stars too: turquoise throws you to the far end of the dome, coral brings you back. Before you step into the coral gate, lift your head: an eye glints on the shelf of the Pole Star.' }],
  chunks: [
    [
      '            ########################################              ',
      '            ########################################              ',
      '            ########################################              ',
      '            ########################################              ',
      '            ########################################              ',
      '            ########################################              ',
      '            ########################################              ',
      '            ##                    ##              ##              ',
      '            ##                    ##              ##              ',
      '            ##                    ##              ##              ',
      '            ##                    ##              ##              ',
      '            ##                    ##              ##              ',
      '            ##                    ##              ##              ',
      '            ##                    ##            ! ##              ',
      '            ##                    ##           #####              ',
      '            ##                3   ##              ##              ',
      '            ##              ####  ##       ###    ##              ',
      '            ##              ####  ##       ###    ##              ',
      '            ##          ########  ##    ######    ##              ',
      ' ?  n     1 ##  2       ########  ## 1  ######  2 ##  3           ',
      '##################################################################',
      '##################################################################',
      '##################################################################',
      '##################################################################',
    ],
  ],
}
