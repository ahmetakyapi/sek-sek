import { talk, type Talk } from './types'

/** Chicago: ilk iki şehir insanının Hikâye Gezisi konuşması (ad levels.ts ile aynı). */
export const STORY_CHICAGO: Record<string, Talk> = {
  'Pizzacı Rocco Usta': talk(
    ['Ciao! Ben Rocco. Riverwalk’ın kıyısında deep-dish pizza pişiririm; tavam bir kek kalıbı kadar derindir.', 'Ciao! I’m Rocco. I bake deep-dish pizza on the edge of the Riverwalk; my pan is as deep as a cake tin.'],
    [
      [['Peynir neden altta da sos üstte?', 'Why is the cheese underneath and the sauce on top?'], ['Pizza fırında uzun pişer; peynir üstte kalsa yanardı. Altta erir, sos onu bir yorgan gibi örter. Dilimi kaldırınca peynir ip gibi uzar, bu da işin şovu.', 'A deep-dish bakes for a long time; cheese on top would burn. Underneath it melts while the sauce covers it like a quilt. When you lift a slice, the cheese stretches like string, and that’s the show.']],
      [['Bir dilim bütün öğün mü sayılır?', 'Does one slice count as a whole meal?'], ['Bir dilim mi? Çoğu kişi bir dilimden sonra kemerini gevşetir! İkinci dilimi isteyeni ben de alkışlarım.', 'One slice? Most people loosen their belt after a single slice! Whoever asks for a second one gets a round of applause from me.']],
      [['Bu tarif size nereden geldi?', 'Where did this recipe come to you from?'], ['Dedem Napoli’den gelmiş, bu şehirde fırıncılık yapmış. Hamuru onun gibi yoğururum ama tavayı Chicago’dan öğrendim: burada her şey biraz daha derin, biraz daha yüksek olur.', 'My grandfather came over from Naples and worked as a baker in this city. I knead the dough as he did, but the pan I learned from Chicago: here everything is a little deeper and a little taller.']],
    ],
    [['Rocco’nun sözü', 'Rocco’s saying'], ['Acele eden pizzanın kenarı yanar; sabreden dilimin en güzelini yer.', 'Rush a pizza and the crust burns; be patient and you get the best slice.']],
  ),
  'Makinist Darnell': talk(
    ['Ben Darnell. Loop’un yükseltilmiş raylarında on iki yıldır L treni sürerim; kabinimden şehir hep ikinci kat penceresinden görünür.', 'I’m Darnell. I’ve driven the L on the Loop’s elevated tracks for twelve years; from my cab the city is always seen through a second-floor window.'],
    [
      [['Raylar binalara bu kadar yakınken korkmuyor musunuz?', 'Aren’t you nervous with the tracks so close to the buildings?'], ['İlk hafta korktum! Bir ofisin penceresinden içerdeki adamın kahvesini görüyordum. Şimdi her sabah birbirimize el sallıyoruz.', 'The first week I was! I could see the coffee of a man inside an office window. Now we wave to each other every morning.']],
      [['Tren virajlarda neden bu kadar gıcırdıyor?', 'Why does the train squeal so much on the curves?'], ['Loop’un köşeleri dardır, tekerlekler rayı sıkıştırır. Biz ona şehrin şarkısı deriz; turistler kulağını kapatır, bizimkiler ritim tutar.', 'The Loop’s corners are tight and the wheels squeeze the rail. We call it the city’s song; tourists cover their ears, our people tap along.']],
      [['Bu hat şehre ne kattı?', 'What did this line give the city?'], ['Raylar halka olunca şehrin merkezi de o halkanın içinde büyüdü. Bugün hâlâ “Loop’ta buluşalım” denince herkes nereye gideceğini bilir.', 'Once the tracks made a ring, the heart of the city grew inside it. Even today, when someone says “meet me in the Loop”, everyone knows where to go.']],
    ],
    [['Darnell’in öğüdü', 'Darnell’s advice'], ['Tren kaçarsa koşma; bir sonraki hep gelir, sen yeter ki perona dön.', 'If you miss the train, don’t run; the next one always comes, just get back to the platform.']],
  ),
}
