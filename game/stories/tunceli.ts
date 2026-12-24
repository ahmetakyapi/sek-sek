import { talk, type Talk } from './types'

/** Tunceli: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_TUNCELI: Record<string, Talk> = {
  'Arıcı Sıtkı Usta': talk(
    ['Hoş geldin {rol}! Kovanları yaylaya taşıdım, arılar dağ çiçeklerinden yeni döndü. Şu peteğin ucundan bir parmak al; Munzur’un balı yolunu tatlandırır.', 'Welcome, {rol}! I have carried the hives up to the pasture and the bees have just come back from the mountain flowers. Take a fingertip from the edge of this comb; Munzur honey sweetens your road.'],
    [
      [['Munzur balı neden bu kadar yoğun?', 'Why is Munzur honey so thick?'], ['Arılar yüzlerce yabani çiçeğe konar, yaylada kekik, geven, dağ lalesi ne varsa. Yükseklik ve serin gece balı koyulaştırır. Kaşığını daldır, akmaz, yavaş yavaş süzülür.', 'The bees visit hundreds of wildflowers on the pasture: thyme, milkvetch, mountain tulips, whatever there is. The altitude and the cool nights make the honey thick. Dip your spoon in; it does not run, it slides down slowly.']],
      [['Kovanlar hiç başına iş açtı mı?', 'Have the bees ever stung you?'], ['Açmaz olur mu! Ama suç arıda değil, keçide. Dağ keçisinin biri kovanları devirdi, şimdi meydanda boynuzlarıyla herkese toslayıp duruyor. Soluk soluğa kalıp başını eğince sırtına bas.', 'Of course they have! But don’t blame the bees, blame the goat. One wild goat knocked over the hives and now it is charging everyone in the square with its horns. When it is out of breath and lowers its head, stomp its back.']],
      [['Arıcılığı kimden öğrendin?', 'Who passed this craft down to you?'], ['Babamdan. Her bahar kovanları sırtlayıp dağa çıkardık, güzün inerdik. Babam derdi ki arıyı dinleyen dağı da anlar; arı nereye konarsa orada su da vardır, çiçek de.', 'From my father. Every spring we carried the hives up the mountain on our backs and came down in autumn. My father used to say that whoever listens to the bees understands the mountain too; wherever a bee lands, there is water and there are flowers.']],
    ],
    [['Arıcının Defteri', 'The Beekeeper’s Page'], ['Tatlılık emekle birikir. Defterine yaz: Tunceli’de bir kavanoz bal için arılar binlerce çiçeğe konar. Dağın bütün baharı tek bir kaşıkta durur.', 'Sweetness gathers through work. Write it down: in Tunceli the bees visit thousands of flowers for a single jar of honey. The mountain’s whole spring sits in one spoonful.']],
  ),
  'Pınarcı Güler Teyze': talk(
    ['Gel yavrum, gel! Gözeden su doldurdum, buz gibi. Bir avuç iç, yorgunluğun gider. Ama ıslak taşlara dikkat et, buralar kaygandır.', 'Come, dear, come! I have filled my jug at the spring and the water is ice cold. Drink a handful and your tiredness will go. But watch the wet stones, it is slippery here.'],
    [
      [['Bu sular nereden geliyor?', 'Where does this water come from?'], ['Derler ki Munzur adlı bir çobanın sütü dökülmüş, döküldüğü yerlerden bu gözeler kaynamış. Dağın karları da erir, kayaya süzülür, buradan fışkırır. Munzur Çayı buradan doğar. Yaz kış aynı soğuklukta akar.', 'They say a shepherd called Munzur spilled his milk, and springs rose wherever it fell. The mountain snows melt too, seep into the rock and burst out here. The Munzur stream is born here. It flows just as cold in summer as in winter.']],
      [['Hiç gözeye düştün mü?', 'Have you ever fallen into a spring?'], ['Düşmez olur muyum, bir kere testimi kurtarayım derken! Su o kadar soğuktu ki nefesim kesildi. Düşersen hemen yüz, uzun kalma; su derin değil ama buz gibi.', 'Of course, once while saving my jug! The water was so cold it took my breath away. If you fall in, swim right away and do not stay long; it is not deep, but it is ice cold.']],
      [['Gözelerden sonra yol nereye gider?', 'What lies further along the road?'], ['Munzur Vadisi, yavrum. Kayalar iki yanda göğe yükselir, aralarında dar bir yol kalır. Duvardan duvara sekersen çıkarsın; halatlar da sana yardım eder.', 'The Munzur Valley, dear. The rocks rise to the sky on both sides with a narrow path between them. If you jump from wall to wall you will get out; the ropes will help you too.']],
    ],
    [['Pınarcının Defteri', 'The Spring Keeper’s Page'], ['Su kayayı deler, sabırla. Defterine yaz: Tunceli’de kar dağın içinden geçip pınar olur. Yavaş giden su da denize varır.', 'Water pierces rock, with patience. Write it down: in Tunceli the snow passes through the mountain and becomes a spring. Slow water reaches the sea as well.']],
  ),
}
