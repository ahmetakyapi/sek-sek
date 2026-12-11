import { talk, type Talk } from './types'

/** Londra: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_LONDRA: Record<string, Talk> = {
  'Fırıncı Harriet Usta': talk(
    ['Good morning, canım! Ben Harriet. Covent Garden’ın kemerlerinin altında sabah beşte fırını yakarım.', 'Good morning, love! I’m Harriet. I light my oven under the arches of Covent Garden at five in the morning.'],
    [
      [['Scone’a önce krema mı, reçel mi?', 'Cream or jam first on a scone?'], ['Ah, Devon ile Cornwall bunun için yıllardır tartışır! Ben önce kremayı sürerim; sen nasıl seversen.', 'Oh, Devon and Cornwall have argued about that for years! I put the cream on first; you do it however you like.']],
      [['Saraydan scone’una gelen oldu mu?', 'Has anyone from the palace come for your scones?'], ['Saraydan kimse gelmedi, ama sarayın güvercinleri her sabah kırıntılarımı bekler!', 'Nobody came from the palace, but the palace pigeons wait for my crumbs every morning!']],
      [['Londra’da en sevdiğin an hangisi?', 'What’s your favourite moment in London?'], ['Sisin Thames’ten kalktığı an. Big Ben önce gölge olur, sonra birden parlar.', 'The moment the fog lifts off the Thames. Big Ben is a shadow first, then suddenly it shines.']],
    ],
    [['Fırıncının sözü', 'The baker’s saying'], ['Hamuru az yoğur, yolu çok yürü; ikisi de kendiliğinden kabarır.', 'Knead the dough a little, walk the road a lot; both rise on their own.']],
  ),
  'Çaycı Margaret Teyze': talk(
    ['Ben Margaret. Kırk yıldır Westminster Köprüsü’nün başında çay demlerim; fincanım hiç soğumaz.', 'I’m Margaret. For forty years I’ve brewed tea at the end of Westminster Bridge; my cup never goes cold.'],
    [
      [['Çaya süt mü katılır?', 'Do you put milk in tea?'], ['Burada katılır, canım. Önce demle, sonra bir damla süt: bulut gibi açılır.', 'Here we do, dear. Brew it first, then a drop of milk: it opens like a cloud.']],
      [['Big Ben hiç geç kalır mı?', 'Is Big Ben ever late?'], ['Bir kez geç kalsa bütün Londra saatini düzeltir! Ben de çayımı onun sesine göre demlerim.', 'If it were ever late, all of London would reset its watches! I brew my tea by its chime.']],
      [['Yağmurda da burada mısın?', 'Are you here in the rain too?'], ['Elbette. Londra’da yağmur misafirdir; şemsiyeyi açar, bir fincan daha koyarım.', 'Of course. In London, rain is a guest; I open my umbrella and pour another cup.']],
    ],
    [['Çaycının öğüdü', 'The tea lady’s advice'], ['Acele eden çayını yakar; bekle, demlensin.', 'Whoever hurries burns their tea; wait, let it brew.']],
  ),
}
