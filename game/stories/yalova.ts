import { talk, type Talk } from './types'

/** Yalova: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_YALOVA: Record<string, Talk> = {
  'Fideci Selma Usta': talk(
    ['Hoş geldin {rol}! Ellerim topraklı, kusura bakma; sabahtan beri menekşe şaşırtıyorum. Seranın kapısı açık, içerisi bahar kokuyor, gir bir bak.', 'Welcome, {rol}! Excuse my muddy hands; I have been pricking out violets since morning. The greenhouse door is open and it smells of spring inside, come and have a look.'],
    [
      [['Bir fide çiçek açana dek ne kadar bekler?', 'How long does a seedling wait before it flowers?'], ['Tohumdan saksıya iki üç ay. Önce minicik tepsilerde filizlenir, sonra tek tek saksıya alırız; buna şaşırtmak deriz. Sıcak serada acele etmez, ama hiç de durmaz.', 'Two or three months from seed to pot. First it sprouts in tiny trays, then we move each one to its own pot; we call that pricking out. In the warm greenhouse it never rushes, but it never stops either.']],
      [['Fideler kaçtı mı, yoksa sen mi düşürdün?', 'Did the seedlings run away, or did you drop them?'], ['Valla Termal’in kurnası buhar püskürdü, kasam havaya uçtu! Fideler de feribota, sekoyaya, kubbeye konmuş; besbelli onlar da gezmek istiyormuş.', 'Honestly, the basin in Termal puffed out steam and my crate flew into the air! The seedlings landed on the ferry, the sequoia and the dome; clearly they wanted to go sightseeing too.']],
      [['Seralar sana kimden kaldı?', 'Who passed the greenhouses down to you?'], ['Babamdan. Yalova’nın ilk seracılarından biriydi, camları kendi eliyle takmış. Kışın sabah ayazında sobayı yakar, “Çiçek üşürse biz de üşürüz” derdi.', 'My father. He was one of Yalova’s first greenhouse growers and fitted the glass with his own hands. On frosty winter mornings he would light the stove and say, “If the flowers are cold, so are we.”']],
    ],
    [['Fidecinin Defteri', 'The Seedling Grower’s Page'], ['Fide küçük ama sabırlıdır, kökünü bulunca her yerde tutunur. Defterine yaz: Yalova’dan giden her saksıda bir parça Marmara baharı vardır.', 'A seedling is small but patient; once it finds its roots it takes hold anywhere. Write it down: every pot that leaves Yalova carries a little Marmara spring.']],
  ),
  'Bahçıvan Ufuk': talk(
    ['Gel, sessizce gel; göletin kenarında bir balıkçıl balık tutuyor. Burası Karaca Arboretumu, her ağacın bir memleketi var. Şu Japon akçaağacı mesela, sonbaharda kıpkırmızı yanar.', 'Come, come quietly; a heron is fishing at the edge of the pond. This is Karaca Arboretum, and every tree has a homeland. Take that Japanese maple: in autumn it burns bright red.'],
    [
      [['Sekoya nereden gelmiş, bu kadar uzun boylu?', 'Where did the sequoia come from, standing so tall?'], ['Kaliforniya’dan! Memleketinde yüz metreyi aşanları var. Bizimki daha genç ama her yıl biraz daha uzuyor; tepesine sarmaşık tırmanmış, ben de onunla çıkıp budarım.', 'From California! Back home some grow over a hundred metres tall. Ours is younger but grows a little taller every year; a vine has climbed to its top, and I go up with it to prune.']],
      [['Ağaçlar birbiriyle hangi dilde konuşur?', 'What language do the trees speak to each other?'], ['Kökleriyle fısıldaşırlar derler! Ama bizim çınar Türkçe biliyor, eminim; ne zaman yanına gitsem dallarını sallayıp “Su getir” diyor.', 'They say they whisper through their roots! But I am sure our plane tree speaks Turkish; whenever I walk up to it, it shakes its branches and says, “Bring water.”']],
      [['Bir ağacı büyütmek kaç yıl sürer?', 'How many years does it take to raise a tree?'], ['Bir ömür, bazen birkaç ömür. Bu bahçedeki ağaçların çoğunu benden önce dikenler gördü, benim diktiklerimin gölgesinde başkaları oturacak. Bahçıvan, hiç görmeyeceği yaz için çalışır.', 'A lifetime, sometimes several. Those who planted most of the trees here came before me, and others will sit in the shade of the ones I plant. A gardener works for a summer he will never see.']],
    ],
    [['Bahçıvanın Notu', 'The Gardener’s Note'], ['Dünyanın dört yanından gelen ağaçlar burada komşu olmuş. Defterine yaz: kök salmak için memleket değil, iyi bir toprak gerekir.', 'Trees from the four corners of the world have become neighbours here. Write it down: to put down roots you need not a homeland but good soil.']],
  ),
}
