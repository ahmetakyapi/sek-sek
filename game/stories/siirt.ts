import { talk, type Talk } from './types'

/** Siirt: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_SIIRT: Record<string, Talk> = {
  'Büryancı Şeyhmus Usta': talk(
    ['Hoş geldin {rol}! Kuyunun kapağını az önce kapadım, kuzu içeride asılı, közün üstünde ağır ağır pişiyor. Sabaha büryan hazır olur.', 'Welcome, {rol}! I have just closed the lid of the pit; the lamb is hanging inside, cooking slowly over the embers. By morning the büryan will be ready.'],
    [
      [['Büryan nasıl pişer?', 'How is büryan cooked?'], ['Yere derin bir kuyu kazarız, dibinde odunu köz yaparız. Kuzuyu kancalara asar, kuyunun ağzını kapatırız; saatlerce kendi buharında pişer. Dışı kıtır olur, içi lokum gibi.', 'We dig a deep pit in the ground and burn the wood down to embers at the bottom. We hang the lamb on hooks and seal the mouth of the pit; it cooks in its own steam for hours. The outside turns crisp, the inside soft as Turkish delight.']],
      [['Fıstıklar nasıl dağıldı?', 'How did the pistachios get scattered?'], ['Büryan Kuyusu yüzünden! Fırınım uyandı, ağzından köz püskürttü, ben de kaçarken fıstık çuvalını devirdim. Közü sönüp soluklanınca kapağına bas, benim yerime de bir tane bas.', 'Because of the Büryan Pit! My oven woke up and spat embers from its mouth, and as I ran I knocked over the sack of pistachios. Stomp its lid when its embers die down and it stops for breath, and give it one from me too.']],
      [['Bu işi kimden öğrendin?', 'Who taught you this craft?'], ['Babamdan, o da dedesinden. Babam derdi ki “Kuyuya sabırla bakan aç kalmaz.” Hâlâ her sabah kapağı açmadan önce bir dua ederim.', 'My father, and he learned it from his grandfather. My father used to say, “Whoever watches the pit with patience never goes hungry.” I still say a prayer every morning before I open the lid.']],
    ],
    [['Büryancının Defteri', 'The Büryan Maker’s Page'], ['Ateşin acelesi olmaz. Defterine yaz: Siirt’te büryan sabahı bekler, misafir de büryanı.', 'Fire is never in a hurry. Write it down: in Siirt the büryan waits for morning, and the guest waits for the büryan.']],
  ),
  'Botan Kayıkçısı Rezan': talk(
    ['Heyy, kıyıya gel! Kayığımı bağladım, bugün Botan’ın suyu zümrüt gibi. Karşıya geçeceksen önce yüzmeyi, sonra halatı bil.', 'Hey, come to the bank! I have tied up my boat; today the Botan is green as emerald. If you are crossing, know how to swim first and then how to hold a rope.'],
    [
      [['Botan nereye akıyor?', 'Where does the Botan flow to?'], ['Doğudaki dağlardan iner, kanyonların arasından kıvrıla kıvrıla akar, sonunda Dicle’ye kavuşur. Vadinin duvarları öyle yüksektir ki öğlen bile bir yanı gölgede kalır.', 'It comes down from the mountains in the east, winds between the canyons and finally joins the Tigris. The valley walls are so high that even at noon one side stays in shadow.']],
      [['Hiç suya düştün mü?', 'Have you ever fallen in?'], ['Düşmek mi? Ben suya düşmem, su bana gelir! Bir keresinde kayıktan balık tutarken uzandım, kayık gitti, ben kaldım. Kıyıya yüzdüm, kayık da beni orada bekliyordu.', 'Fall in? I never fall into the water; the water comes to me! Once I leaned out of the boat to catch a fish; the boat drifted off and I stayed behind. I swam to the bank, and there was the boat, waiting for me.']],
      [['Vadide yaşamak nasıl?', 'What is life like in the valley?'], ['Sessiz ve geniş. Kekliklerin sesiyle uyanırız, akşam kayalar kızıla boyanır. Dedem derdi ki, bu suyu tanıyan acele etmez; ben de öyle büyüdüm.', 'Quiet and wide. We wake to the call of the partridges, and in the evening the rocks turn red. My grandfather used to say that whoever knows this water never hurries; that is how I grew up.']],
    ],
    [['Kayıkçının Defteri', 'The Boatman’s Page'], ['Derin su korkutur, tanıyanı taşır. Defterine yaz: Siirt’te Botan’ı geçen önce suyun rengine bakar.', 'Deep water frightens, but it carries the one who knows it. Write it down: in Siirt whoever crosses the Botan first looks at the colour of the water.']],
  ),
}
