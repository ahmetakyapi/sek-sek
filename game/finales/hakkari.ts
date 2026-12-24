import type { Prelude } from './types'

/**
 * Cilo-Sat buzul gölleri: göller saatle donar ve çözülür (Z: 2,4 sn buz, 2,4 sn su). İlk küçük gölde kural öğrenilir:
 * buzken yürü, suyken yüz. Sat gölünün ortasından Cilo'nun kayası göğe dek yükselir; ötesine yalnız kayanın altından
 * dalarak geçilir: su çözülünce dal, kayanın altından yüz, öbür yanda buz tutmuşsa çözülmesini bekle (nefes yeter).
 * Nazar boncuğu son gölün ötesindeki moren kayasının doğu yüzünde, karanlık bir ağzın (%) ardında: kayayı aşıp
 * inen, dönüp bakınca görür. (Ağız göle değmez: donma anında suyun içindeki oyuncu çözücüde doğru izlenmiyor.)
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Cilo-Sat gölleri bir donar bir çözülür: buz tutunca üstünden yürü, çözülünce dal. Kayanın ötesine yalnız altından yüzerek geçilir.'],
  hintsEn: ['The Cilo-Sat lakes freeze and thaw with the clock: walk across when the ice holds, dive when it melts. The only way past the rock is to swim beneath it.'],
  npcs: [
    {
      name: 'Lale Bekçisi Sadık Dede',
      look: 'ey3xwTw',
      text: 'Bu göller her nefeste donar, her nefeste çözülür; buzun çatırtısını dinle, acele etme. Ters laleler yamaçta boynunu büker ama en büyüğü pek huysuzdur. Son gölün ötesinde buzulun bıraktığı kayayı aşınca arkana dön: kayanın dibinde karanlık bir ağız var, içinde bir göz parlar.',
    },
  ],
  npcsEn: [
    {
      name: 'Grandpa Sadık, Keeper of the Tulips',
      text: 'These lakes freeze with one breath and thaw with the next; listen for the ice cracking and don’t hurry. The upside-down tulips bow their heads on the slope, but the biggest one is a grumpy thing. Once you are past the last lake and over the rock the glacier left behind, turn around: at its foot there is a dark opening, and an eye glints inside.',
    },
  ],
  chunks: [
    [
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####                          ',
      '                          ####           ########       ',
      '                          ####           #####  %       ',
      ' ?  n                     ####         #######! %       ',
      '#########ZZZZZZZ####ZZZZZZ####ZZZZZZ####################',
      '#########WWWWWWW####WWWWWWWWWWWWWWWW####################',
      '#########WWWWWWW####WWWWWWWWWWWWWWWW####################',
      '########################################################',
    ],
  ],
}
