import { talk, type Talk } from './types'

/** Panama: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_PANAMA: Record<string, Talk> = {
  'Raspao Ustası Toribio': talk(
    ['¡Buenas, {rol}! Ben Toribio. Arabamda bir kalıp buz, altı şişe şurup, bir de çan var. Çanı duyan çocuk koşar, dedesi de peşinden.', '¡Buenas, {rol}! I’m Toribio. My cart carries a block of ice, six bottles of syrup and a bell. Children run when they hear it, and their grandfathers run after them.'],
    [
      [['Hangi şurup en çok sevilir?', 'Which syrup do people like best?'], ['Çarkıfelek. Ekşisi dili uyandırır, sütü gönlünü alır. Kararsız kalana ikisini birden dökerim, o da kararını vermiş sayılır.', 'Passion fruit. The sourness wakes your tongue and the milk makes peace with it. If someone can’t decide I pour two at once, and that counts as deciding.']],
      [['Buz erirse ne yapıyorsun?', 'What do you do when the ice melts?'], ['Limonata! Bu sıcakta hiçbir şey ziyan olmaz, yalnız adı değişir. Bir keresinde kalıbın yarısı eridi, o gün iki katı satış yaptım.', 'Lemonade! Nothing is wasted in this heat, it only changes its name. Once half my block melted and I sold twice as much that day.']],
      [['Bu işi kimden öğrendin?', 'Who taught you this trade?'], ['Annemden. Buzu rendelerken acele etme, derdi; aceleyle rendelenen buz taş olur, sabırla rendelenen kar. Elim hâlâ onun hızında gider.', 'My mother. Don’t rush the shaving, she would say; hurried ice turns to stone, patient ice turns to snow. My hand still moves at her pace.']],
    ],
    [['Toribio’nun çanı', 'Toribio’s bell'], ['Serin bir şey uzun sürmez, tadı o yüzden güzeldir. Eritmeden ye, ama yutar gibi değil.', 'Nothing cool lasts long, and that is why it tastes good. Eat it before it melts, but don’t gulp it down.']],
  ),
  'Kapak Nöbetçisi Xiomara': talk(
    ['Hoş geldin {rol}. Ben Xiomara; kapakların bekçisiyim. Yanından koca gemi geçerken sesini duymazsın, yalnız suyun rengi değişir.', 'Welcome, {rol}. I’m Xiomara, and I keep the gates. A huge ship can pass and you won’t hear it; only the colour of the water changes.'],
    [
      [['Gemiyi yukarı kim iter?', 'Who pushes the ship up?'], ['Kimse. Gölden gelen su havuza dolar, gemi de içindeki tahta parçası gibi yükselir. Ağır işi hep sessiz olan yapar.', 'No one. Water from the lake fills the chamber and the ship rises like a chip of wood in a basin. The heavy work is always done by the quiet one.']],
      [['Küçük lokomotiflere neden katır diyorsunuz?', 'Why are the little engines called mules?'], ['Eskiden yükü denizden denize katırlar taşırmış, ad onlardan kalma. Bunlar da inatçı, öğle sıcağında homurdanır! Birinin farını silmeyi unuttum, bütün gün bana ters baktı.', 'Real mules once carried loads from sea to sea, and the name stuck. These are stubborn too, and they grumble in the noon heat! I forgot to polish the lamp on one of them and it glared at me all day.']],
      [['Bunca yılda sizi en çok ne etkiledi?', 'What has moved you most in all these years?'], ['Sabaha karşı küçük bir yelkenli geçti, koca bir geminin arkasında. Su ikisini de aynı boyda kaldırdı. Kapıda kimseye büyüklüğü sorulmaz.', 'Before dawn a small sailboat came through behind a giant ship. The water lifted them both to the same height. Nobody is asked their size at the gate.']],
    ],
    [['Xiomara’nın nöbet defteri', 'Xiomara’s logbook'], ['Yükselmek için iteni değil, dolmayı bekle. Kapı, iki yanda su aynı hizaya gelince kendiliğinden açılır.', 'To rise, don’t wait for a push, wait until it fills. The gate opens by itself once the water is level on both sides.']],
  ),
}
