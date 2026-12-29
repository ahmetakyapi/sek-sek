import { talk, type Talk } from './types'

/** Brüksel: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_BRUKSEL: Record<string, Talk> = {
  'Waffle Ustası Josiane': talk(
    ['Ben Josiane. Demirlerim sabah altıda ısınır; meydanın çanları çalınca ilk waffle hazırdır.', 'I’m Josiane. My irons are hot by six in the morning; when the bells of the square ring, the first waffle is ready.'],
    [
      [['Kaç çeşit waffle var?', 'How many kinds of waffle are there?'], ['Bizde en çok ikisi bilinir. Brussels usulü hafif ve dikdörtgendir, Liège usulünün hamuruna inci şeker girer, kızarınca karamel olur. Hangisi iyi diye sorma, iki şehrin arasını açma.', 'Two are best known here. The Brussels kind is light and rectangular; the Liège kind has pearl sugar in the dough that turns to caramel. Don’t ask which one is better, or you will set two cities quarrelling.']],
      [['Yanlış çana dokunursam bana güler misin?', 'Will you laugh if I touch the wrong bell?'], ['Gülerim, sonra bir waffle uzatırım. Çanlar kızmaz, sırayı baştan başlatır; sen de panoya bir daha bakarsın.', 'I will, and then I’ll hand you a waffle. The bells don’t get angry, they just start the order over, and you take another look at the board.']],
      [['Bu meydanda çalışmak nasıl bir duygu?', 'What is it like to work on this square?'], ['Her taşı bir loncanın emeği. Meydan bir kez yıkıldı, ustalar birkaç yılda yeniden kurdu. Ben de sabahları tezgâhımı açarken onlara selam veririm.', 'Every stone is the work of a guild. The square was destroyed once and the craftsmen rebuilt it in a few years. I greet them each morning when I open my stall.']],
    ],
    [['Josiane’ın tarifi', 'Josiane’s recipe'], ['Demir iyice ısınmadan hamuru dökme: acele eden, yapışanı kazır.', 'Don’t pour the batter before the iron is hot: whoever hurries ends up scraping.']],
  ),
  'Dantelci Godelieve': talk(
    ['Ben Godelieve. Bu cam çatının altında dantel satarım; vitrinimdeki en eski parça büyükannemin işidir.', 'I’m Godelieve. I sell lace under this glass roof; the oldest piece in my window was made by my grandmother.'],
    [
      [['Dantel nasıl örülür?', 'How is lace made?'], ['Bizimki yastığın üstünde, küçük makaralarla örülür. İplikler hep aynı sırayla yer değiştirir. Bir sırayı şaşırırsan söker, oradan yeniden başlarsın.', 'Ours is worked on a pillow with little bobbins. The threads always change places in the same order. If you miss a step you undo it and start again from there.']],
      [['Kepengi neden üst kattan açıyorsunuz?', 'Why do you open the shutter from upstairs?'], ['Biri tembellik etmesin diye! Şaka bir yana, plaka yukarıda kalmış; basınca aşağısı açılır, yukarısı kapanır. Bir ip çekersin, iki düğüm oynar.', 'So that nobody gets lazy! Joking aside, the plate simply stayed up there; step on it and downstairs opens while upstairs closes. You pull one thread and two knots move.']],
      [['Bu işi kimden öğrendin?', 'Who taught you this craft?'], ['Büyükannemden. Gözleri görmez olduğunda bile parmakları sırayı bilirdi. Ben de şimdi komşunun kızına öğretiyorum.', 'My grandmother. Even when her eyes failed, her fingers knew the order. Now I am teaching my neighbour’s daughter.']],
    ],
    [['Godelieve’in sözü', 'Godelieve’s saying'], ['Güzel desen, sabırla tekrarlanan küçük sıradır.', 'A fine pattern is a small order, patiently repeated.']],
  ),
}
