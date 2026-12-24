import { talk, type Talk } from './types'

/** Gümüşhane: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_GUMUSHANE: Record<string, Talk> = {
  'Kömeci Mahir Usta': talk(
    ['Hoş geldin {rol}! Kazanda dut şırası kaynıyor, cevizleri ipe dizdim. Al şu kömeyi, dağ yolunda cebinde dursun; bir dilimi seni zirveye çıkarır.', 'Welcome, {rol}! Mulberry syrup is boiling in the cauldron and I have strung the walnuts. Take this köme and keep it in your pocket on the mountain road; one slice will get you to the summit.'],
    [
      [['Köme nasıl yapılır?', 'How is köme made?'], ['Cevizi ipe dizersin, dut şırasına süt, bal ve un katıp koyu bir bulamaç pişirirsin. İpi bulamaca batırır, asar, kurutursun; yine batırırsın. Birkaç kat olunca köme hazır. Sabır işi.', 'You string the walnuts, then cook a thick batter of mulberry syrup, milk, honey and flour. You dip the string in the batter, hang it, let it dry, then dip it again. After a few coats the köme is ready. It takes patience.']],
      [['Madende hiç gümüş buldun mu?', 'Have you ever found silver in the mine?'], ['Gümüş mü? Ben ancak ceviz bulurum! Ama eski vagonlardan biri raydan çıkmış, gıcır gıcır meydana inmiş diyorlar. İçi cevher dolu, savuruyormuş. Tekerleği dönmez olunca üstüne bas.', 'Silver? All I ever find is walnuts! But they say one of the old carts jumped its rails and creaked down to the square. It is full of ore and flings it about. When its wheels stop turning, stomp it.']],
      [['Kömeciliği kimden öğrendin?', 'Who passed this craft down to you?'], ['Anneannemden. Kış gelmeden bütün köy kazanların başına toplanırdı. Derdi ki köme yayla yolunun ekmeğidir; hafiftir, bozulmaz, insana güç verir.', 'From my grandmother. Before winter came, the whole village gathered around the cauldrons. She used to say köme is the bread of the highland road; it is light, it keeps, and it gives you strength.']],
    ],
    [['Kömecinin Defteri', 'The Köme Maker’s Page'], ['Kat kat olan dayanır. Defterine yaz: Gümüşhane’de bir ceviz ipe dizilir, şıraya batar, kurur, yeniden batar. Dağ yolunda insan da böyle güçlenir.', 'What is built in layers endures. Write it down: in Gümüşhane a walnut is strung, dipped in syrup, dried and dipped again. On the mountain road a person grows strong the same way.']],
  ),
  'Yaylacı Asiye Teyze': talk(
    ['Gel kızım, gel oğlum! Yaylaya çıkıyorum, sırtımda yufka, elimde süt. Şu yoldan yürürsen Santa’nın taş evlerini görürsün; sis inerse kaybolma.', 'Come, dear, come! I am heading up to the highland pasture with flatbread on my back and milk in my hand. If you walk this way you will see the stone houses of Santa; if the mist comes down, do not get lost.'],
    [
      [['Santa Harabeleri neden boş?', 'Why are the Santa Ruins empty?'], ['Bir zamanlar orada köyler varmış: taş evler, okullar, kiliseler. Yüz yıl kadar önce, nüfus mübadelesinde köylüler denizin öte yakasına göçmüş, evler kalmış. Şimdi yaz gelince yaylacılar uğrar, sis gelince evler bulutlara karışır.', 'Once there were villages there: stone houses, schools, churches. About a hundred years ago, in the population exchange, the villagers moved across the sea and the houses stayed. Now highland folk stop by in summer, and when the mist comes the houses blend into the clouds.']],
      [['Sis seni hiç kaybettirdi mi?', 'Has the mist ever got you lost?'], ['Bir keresinde ineğimi aradım, sis o kadar yoğundu ki kendi elimi göremedim. İnek benden önce eve dönmüş! Halatlara tutun yavrum, onlar yolu bilir.', 'Once I was looking for my cow and the mist was so thick I could not see my own hand. The cow got home before me! Hold on to the ropes, dear; they know the way.']],
      [['Zigana nasıl bir yer?', 'What is Zigana like?'], ['Karadeniz’den gelen bulutlar orada takılır, kar dizlere çıkar. Gölcükler buz tutar, sonra güneşte çözülür. Buzun üstünden geçeceksen erken davran, çözülmeyi bekleme.', 'The clouds from the Black Sea catch there and the snow comes up to your knees. The little lakes freeze, then thaw in the sun. If you cross the ice, go early; do not wait for the thaw.']],
    ],
    [['Yaylacının Defteri', 'The Highland Woman’s Page'], ['Dağ yolu acele sevmez. Defterine yaz: Gümüşhane’de sis iner, kar yağar, buz çözülür; yolunu bilen yine de evine varır.', 'The mountain road does not like hurry. Write it down: in Gümüşhane the mist comes down, the snow falls and the ice thaws; the one who knows the way still gets home.']],
  ),
}
