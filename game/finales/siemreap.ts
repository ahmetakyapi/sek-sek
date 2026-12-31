import type { Prelude } from './types'

/**
 * Naga Köprüsü (Süt Denizinin çalkalanışı): nagayı bir yanda tanrılar, öbür yanda devler çeker. Terazi (`â`) ile nöbet taşı (`É`) birlikte.
 * Sol kefeyi batır, ortadaki taştan geç, sağ kefe inmeden dev taşına çık: dört zıplayış. Dev taşı ancak sayı tekse doludur, yani fazladan
 * zıplayış acele başlamadan (kıyıda ya da ilk kefede) harcanır; yolda düzeltmeye kefe izin vermez. Galerinin altı oyuk. Dev taşı 6 karo yukarıda (7 iken elle
 * oynayan üç denemede çıkabildi): dengedeki kefeden de yetişen birkaç kareli basış var, rahat yol yükselen kefe + yukarı dash.
 * Nazar boncuğu sol kıyının içinde: sol kefe dibe inince ağzı görünen oyukta.
 */
export const prelude: Prelude = {
  medal: 50,
  hints: ['Naga Köprüsü: bir kefeye bas, öbürü yükselsin; hemen yükselene koş, oradan zıplayıp yukarı dash’le dev taşına çık. Zıplayış sayını yola çıkmadan kur.'],
  hintsEn: ['Naga Bridge: step on one pan and the other rises; run to the raised one, then jump and dash up onto the demon stone. Set your jump count before you go.'],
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
      '                                          ########',
      '                                   ÉÉÉÉ   ########',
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
