import { talk, type Talk } from './types'

/** Ushuaia: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_USHUAIA: Record<string, Talk> = {
  'Vinççi Rogelio': talk(
    ['Hoş geldin {rol}! Ben Rogelio. Bu vinci otuz yıldır kullanırım; en ağır kaldırdığım şey bir pazartesiydi.', 'Welcome, {rol}! I’m Rogelio. I have worked this crane for thirty years; the heaviest thing I ever lifted was a Monday.'],
    [
      [['Gemiler nereye gidiyor?', 'Where do the ships go?'], ['Çoğu Antarktika’ya. Giderken herkes şapkasını tutar, dönerken herkes susar. Öyle bir beyazlık, insanın sözünü alıyor.', 'Mostly to Antarctica. On the way out everyone holds on to their hat, and on the way back everyone is quiet. A white like that takes your words away.']],
      [['Horozlar gerçekten söz dinliyor mu?', 'Do the weathercocks really obey?'], ['Dinler, ama yalnız son söyleneni! İki kere değersen iki kere inanır.', 'They do, but only the last thing they were told! Touch one twice and it believes you twice.']],
      [['Hiç başka yere gitmek istediniz mi?', 'Did you ever want to go somewhere else?'], ['Bir kez gittim, kuzeye. Rüzgâr yoktu, uyuyamadım. Kızım telefonu pencereye tuttu, buranın sesini dinleyince uyudum.', 'I went once, up north. There was no wind and I could not sleep. My daughter held the phone to the window, and when I heard this place I slept.']],
    ],
    [['Rogelio’nun vinci', 'Rogelio’s crane'], ['Rüzgârla kavga edilmez; ama nereye gittiği sorulabilir.', 'You cannot fight the wind, but you can ask where it is going.']],
  ),
  'Kanal Rehberi Ailén': talk(
    ['Merhaba {rol}! Ben Ailén. Kanalda yol gösteririm; martılar da gösterir ama onlar hep balığa çıkar.', 'Hello, {rol}! I’m Ailén. I show people the way on the channel. The gulls do too, but theirs always leads to fish.'],
    [
      [['Kanala neden Beagle deniyor?', 'Why is it called the Beagle Channel?'], ['Eskiden burayı haritalayan bir geminin adı. Charles Darwin de o gemiyle gelmişti. Ama Yaganlar kanolarıyla burada çok daha önceden vardı.', 'It is the name of a ship that charted these waters. Charles Darwin came on it too. But the Yagan people were here in their canoes long before that.']],
      [['Foklar hep böyle uyur mu?', 'Do the seals always sleep like this?'], ['Uyumuyorlar, düşünüyorlar! Düşünürken horluyorlar, o kadar.', 'They are not sleeping, they are thinking! They just snore while they think.']],
      [['Bu işi kimden öğrendin?', 'Who did you learn this from?'], ['Büyükannemden. Suyun rengine bakıp havayı söylerdi. Ben hâlâ önce suya, sonra telefona bakarım.', 'My grandmother. She could tell the weather from the colour of the water. I still look at the water first and my phone second.']],
    ],
    [['Ailén’in küreği', 'Ailén’s paddle'], ['Batan bir şeyin üstünde düşünme; önce sek, sonra düşün.', 'Do not think while standing on something that sinks; hop first, think later.']],
  ),
}
