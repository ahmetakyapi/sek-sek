import { talk, type Talk } from './types'

/** Krakov: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_KRAKOV: Record<string, Talk> = {
  'Simitçi Halina': talk(
    ['Dzień dobry! Ben Halina. Rynek’in köşesinde sabahın beşinden beri obwarzanek satarım; sepetim boşalmadan önce iki kez dolar.', 'Dzień dobry! I’m Halina. I’ve sold obwarzanek on a corner of the Rynek since five in the morning; my basket fills twice before it empties.'],
    [
      [['Obwarzanek’in simitten farkı ne?', 'How is an obwarzanek different from a simit?'], ['Hamuru önce kaynar suda haşlıyorum, sonra fırına veriyorum; bu yüzden içi sıkı, kabuğu parlak olur. Üstüne susam ya da haşhaş serpilir.', 'I boil the dough in water first and bake it afterwards, so the inside is dense and the crust glossy. Sesame or poppy seeds go on top.']],
      [['Simitleri neden bacaların tepesine koymuşsun?', 'Why did you put the obwarzanki on top of the shafts?'], ['Koymadım, güvercinler taşıdı! Sukiennice’nin kemerlerinde yaşarlar, simidi bacaya kondurunca oraya tırmanana bırakırlar. Bacaya çıkan sıcak simidi yer, çıkmayan kokusuyla yetinir.', 'I didn’t, the pigeons carried them! They live in the arches of the Cloth Hall, and when an obwarzanek lands on a shaft they leave it for whoever makes the climb. Whoever makes the climb eats it warm, whoever doesn’t makes do with the smell.']],
      [['Rynek neden bu kadar geniş?', 'Why is the Rynek so wide?'], ['Orta Çağ’da meydan, tezgâhlar sığsın diye kocaman, düzgün bir kare olarak planlanmış. Ortasında Kumaş Çarşısı duruyor; etrafında yüzyıllardır yürüyen insanların izi var.', 'In the Middle Ages the marketplace was laid out as a big, neat square so that stalls could be set up. The Cloth Hall stands in the middle, and the footsteps of centuries of walkers cover the ground around it.']],
    ],
    [['Halina’nın sözü', 'Halina’s saying'], ['Simidin deliği de yolun molası da sayılıdır: ikisini atlarsan lokma boğazına dizilir.', 'The hole in the obwarzanek and the rest on the road both count: skip either and the bite sticks in your throat.']],
  ),
  'Trompetçi Tadeusz': talk(
    ['Cześć! Ben Tadeusz. Mariacki’nin kulesinde her saat başı dört yöne dönüp çalarım; nefesim kuleden önce yorulur, ama çan yorulmaz.', 'Cześć! I’m Tadeusz. In the tower of Mariacki I turn to the four directions and play on every hour; my breath tires before the tower does, but the bell never tires.'],
    [
      [['Ezgi neden yarıda kesiliyor?', 'Why does the tune break off in the middle?'], ['Efsaneye göre eski bir trompetçi şehri uyarırken boğazına ok yemiş, ezgi tam o notada susmuş. Biz de her saat o notada duruyoruz; kimse unutmasın diye.', 'The legend says an old trumpeter was struck in the throat by an arrow while warning the town, and the tune stopped on exactly that note. We stop on it every hour so nobody forgets.']],
      [['Kuleye çıkmaktan yorulmuyor musun?', 'Don’t you get tired of the tower climb?'], ['Yorulurum ama dar merdiven nefes öğretir: dört yöne çalmadan önce bacak, sonra akciğer ısınır. Sen de bacada iki kez sekince anlarsın, nota ritimle çıkar.', 'I do, but the narrow staircase teaches breath: legs warm up first, then lungs, before I play to the four directions. After two bounces in the shaft you’ll understand: the note comes out in rhythm.']],
      [['İki kulenin boyu neden farklı?', 'Why are the two towers different heights?'], ['Bunu her turiste sorarlar. Yüksek kule nöbet kulesi, öbürü çan kulesi; taşıdıkları iş farklı olduğundan boyları da. Ben yüksek olanda çalıyorum.', 'Every tourist asks that. The taller tower is the watch tower and the other holds the bells; they carry different work, so their heights differ. I play in the taller one.']],
    ],
    [['Tadeusz’un sözü', 'Tadeusz’s saying'], ['Hejnał yarıda kesilir ama saat bütün çalar: biri hatırlatır, öbürü ilerletir.', 'The hejnał breaks off but the clock plays whole: one reminds, the other moves things on.']],
  ),
}
