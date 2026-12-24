import { talk, type Talk } from './types'

/** Dublin: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_DUBLIN: Record<string, Talk> = {
  'Fırıncı Aoife': talk(
    ['Hoş geldin {rol}! Ben Aoife. Un, karbonat, tuz, ayran: soda ekmeği bu dört şeyden olur, beşincisi de sabırsızlıktır. Mayayı bekleyemeyenlerin ekmeği bu.', 'Welcome, {rol}! I’m Aoife. Flour, baking soda, salt and buttermilk: that’s soda bread, and the fifth ingredient is impatience. It’s the bread of people who can’t wait for yeast.'],
    [
      [['Ekmeğin üstüne neden haç gibi çizik atıyorsun?', 'Why do you cut a cross on top?'], ['Ortası da pişsin diye. Büyükannem “periler çıkıp gitsin” derdi. Ben ikisine de inanırım, ekmek her seferinde güzel oluyor.', 'So the middle bakes through. My grandmother said it lets the fairies out. I believe both, and the bread turns out well every time.']],
      [['Köprüden geçmek hâlâ yarım peni mi?', 'Is the bridge still half a penny?'], ['Çoktan bedava! Ama ben ekmek alana sorarım: “Yarım penin var mı?” Şaşıranın yüzü, ekmeğin fiyatından değerli.', 'Free for ages now! But I still ask my customers, “Got a halfpenny?” The look on their faces is worth more than the bread.']],
      [['Liffey’nin kıyısında büyümek nasıldı?', 'What was it like to grow up by the Liffey?'], ['Saatimiz nehirdi. Su yükselince rıhtımda oturur, çekilince eve koşardık. Hâlâ hamuru suya bakıp yoğururum.', 'The river was our clock. We sat on the quay at high water and ran home when it went out. I still knead my dough with one eye on the water.']],
    ],
    [['Aoife’nin tarifi', 'Aoife’s recipe'], ['Hamuru az yoğur, çok konuşma. Ekmek de insan gibidir, fazla kurcalayınca sertleşir.', 'Knead little and talk less. Bread is like people: fuss over it too much and it goes hard.']],
  ),
  'Kapı Boyacısı Cormac': talk(
    ['Selam {rol}! Ben Cormac, kapı boyarım. Elimdeki yeşile bakma, akşama kırmızı olur; bu sokakta renkler durmayı sevmez.', 'Hello, {rol}! I’m Cormac and I paint doors. Never mind the green on my hands, it’ll be red by evening; colours don’t like to sit still in this street.'],
    [
      [['Bir kapıyı boyamak ne kadar sürer?', 'How long does it take to paint a door?'], ['Boyamak bir sabah, rengi seçmek üç hafta. Ev sahibi karar verir, komşu beğenmez, ben beklerim.', 'A morning to paint, three weeks to choose the colour. The owner decides, the neighbour objects, and I wait.']],
      [['Hiç yanlış kapıyı boyadın mı?', 'Ever painted the wrong door?'], ['Bir kez, bütün kapıyı! Sahibi eve dönünce kendi evini bulamamış, çay içmeye komşuya girmiş. Şimdi çok iyi dostlar.', 'Once, the whole thing! The owner came home, couldn’t find his house and went next door for tea. They’re great friends now.']],
      [['Sokağın müziği hiç susmaz mı?', 'Does the music here ever stop?'], ['Sabah altıda biraz susar. O zaman da martılar başlar. Fırçamı ritme uydururum, boya düzgün iner.', 'It stops for a bit at six in the morning, and then the gulls begin. I keep my brush in time with it, and the paint goes on smooth.']],
    ],
    [['Cormac’ın fırçası', 'Cormac’s brush'], ['Kapalı kapıya kızma. Belki rengi güzel görünsün diye kapalı duruyordur.', 'Don’t be cross with a closed door. Maybe it’s closed so you can see its colour.']],
  ),
}
