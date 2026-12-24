import type { Prelude } from './types'

/**
 * Naga Köprüsü (Süt Denizinin çalkalanışı): nagayı bir yanda tanrılar, öbür yanda devler çeker. Terazi (`â`) ile nöbet taşı (`É`) birlikte.
 * Sol kefeyi batır, ortadaki taştan geç, sağ kefe inmeden dev taşına çık: dört zıplayış. Dev taşı ancak sayı tekse doludur, yani fazladan
 * zıplayış acele başlamadan (kıyıda ya da ilk kefede) harcanır; yolda düzeltmeye kefe izin vermez. Galerinin altı oyuk, kefesiz yetişilmez.
 * Nazar boncuğu sol kıyının içinde: sol kefe dibe inince ağzı görünen oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Naga Köprüsü: bir kefeye ağırlığını ver, öbürü yükselsin; sonra yükselene koş, oradan dev taşına çık. Kefeler seni beklemez: sayını yola çıkmadan önce kur.'],
  hintsEn: ['Naga Bridge: put your weight on one pan and the other rises; then run to the raised one and climb onto the demon stone. The pans will not wait for you, so set your count before you go.'],
  npcs: [{ name: 'Köprü Bekçisi Makara', look: 'eo4ssK', text: 'Bir yanda elli dört tanrı, bir yanda elli dört dev, aralarında naga: sekiz yüz yılı aşkındır çeker dururlar. Herkes kefe yükselsin diye sabırsızlanır. Oysa sol kefe dibe inince kıyının taşında bir oyuk açılır; mavi bir göz oradan bakar.' }],
  npcsEn: [{ name: 'Makara the Bridge Keeper', text: 'Fifty-four gods on one side, fifty-four demons on the other and the naga between them: they have been pulling for more than eight hundred years. Everyone is impatient for a pan to rise. Yet when the left pan reaches the bottom, a hollow shows in the stone of the bank, and a blue eye looks out of it.' }],
  chunks: [
    [
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                                                  ',
      '                                    ÉÉÉ   ########',
      '                                          ########',
      '                                                ##',
      '                                                ##',
      '                                                ##',
      '                                                ##',
      '            n                                   ##',
      '         ##########  âââ  ===  âââ              ##',
      '      #############                             ##',
      '     ?##########  %                             ##',
      '   #############! %                             ##',
      '   ################                             ##',
      '###################                             ##',
      '###################^^^^^^^^^^^^^^^^^^^^^^^^^^^^^##',
      '##################################################',
      '##################################################',
    ],
  ],
}
