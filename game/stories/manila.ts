import { talk, type Talk } from './types'

/** Manila: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_MANILA: Record<string, Talk> = {
  'Buzcu Corazon': talk(
    ['Mabuhay, yolcu! Ben Corazon. Surların dibinde buz rendelerim; sıcak bastı mı bütün mahalle bana uğrar.', 'Mabuhay, traveller! I’m Corazon. I shave ice at the foot of the walls, and when the heat comes the whole neighbourhood drops by.'],
    [
      [['Bir kâseye kaç şey koyuyorsun?', 'How many things go into one bowl?'], ['Elimde ne varsa! Fasulye, muz, Hindistan cevizi, jöle, en üste mor yam. Sırası önemlidir, yoksa buz erken erir; ama yerken hepsini karıştırırsın.', 'Whatever I have! Beans, banana, coconut, jelly, and purple yam on top. The order matters, or the ice melts too soon, but you mix it all when you eat.']],
      [['Buz erimeden yetişen oldu mu?', 'Has anyone ever beaten the melting ice?'], ['Torunum, bir kaşıkta! Sonra yarım saat alnını tuttu. O günden beri halo-haloya saygıyla yaklaşır.', 'My grandson, in one spoonful! Then he held his forehead for half an hour. He has treated halo-halo with respect ever since.']],
      [['Bu tezgâh ne zamandır burada?', 'How long has this stall been here?'], ['Annem açtı. Depremde sur çatladı, tezgâh ayakta kaldı; ertesi gün buz bulduk, yine rendeledik. İnsan üzgünken de serin bir şey ister.', 'My mother opened it. An earthquake cracked the wall, but the stall stood; the next day we found ice and shaved it again. People want something cool even when they are sad.']],
    ],
    [['Corazon’un kâsesi', 'Corazon’s bowl'], ['Kat kat dizmeyi bil, karıştırmaktan korkma.', 'Learn to stack the layers, and never fear the mixing.']],
  ),
  'Kale Bekçisi Isidro': talk(
    ['Hoş geldin. Ben Isidro, bu kalenin anahtarlarını taşırım; gerçi buradaki en iyi kapıcı nehrin kendisidir.', 'Welcome. I’m Isidro and I carry the keys of this fort, though the best doorkeeper here is the river itself.'],
    [
      [['Suyun ne zaman yükseleceğini nasıl biliyorsun?', 'How do you know when the water will rise?'], ['Duvardaki yosuna bakarım, bir de taşın sesine. Su gelmeden önce taş hafifçe iç çeker. Dinlemeyi öğrenen ıslanmaz.', 'I look at the moss on the wall and listen to the stone. Just before the water comes, the stone gives a small sigh. Whoever learns to listen stays dry.']],
      [['Geceleri burada tek başına sıkılmıyor musun?', 'Don’t you get lonely here at night?'], ['Tek başıma mı? Duvarda iri bir kertenkele yaşar, her gece “tuko, tuko” diye bağırır. Ben de ona “Buradayım!” derim, nöbeti böyle paylaşırız.', 'Alone? A big gecko lives in the wall and calls “tuko, tuko” every night. I answer “Still here!”, and that is how we share the watch.']],
      [['Burada en çok neyi anlatmak istersin?', 'What do you most like to tell people here?'], ['Rizal’in son gecesinde yazdığı şiiri. Küçük bir ispirto ocağının içine saklayıp kız kardeşine vermiş. Kalın duvarlar bir kâğıdı tutamamış.', 'The poem Rizal wrote at the very end. He hid it inside a small alcohol stove and gave it to his sister. These thick walls could not hold a single sheet of paper.']],
    ],
    [['Isidro’nun anahtarı', 'Isidro’s key'], ['Yolunu kesen su, beklemeyi bilene merdiven olur.', 'The water that blocks your way becomes a ladder for those who can wait.']],
  ),
}
