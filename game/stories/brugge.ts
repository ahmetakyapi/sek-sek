import { talk, type Talk } from './types'

/** Brugge: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BRUGGE: Record<string, Talk> = {
  'Dantelci Machteld': talk(
    ['Hoş geldin {rol}! Ben Machteld. Elli yıldır makara şıkırdatırım; komşular saatin yerine beni dinler.', 'Welcome, {rol}! I’m Machteld. I have been clicking bobbins for fifty years; the neighbours listen to me instead of the clock.'],
    [
      [['Bir dantel ne kadar sürer?', 'How long does a piece of lace take?'], ['Avucun kadarı bir hafta ister. Acelem olsaydı kazak örerdim.', 'One the size of your palm wants a week. If I were in a hurry, I would knit jumpers.']],
      [['Makaralar hiç karışmıyor mu?', 'Do the bobbins never get tangled?'], ['Karışmaz olur mu! Bir kere kedi yastığa atladı, ortaya yepyeni bir desen çıktı. Adını “Kedi” koydum, en çok o satıldı.', 'Of course they do! Once the cat jumped on the pillow and a brand new pattern came out. I called it “The Cat”. It was my best seller.']],
      [['Bu işi size kim öğretti?', 'Who taught you this?'], ['Büyükannem. Gözleri görmez olunca da örmeye devam etti. “İplik parmağa sorar” derdi, “göze değil.”', 'My grandmother. She went on making lace even when she could no longer see. “The thread asks the fingers,” she used to say, “not the eyes.”']],
    ],
    [['Machteld’in yastığı', 'Machteld’s pillow'], ['Söküp yeniden bağlamak hata değildir; dantelin yarısı budur.', 'Undoing and tying again is not a mistake; it is half of lacemaking.']],
  ),
  'Kanal Kaptanı Joost': talk(
    ['Atla {rol}, yer var! Ben Joost. Bu kanalı gözüm kapalı giderim ama köprüler izin vermiyor.', 'Hop in, {rol}, there is room! I’m Joost. I could do this canal with my eyes shut, but the bridges will not allow it.'],
    [
      [['Rozenhoedkaai ne demek?', 'What does Rozenhoedkaai mean?'], ['Eskiden burada tespih satılırmış, adı oradan. Ondan önce de tuz gemileri yanaşırmış. Yani rıhtım önce tuzluymuş, sonra tatlılaşmış.', 'Rosaries were sold here once, and the name comes from that. Before then the salt boats tied up at this spot. So the quay was salty first and turned sweet later.']],
      [['Tekneniz neden yarıda duruyor?', 'Why does your boat stop halfway?'], ['Çünkü çay saatim orada başlıyor. Yıllardır kimse itiraz etmedi, kuğular bile.', 'Because that is where my tea break begins. Nobody has objected in years, not even the swans.']],
      [['En çok hangi saati seversiniz?', 'Which hour do you like best?'], ['Sabahın ilk turunu. Su dümdüzken şehir iki tanedir, ben ikisinin arasından geçerim.', 'The first trip of the morning. When the water is flat there are two cities, and I pass between them.']],
    ],
    [['Joost’un dümeni', 'Joost’s tiller'], ['Kanal seni yarı yola kadar götürür; öbür yarısı hikâyendir.', 'A canal takes you halfway; the other half is your story.']],
  ),
}
