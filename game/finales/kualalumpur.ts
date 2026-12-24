import type { Prelude } from './types'

/**
 * Kelebek bahçesi: yeşil kapı (`ò`) her geçişte küçültür ya da büyütür. Küçükken yaprak köprü taşır ve delikten sığılır, büyükken plakaya basılır.
 * Seranın ortasındaki kütüğün üstünden geçen büyür, altından geçen boyunu korur: önce üstten geç ve plakaya bas, geri dönüp küçül, sonra alttan geç.
 * Nazar boncuğu seranın giriş duvarındaki oyukta: kütüğün üstünden ya da duvardan sekerek varılır.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Kelebek Bahçesi: Yeşil kapı bir geçişte küçültür, bir geçişte büyütür. Yaprak yalnız küçüğü taşır, delikten yalnız küçük sığar, plakaya yalnız büyük basar. Kanat halkasında bir kez daha zıpla.'],
  hintsEn: ['The Butterfly Garden: The green gate makes you small one time and big the next. Only the small can walk on leaves and fit through holes, only the big can press the plate. In the winged ring you may jump once more.'],
  npcs: [{ name: 'Kelebek Bakıcısı Rosnah', look: 'ko4hsC', text: 'Burada hepsi tırtıl olarak başlar, sonra kanatlanır; sen ikisini de deneyeceksin. Seraya girince hemen çıkışa bakma, kütüğün üstünden geçmekle altından geçmek aynı şey değildir. Girdiğin duvara dönüp bakanı, yüksekteki oyuktan mavi bir göz izler.' }],
  npcsEn: [{ name: 'Rosnah the Butterfly Keeper', text: 'Everyone here starts as a caterpillar and takes wing later; you’ll try both. Once you’re in the glasshouse, don’t look straight for the way out: going over the log isn’t the same as going under it. And if you turn back to the wall you came through, a blue eye is watching from a hollow high up.' }],
  chunks: [
    [
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####################  ####     ',
      '         #####                 ####     ò      ####  ####     ',
      '         #####                 ####     ò      ####  ####     ',
      '         #####                 ####     ò      ####  ####     ',
      '         #####                 ####     ò      ####  ####     ',
      '         #####                 ####     ò      ####  ####     ',
      '         #####                 ##!%     ò      ####  ####     ',
      '         #####                 ## %     ò      ####  ####     ',
      '           ò           9       ####     ò      ####   ò       ',
      '           ò                   ####    ###     ####   ò       ',
      ' ?  n      ò                   óóóó    óóó  _  [óóó   ò       ',
      '################ÓÓÓÓ       ÓÓÓÓ###############################',
      '################               ###############################',
      '################^^^^^^^^^^^^^^^###############################',
      '##############################################################',
    ],
  ],
}
