import { talk, type Talk } from './types'

/** Atina: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ATINA: Record<string, Talk> = {
  'Zeytinci Stavros Usta': talk(
    ['Kaliméra, yolcu! Kırk yıldır Monastiraki’de zeytin satarım: siyahı, yeşili, kırması, hepsi benim ağaçlarımdan.', 'Kaliméra, traveller! I’ve sold olives in Monastiraki for forty years: black, green, cracked, all from my own trees.'],
    [
      [['Zeytinin en iyisi hangi ayda toplanır?', 'Which month gives the best olives?'], ['Kasımda başlarız, ocakta biter. Ağaca sopayla vurmayız, elle sıyırırız: zeytin de insan gibi incinir.', 'We start in November and finish in January. We don’t beat the tree with sticks, we strip it by hand: olives bruise just like people.']],
      [['Bu kadar zeytini kim yer?', 'Who eats all these olives?'], ['Athens yer! Bir de martılar. Bir tanesi her sabah tezgâhın kenarında bekler, adını Perikles koydum.', 'Athens does! And the gulls. One waits at the edge of my stall every morning; I named him Pericles.']],
      [['Ağaçlarınız kaç yaşında?', 'How old are your trees?'], ['En yaşlısı dedemin dedesinden kalma. Zeytin ağacı yüzlerce yıl yaşar; biz gideriz, o kalır.', 'The oldest came from my grandfather’s grandfather. An olive tree lives for centuries; we pass, it stays.']],
    ],
    [['Deftere bir söz', 'A line for the notebook'], ['Yaz bakalım: “Zeytin ağacını diken, gölgesinde oturmaz; torunu oturur.”', 'Write this down: “Whoever plants an olive tree won’t sit in its shade; their grandchild will.”']],
  ),
  'Rehber Eleni': talk(
    ['Hoş geldin! Agora’da otuz yıldır gezi yaptırıyorum. Burası eski Athens halkının hem çarşısı hem meclisiydi.', 'Welcome! I’ve guided tours in the Agora for thirty years. This was the old Athenians’ market and assembly in one.'],
    [
      [['Sokrates gerçekten burada mı dolaşırdı?', 'Did Socrates really walk around here?'], ['Dolaşırdı ve herkese soru sorardı. Satıcılar onu görünce tezgâhı kapatırmış derler; ben pek inanmıyorum.', 'He did, and he asked everyone questions. They say merchants shut their stalls when they saw him coming; I don’t quite believe it.']],
      [['Bu sütunlar neden hep yarım?', 'Why are these columns always half broken?'], ['Depremler, savaşlar, bir de taşı söküp ev yapan komşular! Yarım sütun da bir şey anlatır, iyi dinle.', 'Earthquakes, wars and neighbours who took the stones to build houses! A broken column still tells a story; listen closely.']],
      [['Size en çok ne sorulur?', 'What are you asked most often?'], ['“Tuvalet nerede?” Ama ikincisi güzeldir: “Burada demokrasi gerçekten başladı mı?” Bu soruyu sevenleri severim.', '“Where’s the toilet?” But the second one is lovely: “Did democracy really begin here?” I like people who love that question.']],
    ],
    [['Deftere bir söz', 'A line for the notebook'], ['Şunu yaz: “Bildiğim tek şey, hiçbir şey bilmediğimdir.” Bu söz, Agora’da soru soran Sokrates’e yakıştırılır.', 'Write this: “The only thing I know is that I know nothing.” People credit it to Socrates, who asked his questions in this Agora.']],
  ),
}
