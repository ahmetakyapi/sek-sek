import { talk, type Talk } from './types'

/** Valensiya: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_VALENSIYA: Record<string, Talk> = {
  'Portakalcı Amparo': talk(
    ['Bon dia {rol}! Ben Amparo. Elim portakal kokar, sesim pazarın öbür ucundan duyulur. Bir dilim al, yol uzun.', 'Bon dia, {rol}! I’m Amparo. My hands smell of oranges and my voice carries across the whole market. Take a slice, the road is long.'],
    [
      [['İyi portakalı nasıl seçersin?', 'How do you pick a good orange?'], ['Eline alırsın, ağır geliyorsa suyu boldur. Parlak olana değil, ağır olana güven.', 'Hold it in your hand; if it feels heavy, it is full of juice. Trust the heavy one, not the shiny one.']],
      [['Bu kubbenin altında hiç portakal atıp tuttun mu?', 'Ever juggled oranges under this dome?'], ['Üçünü çevirirdim! Dördüncü balıkçının tezgâhına düştü, o gün bugündür balığı bana indirimli satar ki bir daha denemeyeyim.', 'I could keep three in the air! The fourth landed on the fishmonger’s stall, and he has given me a discount ever since so I won’t try again.']],
      [['Pazar sabahları kaçta uyanır?', 'What time does the market wake up?'], ['Güneşten önce. Kasaları dizerken kimse konuşmaz, yalnız demir kubbe tık tık ısınır. En sevdiğim saat odur.', 'Before the sun. Nobody talks while we stack the crates; you only hear the iron dome ticking as it warms. It is my favourite hour.']],
    ],
    [['Amparo’nun kasası', 'Amparo’s crate'], ['Portakalı soyarken acele etme. Kabuğu tek parça çıkarsa o gün işlerin dönüp dolaşıp yoluna girer.', 'Don’t rush when you peel an orange. If the skin comes off in one piece, your day will come round right.']],
  ),
  'İpekçi Vicent': talk(
    ['Hoş geldin {rol}. Ben Vicent, ailem kuşaklardır ipekle uğraşır. Şu sütunlara bak: taşı iplik gibi bükmüşler.', 'Welcome, {rol}. I’m Vicent, and my family has worked with silk for generations. Look at these columns: they twisted stone like thread.'],
    [
      [['İpek burada nasıl satılırdı?', 'How was silk sold here?'], ['Tüccar kumaşı serer, söz verir, söz de yazıya geçerdi. Terazi düzgün, söz sağlam olacak; bu salonun kuralı buydu.', 'The merchant spread out the cloth and gave his word, and the word was written down. Honest scales and a firm word: that was the rule of this hall.']],
      [['Teraziye sen de çıktın mı hiç?', 'Have you ever stood on the scales yourself?'], ['Çıktım, karşı kefeye de yemekten dönen amcamı koydular. Ben tavana kadar yükseldim, manzara güzeldi.', 'I did, and they put my uncle on the other pan, fresh from lunch. I went all the way up to the ceiling. Lovely view.']],
      [['Bu zanaatta en zor olan nedir?', 'What is the hardest part of this craft?'], ['Elini hafif tutmak. İpek sert elden kaçar, insan da öyle.', 'Keeping a light hand. Silk slips away from a rough one, and so do people.']],
    ],
    [['Vicent’in ipliği', 'Vicent’s thread'], ['Bükülen iplik daha sağlam olur. Yolun kıvrılıyorsa üzülme, kopmasın diyedir.', 'Thread grows stronger when it is twisted. If your road bends, don’t fret; that is how it holds.']],
  ),
}
