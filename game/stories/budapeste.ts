import { talk, type Talk } from './types'

/** Budapeşte: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BUDAPESTE: Record<string, Talk> = {
  'Kürtőskalácsçı Imre Usta': talk(
    ['Jó napot! Ben Imre. Büyük Pazar Hali’nin kapısında kömürü sabahtan yakarım; şişler dönerken bütün hal şeker kokar.', 'Jó napot! I’m Imre. I light my coals at the door of the Great Market Hall in the morning; while the spits turn, the whole hall smells of sugar.'],
    [
      [['Kürtős neden içi boş?', 'Why is a kürtős hollow inside?'], ['Çünkü hamuru tahta şişe sararız! Şiş çıkınca ortası baca gibi boş kalır; kürtő zaten Macarca baca demektir.', 'Because we wind the dough around a wooden spit! When the spit comes out, it’s left hollow like a chimney; and kürtő is Hungarian for chimney.']],
      [['Bir kürtős kaç turda pişer?', 'How many turns does a kürtős take to bake?'], ['Saymadım, ama ben bir şarkı mırıldanırım; şarkı bitince kürtős da biter.', 'I’ve never counted, but I hum a song; when the song ends, the kürtős is done.']],
      [['Halın damı neden bu kadar renkli?', 'Why is the hall’s roof so colourful?'], ['Pécs’ten gelen Zsolnay çinileri! Güneş vurunca dam, tezgâhlardaki biberler kadar parlar.', 'Zsolnay tiles from Pécs! When the sun hits them, the roof shines as bright as the peppers on the stalls.']],
    ],
    [['Kürtősçünün sözü', 'The chimney-cake master’s saying'], ['Ateş sabırlıyı sever: acele eden yakar, bekleyen şekeri altına çevirir.', 'Fire loves the patient: whoever hurries burns it, whoever waits turns the sugar to gold.']],
  ),
  'Vatman Zsuzsa': talk(
    ['Szia! Ben Zsuzsa, iki numaralı tramvayın vatmanıyım. Her sabah Tuna kıyısında Parlamento’nun önünden geçerim.', 'Szia! I’m Zsuzsa, I drive tram number 2. Every morning I pass in front of the Parliament along the Danube.'],
    [
      [['Tuna’yı izlemekten hiç bıkmaz mısın?', 'Do you ever get tired of watching the Danube?'], ['Asla. Sabah gümüş, öğlen yeşil, akşam altın akar; her seferinde başka bir nehir.', 'Never. It flows silver in the morning, green at noon and gold in the evening; a different river every time.']],
      [['Tramvayın çanını kaç kez çalarsın?', 'How often do you ring the tram bell?'], ['Güvercinlerin yoldan çekilmesine yetecek kadar! Onlar da çanımı tanır artık.', 'Just enough for the pigeons to get out of the way! They know my bell by now.']],
      [['Alt rıhtımı su basınca ne olur?', 'What happens when the lower embankment floods?'], ['Tuna kabarınca alt yol kapanır, biz yukarıdan geçeriz. Nehir yatağına dönünce rıhtım yeniden açılır.', 'When the Danube rises, the lower road closes and we run up above. Once the river settles back, the embankment opens again.']],
    ],
    [['Vatmanın öğüdü', 'The tram driver’s advice'], ['Tuna her gün başka renkte akar; pencereden bakmayı unutma.', 'The Danube is a different colour every day; don’t forget to look out of the window.']],
  ),
}
