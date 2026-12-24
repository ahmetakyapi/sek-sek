import { talk, type Talk } from './types'

/** Venedik: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_VENEDIK: Record<string, Talk> = {
  'Boncukçu Ornella Teyze': talk(
    ['Ciao! Ben Ornella. Annem de ninem de impiraressaydı; kapımızın önünde oturup boncuk dizerdik.', 'Ciao! I’m Ornella. My mother and my grandmother were impiraresse too; we used to sit outside our door threading beads.'],
    [
      [['Bir ipe kaç boncuk dizersiniz?', 'How many beads do you thread on one string?'], ['Yüzlercesini! Onlarca iğneyi yelpaze gibi tutup boncukların içine daldırır, bir kerede sıra sıra toplarım. Elin alışınca boncuklar kendiliğinden gelir.', 'Hundreds! I hold dozens of needles like a fan, dip them into the beads and pick up whole rows at once. Once your hand learns, the beads come by themselves.']],
      [['Hiç boncuk yuttuğunuz oldu mu?', 'Have you ever swallowed a bead?'], ['Hayır, ama kedim bir kez denedi. Şimdi boncuk kâsesine yalnızca uzaktan bakıyor.', 'No, but my cat tried once. Now it only looks at the bead bowl from a distance.']],
      [['Bu boncuklar Murano’dan nasıl gelir?', 'How do these beads get here from Murano?'], ['Tekneyle, sandık sandık. Lagünde yol hep sudur; bu şehirde kamyon değil, tekne bekleriz.', 'By boat, crate after crate. In the lagoon every road is water; in this city we don’t wait for lorries, we wait for boats.']],
    ],
    [['Ornella’nın sözü', 'Ornella’s saying'], ['Tek boncuk göz alır, dizilen boncuk yol olur.', 'One bead catches the eye; beads on a string make a road.']],
  ),
  'Gondolcu Bepi': talk(
    ['Ben Bepi. Babam da gondolcuydu, dedem de; küreği elime ilk kez on iki yaşımda aldım.', 'I’m Bepi. My father was a gondolier and so was my grandfather; I first took up the oar when I was twelve.'],
    [
      [['Gondol neden bir yana eğik?', 'Why does the gondola lean to one side?'], ['Kürekçi bir yanda durur; gondolun bir yanı da ona göre daha geniş yapılır ki tek kürekle dümdüz gitsin.', 'The oarsman stands on one side, so the gondola is built lopsided to go straight with a single oar.']],
      [['Hiç suya düştünüz mü?', 'Have you ever fallen in the water?'], ['Bir kez, ilk günümde. Turistler alkışladı; ben de eğilip selam verdim, sudan.', 'Once, on my first day. The tourists clapped, so I bowed to them, from the water.']],
      [['Dönemeçlerde neden bağırırsınız?', 'Why do you shout at the bends?'], ['Kanallar dardır, köşeyi göremeyiz. ‘Oe!’ deriz ki karşıdan gelen gondol bizi duysun.', 'The canals are narrow and we can’t see round the corner. We call ‘Oe!’ so that the gondola coming the other way hears us.']],
    ],
    [['Bepi’nin öğüdü', 'Bepi’s advice'], ['Kürek suyla kavga etmez; suyu dinleyen, karşıya varır.', 'An oar doesn’t fight the water; whoever listens to the water reaches the other side.']],
  ),
}
