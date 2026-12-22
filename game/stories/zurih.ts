import { talk, type Talk } from './types'

/** Zürih: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ZURIH: Record<string, Talk> = {
  'Fondücü Ruedi': talk(
    ['Grüezi {rol}! Ben Ruedi. Kış yaz demem, garın önünde tencere kaynatırım; trenden inen soluğu burada alır.', 'Grüezi, {rol}! I’m Ruedi. Winter or summer I keep a pot bubbling outside the station; people step off the train and come straight here.'],
    [
      [['İyi fondünün sırrı ne?', 'What is the secret of a good fondue?'], ['İki peynir, bir diş sarımsak ve sabır. Hep aynı yöne değil, sekiz çizerek karıştırırsın; durursan dibi tutar, acele edersen peynir küser.', 'Two cheeses, a clove of garlic and patience. You don’t stir round and round, you draw a figure eight; stop and it catches, hurry and the cheese sulks.']],
      [['Ekmeğimi düşürürsem ne olur?', 'What happens if I drop my bread?'], ['Bir şarkı söylersin! Geçen kış bir bankacı üç kez düşürdü; o akşamdan beri koroda.', 'You sing us a song! Last winter a banker dropped his three times; he has been in the choir ever since.']],
      [['Bu saatin altında yıllar nasıl geçiyor?', 'What is it like to spend years under this clock?'], ['Kırmızı ibre her dakika tepede bir an durur, bilirsin. Ben de o anda başımı kaldırıp insanlara bakarım. Bir ömür, o küçük duruşlardan birikiyor.', 'The red hand stops for a moment at the top of every minute, you know. That is when I look up at the people. A whole life adds up out of those little pauses.']],
    ],
    [['Ruedi’nin tarifi', 'Ruedi’s recipe'], ['Tencerenin dibinde kalan çıtır kabuğu kimse tek başına yemez, sofradakilere pay edilir. En güzel lokma en sona kalandır.', 'Nobody eats the crisp crust at the bottom of the pot alone; it is shared around the table. The best bite is the one left till last.']],
  ),
  'Kasa Görevlisi Vreni': talk(
    ['İyi günler. Ben Vreni, otuz yıldır aşağıdaki kasaların nöbetindeyim. Merak etme, sırlarını sormam; yalnız ayağını silmeni isterim.', 'Good day. I’m Vreni, and I have minded the vaults downstairs for thirty years. Don’t worry, I never ask about secrets; I only ask you to wipe your feet.'],
    [
      [['İki kapı neden birlikte açılmıyor?', 'Why won’t the two gates open together?'], ['Çünkü ışık tek. Birine giderse öbürü karanlıkta kalır. Eski ustalar buna kilit demez, terbiye derdi: önce birini bitir, sonra ötekine geç.', 'Because there is only one light. If it goes to one, the other stays dark. The old masters didn’t call that a lock but good manners: finish with one before you turn to the next.']],
      [['Kasalarda altın mı var, çikolata mı?', 'Is it gold in the vaults, or chocolate?'], ['Altın diyenler çoktur. Ama yazın aşağısı serin olur, bizim kızların çikolatası da oraya iner. Bunu benden duymadın.', 'Most people say gold. But it stays cool down there in summer, and that is where our girls keep their chocolate. You didn’t hear it from me.']],
      [['Bunca sırrın başında beklemek ağır değil mi?', 'Isn’t it heavy, watching over so many secrets?'], ['İlk yıllar ağırdı. Sonra anladım: insanlar buraya çoğu zaman altın değil, eski bir mektup, bir yüzük getiriyor. Onları beklemek insana iyi geliyor.', 'In the first years it was. Then I understood that people mostly bring an old letter or a ring, not gold. It does you good to watch over those.']],
    ],
    [['Vreni’nin kuralı', 'Vreni’s rule'], ['Anahtarı alınca sevinme, çıkışın hâlâ açık mı diye dönüp bir bak.', 'Don’t cheer when you have the key; turn around first and see whether the way out is still open.']],
  ),
}
