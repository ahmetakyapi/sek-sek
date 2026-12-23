import { talk, type Talk } from './types'

/** Pisa: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PISA: Record<string, Talk> = {
  'Fırıncı Beppe': talk(
    ['Buongiorno {rol}! Ben Beppe. Nohut unu, su, zeytinyağı, tuz: bütün servetim bu tepside. Cecina soğumadan yenir, otur şöyle.', 'Buongiorno, {rol}! I’m Beppe. Chickpea flour, water, olive oil and salt: my whole fortune is in this pan. Cecina is eaten hot, so sit down.'],
    [
      [['Cecina neden bu kadar ince?', 'Why is cecina so thin?'], ['İnce olunca üstü çıtır, içi yumuşak kalır. Hamuru akşamdan dinlendiririm; aceleye gelen nohut insanın yüzüne bakmaz.', 'Thin means crisp on top and soft inside. I let the batter rest overnight; a hurried chickpea won’t even look you in the eye.']],
      [['Fırının da kule gibi eğik mi?', 'Does your oven lean like the tower?'], ['Fırın düz, tezgâh biraz yatık! Tepsinin bir ucu hep kalın olur, onu da kuleyi düzeltmeye gelen mühendislere satardım.', 'The oven is straight, the counter tilts a little! One end of the pan always comes out thick, and I used to sell that end to the engineers who came to fix the tower.']],
      [['Arno taşınca ne yaparsınız?', 'What do you do when the Arno floods?'], ['Küçük kilisemizi bir zamanlar taş taş söküp daha yükseğe kurmuşlar. Biz de öyle yaparız: unu üst rafa kaldırır, su çekilince yeniden başlarız.', 'They once took our little church apart stone by stone and rebuilt it higher up. We do the same: lift the flour to the top shelf, and begin again when the water goes down.']],
    ],
    [['Beppe’nin tepsisi', 'Beppe’s pan'], ['İlk dilim yolcunundur, son dilim fırıncının. Aradaki dilimler ise kim erken gelirse onun.', 'The first slice belongs to the traveller and the last to the baker. The ones in between go to whoever comes early.']],
  ),
  'Kitapçı Isotta': talk(
    ['Hoş geldin {rol}. Ben Isotta; kemerlerin altında eski kitap satarım. Yağmur yağsa da güneş vursa da sayfalarım kuru kalır.', 'Welcome, {rol}. I’m Isotta, and I sell old books under the arches. Rain or shine, my pages stay dry.'],
    [
      [['Galileo gerçekten kuleden taş atmış mı?', 'Did Galileo really drop stones from the tower?'], ['Öyle anlatır öğrencisi Viviani, ama gören yok. Benim sevdiğim yanı şu: ağır taş da hafif taş da yere birlikte varır. Düşerken herkes eşittir.', 'His pupil Viviani tells it so, though no witness wrote it down. What I love is this: the heavy stone and the light one land together. Everyone is equal when falling.']],
      [['Kitapları baş aşağı okuyan oldu mu?', 'Has anyone ever read your books upside down?'], ['Sen tavandan geçerken okudun ya! Bir profesör de okumuştu, bitirince “böylesi daha anlaşılır” dedi.', 'You just did, on your way across the ceiling! A professor tried it too, and when he finished he said it made more sense that way.']],
      [['Bu kemerlerin altında ne duydunuz?', 'What have you heard under these arches?'], ['Kavga, barışma, evlenme teklifi… Taş konuşmaz ama ayak sesini saklar. Akşam dükkânı kapatırken hepsi birden geri döner sanki.', 'Quarrels, peace, proposals… Stone doesn’t speak, but it keeps footsteps. When I close up in the evening they all seem to come back at once.']],
    ],
    [['Isotta’nın ayracı', 'Isotta’s bookmark'], ['Bir sayfayı anlamadıysan kitabı kapatma; ters çevir, bir de öyle bak.', 'If a page makes no sense, don’t close the book; turn it over and look again.']],
  ),
}
