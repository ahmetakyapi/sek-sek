import { talk, type Talk } from './types'

/** Salzburg: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SALZBURG: Record<string, Talk> = {
  'Demirci Florian': talk(
    ['Grüß Gott! Ben Florian. Getreidegasse’nin demir tabelalarını dövüyorum; her esnafın kendi işareti var, ben de her sabah birini yeniden parlatırım.', 'Grüß Gott! I’m Florian. I forge the iron signs of Getreidegasse; every trade has its own mark, and every morning I polish one of them again.'],
    [
      [['Tabelalar neden resimli?', 'Why are the signs pictures?'], ['Eskiden okuma bilmeyen çoktu; fırıncı halka çöreği, değirmenci başağı asardı. Dükkânın ne sattığını sokaktaki çocuk bile anlardı, adını okumaya gerek kalmazdı.', 'In the old days many could not read; the baker hung a pretzel, the miller an ear of wheat. Even a child saw what a shop sold, no name needed.']],
      [['Tabela düşerse ne olur?', 'What if a sign falls?'], ['Önce gıcırdar, sonra düşer, ben de yenisini dövmeye başlarım. Demirin sabrı vardır ama menteşenin yoktur; o yüzden sağlam bir tabela, ağırlığını usulca taşıyandır.', 'First it creaks, then it falls, and I start forging a new one. Iron is patient but the hinge is not; a good sign is one that carries its weight gently.']],
      [['Bu sokakta en eski ev hangisi?', 'Which is the oldest house on this street?'], ['Birçoğu yüzyıllardır ayakta, bazıları daha da yaşlı; duvarları kalın, avluları dardır. Mozart’ın doğduğu evin önünde her gün kuyruk olur, ben de kuyruktakilere yolu tarif ederim.', 'Many are centuries old, some older still; thick walls, narrow courtyards. There is a queue every day outside the house where Mozart was born, and I give the people in it directions.']],
    ],
    [['Florian’ın sözü', 'Florian’s saying'], ['İyi tabela işini söyler, çok konuşmaz: sen de yolda az söyle, doğru bas.', 'A good sign says its trade and little else: on the road, say little and step true.']],
  ),
  'Traudl Teyze': talk(
    ['Mirabell’in çalılıklarını elli yıldır budarım. Bahçe düzgün görünür ama her köşesinin bir ritmi var: çeşme akar, taş yanar, ben de nefes alırım.', 'I have trimmed the Mirabell hedges for fifty years. The garden looks orderly, but every corner keeps a rhythm: the fountain runs, the stone lights, and I take a breath.'],
    [
      [['Bahçede neden cüce heykelleri var?', 'Why are there dwarf statues in the garden?'], ['Üç yüz yılı aşkın önce bir prens-başpiskopos, bahçesi için yaptırmış; hepsi Untersberg mermerinden. Bir ara satılıp dağılmışlar, sonra yine eve dönmüşler; her sabah önce onlara selam veririm.', 'A prince-archbishop had them carved for his garden over three hundred years ago, all from Untersberg marble. Once they were sold off and scattered, then they came home; every morning I greet them first.']],
      [['Taşlar neden sırayla yanıyor?', 'Why do the stones light up in turn?'], ['Çeşmenin ağızları sırayla akar, taşlar da onlara uyar. Yanana değil yanacak olana zıpla derim; sabrı olan ritmi önceden bilir.', 'The fountain mouths run in turn and the stones follow them. I say jump to the one about to light, not the one lit; the patient know the rhythm before it comes.']],
      [['Fünikülere binmeden önce ne yapmalı?', 'What should I do before boarding the railway?'], ['Zili beklemek: kabin zil çalınca kalkar, yolcusunu öyle taşır. Acele edenin ayağı kabinden kayar, usulca binen yukarıda çalılığın kokusunu duyar.', 'Wait for the bell: the cabin leaves when it rings and carries its passenger that way. The hasty slip off the cabin, those who board calmly smell the hedges above.']],
    ],
    [['Traudl’ın sözü', 'Traudl’s saying'], ['Çalı bir günde kesilmez, taş bir günde yanmaz: ritmi seven yolu bulur.', 'A hedge is not cut in a day and a stone does not light in a day: whoever loves the rhythm finds the road.']],
  ),
}
