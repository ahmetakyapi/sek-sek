import { talk, type Talk } from './types'

/** La Paz: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_LAPAZ: Record<string, Talk> = {
  'Otçu Justina': talk(
    ['Ben Justina. Bu tezgâh annemindi, onun annesinindi; otların yerini gözüm kapalı bulurum.', 'I’m Justina. This stall was my mother’s, and her mother’s; I can find every herb with my eyes shut.'],
    [
      [['Pachamama kim?', 'Who is Pachamama?'], ['Toprak Ana. Bardağından ilk yudumu yere dökersin, onun payıdır. Ev yapan temele, yola çıkan yolun başına küçük bir armağan bırakır.', 'Mother Earth. You pour the first sip from your glass on the ground; that is her share. Whoever builds a house leaves a small gift in the foundation, whoever travels leaves one at the start of the road.']],
      [['Bana uçma büyüsü var mı?', 'Do you have a flying spell for me?'], ['Var: aşağıdaki istasyondan bilet al! Bana her gün iksir soran çıkar, ben de nane çayı veririm. Yarısı işe yaradığına yemin eder.', 'I do: buy a ticket at the station down the hill! Someone asks me for a potion every day, and I give them mint tea. Half of them swear it works.']],
      [['Bu bilgiyi kimden öğrendin?', 'Who taught you all this?'], ['Kallawayalardan, dağlarda ot toplayan gezgin şifacılardan. Yürüyerek köy köy gezerlerdi; ben adlarını unutmam, otlar da onların adını unutmaz.', 'From the Kallawaya, travelling healers who gathered herbs in the mountains. They walked from village to village; I do not forget their names, and neither do the herbs.']],
    ],
    [['Justina’nın terazisi', 'Justina’s scales'], ['Bir avuç ot tartarken acele etmem. Kefe durulmadan ne ağırlık belli olur ne niyet.', 'I never hurry when I weigh a handful of herbs. Until the pan settles you know neither the weight nor the intention.']],
  ),
  'Taş Ustası Eulalio': talk(
    ['Ben Eulalio. San Francisco’nun taşlarını onarırım; tozunu yuta yuta kiliseyle akraba olduk.', 'I’m Eulalio. I mend the stones of San Francisco; after swallowing so much of its dust, the church and I are family.'],
    [
      [['Kilise hep böyle miydi?', 'Was the church always like this?'], ['Yok. İlki on altıncı yüzyıldan kalmaydı, damına yığılan karı taşıyamayıp çöktü. Bugünkünü on sekizinci yüzyılda yaptılar; damı bu yüzden sağlamdır, güvenle yürü.', 'No. The first one dated from the sixteenth century, and it fell under the snow that piled up on its roof. Today’s was built in the eighteenth; that is why the roof is sturdy, walk on it without fear.']],
      [['Cephedeki pumalar geceleri iner mi?', 'Do the pumas on the front come down at night?'], ['İnselerdi güvercinler bu kadar şişman olmazdı! Yalnız biri, sabahları burnu ıslak oluyor. Çiy diyorum, karım inanmıyor.', 'If they did, the pigeons would not be this fat! Only one of them has a wet nose in the mornings. I say it is dew; my wife does not believe me.']],
      [['Bu oymaları kim yaptı?', 'Who made these carvings?'], ['Adını yazmayan Aymara ustalar. Onlardan kutsal resim istemişler, onlar araya kendi dağlarının hayvanını, bitkisini koymuş. İmzaları budur.', 'Aymara craftsmen who left no names. They were asked for sacred pictures, and between them they set the animals and plants of their own mountains. That is their signature.']],
    ],
    [['Eulalio’nun keskisi', 'Eulalio’s chisel'], ['Taşa vurmadan önce dinlerim. Çanı da öyle dinle: ses sana hangi taşın sırası geldiğini söyler.', 'I listen before I strike the stone. Listen to the bell the same way: it tells you whose turn it is.']],
  ),
}
