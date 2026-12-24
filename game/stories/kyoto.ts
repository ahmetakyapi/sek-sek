import { talk, type Talk } from './types'

/** Kyoto: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KYOTO: Record<string, Talk> = {
  'Yatsuhashici Genzo Usta': talk(
    ['Irasshaimase! Ben Genzo. Fushimi Inari’nin yolundaki dükkânımda otuz yıldır yatsuhashi yoğururum; tarçın kokusunu alan ziyaretçi tezgâhımın önünde mutlaka durur.', 'Irasshaimase! I’m Genzo. For thirty years I’ve kneaded yatsuhashi in my shop on the road to Fushimi Inari; any pilgrim who catches the smell of cinnamon is sure to stop at my counter.'],
    [
      [['Hamuru neden ince ince açıyorsunuz?', 'Why do you roll the dough out so thin?'], ['Pişmemiş yatsuhashi kâğıt gibi ince olmalı ki fasulye ezmesini sarınca yırtılmasın, ağızda da eriyip gitsin. Kalın açarsam lastik gibi olur; oklavayı üç kez, hep aynı yöne sürerim.', 'Unbaked yatsuhashi has to be as thin as paper, so it doesn’t tear when it wraps the bean paste and so it melts in your mouth. If I roll it thick it turns rubbery; I run the rolling pin three times, always the same way.']],
      [['Tilkiler de yatsuhashi sever mi?', 'Do the foxes like yatsuhashi too?'], ['Tapınağın tilkileri kızarmış tofuya düşkündür derler, ama benim tezgâhın önündeki taş tilki her sabah tarçın kokusuna bir kulağını çevirir. Ben öyle görüyorum, kimse inanmıyor.', 'They say the shrine foxes are fond of fried tofu, but the stone fox in front of my counter turns one ear towards the smell of cinnamon every morning. That’s what I see, anyway, though nobody believes me.']],
      [['Bu tarifi size kim emanet etti?', 'Who entrusted you with this recipe?'], ['Dükkânın eski sahibi, çocuğu olmayan yaşlı bir ustaydı. Tarifi kâğıda yazmadı; her sabah yanında yoğurdum, bir gün oklavayı elime verip “artık sen” dedi.', 'The shop’s previous owner, an old master with no children. The recipe was never written down; I kneaded alongside every morning, and one day the old master handed me the rolling pin and said, “it’s yours now”.']],
    ],
    [['Genzo’nun sözü', 'Genzo’s saying'], ['Hamur aceleyi sevmez; ince açılan sabırla açılır.', 'Dough doesn’t like a hurry; what is rolled thin is rolled with patience.']],
  ),
  'Rikşacı Rentaro': talk(
    ['Selam! Ben Rentaro. Arashiyama’da rikşa çekerim; sabah Togetsukyō Köprüsü’nden başlar, akşam bambu ormanının ucunda biterim, bacaklarım yolu ezbere bilir.', 'Hi! I’m Rentaro. I pull a rickshaw in Arashiyama; I start in the morning at the Togetsukyō Bridge and finish in the evening at the far end of the bamboo grove, and my legs know the way by heart.'],
    [
      [['Bambular neden o kadar uzun boylu?', 'Why is the bamboo so tall?'], ['Bambu aslında bir ottur ama ağaçtan hızlı büyür; ilkbaharda bazı filizler bir günde bir metreye yakın uzar. Dibinden bakınca gökyüzü yeşil bir şerit gibi kalır.', 'Bamboo is a kind of grass, but it grows faster than a tree; in spring some shoots stretch nearly a metre in a single day. Look up from the bottom and the sky is just a green ribbon.']],
      [['Rikşayı çekerken hiç yoruldun mu?', 'Have you ever got tired pulling the rickshaw?'], ['Yokuşta yolcum fazla öğle yemeği yediyse! Şaka bir yana, iyi bir rikşacı terlemez, sadece gülümser; terlediğimi görürsen bil ki yemeği ben yemişim.', 'On the hill, if my passenger had too big a lunch! Jokes aside, a good rickshaw puller doesn’t sweat, only smiles; if you see me sweating, it means I had the big lunch.']],
      [['Ormanda yürürken nelere dikkat etmeliyim?', 'What should I be careful about when walking in the grove?'], ['Bambulara isim kazıma, gövdelerine dokunup eğme; yara açılırsa kurur. Sabah erken gel, rüzgârı dinle. Bu ormana bin yıldır biri bakıyor, biz de sırayla bakıyoruz.', 'Don’t carve names into the bamboo or bend the stalks; a wound makes them dry out. Come early in the morning and listen to the wind. Someone has looked after this grove for a thousand years, and now it’s our turn.']],
    ],
    [['Rentaro’nun öğüdü', 'Rentaro’s advice'], ['Rüzgâra direnen bambu kırılır; eğilen, doğrulup yine göğe bakar.', 'Bamboo that fights the wind snaps; bamboo that bends straightens up and looks at the sky again.']],
  ),
}
