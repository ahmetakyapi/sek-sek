import { talk, type Talk } from './types'

/** Tokyo: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_TOKYO: Record<string, Talk> = {
  'Taiyakici Genzō Usta': talk(
    ['Konnichiwa! Ben Genzō. Nakamise’nin girişindeki bu dar dükkânda otuz yıldır demir kalıpları çeviririm; sabah ilk tütsü yandığında ocağım çoktan ısınmış olur.', 'Konnichiwa! I’m Genzō. For thirty years I’ve been turning iron moulds in this narrow shop at the start of Nakamise; when the first incense is lit in the morning, my stove is already hot.'],
    [
      [['Taiyakiyi neden balık biçiminde yapıyorsunuz?', 'Why do you make taiyaki in the shape of a fish?'], ['Tai, yani kırmızı mercan balığı, bizde bayram yemeğidir; düğünde, yeni yılda sofraya konur. Herkes her gün o balığı alamaz, ama hamurdan olanı bir avuç bozuk paraya herkesin cebine sığar.', 'Tai, the red sea bream, is our festival fish; it is served at weddings and at New Year. Not everyone can buy that fish every day, but one made of batter fits into anyone’s pocket for a handful of coins.']],
      [['Başından mı yersiniz, kuyruğundan mı?', 'Do you eat it head first or tail first?'], ['Müşterilerimi ikiye ayırırım: baştan başlayanlar iyimserdir, kuyruktan başlayanlar sabırlı. Ben ortasından ısırırım; ustanın hakkı en sıcak yerdir!', 'I divide my customers in two: those who start at the head are optimists, those who start at the tail are patient. I bite it in the middle; the hottest part is the master’s right!']],
      [['Bu kalıpları size kim bıraktı?', 'Who left these moulds to you?'], ['Dükkânı kuran amcam. Kalıplar ondan kaldı, sapları elinin izinden kararmış. Her sabah önce onları yağlar, sonra kendime çay koyarım; sıra hiç değişmedi.', 'My uncle, who opened the shop. The moulds are his; the handles have gone dark from his grip. Every morning I oil them first and only then pour myself tea; the order has never changed.']],
    ],
    [['Genzō’nun sözü', 'Genzō’s saying'], ['Hamuru kalıbın köşesine dek doldur; kuyruğu boş kalan balık müşteriyi geri getirmez.', 'Fill the batter right into the corners of the mould; a fish with an empty tail never brings a customer back.']],
  ),
  'Çekçekçi Sōta': talk(
    ['Selam! Ben Sōta, Asakusa’nın en hızlı çekçekçisi. Arabamın iki tekerleği, benim de iki bacağım var; yokuşta ikisi de aynı nefesi ister.', 'Hi! I’m Sōta, the fastest rickshaw puller in Asakusa. My cart has two wheels and I have two legs; on a slope, both need the same breath.'],
    [
      [['Arabayı çekerken yolcuyla nasıl konuşuyorsunuz?', 'How do you talk to your passengers while you pull the cart?'], ['Omzumun üstünden, kısa kısa. Her köşede bir hikâye anlatırım: bir zamanlar şu nehirde iki balıkçı kardeşin ağına küçük bir heykel takılmış, tapınak onun için kurulmuş.', 'Over my shoulder, in short bursts. I tell a story at every corner: once, in that river, two fishermen brothers found a small statue caught in their net, and the temple was built for it.']],
      [['Hiç yolcunuz sizden hızlı koşmayı denedi mi?', 'Has a passenger ever tried to outrun you?'], ['Bir keresinde bir maratoncu inip yanımda koştu, Kaminarimon’a dek yarıştık. O kazandı, ama ben arabayı da çekiyordum; o yüzden berabere saydık!', 'Once a marathon runner got off and ran beside me, and we raced all the way to Kaminarimon. The runner won, but I was pulling the cart as well, so we called it a draw!']],
      [['Bu işe nasıl başladınız?', 'How did you start this work?'], ['Üniversitede bir yaz işi diye başladım, sonra Asakusa’nın sokaklarını sevdim. Sabah tapınağın kapısı açılmadan dükkân sahipleriyle selamlaşmak, bütün şehri tanımak gibi.', 'I started it as a summer job at university, then I fell for the streets of Asakusa. Greeting the shopkeepers in the morning before the temple gate opens is like getting to know the whole city.']],
    ],
    [['Sōta’nın öğüdü', 'Sōta’s advice'], ['Yokuşu sayma, adımını say; tepe kendiliğinden gelir.', 'Don’t count the hill, count your steps; the top comes on its own.']],
  ),
}
