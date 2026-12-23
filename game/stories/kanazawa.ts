import { talk, type Talk } from './types'

/** Kanazawa: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KANAZAWA: Record<string, Talk> = {
  'Temari Ustası Tomoe': talk(
    ['Ben Tomoe. Pirinç kabuğunu pamukla sararım, üstüne günlerce iplik dolarım; sonunda elimde küçük bir bahçe olur.', 'I’m Tomoe. I wrap rice husks in cotton and wind thread over them for days, until I’m holding a small garden.'],
    [
      [['Desenleri nereden biliyorsunuz?', 'How do you know the patterns?'], ['Topu önce dilimlere bölerim, bir dünya haritası gibi. Sonra iğne kendi yolunu hatırlar; bazen elim benden iyi ezberlemiş oluyor.', 'First I divide the ball into slices, like a globe. Then the needle remembers its own way; sometimes my hand has learned it better than I have.']],
      [['Bununla maç yapabilir miyiz?', 'Can we play a match with it?'], ['Yaparız, ama gol yiyen kaleci bütün ipliği baştan sarar. İlk yarı üç ay sürer, haberin olsun!', 'We can, but the keeper who lets one in winds all the thread again. The first half takes three months, I warn you!']],
      [['Sizin için en değerlisi hangisi?', 'Which one is dearest to you?'], ['Kızıma sardığım. Bir yerinde renk yanlış, sökmeye kıyamadım. O da hep oradan tutar.', 'The one I made for my daughter. One colour is wrong and I couldn’t bear to undo it. That is always where she holds it.']],
    ],
    [['Tomoe’nin ipliği', 'Tomoe’s thread'], ['İplik düğümlenirse çekme, geldiği yolu geri düşün. Topun da yolun da başı oradadır.', 'If the thread knots, don’t pull; think back along the way it came. That is where the ball begins, and the road too.']],
  ),
  'Balıkçı Kisaburo': talk(
    ['Kisaburo derler bana. Güneş doğmadan buz kırarım, güneş doğunca pazarlık. İkisi de el üşütür.', 'They call me Kisaburo. I break ice before sunrise and haggle after it. Both leave your hands cold.'],
    [
      [['Bugün ne tazesi var?', 'What’s fresh today?'], ['Kış geldiyse kar yengeci. Yanında tatlı karides, bir de sarıkuyruk. Denizimiz soğuk, balığımız yağlı, sözümüz kısadır.', 'If winter is here, snow crab. Then sweet shrimp, and yellowtail too. Our sea is cold, our fish is rich, and we keep our talk short.']],
      [['Yengeçler neden yan yürüyor?', 'Why do crabs walk sideways?'], ['Müşteriden kaçıyorlar da ondan. Düz yürüyen tek bir yengeç tanıdım, onu da ilk gelen aldı!', 'To dodge the customers, of course. I only ever knew one that walked straight, and the first shopper took it!']],
      [['Bu kadar yıl aynı tezgâhta mı?', 'All these years at the same stall?'], ['Dedem de burada dururdu. Taş değişti, çatı değişti, “irasshai” diye bağıran ses değişmedi. Bazen benim sesim mi onunki mi, bilemiyorum.', 'My grandfather stood here too. The floor changed, the roof changed, but the voice calling “irasshai” did not. Some days I can’t tell if it is mine or his.']],
    ],
    [['Kisaburo’nun terazisi', 'Kisaburo’s scales'], ['Balığın tazesi gözünden belli olur, yolun sağlamı da ışığından. İkisine de acele etmeden bak.', 'You know a fresh fish by its eye and a sound path by its light. Take your time looking at both.']],
  ),
}
