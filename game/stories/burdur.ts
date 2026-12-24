import { talk, type Talk } from './types'

/** Burdur: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BURDUR: Record<string, Talk> = {
  'Ceviz Ezmecisi Raşit Usta': talk(
    ['Hoş geldin {rol}! Havanda ceviz dövüyorum, şerbeti de yeni kaynattım. Şu dilimi al, Burdur’un ceviz ezmesi yolda insanı güçlendirir.', 'Welcome, {rol}! I am pounding walnuts in the mortar and I have just boiled the syrup. Take this slice; Burdur walnut paste gives you strength on the road.'],
    [
      [['Ceviz ezmesi nasıl yapılır?', 'How is walnut paste made?'], ['Cevizi iyice döversin, irmikle karıştırırsın; şekeri kaynatıp üstüne döker, yoğurursun. Sabır ister: acele eden ezmenin yağını ayırır, tadı kaçar.', 'You pound the walnuts well and mix them with semolina, then boil the sugar, pour it over them and knead it all together. It takes patience: whoever hurries makes the oil separate and the taste is spoiled.']],
      [['Ezmeleri yola sen mi saçtın?', 'Did you scatter the paste along the road?'], ['Ben değil, aslan! Sagalassos’un taş aslanı yerinden kalkmış, tezgâhıma toslayıp kaçtı. Duvara çarpınca ya da yorulup çökünce yelesine bas, o zaman durulur.', 'Not me, the lion! The stone lion of Sagalassos has left its plinth, crashed into my stall and run off. Stomp its mane when it hits the wall or slumps down tired; then it calms down.']],
      [['Bu tezgâh ne zamandan beri burada?', 'How long has this stall been here?'], ['Dedemin dedesinden beri. Çarşı değişti, dükkânlar yenilendi, havan aynı havan. Dedem derdi ki ceviz kabuğunu kıran içini de hak eder.', 'Since my grandfather’s grandfather. The bazaar changed and the shops were renewed, but the mortar is the same mortar. My grandfather used to say that whoever cracks the shell earns what is inside.']],
    ],
    [['Ezmecinin Defteri', 'The Paste Maker’s Page'], ['Tatlı iş sabır ister. Defterine yaz: Burdur’da ceviz dövüle dövüle ezme olur. Sert kabuğun içinde en yumuşak tat saklıdır.', 'Sweet work takes patience. Write it down: in Burdur walnuts become paste by pounding. The softest taste hides inside the hardest shell.']],
  ),
  'Flamingo Gözcüsü Hülya Abla': talk(
    ['Şşş, yavaş! Dürbünümle flamingoları sayıyorum. Bak, şu pembe sürü; güzün yüzlercesi bu göle gelir. Sesini alçak tut, ürkmesinler.', 'Shh, slowly! I am counting the flamingos with my binoculars. Look, that pink flock; hundreds of them come to this lake in autumn. Keep your voice down so they do not take fright.'],
    [
      [['Flamingolar neden bu gölü seçiyor?', 'Why do the flamingos choose this lake?'], ['Burdur Gölü’nün suyu tuzlu ve sodalıdır, içinde flamingoların sevdiği minik canlılar bol olur. Dikkuyruk ördekleri de eskiden burada kışlardı; şimdi çok nadirler, birini görsem bayram ederim.', 'The water of Lake Burdur is salty and alkaline, full of the tiny creatures flamingos love. White-headed ducks used to winter here too; they are very rare now, and if I saw one I would jump for joy.']],
      [['Sen de tek ayak üstünde durabiliyor musun?', 'Can you stand on one leg too?'], ['Denedim, beş saniye! Flamingo saatlerce durur, ben iskeleye düştüm. O günden beri yerimi biliyorum: dürbün bende, denge onlarda.', 'I tried: five seconds! A flamingo stands for hours; I fell off the pier. Since then I know my place: I have the binoculars, they have the balance.']],
      [['Bu işi kaç yıldır yapıyorsun?', 'How many years have you done this?'], ['On iki kış oldu. Her sabah aynı saatte gelir, aynı kayaya otururum. Kuşlar beni tanımaz belki ama ben her yıl dönenleri tanırım.', 'Twelve winters now. Every morning I come at the same hour and sit on the same rock. The birds may not know me, but I know the ones that come back every year.']],
    ],
    [['Gözcünün Defteri', 'The Watcher’s Page'], ['Dikkat sessizlikten doğar. Defterine yaz: Burdur Gölü’nde bir sürüyü saymak için önce susmayı öğrenirsin.', 'Attention is born of silence. Write it down: on Lake Burdur, to count a flock you first learn to be quiet.']],
  ),
}
