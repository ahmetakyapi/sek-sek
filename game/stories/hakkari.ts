import { talk, type Talk } from './types'

/** Hakkari: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_HAKKARI: Record<string, Talk> = {
  'Kilimci Lokman Usta': talk(
    ['Hoş geldin {rol}! Medresenin avlusunda tezgâhımı kurdum, kilimin kenar motifini dokuyorum. Şu desene bak: koçboynuzu, bereket demektir.', 'Welcome, {rol}! I have set up my loom in the madrasa courtyard and I am weaving the border of a kilim. Look at this pattern: the ram’s horn, it means abundance.'],
    [
      [['Bu motiflerin anlamı ne?', 'What do these motifs mean?'], ['Her birinin bir adı var. Koçboynuzu güç ve bereket demektir. Lüleper yörenin nilüferine benzer; gülsaryanın adını da “Sarya’nın gülü” diye açıklarlar. Kilimi okumayı bilen dokuyanın hikâyesini de okur.', 'Each one has a name. The ram’s horn is strength and abundance. Lüleper looks like the water lilies that grow here, and gülsarya, they say, means “Sarya’s rose”. Whoever can read a kilim can read the weaver’s story too.']],
      [['Kilimler nasıl yola saçıldı?', 'How did the kilims end up along the road?'], ['Ters Lale yüzünden! Dağda açan dev lale uyanmış, gözyaşlarıyla tezgâhımı ıslattı, ben de kilimleri kurusun diye serdim, rüzgâr yamaçlara taşıdı. Boynunu büküp soluklanınca taç yapraklarına bas.', 'Because of the Upside-Down Tulip! The giant tulip on the mountain has woken and soaked my loom with its tears, so I laid the kilims out to dry and the wind carried them up the slopes. Stomp its petals when it bows its head to catch its breath.']],
      [['Kilimciliği kimden öğrendin?', 'Who handed this craft down to you?'], ['Ninemden. Erkek çocuk tezgâha oturmaz derlerdi, ninem güldü, “Parmağı olan dokur” dedi. Şimdi köyde ondan öğrendiğim desenleri ben öğretiyorum.', 'From my grandmother. People said boys do not sit at the loom; my grandmother laughed and said, “Whoever has fingers can weave.” Now I teach the village the patterns I learned from her.']],
    ],
    [['Kilimcinin Defteri', 'The Kilim Weaver’s Page'], ['Desen kuşaktan kuşağa geçer. Defterine yaz: Hakkâri’de her kilim bir dildir; motifini bilen dokuyanı tanır.', 'A pattern passes from generation to generation. Write it down: in Hakkâri every kilim is a language; whoever knows its motifs knows the weaver.']],
  ),
  'Zap Salcısı Serhat': talk(
    ['Heyy, buraya! Salımı kıyıya bağladım, Zap bugün coşkun. Karşıya geçeceksen halatlara güven, suya değil.', 'Hey, over here! I have tied my raft to the bank; the Zap is wild today. If you are crossing, trust the ropes, not the water.'],
    [
      [['Zap Suyu nereye akıyor?', 'Where does the Zap flow to?'], ['Dağların arasından kıvrıla kıvrıla güneye iner, en sonunda Dicle’ye kavuşur. Baharda karlar erir, su köpürür, sesi vadinin tepesinden duyulur.', 'It winds south between the mountains and finally joins the Tigris. In spring the snows melt and the water foams; you can hear it from the top of the valley.']],
      [['Salın hiç devrildi mi?', 'Has your raft ever capsized?'], ['Üç kere! Birinde kendimi aşağıdaki köyde buldum, köylüler bana çay ikram etti. O gün öğrendim: suya kızmayacaksın, akışına bakacaksın.', 'Three times! Once I found myself at the village downstream and the villagers offered me tea. That day I learned: do not be angry with the water, watch how it flows.']],
      [['Bu vadide büyümek nasıldı?', 'What was growing up in this valley like?'], ['Okula asma köprüden geçerdik. Kışın yollar kapanır, köyler birbirine halatla ulaşırdı. Dağ insanı sabırlı yapar; ben de suyun karşısında beklemeyi öğrendim.', 'We crossed a rope bridge to school. In winter the roads closed and the villages reached each other by rope. The mountains make people patient; I learned to wait in front of the water.']],
    ],
    [['Salcının Defteri', 'The Rafter’s Page'], ['Coşkun su da yol verir, bekleyene. Defterine yaz: Hakkâri’de Zap’ı geçen önce suyu dinler.', 'Even wild water gives way to the one who waits. Write it down: in Hakkâri whoever crosses the Zap first listens to the water.']],
  ),
}
