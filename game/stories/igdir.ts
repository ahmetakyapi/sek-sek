import { talk, type Talk } from './types'

/** Iğdır: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_IGDIR: Record<string, Talk> = {
  'Kayısıcı Ulvi Usta': talk(
    ['Hoş geldin {rol}! Tezgâhıma bak, Iğdır’ın kayısısı turuncu turuncu parlıyor. Bir tane al, tadına bak; sonra gidip kaçanları topla, olur mu?', 'Welcome, {rol}! Look at my stall; the apricots of Iğdır are glowing orange. Take one and taste it; then go and gather the runaways, will you?'],
    [
      [['Iğdır kayısısını ne tatlı yapar?', 'What makes the Iğdır apricot so sweet?'], ['Ovamız dağların arasında alçakta kalır, güneşi bol, kışı yumuşaktır. Aras’ın suyu da bahçelere can verir. Kayısı dalında olgunlaşır, bal gibi olur.', 'Our plain sits low between the mountains; it gets plenty of sun and the winter is mild. The water of the Aras gives life to the orchards too. The apricot ripens on the branch and turns sweet as honey.']],
      [['Kayısılar nasıl kaçtı?', 'How did the apricots run away?'], ['Ağrı Fırtınası yüzünden! Zirveden bir kar bulutu indi, tezgâhıma dolu yağdırdı. Kasa devrildi, rüzgâr da kayısıları dört yana savurdu. Bulutu seyrelince üstüne bas, benim yerime de bir tane bas!', 'Because of the Ağrı Storm! A snow cloud came down from the summit and rained hail on my stall. The crate tipped over and the wind blew the apricots every which way. Stomp it when its cloud thins out, and give it one from me too!']],
      [['Kayısıcılığı kimden öğrendin?', 'Who taught you the apricot trade?'], ['Rahmetli babamdan. Sabah ezanıyla bahçeye gider, öğlen bu tezgâhı kurardı; ben de yanında kasa taşırdım. Hep derdi ki “Kayısının en güzeli komşuya verilenidir.”', 'From my late father. He went to the orchard at the morning call to prayer and set up this very stall at noon; I carried the crates beside him. He always said, “The finest apricot is the one you give to your neighbour.”']],
    ],
    [['Kayısıcının Defteri', 'The Apricot Seller’s Page'], ['Güneş acele etmez, kayısı da. Defterine yaz: Iğdır’da kayısının tadı dalında bekleyene çıkar.', 'The sun is never in a hurry, nor is the apricot. Write it down: in Iğdır the apricot’s sweetness goes to the one who waits for it on the branch.']],
  ),
  'Bahçıvan Tülay': talk(
    ['Gel yavrum, gölgeye gel! Bahçeyi suluyordum, Aras bu sabah pek serin. Ağaçlarımın dalları kayısıyla eğildi, bak.', 'Come, dear, come into the shade! I was watering the orchard; the Aras is very cool this morning. Look how my trees bow under their apricots.'],
    [
      [['Aras nereden gelip nereye gidiyor?', 'Where does the Aras come from and where does it go?'], ['Erzurum’un dağlarından doğar, uzun bir yol yürür. Iğdır’ı sular, sınır boyunca akar, en sonunda Hazar Denizi’ne kavuşur. Kıyısında doğan bilir, Aras’ın sesi hiç susmaz.', 'It rises in the mountains of Erzurum and travels a long way. It waters Iğdır, flows along the border and finally reaches the Caspian Sea. Whoever is born on its bank knows the voice of the Aras never falls silent.']],
      [['İnekler kayısı yer mi?', 'Do the cows eat apricots?'], ['Yemez olur mu! Düşenleri kapmak için ağacın dibinde beklerler. Ben de onlara kızarım ama sonra en sulusunu ben veririm. Sütleri de tatlanır, belki ondandır.', 'Of course they do! They wait under the tree to snatch the fallen ones. I scold them, but then I give them the juiciest myself. Maybe that is why their milk tastes sweet.']],
      [['Bahçeyi kim dikti?', 'Who planted the orchard?'], ['İlk fidanları dedem dikti, ben de çocukken yanında su taşırdım. Şimdi o ağaçlar benden yaşlı. Her bahar çiçek açınca dedemi anarım.', 'My grandfather planted the first saplings, and as a child I carried water beside him. Now those trees are older than I am. Every spring, when they blossom, I remember my grandfather.']],
    ],
    [['Bahçıvanın Defteri', 'The Gardener’s Page'], ['Ağaç diken, gölgesini görmese de diker. Defterine yaz: Iğdır’da her kayısı ağacının bir dedesi vardır.', 'Whoever plants a tree plants it even if they never sit in its shade. Write it down: in Iğdır every apricot tree has a grandfather.']],
  ),
}
