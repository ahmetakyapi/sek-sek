import { talk, type Talk } from './types'

/** Dubai: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_DUBAI: Record<string, Talk> = {
  'Lokmacı Hamdan': talk(
    ['Selam yolcu! Ben Hamdan. Bastakiya’nın gölgeli sokağında sabah erkenden yağı ısıtırım; ilk lokma kızarmadan komşular kuyruğa girer.', 'Hello, traveller! I’m Hamdan. I heat the oil in a shady lane of Bastakiya early in the morning; before the first luqaimat is golden, the neighbours are already in line.'],
    [
      [['Lokma neyden yapılır?', 'What are luqaimat made of?'], ['Maya, un, süt ve biraz safran. Hamur dinlenir, kaşıkla yağa atılır, topaklar şişip altın gibi kızarır; üstüne hurma şurubu dökerim. Sıcakken yenir, soğuyunca da güzel ama sıcağı başka.', 'Yeast, flour, milk and a touch of saffron. The dough rests, drops into the oil by the spoonful, swells and turns golden; I pour date syrup over it. It is eaten hot, though cold is fine too.']],
      [['Lokmaları yola neden düşürdün?', 'Why did you drop the luqaimat along the road?'], ['Düşürmedim, kuşlar kaptı! Üçünü de bacaların tepesine bıraktılar. Tepeye varan sıcak sıcak yer, varamayan şerbetini koklar.', 'I didn’t drop them, the birds grabbed them! They left all three on the chimney tops. Whoever reaches the top eats them warm, the rest just smell the syrup.']],
      [['Barjeel kuleleri ne işe yarar?', 'What are the barjeel towers for?'], ['Kulenin tepesi rüzgârı yakalar, serin hava eve iner; içerideki sıcak hava da öbür yandan yükselip çıkar. Kulenin ağzında durursan yükselen hava seni de dama çıkarır, plaka orada.', 'The top of the tower catches the wind and cool air sinks into the house, while the warm air inside rises and slips out the other side. Stand in its mouth and the rising air lifts you to the roof too; the plate is up there.']],
    ],
    [['Hamdan’ın sözü', 'Hamdan’s saying'], ['Lokmayı erken alırsan çiğ kalır, geç alırsan yanar; yolda da adımını tam vaktinde at.', 'Take a luqaimat out too early and it is raw, too late and it burns; on the road too, step right on time.']],
  ),
  'Abracı Maitha Teyze': talk(
    ['Ben Maitha. Creek’te yıllardır abra sürerim; gelenin yüzüne bakmadan hangi iskeleye ineceğini bilirim.', 'I’m Maitha. I’ve piloted an abra on the Creek for years; I know which pier you’re headed for without looking at your face.'],
    [
      [['Abra ne kadar sürer?', 'How long does an abra ride take?'], ['Karşıya birkaç dakika; ama önce iskeleye yanaşana kadar beklersin. Suya düşersen kıyıya yüzersin, kimse seni bırakmaz. Abra durağında acele edenin işi uzar.', 'A few minutes across; but first you wait until it pulls up to the pier. If you fall in, you swim to shore, nobody leaves you. At an abra stop the one in a hurry takes longest.']],
      [['Kıyıdaki top neden ateş ediyor?', 'Why does the cannon on the bank fire?'], ['O top yalnız ok atar ama haddini bilmez; yolcuyu karşılamak ister, yanlış yoldan. Sesi duyunca zıpla, güvertede durma.', 'That cannon only shoots arrows but it knows no limits; it wants to welcome the traveller, in the wrong way. When you hear it, jump, don’t stand on the deck.']],
      [['Creek neden iki yakayı ayırıyor?', 'Why does the Creek separate two sides?'], ['Bir yanda Bur Dubai, öbür yanda Deira. Tüccarlar iki yakada alışveriş eder, abra da ikisini birbirine bağlar. Su iki yakayı ayırır, abra ise buluşturur.', 'Bur Dubai on one side, Deira on the other. Merchants trade on both and the abra links them. Water divides the two sides, the abra brings them together.']],
    ],
    [['Maitha Teyze’nin öğüdü', 'Auntie Maitha’s advice'], ['İskeleye yanaşmadan inme, topun oku gelmeden zıplama: suyun da okun da ritmi var.', 'Don’t step off before the pier, don’t jump before the arrow: both water and arrows have their rhythm.']],
  ),
}
