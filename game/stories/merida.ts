import { talk, type Talk } from './types'

/** Mérida: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MERIDA: Record<string, Talk> = {
  'Marquesitacı Wilberth': talk(
    ['Hoş geldin {rol}! Ben Wilberth. Gündüz uyurum, akşam bütün cadde benim arabamın başında buluşur.', 'Welcome, {rol}! I’m Wilberth. I sleep by day, and in the evening the whole avenue meets at my cart.'],
    [
      [['Tatlının içine neden peynir koyuyorsunuz?', 'Why put cheese in something sweet?'], ['Tuzlu peynir tatlıyı uyandırır. İlk ısırıkta şaşırırsın, ikincide gülersin, üçüncüde bir tane daha istersin.', 'Salty cheese wakes the sweet up. The first bite surprises you, the second makes you laugh, and after the third you order another.']],
      [['Hiç yılana marquesita sattınız mı?', 'Ever sold a marquesita to a serpent?'], ['Bir kez sıraya girdi. Kuyruğu öyle uzundu ki arkasındakiler eve gitti!', 'One joined the queue once. Its tail was so long that everybody behind it went home!']],
      [['Arabayı kimden devraldınız?', 'Who did you take the cart over from?'], ['Babamdan. Demirin sapında onun el izi var; ben de tam oradan tutarım, hamur başka türlü ince olmuyor.', 'From my father. His grip is worn into the handle of the iron. I hold it in the same place, or the wafer never comes out thin.']],
    ],
    [['Wilberth’in demiri', 'Wilberth’s iron'], ['İnce hamurun sırrı bastırmak değil, zamanında açmaktır.', 'The secret of a thin wafer is not pressing hard, but opening in time.']],
  ),
  'Hamakçı Doña Socorro': talk(
    ['Otur {rol}, ama sandalyeye değil. Ben Socorro; bu evde misafir hamağa oturur.', 'Sit down, {rol}, but not on a chair. I’m Socorro, and in this house guests get the hammock.'],
    [
      [['Bir hamak kaç günde biter?', 'How long does a hammock take?'], ['Küçüğü iki haftada, evlilik hamağı iki ayda. Komşular lafa gelirse üç ay!', 'Two weeks for a small one, two months for a wedding one. Three if the neighbours drop by to talk!']],
      [['Hamaktan hiç düştünüz mü?', 'Have you ever fallen out of one?'], ['Yetmiş yılda bir kez. Horoz öttü, ben de dansa kalktım sandım.', 'Once in seventy years. The rooster crowed and I thought it was time to dance.']],
      [['Renkleri nasıl seçiyorsunuz?', 'How do you choose the colours?'], ['İsteyene sorarım: en son nerede mutluydun? Deniz derse mavi, bahçe derse sarı. Kimse bilmiyorum demedi.', 'I ask whoever wants it: where were you last happy? If they say the sea, blue; if they say a garden, yellow. No one has ever said they don’t know.']],
    ],
    [['Socorro’nun düğümü', 'Socorro’s knot'], ['Tek ip kimseyi taşımaz. Yüzü bir arada, seni uyutur bile.', 'One thread holds nobody. A hundred together will even rock you to sleep.']],
  ),
}
