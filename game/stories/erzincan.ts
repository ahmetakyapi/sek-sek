import { talk, type Talk } from './types'

/** Erzincan: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_ERZINCAN: Record<string, Talk> = {
  'Pestilci Mürvet Hanım': talk(
    ['Buyur {rol}, tam serme vaktinde geldin! Dut pekmezini bezlere serdik, güneşte kuruyacak. Al şu ruloyu, içinde ceviz var; yolda kuvvet verir.', 'Come in, {rol}, right at spreading time! We have spread the mulberry syrup on cloths to dry in the sun. Take this roll, there are walnuts inside; it will give you strength on the road.'],
    [
      [['Kemaliye’nin pestili neden meşhur?', 'Why is the pestil of Kemaliye famous?'], ['Kemaliye’nin dutu kanyonun sıcağında tatlanır. Dutu ezer, kaynatır, pekmez yaparız; sonra ince ince serip kuruturuz. İçine ceviz koyup sararsak köme olur. Kışın her evde bir sandık pestil bulunur.', 'The mulberries of Kemaliye sweeten in the warmth of the canyon. We crush them, boil them into syrup, then spread it thin to dry. Roll it around walnuts and it becomes köme. In winter every house keeps a chest full of pestil.']],
      [['Tulum peyniri sizden mi kaçtı?', 'Did the tulum cheese run away from you?'], ['Ah o tulum! Komşunun tulumu şişti şişti, ipini kopardı, meydana zıpladı. Şimdi peynir savuruyor. İnişinde yer sarsılır, dalgasının üstünden atla; büzülüp soluklanınca tepesine bas.', 'Oh, that tulum! The neighbour’s skin bag swelled and swelled, snapped its string and bounced off to the square. Now it flings cheese about. The ground shakes when it lands, so jump the wave; when it sags and stops for breath, stomp its top.']],
      [['Bu tarifi kimden öğrendiniz?', 'Who taught you this recipe?'], ['Anneannemden. Kazanın başında bana “Pekmez acele sevmez, kıvamını kendisi söyler” derdi. Kaşığı kaldırınca ip gibi uzarsa tamamdır. Hâlâ onun kaşığıyla karıştırıyorum.', 'My grandmother. By the cauldron she would say, “Syrup does not like haste; it tells you itself when it is ready.” If it stretches like a thread when you lift the spoon, it is done. I still stir with her spoon.']],
    ],
    [['Pestilcinin Defteri', 'The Pestil Maker’s Page'], ['Tatlılık güneşle sabrın işidir. Defterine yaz: yazın serilen pestil kışın sofraya gelir. Erzincan’da her rulo bir yazı saklar.', 'Sweetness is the work of sun and patience. Write it down: pestil spread in summer comes to the table in winter. In Erzincan every roll keeps a summer inside.']],
  ),
  'Arkeolog Oya Hanım': talk(
    ['Dikkat et, şu taşa basma! Altıntepe’de her taşın altında bir hikâye var. Urartular buraya kale kurmuş, biz de fırçayla tozunu alıyoruz.', 'Careful, don’t step on that stone! At Altıntepe every stone hides a story. The Urartians built a fortress here, and we dust it off with brushes.'],
    [
      [['Altıntepe’de neler buldunuz?', 'What have you found at Altıntepe?'], ['Urartu’dan kalma tunç kazanlar, kalkanlar, duvar resimleri… Kale yaklaşık iki bin yedi yüz yıl önce kurulmuş. Tepenin adı da oradan: toprağından altın gibi parlayan eşyalar çıkmış.', 'Bronze cauldrons, shields and wall paintings left by the Urartians… The fortress was built about two thousand seven hundred years ago. That is where the hill gets its name: things that gleamed like gold came out of its soil.']],
      [['Kazıda hiç peynir buldunuz mu?', 'Have you ever found cheese on a dig?'], ['Peynir mi? Bulduk da değil, peynir bizi buldu! Kazı çadırına bir tulum zıpladı, bütün çizimlerimi beyaza boyadı. Ama surlara tırmanmak ondan zor: iki duvar arasında sek sek çık.', 'Cheese? We didn’t find it, it found us! A tulum bounced into the dig tent and turned all my drawings white. But climbing the walls is harder: hop between the two walls, back and forth, all the way up.']],
      [['Bu işi neden seçtiniz?', 'Why did you choose this work?'], ['Çocukken tarlada bir çömlek parçası buldum. Elimde tuttukça birinin onu yüzyıllar önce yaptığını düşündüm. O gün anladım: toprak unutmaz, yeter ki sabırla dinleyelim.', 'As a child I found a piece of pottery in a field. Holding it, I thought about someone making it centuries ago. That day I understood: the earth never forgets, as long as we listen patiently.']],
    ],
    [['Arkeoloğun Defteri', 'The Archaeologist’s Page'], ['Toprak sabredene konuşur. Defterine yaz: bir fırça darbesi bir yüzyılı açar. Erzincan’ın tepeleri eski krallıkların sesini saklar.', 'The earth speaks to the patient. Write it down: one stroke of a brush can uncover a century. The hills of Erzincan keep the voices of old kingdoms.']],
  ),
}
